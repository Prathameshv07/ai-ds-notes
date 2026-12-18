/* Author tools, Step B (NOTES_PROJECT_PLAN.md Section 12, decision 54): admin unlock, status changes and
   the Status dashboard. Runs only on admin.html, which has a strict Content-Security-Policy.

   Token: one fine-grained GitHub token for ai-ds-notes and class-notes (Contents: read and write).
   Safeguards, as teacher-desk (TEACHER_DESK_PLAN.md Section 3):
   - Stored on this device only, encrypted with a passphrase (PBKDF2-SHA256, 600,000 rounds + AES-GCM).
     The plain token exists only in this page's memory while unlocked.
   - Auto-lock after 15 minutes idle, and a Lock button; locking drops the token from memory.
   - The token never goes into a URL, the console, an error message or another page. Note pages ask
     this tab to change a status (BroadcastChannel); only this tab talks to GitHub.
   - Expiry warning from GitHub's own token-expiry header.
   - No outside scripts; no analytics. */
(function () {
  'use strict';
  if (window.top !== window.self) { document.body.textContent = 'This page cannot be shown inside another page.'; return; }

  const STORE_KEY = 'sutra_admin_token_v1';   // encrypted token (shared by both sites: same origin)
  const AUTHOR_KEY = 'sutra_author_v1';        // author tools on note pages (Step A switch)
  const IDLE_MS = 15 * 60 * 1000;
  const PBKDF2_ROUNDS = 600000;
  const EXPIRY_WARN_DAYS = 14;
  const API = 'https://api.github.com';
  // Plan v4.1 (decision 56): a note is draft or reviewed; an old "published" counts as reviewed.
  const STATUSES = ['draft', 'reviewed'];
  const asStatus = (s) => (s === 'published' ? 'reviewed' : s);
  const MOVES = {
    reviewed: { from: ['draft'], label: 'Mark reviewed', icon: 'circle-check-big' },
    draft: { from: ['reviewed'], label: 'Back to Draft', icon: 'pencil' },
  };
  const MAX_BULK = 300;

  const app = document.getElementById('app');
  const stateEl = document.getElementById('adminState');
  const lockBtn = document.getElementById('lockBtn');
  let M = null;            // manifest
  let token = null;        // plain token, only while unlocked
  let lastActive = Date.now();
  let seenExpiry = null;   // from GitHub's token-expiry header
  window.name = 'sutra-admin'; // note pages open/focus this tab by name
  const changed = {};      // id -> new status, committed this session (the site rebuilds in a minute or two)
  const picked = new Set(); // dashboard tick boxes
  const log = [];          // what this tab did, newest first
  const ui = { status: '', subject: '', unit: '', type: '', q: '' };

  const icon = (name, cls) => {
    const body = (window.ICONS || {})[name];
    return body ? `<svg class="icon${cls ? ' ' + cls : ''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>` : '';
  };
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const enc = new TextEncoder(), dec = new TextDecoder();
  const b64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf)));
  const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  const utf8ToB64 = (s) => { const bytes = enc.encode(s); let bin = ''; for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000)); return btoa(bin); };
  const b64ToUtf8 = (s) => dec.decode(unb64(s.replace(/\s+/g, '')));

  function toast(msg) {
    let t = document.querySelector('.toast');
    if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(t._h);
    t._h = setTimeout(() => t.classList.remove('show'), 3000);
  }

  // ---------- encrypted storage ----------
  const readStore = () => { try { return JSON.parse(localStorage.getItem(STORE_KEY) || 'null'); } catch (e) { return null; } };
  async function deriveKey(passphrase, salt, rounds) {
    const base = await crypto.subtle.importKey('raw', enc.encode(passphrase), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: rounds, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  }
  async function saveToken(plain, passphrase, meta) {
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const key = await deriveKey(passphrase, salt, PBKDF2_ROUNDS);
    const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(plain));
    localStorage.setItem(STORE_KEY, JSON.stringify({ v: 1, rounds: PBKDF2_ROUNDS, salt: b64(salt), iv: b64(iv), ct: b64(ct), ...meta }));
    localStorage.setItem(AUTHOR_KEY, '1');
  }
  async function openToken(passphrase) {
    const s = readStore();
    if (!s) throw new Error('No token is set up on this device.');
    const key = await deriveKey(passphrase, unb64(s.salt), s.rounds || PBKDF2_ROUNDS);
    try { return dec.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(s.iv) }, key, unb64(s.ct))); } catch (e) { throw new Error('Wrong passphrase.'); }
  }
  const updateStoreMeta = (meta) => { const s = readStore(); if (s) localStorage.setItem(STORE_KEY, JSON.stringify({ ...s, ...meta })); };

  // ---------- GitHub API (the token goes only into the Authorization header) ----------
  async function gh(t, method, url, body) {
    let res;
    try {
      res = await fetch(API + url, {
        method,
        headers: { Accept: 'application/vnd.github+json', Authorization: `Bearer ${t}`, 'X-GitHub-Api-Version': '2022-11-28', ...(body ? { 'Content-Type': 'application/json' } : {}) },
        body: body ? JSON.stringify(body) : undefined,
        cache: 'no-store',
        referrerPolicy: 'no-referrer',
      });
    } catch (e) { throw new Error('Could not reach GitHub. Check the internet connection.'); }
    const exp = res.headers.get('github-authentication-token-expiration');
    if (exp) {
      // e.g. "2026-12-31 00:00:00 UTC" or "2026-12-31 05:30:00 +0530"
      const d = new Date(exp.trim().replace(/ UTC$/, 'Z').replace(/ ([+-])(\d{2})(\d{2})$/, '$1$2:$3').replace(' ', 'T'));
      if (!isNaN(d)) { seenExpiry = d.toISOString(); updateStoreMeta({ expires: seenExpiry }); }
    }
    let data = null;
    try { data = await res.json(); } catch (e) { /* empty body */ }
    if (!res.ok) {
      const why = { 401: 'GitHub did not accept the token (expired or revoked?).', 403: 'The token is not allowed to do this (check its repository access and Contents: read and write).', 404: 'Not found, or the token has no access to this repository.', 409: 'The file changed on GitHub meanwhile.', 422: 'GitHub refused the change.' }[res.status] || `GitHub error ${res.status}.`;
      const err = new Error(`${why}${data && data.message ? ` (${String(data.message).slice(0, 120)})` : ''}`);
      err.status = res.status;
      throw err;
    }
    return data;
  }
  const repos = () => [...new Set([M.site.repo, ...(M.site.adminRepos || [])])].filter(Boolean);

  // ---------- auto-lock ----------
  ['pointerdown', 'keydown', 'scroll', 'touchstart'].forEach((ev) => addEventListener(ev, () => { lastActive = Date.now(); }, { passive: true }));
  setInterval(() => { if (token && Date.now() - lastActive > IDLE_MS) lock('Locked after 15 minutes without activity.'); }, 15000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && token && Date.now() - lastActive > IDLE_MS) lock('Locked after 15 minutes without activity.'); });
  function lock(msg) {
    token = null;
    render();
    if (msg) toast(msg);
  }
  lockBtn.addEventListener('click', () => lock('Locked.'));

  // ---------- note pages ask this tab to change a status ----------
  const channel = 'BroadcastChannel' in window ? new BroadcastChannel('sutra-admin') : null;
  if (channel) {
    channel.onmessage = async (ev) => {
      const m = ev.data || {};
      if (!M || m.repo !== M.site.repo) return; // the other site's admin tab answers its own pages
      if (m.type === 'ping') { channel.postMessage({ type: 'pong', repo: M.site.repo, unlocked: !!token }); return; }
      if (m.type === 'create-issue') {
        const reply = (x) => channel.postMessage({ type: 'result', reqId: m.reqId, repo: M.site.repo, ...x });
        if (!token) return reply({ ok: false, locked: true, error: 'The admin page is locked. Unlock it, then press Send again.' });
        try { reply({ ok: true, ...(await createReviewIssue(m)) }); } catch (e) { reply({ ok: false, error: e.message }); }
        return;
      }
      if (m.type !== 'set-status' && m.type !== 'set-status-bulk') return;
      const reply = (x) => channel.postMessage({ type: 'result', reqId: m.reqId, repo: M.site.repo, ...x });
      if (!token) return reply({ ok: false, locked: true, error: 'The admin page is locked. Unlock it, then tap again.' });
      const ids = m.type === 'set-status' ? [m.id] : Array.isArray(m.ids) ? m.ids : [];
      try {
        const r = await setStatusMany(ids, String(m.to), m.type === 'set-status' ? 'note page' : String(m.via || 'list page'));
        reply({ ok: true, status: m.type === 'set-status' ? statusOf(String(m.id)) : undefined, done: r.done, skipped: r.skipped });
      } catch (e) { reply({ ok: false, error: e.message }); }
    };
  }

  // ---------- status changes: ONE commit for one or many notes (Git Data API) ----------
  // Each file changes only its "status:" line. Notes already in the target status are skipped.
  const statusOf = (id) => asStatus(changed[id] || M.notes[id].status);
  function plan(ids, to) {
    const move = MOVES[to];
    if (!move) throw new Error(`"${to}" is not a status this page can set.`);
    const unknown = ids.filter((id) => !M.notes[id]);
    if (unknown.length) throw new Error(`Unknown note "${unknown[0]}".`);
    return { move, todo: ids.filter((id) => move.from.includes(statusOf(id))), skipped: ids.filter((id) => !move.from.includes(statusOf(id))) };
  }
  async function setStatusMany(idsIn, to, via) {
    const ids = [...new Set(idsIn.map(String))];
    if (!ids.length) throw new Error('No notes chosen.');
    if (ids.length > MAX_BULK) throw new Error(`At most ${MAX_BULK} notes at a time.`);
    const { move, todo, skipped } = plan(ids, to);
    if (!todo.length) return { done: [], skipped, to };
    const repo = M.site.repo, branch = M.site.branch || 'main';
    for (let attempt = 0; attempt < 2; attempt++) {
      const ref = await gh(token, 'GET', `/repos/${repo}/git/ref/heads/${encodeURIComponent(branch)}`);
      const head = ref.object.sha;
      const base = await gh(token, 'GET', `/repos/${repo}/git/commits/${head}`);
      const entries = [], done = [], froms = {};
      for (const id of todo) {
        const n = M.notes[id];
        const path = n.path.split('/').map(encodeURIComponent).join('/');
        const file = await gh(token, 'GET', `/repos/${repo}/contents/${path}?ref=${head}`);
        const text = b64ToUtf8(file.content);
        const fm = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
        if (!fm) throw new Error(`${n.path} has no front matter.`);
        const line = fm[1].match(/^status:[ \t]*([A-Za-z]+)[ \t]*(#.*)?$/m);
        if (!line) throw new Error(`${n.path} has no "status:" line.`);
        const now = asStatus(line[1]);
        if (now === to) { changed[id] = to; continue; }        // already there on GitHub
        if (!move.from.includes(now)) throw new Error(`${n.title} is ${line[1]} on GitHub; reload the dashboard.`);
        const newFm = fm[1].replace(line[0], `status: ${to}${line[2] ? ' ' + line[2] : ''}`);
        entries.push({ path: n.path, mode: '100644', type: 'blob', content: text.slice(0, fm.index) + fm[0].replace(fm[1], newFm) + text.slice(fm.index + fm[0].length) });
        done.push(id); froms[id] = line[1];
      }
      if (!entries.length) return { done: [], skipped, to };
      const tree = await gh(token, 'POST', `/repos/${repo}/git/trees`, { base_tree: base.tree.sha, tree: entries });
      const message = done.length === 1
        ? `${done[0]}: status ${froms[done[0]]} → ${to} (author tools)`
        : `${to === 'reviewed' ? 'Mark' : 'Set'} ${done.length} notes ${to === 'reviewed' ? 'reviewed' : 'back to draft'} (author tools)\n\n${done.map((id) => `- ${id}`).join('\n')}`;
      const commit = await gh(token, 'POST', `/repos/${repo}/git/commits`, { message, tree: tree.sha, parents: [head] });
      try {
        await gh(token, 'PATCH', `/repos/${repo}/git/refs/heads/${encodeURIComponent(branch)}`, { sha: commit.sha, force: false });
      } catch (e) {
        if ((e.status === 422 || e.status === 409) && attempt === 0) continue; // someone pushed meanwhile: start again once
        throw e;
      }
      done.forEach((id) => { changed[id] = to; });
      log.unshift({ at: new Date(), ids: done, to, via });
      renderDashboard();
      return { done, skipped, to };
    }
    throw new Error('The branch kept changing on GitHub; try again.');
  }

  // ---------- review form → GitHub issue (plan 8.0, decision 64) ----------
  // Labelled "improvement" and the note's subject ID; the subject or class-notes chat reads them.
  const REVIEW_KINDS = { liked: 'Liked', unclear: 'Not clear', suggestion: 'Suggestion' };
  const labelsMade = new Set();
  async function ensureLabel(repo, name, color) {
    if (labelsMade.has(repo + '/' + name)) return;
    try { await gh(token, 'GET', `/repos/${repo}/labels/${encodeURIComponent(name)}`); } catch (e) {
      if (e.status !== 404) throw e;
      try { await gh(token, 'POST', `/repos/${repo}/labels`, { name, color }); } catch (e2) { if (e2.status !== 422) throw e2; } // 422: made meanwhile
    }
    labelsMade.add(repo + '/' + name);
  }
  async function createReviewIssue(m) {
    const n = M.notes[String(m.id)];
    if (!n) throw new Error(`Unknown note "${m.id}".`);
    const kind = REVIEW_KINDS[m.kind];
    if (!kind) throw new Error('Choose Liked, Not clear or Suggestion.');
    const text = String(m.text || '').trim().slice(0, 4000);
    if (m.kind !== 'liked' && !text) throw new Error('Write what is not clear or what to change.');
    const heading = String(m.heading || '').slice(0, 200);
    const repo = M.site.repo;
    const url = new URL(`note.html?id=${encodeURIComponent(m.id)}${m.anchor ? '#' + encodeURIComponent(m.anchor) : ''}`, location.href).href;
    await ensureLabel(repo, 'improvement', '0e8a16');
    await ensureLabel(repo, n.subject, 'c5def5');
    const issue = await gh(token, 'POST', `/repos/${repo}/issues`, {
      title: `${kind}: ${n.title}${heading ? ` › ${heading}` : ''}`.slice(0, 250),
      body: `**${kind}** · [${n.title}](${url})${heading ? ` › ${heading}` : ''}\n\nFile: \`${n.path}\`${m.line ? ` (line ${Number(m.line)})` : ''}\n\n${text ? text.split('\n').map((l) => `> ${l}`).join('\n') : '_(no comment)_'}\n\n_Sent from the review form (author tools)._`,
      labels: ['improvement', n.subject],
    });
    log.unshift({ at: new Date(), ids: [String(m.id)], to: `issue #${issue.number} (${kind})`, via: 'review form' });
    renderDashboard();
    return { number: issue.number };
  }

  // ---------- screens ----------
  function render() {
    const s = readStore();
    lockBtn.hidden = !token;
    stateEl.innerHTML = token ? `${icon('lock-open')}Unlocked` : s ? `${icon('lock')}Locked` : '';
    if (!s) return renderSetup();
    if (!token) return renderUnlock(s);
    renderDashboard();
  }

  function expiryLine(s) {
    if (!s || !s.expires) return '';
    const days = Math.floor((new Date(s.expires) - Date.now()) / 86400000);
    if (days < 0) return `<p class="admin-warn">${icon('triangle-alert')}The token expired on ${esc(new Date(s.expires).toDateString())}. Make a new one on GitHub, then use <b>Replace token</b>.</p>`;
    return `<p class="${days <= EXPIRY_WARN_DAYS ? 'admin-warn' : 'admin-info'}">${icon(days <= EXPIRY_WARN_DAYS ? 'triangle-alert' : 'info')}Token expires in ${days} day${days === 1 ? '' : 's'} (${esc(new Date(s.expires).toDateString())}).</p>`;
  }

  function renderSetup() {
    app.innerHTML = `
      <section class="admin-card">
        <h1>${icon('key-round')}Set up author tools on this device</h1>
        <p>Paste a <b>fine-grained GitHub token</b> with access to <b>${repos().map(esc).join('</b> and <b>')}</b> only,
          permissions <b>Contents: read and write</b> and <b>Issues: read and write</b> (for the review form), and an expiry date (never "no expiration").
          It is checked with GitHub, then stored on this device <b>encrypted with your passphrase</b>. You type only the passphrase after this.</p>
        <details class="admin-help"><summary>How to make the token</summary>
          <ol><li>GitHub → Settings → Developer settings → Personal access tokens → <b>Fine-grained tokens</b> → Generate new token.</li>
          <li>Expiration: the end of the semester. Repository access: <b>Only select repositories</b> → ai-ds-notes and class-notes.</li>
          <li>Permissions → Repository permissions → <b>Contents: Read and write</b> and <b>Issues: Read and write</b>. Nothing else.</li>
          <li>Generate, copy it, paste it below. Don't save it anywhere else.</li></ol></details>
        <form id="setupForm" class="admin-form" autocomplete="off">
          <label>Token<input type="password" name="token" required autocomplete="off" spellcheck="false" placeholder="github_pat_…"></label>
          <label>Passphrase (at least 10 characters)<input type="password" name="pass" required minlength="10" autocomplete="new-password"></label>
          <label>Passphrase again<input type="password" name="pass2" required minlength="10" autocomplete="new-password"></label>
          <button type="submit" class="btn btn-accent">${icon('lock')}Check and save</button>
          <p class="admin-msg" aria-live="polite"></p>
        </form>
      </section>`;
    const f = document.getElementById('setupForm');
    f.addEventListener('submit', async (e) => {
      e.preventDefault();
      const msg = f.querySelector('.admin-msg');
      const t = f.token.value.trim(), p = f.pass.value, p2 = f.pass2.value;
      f.token.value = ''; f.pass.value = ''; f.pass2.value = '';
      if (p !== p2) { msg.textContent = 'The two passphrases differ.'; return; }
      if (!/^(github_pat_|ghp_)[A-Za-z0-9_]{20,}$/.test(t)) { msg.textContent = 'That does not look like a GitHub token.'; return; }
      msg.textContent = 'Checking the token with GitHub…';
      try {
        for (const r of repos()) {
          const info = await gh(t, 'GET', `/repos/${r}`);
          if (info.permissions && !info.permissions.push) throw new Error(`The token cannot write to ${r}: give it Contents: read and write.`);
        }
        const user = await gh(t, 'GET', '/user').catch(() => null);
        await saveToken(t, p, { login: user ? user.login : '', expires: seenExpiry });
        token = t;
        lastActive = Date.now();
        toast('Saved and unlocked.');
        render();
      } catch (err) { msg.textContent = err.message; }
    });
  }

  function renderUnlock(s) {
    app.innerHTML = `
      <section class="admin-card admin-narrow">
        <h1>${icon('lock')}Unlock author tools</h1>
        ${expiryLine(s)}
        <form id="unlockForm" class="admin-form" autocomplete="off">
          <label>Passphrase<input type="password" name="pass" required autocomplete="current-password" autofocus></label>
          <button type="submit" class="btn btn-accent">${icon('lock-open')}Unlock</button>
          <p class="admin-msg" aria-live="polite"></p>
        </form>
        <p class="admin-small">Locks again after 15 minutes without activity. Keep this tab open: the status buttons on note pages work through it.</p>
        <p class="admin-small"><button type="button" class="linklike" id="forgetBtn">Remove the token from this device</button></p>
      </section>`;
    const f = document.getElementById('unlockForm');
    f.addEventListener('submit', async (e) => {
      e.preventDefault();
      const msg = f.querySelector('.admin-msg');
      const p = f.pass.value; f.pass.value = '';
      msg.textContent = 'Unlocking…';
      try { token = await openToken(p); lastActive = Date.now(); render(); } catch (err) { msg.textContent = err.message; }
    });
    document.getElementById('forgetBtn').addEventListener('click', () => {
      if (!confirm('Remove the encrypted token from this device? You will need to paste a token again. (To stop the token working everywhere, revoke it on GitHub.)')) return;
      localStorage.removeItem(STORE_KEY);
      token = null; render();
    });
  }

  function renderDashboard() {
    if (!token) return;
    const s = readStore();
    const notes = Object.entries(M.notes).map(([id, n]) => ({ id, ...n, status: statusOf(id) }));
    const subjects = [...new Set(notes.map((n) => n.subject))].sort();
    const units = [...new Set(notes.map((n) => n.unit).filter((u) => u != null))].sort((a, b) => a - b);
    const types = [...new Set(notes.map((n) => n.type))].sort();
    const title = (id) => (M.subjectTitles || {})[id] || id;
    const shown = notes.filter((n) => (!ui.status || n.status === ui.status) && (!ui.subject || n.subject === ui.subject)
      && (!ui.unit || String(n.unit) === ui.unit) && (!ui.type || n.type === ui.type)
      && (!ui.q || `${n.title} ${n.id}`.toLowerCase().includes(ui.q.toLowerCase())))
      .sort((a, b) => title(a.subject).localeCompare(title(b.subject)) || (a.unit ?? 99) - (b.unit ?? 99) || (a.type === 'practical') - (b.type === 'practical') || a.title.localeCompare(b.title));
    const count = (st) => notes.filter((n) => n.status === st).length;
    const opt = (v, label, cur) => `<option value="${esc(v)}"${String(cur) === String(v) ? ' selected' : ''}>${esc(label)}</option>`;
    const actions = (n) => Object.entries(MOVES).filter(([, mv]) => mv.from.includes(n.status))
      .map(([to, mv]) => `<button type="button" class="btn btn-small" data-id="${esc(n.id)}" data-to="${to}">${icon(mv.icon)}${mv.label}</button>`).join('');
    [...picked].forEach((id) => { if (!M.notes[id]) picked.delete(id); });
    const nFor = (to) => [...picked].filter((id) => MOVES[to].from.includes(statusOf(id))).length;
    const allShown = shown.length && shown.every((n) => picked.has(n.id));
    const someShown = shown.some((n) => picked.has(n.id));
    app.innerHTML = `
      <section class="admin-wide">
        <div class="admin-top">
          <h1>${icon('layout-dashboard')}Status dashboard <span class="admin-repo">${esc(M.site.repo)}</span></h1>
          ${expiryLine(s)}
        </div>
        <div class="admin-counts">${STATUSES.map((st) => `<button type="button" class="count-chip status-${st}${ui.status === st ? ' is-on' : ''}" data-status="${st}"><b>${count(st)}</b> ${st}</button>`).join('')}
          <span class="admin-total">${notes.length} notes</span></div>
        <div class="admin-filters">
          <label>Status<select data-f="status">${opt('', 'All', ui.status)}${STATUSES.map((x) => opt(x, x, ui.status)).join('')}</select></label>
          <label>Subject<select data-f="subject">${opt('', 'All', ui.subject)}${subjects.map((x) => opt(x, title(x), ui.subject)).join('')}</select></label>
          <label>Unit<select data-f="unit">${opt('', 'All', ui.unit)}${units.map((x) => opt(x, x === 0 ? 'Intro' : `Unit ${x}`, ui.unit)).join('')}</select></label>
          <label>Type<select data-f="type">${opt('', 'All', ui.type)}${types.map((x) => opt(x, x, ui.type)).join('')}</select></label>
          <label class="grow">Search<input type="search" data-f="q" value="${esc(ui.q)}" placeholder="Title or ID"></label>
        </div>
        <div class="bulk-bar"><span>${picked.size} selected</span>
          ${Object.entries(MOVES).map(([to, mv]) => `<button type="button" class="btn" data-bulk="${to}"${nFor(to) ? '' : ' disabled'}>${icon(mv.icon)}${mv.label} (${nFor(to)})</button>`).join('')}
          ${picked.size ? '<button type="button" class="linklike" data-act="clear">Clear selection</button>' : ''}</div>
        <div class="table-wrap"><table class="admin-table">
          <thead><tr><th class="sel-col"><input type="checkbox" data-act="all" aria-label="Select all notes shown"${allShown ? ' checked' : ''}${!allShown && someShown ? ' data-mixed' : ''}></th><th>Note</th><th>Subject</th><th>Unit</th><th>Type</th><th>Status</th><th>Change</th></tr></thead>
          <tbody>${shown.map((n) => `<tr data-row="${esc(n.id)}">
            <td class="sel-col"><input type="checkbox" data-pick="${esc(n.id)}" aria-label="Select ${esc(n.title)}"${picked.has(n.id) ? ' checked' : ''}></td>
            <td><a href="note.html?id=${encodeURIComponent(n.id)}" target="_blank" rel="noopener">${esc(n.title)}</a><div class="admin-id">${esc(n.id)}</div></td>
            <td>${esc(title(n.subject))}</td><td>${n.unit ?? ''}</td><td>${esc(n.type)}${n.practical ? ` ${n.practical}` : ''}</td>
            <td><span class="author-status status-${esc(n.status)}">${esc(n.status)}</span>${changed[n.id] ? '<div class="admin-id">changed; site rebuilds in a minute or two</div>' : ''}</td>
            <td class="admin-actions">${actions(n)}</td></tr>`).join('') || '<tr><td colspan="7" class="empty">No notes match.</td></tr>'}</tbody>
        </table></div>
        ${log.length ? `<details class="admin-log" open><summary>Changes made in this tab (${log.length})</summary><ul>${log.map((l) =>
          `<li>${esc(l.at.toLocaleTimeString())} · ${l.ids.length === 1 ? esc(M.notes[l.ids[0]].title) : `${l.ids.length} notes`} → ${esc(l.to)} <span class="admin-id">(${esc(l.via)}; one commit)</span></li>`).join('')}</ul></details>` : ''}
        <p class="admin-small"><button type="button" class="linklike" id="replaceBtn">Replace token</button> · signed in to GitHub as ${esc(s && s.login ? s.login : 'unknown')}</p>
      </section>`;
    app.querySelectorAll('[data-f]').forEach((el) => el.addEventListener(el.tagName === 'INPUT' ? 'input' : 'change', () => {
      ui[el.dataset.f] = el.value;
      const pos = el.tagName === 'INPUT' ? el.selectionStart : null;
      renderDashboard();
      if (pos != null) { const again = app.querySelector(`[data-f="${el.dataset.f}"]`); again.focus(); again.setSelectionRange(pos, pos); }
    }));
    app.querySelectorAll('[data-status]').forEach((b) => b.addEventListener('click', () => { ui.status = ui.status === b.dataset.status ? '' : b.dataset.status; renderDashboard(); }));
    app.querySelectorAll('[data-to]').forEach((b) => b.addEventListener('click', async () => {
      b.disabled = true;
      try { await setStatusMany([b.dataset.id], b.dataset.to, 'dashboard'); toast(`${M.notes[b.dataset.id].title}: ${b.dataset.to}`); } catch (e) { b.disabled = false; toast(e.message); }
    }));
    const mixed = app.querySelector('[data-act="all"][data-mixed]');
    if (mixed) mixed.indeterminate = true;
    app.querySelector('[data-act="all"]').addEventListener('change', (e) => { shown.forEach((n) => (e.target.checked ? picked.add(n.id) : picked.delete(n.id))); renderDashboard(); });
    app.querySelectorAll('[data-pick]').forEach((c) => c.addEventListener('change', () => { if (c.checked) picked.add(c.dataset.pick); else picked.delete(c.dataset.pick); renderDashboard(); }));
    const clr = app.querySelector('[data-act="clear"]');
    if (clr) clr.addEventListener('click', () => { picked.clear(); renderDashboard(); });
    app.querySelectorAll('[data-bulk]').forEach((b) => b.addEventListener('click', async () => {
      const to = b.dataset.bulk, ids = [...picked].filter((id) => MOVES[to].from.includes(statusOf(id)));
      if (!ids.length) return;
      if (!confirm(`${MOVES[to].label}: ${ids.length} note${ids.length === 1 ? '' : 's'}? This makes one commit.`)) return;
      app.querySelectorAll('[data-bulk]').forEach((x) => { x.disabled = true; });
      try {
        const r = await setStatusMany(ids, to, 'dashboard');
        r.done.forEach((id) => picked.delete(id));
        toast(`${r.done.length} note${r.done.length === 1 ? '' : 's'} now ${to}, in one commit.`);
        renderDashboard();
      } catch (e) { toast(e.message); renderDashboard(); }
    }));
    document.getElementById('replaceBtn').addEventListener('click', () => {
      if (!confirm('Replace the stored token with a new one?')) return;
      localStorage.removeItem(STORE_KEY); token = null; render();
    });
  }

  fetch('data/manifest.json', { cache: 'no-store' }).then((r) => r.json()).then((m) => {
    M = m;
    document.getElementById('brand').textContent = `${M.site.title} · Admin`;
    render();
  }).catch(() => { app.innerHTML = '<p class="notice">Could not load the site data.</p>'; });
})();

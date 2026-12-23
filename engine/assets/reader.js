/* ==========================================================================
   Notes reader (NOTES_PROJECT_PLAN.md Phase 1). One shared engine for every
   page, in the style of the UGC NET player: each page has
   <body data-page="home|path|note">, reads data/manifest.json (written by
   scripts/build.mjs), and renders.

   Note pages fetch the note's Markdown and render the Section 8.5 syntax:
   Obsidian callouts, [!quiz] with a collapsed [!answer], $maths$ (KaTeX),
   ```mermaid diagrams, highlighted code, ```output blocks, [[wikilinks]],
   and " :: " flashcards. Libraries load only when a note needs them.
   ========================================================================== */
(function () {
  'use strict';

  const CDN = 'https://cdnjs.cloudflare.com/ajax/libs/';
  const LIBS = {
    marked: CDN + 'marked/11.1.1/marked.min.js',
    katex: CDN + 'KaTeX/0.16.9/katex.min.js',
    katexCss: CDN + 'KaTeX/0.16.9/katex.min.css',
    mermaid: CDN + 'mermaid/10.9.1/mermaid.min.js',
    hljs: CDN + 'highlight.js/11.9.0/highlight.min.js',
    qrcode: CDN + 'qrcodejs/1.0.0/qrcode.min.js',
  };
  const SETTINGS_KEY = 'notes_reader_settings_v1';

  const app = document.getElementById('app');
  const page = document.body.dataset.page;
  const params = new URLSearchParams(location.search);
  let M = null; // manifest

  // ---------------- small helpers ----------------

  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = (s) => String(s).toLowerCase().replace(/\(.*?\)/g, '').replace(/\s+/g, ' ').trim();

  function icon(name, cls) {
    const body = (window.ICONS || {})[name];
    if (!body) return '';
    return `<svg class="icon${cls ? ' ' + cls : ''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
  }

  const loaded = {};
  function loadScript(src) {
    return loaded[src] || (loaded[src] = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = src; s.onload = resolve; s.onerror = () => reject(new Error('Could not load ' + src));
      document.head.appendChild(s);
    }));
  }
  function loadCss(href) {
    if (loaded[href]) return;
    loaded[href] = true;
    const l = document.createElement('link');
    l.rel = 'stylesheet'; l.href = href;
    document.head.appendChild(l);
  }

  function slugify(text) {
    return String(text).toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9\s-]/g, '')
      .trim().replace(/[\s-]+/g, '-') || 'section';
  }

  function toast(msg) {
    let t = document.querySelector('.toast');
    if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(t._h);
    t._h = setTimeout(() => t.classList.remove('show'), 2200);
  }

  function notice(html) { app.innerHTML = `<div class="notice">${html}</div>`; }

  const isTouch = () => window.matchMedia && matchMedia('(pointer: coarse)').matches;

  async function shareLink(url, title) {
    if (navigator.share && isTouch()) {
      try { await navigator.share({ title, url }); return; } catch (e) { if (e && e.name === 'AbortError') return; }
    }
    try { await navigator.clipboard.writeText(url); toast('Link copied'); }
    catch (e) { window.prompt('Copy this link:', url); }
  }

  // ---------------- reader settings (Section 12: dark mode, font size, width) ----------------

  function getSettings() {
    try { return JSON.parse(localStorage.getItem(SETTINGS_KEY)) || {}; } catch (e) { return {}; }
  }
  function applySettings(s) {
    const d = document.documentElement;
    if (s.theme && s.theme !== 'auto') d.setAttribute('data-theme', s.theme); else d.removeAttribute('data-theme');
    if (s.font && s.font !== 'm') d.setAttribute('data-font', s.font); else d.removeAttribute('data-font');
    if (s.width && s.width !== 'normal') d.setAttribute('data-width', s.width); else d.removeAttribute('data-width');
  }
  function saveSettings(s) {
    try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(s)); } catch (e) { /* private mode: settings last this visit only */ }
    applySettings(s);
  }
  function isDark() {
    const t = document.documentElement.getAttribute('data-theme');
    if (t) return t === 'dark';
    return window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches;
  }

  function setupSettings() {
    const btn = document.getElementById('settingsBtn');
    if (!btn) return;
    btn.innerHTML = icon('sliders-horizontal');
    const panel = document.createElement('div');
    panel.className = 'settings-panel';
    panel.hidden = true;
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', 'Reader settings');
    const groups = [
      ['theme', 'Theme', [['auto', icon('monitor') + 'Auto'], ['light', icon('sun') + 'Light'], ['dark', icon('moon') + 'Dark']], 'auto'],
      ['font', 'Text size', [['s', 'S'], ['m', 'M'], ['l', 'L'], ['xl', 'XL']], 'm'],
      ['width', 'Reading width', [['narrow', 'Narrow'], ['normal', 'Normal'], ['wide', 'Wide']], 'normal'],
    ];
    panel.innerHTML = groups.map(([key, label, opts]) => `
      <div class="set-group"><div class="set-label">${label}</div>
        <div class="segmented" data-key="${key}">${opts.map(([v, t]) => `<button type="button" data-value="${v}">${t}</button>`).join('')}</div>
      </div>`).join('');
    document.body.appendChild(panel);

    const refresh = () => {
      const s = getSettings();
      groups.forEach(([key, , , def]) => {
        panel.querySelectorAll(`[data-key="${key}"] button`).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.value === (s[key] || def))));
      });
    };
    panel.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-value]');
      if (!b) return;
      const s = getSettings();
      const key = b.parentElement.dataset.key;
      const wasDark = isDark();
      s[key] = b.dataset.value;
      saveSettings(s);
      refresh();
      if (key === 'theme' && wasDark !== isDark()) document.dispatchEvent(new Event('themechange'));
    });
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      panel.hidden = !panel.hidden;
      btn.setAttribute('aria-expanded', String(!panel.hidden));
      if (!panel.hidden) refresh();
    });
    document.addEventListener('click', (e) => { if (!panel.hidden && !panel.contains(e.target)) { panel.hidden = true; btn.setAttribute('aria-expanded', 'false'); } });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') panel.hidden = true; });
    if (window.matchMedia) {
      matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
        if (!document.documentElement.getAttribute('data-theme')) document.dispatchEvent(new Event('themechange'));
      });
    }
  }

  // ---------------- manifest lookups ----------------

  const written = (id) => !!(M && M.notes[id]);
  const plannedNote = (id) => M && M.planned[id];
  const titleOf = (id) => (M.notes[id] || M.planned[id] || {}).title || id;
  const subjectTitle = (id) => (M.subjectTitles || {})[id] || id;
  const courseOf = (id) => M.courses.find((c) => c.id === id);
  const subjectOf = (id) => M.subjects.find((s) => s.id === id);

  function noteHref(id, course) {
    return 'note.html?id=' + encodeURIComponent(id) + (course ? '&course=' + encodeURIComponent(course) : '');
  }
  // A link to a note: clickable if written, greyed if planned.
  function noteLink(id, text, course) {
    const label = esc(text || titleOf(id));
    if (written(id)) return `<a class="wikilink" href="${noteHref(id, course)}">${label}</a>`;
    if (plannedNote(id)) return `<span class="wikilink planned" title="Planned: not written yet">${label}</span>`;
    return `<span class="wikilink missing" title="Unknown note">${label}</span>`;
  }
  const fmtDate = (iso) => (iso ? new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '');

  function badges(n) {
    let b = '';
    if (n.status === 'draft') b += `<span class="badge badge-draft" title="Draft: not yet reviewed by the author">Draft</span>`;
    if ((n.tags || []).includes('interview')) b += `<span class="badge badge-interview">${icon('briefcase')}Interview</span>`;
    return b;
  }

  async function loadManifest() {
    const r = await fetch('data/manifest.json', { cache: 'no-cache' });
    if (!r.ok) throw new Error('manifest');
    M = await r.json();
    const brand = document.querySelector('.brand');
    if (brand) brand.innerHTML = `${esc(M.site.title)}<small>${esc(M.site.tagline)}</small>`;
  }

  // ---------------- home page ----------------

  function countWritten(ids) { return ids.filter(written).length; }

  function renderHome() {
    document.title = M.site.title;
    // all seven paths in plan order (Section 6); written path files first in that order, any extra after
    const listed = (M.site.pathList || []).map((p) => M.courses.find((c) => c.id === p.id) || p);
    const extra = M.courses.filter((c) => !listed.includes(c));
    const courseCards = [...listed, ...extra].map((c) => {
      if (!c.stages) {
        return `<div class="card path-card is-coming" aria-disabled="true">
        <div class="card-icon">${icon('route')}</div>
        <div class="card-body"><div class="card-title">${esc(c.title)}</div>
          <div class="card-text">This path is being written.</div>
          <div class="card-meta">Coming soon</div></div></div>`;
      }
      const ids = c.stages.flatMap((s) => s.items);
      const done = countWritten(ids);
      return `<a class="card path-card" href="path.html?course=${encodeURIComponent(c.id)}">
        <div class="card-icon">${icon('route')}</div>
        <div class="card-body"><div class="card-title">${esc(c.title)}</div>
          <div class="card-text">${esc(c.summary)}</div>
          <div class="bar" aria-hidden="true"><span style="width:${ids.length ? Math.round((done / ids.length) * 100) : 0}%"></span></div>
          <div class="card-meta">${c.stages.length} stages · ${done} of ${ids.length} notes written</div></div></a>`;
    }).join('');
    const subjectCards = M.subjects.map((s) => `<a class="card" href="path.html?subject=${encodeURIComponent(s.id)}">
        <div class="card-icon">${icon('library')}</div>
        <div class="card-body"><div class="card-title">${esc(s.title)}</div>
          ${s.about ? `<div class="card-text">${esc(s.about)}</div>` : ''}
          <div class="card-meta">${countWritten(s.order)} of ${s.order.length} notes written</div></div></a>`).join('');
    app.innerHTML = `
      <section class="home-hero"><h1>${esc(M.site.title)}</h1><p class="sub">${esc(M.site.tagline)}</p></section>
      ${M.site.careerPaths === false ? '' : `<section class="home-block home-paths"><h2>${icon('route')} Choose your career path</h2>
        <p class="lead">Pick the job you want. Each path shows what to learn, stage by stage, and which of your college semesters covers it.</p>
        <div class="card-grid">${courseCards || '<p class="empty">Career paths will appear here soon.</p>'}</div></section>`}
      <section class="home-block"><h2>${icon('library')} Subjects</h2>
        <div class="card-grid">${subjectCards || '<p class="empty">Subjects will appear here soon.</p>'}</div></section>
      ${(M.syllabi || []).length ? `<section class="home-block"><h2>${icon('clipboard-list')} By syllabus</h2>
        <p class="sub">Every note for one university course, from all subjects, unit by unit.</p>
        <div class="card-grid">${M.syllabi.map((y) => {
          const count = y.units.reduce((a, u) => a + u.items.length, 0);
          return `<a class="card" href="syllabus.html?code=${encodeURIComponent(y.code)}"><div class="card-icon">${icon('clipboard-list')}</div>
            <div class="card-body"><div class="card-kicker">${esc(y.code)}</div><div class="card-title">${esc(y.title)}</div>
            ${y.programme ? `<div class="card-text">${esc(y.programme)}</div>` : ''}<div class="card-meta">${count} note${count === 1 ? '' : 's'}</div></div></a>`;
        }).join('')}</div></section>` : ''}`;
  }

  // ---------------- subject / course page ----------------

  function itemRow(id, i, course, selectable, note) {
    const n = M.notes[id];
    const meta = n ? `<span class="row-meta">${n.time ? icon('clock') + esc(n.time) : ''}${badges(n)}</span>`
      : `<span class="row-meta"><span class="badge badge-planned">Planned</span></span>`;
    const tick = selectable && n ? `<input type="checkbox" class="sel-note" value="${esc(id)}" aria-label="Select ${esc(n.title)} for printing">`
      : (selectable ? '<span class="sel-gap"></span>' : '');
    const pr = n && n.practical ? `<span class="pr-num" title="Practical number in the syllabus">Practical ${n.practical}</span>` : '';
    return `<li class="row${n ? '' : ' is-planned'}">${tick}<span class="row-num">${i + 1}</span>
      <span class="row-title">${pr}${noteLink(id, null, course)}${note ? `<span class="row-note">${esc(note)}</span>` : ''}</span>${meta}</li>`;
  }

  // The subject's intro note (plan 8.6), shown first as a "Start here" card.
  function introCard(id) {
    if (!id) return '';
    const n = M.notes[id];
    if (!n) return `<div class="card intro-card is-planned"><div class="card-icon">${icon('flag')}</div><div class="card-body">
      <div class="card-title">Start here: ${esc(titleOf(id))} <span class="badge badge-planned">Planned</span></div></div></div>`;
    return `<a class="card intro-card" href="${noteHref(id)}"><div class="card-icon">${icon('flag')}</div><div class="card-body">
      <div class="card-kicker">Start here</div><div class="card-title">${esc(n.title)}${badges(n)}</div>
      <div class="card-text">Why this subject matters, where it is used, and a map of the topics.</div></div></a>`;
  }

  function renderPath() {
    const sid = params.get('subject'), cid = params.get('course');
    if (sid) {
      const s = subjectOf(sid);
      if (!s) return notice(`No subject called “${esc(sid)}”. <a href="index.html">Back to home</a>.`);
      document.title = `${s.title} · ${M.site.title}`;
      // Level headings in the subject index (## Basics, ## Design, ...) become groups; numbering runs on.
      // The intro note leads as a "Start here" card instead of a numbered row.
      // A group may have a sub-heading (class notes: "Unit 1 · …" under ## Theory or ## Practicals);
      // the ## heading is then shown once above its sub-groups.
      const groups = (s.groups && s.groups.length ? s.groups : [{ title: null, items: s.order }])
        .map((g) => ({ title: g.title, sub: g.sub || null, items: g.items.filter((x) => x !== s.intro) })).filter((g) => g.items.length);
      const notesText = s.notes || {};
      let n = 0, lastTitle;
      const lists = groups.map((g, gi) => {
        const canTick = g.items.some(written);
        const isPr = norm(g.title || '') === 'practicals';
        const isViva = norm(g.title || '') === 'viva';
        const gIcon = isPr ? icon('flask-conical') : isViva ? icon('mic') : '';
        const tick = (label) => (canTick ? `<input type="checkbox" class="sel-group" aria-label="Select all of ${esc(label)} for printing">` : '');
        let head = '';
        if (g.sub) {
          if (g.title !== lastTitle && g.title) head += `<h2 class="part-title">${gIcon}${esc(g.title)}</h2>`;
          head += `<h3>${tick(g.sub)}${esc(g.sub)}</h3>`;
        } else if (g.title) head = `<h2>${tick(g.title)}${gIcon}${esc(g.title)}</h2>`;
        lastTitle = g.title;
        return `<section class="stage${isPr ? ' stage-practicals' : ''}${isViva ? ' stage-viva' : ''}${g.sub ? ' stage-sub' : ''}" data-group="${gi}">${head}
          <ol class="rows">${g.items.map((id) => itemRow(id, n++, null, true, notesText[id])).join('')}</ol></section>`;
      }).join('');
      const anyWritten = s.order.some((x) => written(x) && x !== s.intro);
      app.innerHTML = `<nav class="crumbs"><a href="index.html">Home</a></nav>
        <h1>${esc(s.title)}</h1>${s.about ? `<p class="sub">${esc(s.about)}</p>` : ''}<p class="sub">${countWritten(s.order)} of ${s.order.length} notes written · recommended reading order</p>
        ${introCard(s.intro)}
        ${anyWritten ? selectionBar() : ''}
        ${lists}
        ${referencesHtml(s)}`;
      setupSelection('subject page');
      return;
    }
    const c = courseOf(cid);
    if (!c) return notice(`No career path called “${esc(cid || '')}”. <a href="index.html">Back to home</a>.`);
    return renderCourse(c);
  }

  // Short Markdown from a path file ("What this job is", milestones, the "Where am I?" table, free
  // resources) rendered with the note renderer, so [[links]], tables and callouts work as in notes.
  async function markdownSnippets(c, parts) {
    try {
      await loadScript(LIBS.marked);
      setupMarked(c.path);
      return parts.map(([md, inline]) => {
        if (!md) return '';
        if (inline) return marked.parseInline(md);
        const div = document.createElement('div');
        div.innerHTML = marked.parse(md);
        convertCallouts(div);
        wrapTables(div);
        return div.innerHTML;
      });
    } catch (e) {
      // offline: show the text without formatting
      return parts.map(([md, inline]) => (md ? (inline ? esc(md) : `<p>${esc(md).replace(/\n{2,}/g, '</p><p>')}</p>`) : ''));
    }
  }

  async function renderCourse(c) {
    document.title = `${c.title} · ${M.site.title}`;
    const ids = c.stages.flatMap((st) => st.items);
    const done = countWritten(ids);
    const [whatIs, whereAmI, resources, ...inline] = await markdownSnippets(c, [
      [c.whatIs, false], [c.whereAmI, false], [c.resources, false],
      ...c.stages.flatMap((st) => [[st.milestone, true], [st.resources, true]]),
    ]);
    const milestones = c.stages.map((_, i) => inline[2 * i]);
    const stageRes = c.stages.map((_, i) => inline[2 * i + 1]);
    const anchor = (t) => 'p-' + slugify(t);
    const jumps = [
      c.whatIs ? ['What this job is', 'p-what'] : null,
      c.whereAmI ? ['Where am I?', 'p-where'] : null,
      ...c.stages.map((st) => [st.title.replace(/^stage\s*(\d+)\s*[·:.-]\s*/i, 'Stage $1: '), anchor(st.title)]),
      c.resources ? ['Free resources', 'p-resources'] : null,
    ].filter(Boolean);
    let n = 0;
    // stages are collapsed: "Stage 1 · Foundations · 12 of 20 written"; click to expand
    const stages = c.stages.map((st, i) => `<details class="stage path-stage" id="${anchor(st.title)}">
        <summary><h2>${esc(st.title)}</h2><span class="stage-count">· ${st.items.length ? `${countWritten(st.items)} of ${st.items.length} written` : 'notes coming'}</span>${icon('chevron-down')}</summary>
        ${st.why ? `<p class="stage-why">${esc(st.why)}</p>` : ''}
        ${!st.items.length ? '<p class="empty">Notes for this stage are coming.</p>'
          : (st.groups && st.groups.length ? st.groups : [{ title: null, items: st.items }]).map((g) =>
            `${g.title ? `<h3 class="path-sub">${esc(g.title)}</h3>` : ''}<ol class="rows">${g.items.map((id) => itemRow(id, n++, c.id)).join('')}</ol>`).join('')}
        ${st.milestone ? `<p class="milestone">${icon('flag')}<span><b>Milestone:</b> ${milestones[i]}</span></p>` : ''}
        ${st.resources ? `<p class="stage-resources">${icon('external-link')}<span><b>Free resources:</b> ${stageRes[i]}</span></p>` : ''}
      </details>`).join('');
    app.innerHTML = `<nav class="crumbs"><a href="index.html">Home</a></nav>
      <p class="card-kicker">Career path</p>
      <h1>${esc(c.title)}</h1><p class="sub">${esc(c.summary)}</p>
      <div class="path-progress" title="${done} of ${ids.length} notes written">
        <div class="bar"><span style="width:${ids.length ? Math.round((done / ids.length) * 100) : 0}%"></span></div>
        <span>${done} of ${ids.length} notes written; greyed notes are planned.</span></div>
      ${jumps.length > 1 ? `<nav class="path-jumps" aria-label="On this page">${jumps.map(([t, a]) => `<a href="#${a}">${esc(t)}</a>`).join('')}</nav>` : ''}
      ${c.whatIs ? `<section class="path-block" id="p-what"><h2>${icon('briefcase')}What this job is</h2><div class="md">${whatIs}</div></section>` : ''}
      ${c.whereAmI ? `<section class="path-block" id="p-where"><h2>${icon('map-pin')}Where am I?</h2><div class="md">${whereAmI}</div></section>` : ''}
      ${c.stages.length ? `<div class="path-stages-head"><h2>${icon('route')}The stages</h2>
        <button type="button" class="btn" id="stagesToggle">Expand all</button></div>` : ''}
      ${stages}
      ${c.resources ? `<section class="path-block" id="p-resources"><h2>${icon('external-link')}Free resources</h2><div class="md">${resources}</div></section>` : ''}`;
    const all = () => [...app.querySelectorAll('details.path-stage')];
    const toggle = document.getElementById('stagesToggle');
    const syncToggle = () => { if (toggle) toggle.textContent = all().every((d) => d.open) ? 'Collapse all' : 'Expand all'; };
    if (toggle) toggle.addEventListener('click', () => { const open = !all().every((d) => d.open); all().forEach((d) => { d.open = open; }); syncToggle(); });
    all().forEach((d) => d.addEventListener('toggle', syncToggle));
    // a jump link or #hash to a stage opens it
    const openHash = () => {
      const el = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
      if (!el) return;
      if (el.tagName === 'DETAILS') el.open = true;
      el.scrollIntoView();
    };
    window.addEventListener('hashchange', openHash);
    app.querySelectorAll('.path-jumps a').forEach((a) => a.addEventListener('click', () => {
      const el = document.getElementById(a.getAttribute('href').slice(1));
      if (el && el.tagName === 'DETAILS') el.open = true;
    }));
    // printing shows every stage
    let wasOpen = null;
    window.addEventListener('beforeprint', () => { wasOpen = all().map((d) => d.open); all().forEach((d) => { d.open = true; }); });
    window.addEventListener('afterprint', () => { if (wasOpen) all().forEach((d, k) => { d.open = wasOpen[k]; }); wasOpen = null; syncToggle(); });
    openHash();
  }

  // References (plan 8.0, decision 66): the notes' front-matter sources, grouped by book, with the
  // topics that use each one. Built by the build script; no Sources section in the notes.
  function referencesHtml(s) {
    const refs = s.references || [];
    if (!refs.length) return '';
    const linkify = (t) => esc(t).replace(/https?:\/\/[^\s,;)]+/g, (u) => `<a href="${u}" target="_blank" rel="noopener">${u}</a>`);
    return `<section class="references" id="references"><h2>${icon('book-open')}References</h2>
      <p class="sub">The books and documents these notes are based on, and the topics that use each one.</p>
      <ul class="ref-books">${refs.map((r) => `<li><span class="ref-book">${linkify(r.book)}</span>
        <ul class="ref-uses">${r.uses.map((u) => `<li><a href="note.html?id=${encodeURIComponent(u.id)}">${esc(u.title)}</a>${u.part ? ` <span class="ref-part">${linkify(u.part)}</span>` : ''}</li>`).join('')}</ul></li>`).join('')}</ul></section>`;
  }

  // The tick-box bar of subject and syllabus pages: Select all, Print selected, and, while the admin
  // page is unlocked, bulk status changes (plan v4.1, decision 56): one confirm, one commit.
  function selectionBar() {
    return `<div class="print-bar"><label class="sel-all"><input type="checkbox" id="selAll" aria-label="Select all notes on this page">Select all</label>
      <span class="print-bar-text">${icon('printer')}Tick notes to print them as one document.</span>
      <span class="bulk-moves" hidden></span>
      <button type="button" class="btn" id="printSelBtn" disabled>${icon('printer')}Print selected</button></div>`;
  }
  const asStatus = (s) => (s === 'published' ? 'reviewed' : s);
  function setupSelection(where) {
    const btn = document.getElementById('printSelBtn');
    if (!btn) return;
    const notes = () => [...app.querySelectorAll('.sel-note')];
    const selAll = document.getElementById('selAll');
    const bulk = app.querySelector('.bulk-moves');
    let adminUnlocked = false;
    const pickedIds = () => [...new Set(notes().filter((c) => c.checked).map((c) => c.value))];
    const eligible = (to) => pickedIds().filter((id) => M.notes[id] && STATUS_MOVES[to].from.includes(asStatus(M.notes[id].status)));
    const drawBulk = () => {
      bulk.hidden = !adminUnlocked;
      if (!adminUnlocked) return;
      bulk.innerHTML = Object.entries(STATUS_MOVES).map(([to, mv]) => {
        const k = eligible(to).length;
        return `<button type="button" class="btn" data-bulk="${to}"${k ? '' : ' disabled'}>${icon(mv.icon)}${mv.label} (${k})</button>`;
      }).join('');
    };
    const refresh = () => {
      const picked = notes().filter((c) => c.checked);
      btn.disabled = !picked.length;
      btn.innerHTML = `${icon('printer')}Print selected${picked.length ? ` (${picked.length})` : ''}`;
      if (selAll) { const all = notes(); selAll.checked = all.length > 0 && picked.length === all.length; selAll.indeterminate = picked.length > 0 && picked.length < all.length; }
      drawBulk();
      app.querySelectorAll('.stage').forEach((st) => {
        const g = st.querySelector('.sel-group');
        if (!g) return;
        const inGroup = [...st.querySelectorAll('.sel-note')];
        const on = inGroup.filter((c) => c.checked).length;
        g.checked = on === inGroup.length && on > 0;
        g.indeterminate = on > 0 && on < inGroup.length;
      });
    };
    app.addEventListener('change', (e) => {
      if (e.target.classList.contains('sel-group')) {
        e.target.closest('.stage').querySelectorAll('.sel-note').forEach((c) => { c.checked = e.target.checked; });
      }
      if (e.target === selAll) notes().forEach((c) => { c.checked = selAll.checked; });
      // the same note ticked in one place is ticked everywhere on the page
      if (e.target.classList.contains('sel-note')) notes().forEach((c) => { if (c.value === e.target.value) c.checked = e.target.checked; });
      refresh();
    });
    btn.addEventListener('click', () => printNotes(pickedIds()));
    bulk.addEventListener('click', async (e) => {
      const b = e.target.closest('[data-bulk]');
      if (!b) return;
      const to = b.dataset.bulk, ids = eligible(to);
      if (!ids.length) return;
      if (!confirm(`${STATUS_MOVES[to].label}: ${ids.length} note${ids.length === 1 ? '' : 's'}? This makes one commit.`)) return;
      bulk.querySelectorAll('button').forEach((x) => { x.disabled = true; });
      try {
        const r = await adminRequest({ type: 'set-status-bulk', ids, to, via: where }, 180000);
        if (!r.ok) { toast(r.error || 'Could not change the status.'); refresh(); return; }
        // done = changed now; skipped = already in that status on GitHub (the page was a minute behind)
        [...r.done, ...(r.skipped || [])].forEach((id) => {
          M.notes[id].status = to;
          app.querySelectorAll(`.sel-note[value="${CSS.escape(id)}"]`).forEach((c) => {
            const meta = c.closest('.row').querySelector('.row-meta');
            const d = meta.querySelector('.badge-draft');
            if (to === 'reviewed' && d) d.remove();
            if (to === 'draft' && !d) meta.insertAdjacentHTML('beforeend', '<span class="badge badge-draft" title="Draft: not yet reviewed by the author">Draft</span>');
          });
        });
        const sk = (r.skipped || []).length;
        toast(r.done.length
          ? `${r.done.length} note${r.done.length === 1 ? '' : 's'} now ${to}, in one commit${sk ? ` (${sk} already were)` : ''}. The site updates in a minute or two.`
          : `Already ${to} on GitHub; nothing to change. The site updates in a minute or two.`);
      } catch (err) { toast(err.noAdmin ? 'The admin page did not answer. Is it open and unlocked?' : err.message); }
      refresh();
    });
    if (authorOn()) watchAdmin((st) => { adminUnlocked = st === 'unlocked'; drawBulk(); }, btn);
    refresh();
  }

  // ---------------- printing (plan 12: Notebook sheet or Full note, A4 or A5) ----------------

  const PRINT_KEY = 'notes_print_v1';
  function printDialog(heading) {
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem(PRINT_KEY)) || {}; } catch (e) { /* ignore */ }
    const mode = saved.mode === 'full' ? 'full' : 'notebook';
    const starred = !!saved.starred;
    const size = saved.size === 'A5' ? 'A5' : 'A4';
    const dlg = document.createElement('dialog');
    dlg.className = 'print-dialog';
    dlg.innerHTML = `<form method="dialog">
      <div class="qr-head"><b>${esc(heading)}</b><button type="button" class="icon-btn" value="cancel" aria-label="Close">${icon('x')}</button></div>
      <fieldset><legend>What to print</legend>
        <label class="opt"><input type="radio" name="mode" value="notebook"${mode === 'notebook' ? ' checked' : ''}>
          <span><b>${icon('notebook-text')}Notebook sheet</b><small>Only the parts to write down, about one page per note. A whole unit makes a revision sheet.</small></span></label>
        <label class="opt opt-sub"><input type="checkbox" name="starred"${starred ? ' checked' : ''}>
          <span><b>${icon('star')}⭐ only</b><small>Only the questions marked important. Notes with none are left out.</small></span></label>
        <label class="opt"><input type="radio" name="mode" value="full"${mode === 'full' ? ' checked' : ''}>
          <span><b>${icon('book-open')}Full note</b><small>Everything, with the answers in a key at the end.</small></span></label>
      </fieldset>
      <fieldset><legend>Page size</legend>
        <div class="segmented">
          <label><input type="radio" name="size" value="A4"${size === 'A4' ? ' checked' : ''}><span>A4</span></label>
          <label><input type="radio" name="size" value="A5"${size === 'A5' ? ' checked' : ''}><span>A5</span></label>
        </div>
      </fieldset>
      <p class="print-hint">${icon('info')}<span>Booklet: choose A5, then <i>Save as PDF</i>. Open the PDF in a PDF reader and print it with its <i>Booklet</i> option.</span></p>
      <div class="dialog-actions"><button type="button" class="btn" value="cancel">Cancel</button>
        <button type="submit" class="btn btn-accent" value="print">${icon('printer')}Print</button></div>
    </form>`;
    document.body.appendChild(dlg);
    return new Promise((resolve) => {
      const done = (val) => { dlg.close(); dlg.remove(); resolve(val); };
      dlg.querySelectorAll('[value="cancel"]').forEach((b) => b.addEventListener('click', () => done(null)));
      dlg.addEventListener('cancel', (e) => { e.preventDefault(); done(null); });
      dlg.querySelector('form').addEventListener('submit', (e) => {
        e.preventDefault();
        const f = new FormData(e.target);
        const val = { mode: f.get('mode'), size: f.get('size'), starred: f.get('mode') === 'notebook' && !!f.get('starred') };
        try { localStorage.setItem(PRINT_KEY, JSON.stringify(val)); } catch (err) { /* ignore */ }
        done(val);
      });
      // "⭐ only" belongs to the Notebook sheet
      const sync = () => { const cb = dlg.querySelector('[name="starred"]'); const nb = dlg.querySelector('[name="mode"][value="notebook"]').checked; cb.disabled = !nb; cb.closest('label').classList.toggle('is-off', !nb); };
      dlg.querySelectorAll('[name="mode"]').forEach((r) => r.addEventListener('change', sync));
      sync();
      dlg.showModal();
    });
  }

  // A hidden print document: kept off screen (not display:none, so diagrams can be drawn into it)
  // and, while printing, the only thing on the page.
  function printDoc(mode) {
    document.getElementById('printDoc')?.remove();
    const doc = document.createElement('div');
    doc.id = 'printDoc';
    doc.className = `print-doc print-doc-${mode}`;
    doc.setAttribute('aria-hidden', 'true');
    document.body.appendChild(doc);
    return doc;
  }

  // Returns false when nothing was added (⭐ only, and the note has no starred questions).
  function printPiece(doc, n, mode, article, starredOnly = false) {
    const piece = document.createElement('section');
    piece.className = 'pd-note';
    const meta = [subjectTitle(n.subject), n.updated ? `Updated ${fmtDate(n.updated)}` : ''].filter(Boolean).map(esc).join(' · ');
    piece.innerHTML = `<header class="pd-head"><h1>${esc(n.title)}</h1><p>${meta}</p></header>`;
    if (mode === 'notebook') {
      let parts = writeDownParts(article);
      if (starredOnly) {
        parts = parts.filter((p) => 'starred' in p.dataset);
        if (!parts.length) return false;
      }
      if (parts.length) parts.forEach((p) => piece.appendChild(p));
      else piece.insertAdjacentHTML('beforeend', '<p class="empty">This note has no write-down parts yet.</p>');
    } else {
      const copy = cleanCopy(article);
      piece.appendChild(copy);
      copy.insertAdjacentHTML('beforeend', buildAnswerKey(article));
    }
    doc.appendChild(piece);
    return true;
  }

  function runPrint(opts, doc) {
    let style = document.getElementById('pageSizeStyle');
    if (!style) { style = document.createElement('style'); style.id = 'pageSizeStyle'; document.head.appendChild(style); }
    style.textContent = opts.size === 'A5'
      ? '@media print { @page { size: A5 portrait; margin: 12mm 10mm 12mm 15mm; } html { font-size: 10pt !important; } }'
      : '@media print { @page { size: A4 portrait; margin: 16mm 14mm 16mm 20mm; } }';
    if (doc) {
      doc.insertAdjacentHTML('beforeend', `<footer class="print-footer pd-footer">${esc(M.site.title)} · ${esc(location.href.split('#')[0])} · Licensed CC BY-NC-SA 4.0</footer>`);
      document.body.classList.add('printing-doc');
    }
    window.addEventListener('afterprint', () => {
      document.body.classList.remove('printing-doc');
      if (doc) doc.remove();
    }, { once: true });
    window.print();
  }

  // Print one or more notes ("Print selected" on the subject page).
  async function printNotes(ids) {
    const opts = await printDialog(ids.length === 1 ? `Print ${titleOf(ids[0])}` : `Print ${ids.length} notes`);
    if (!opts) return;
    const doc = printDoc(opts.mode);
    let added = 0;
    const stage = document.createElement('div');
    stage.className = 'pd-stage';
    doc.appendChild(stage);
    for (let i = 0; i < ids.length; i++) {
      const n = M.notes[ids[i]];
      toast(`Preparing ${i + 1} of ${ids.length}…`);
      let r;
      try { r = await renderArticle(n); } catch (e) { toast(`Couldn't load ${n.title}`); continue; }
      stage.replaceChildren(r.article);
      await Promise.all([r.mermaidCount ? renderMermaid(r.article) : null, r.codeCount ? highlightCode(r.article) : null]);
      if (printPiece(doc, n, opts.mode, r.article, opts.starred)) added++;
    }
    stage.remove();
    if (!added) { doc.remove(); toast(opts.starred ? 'None of these notes has a ⭐ question yet.' : 'Nothing to print.'); return; }
    runPrint(opts, doc);
  }

  // ---------------- syllabus pages (plan 12) ----------------

  function renderSyllabus() {
    const code = params.get('code');
    const y = (M.syllabi || []).find((x) => x.code === code);
    if (!y) return notice(`No syllabus page for “${esc(code || '')}”. <a href="index.html">Back to home</a>.`);
    document.title = `${y.code} ${y.title} · ${M.site.title}`;
    let k = 0;
    // tick boxes and Print selected, as on subject pages (plan v4.1): e.g. ABA spans several subjects
    const units = y.units.map((u) => {
      const label = `${u.unit ? `Unit ${u.unit}` : ''}${u.unit && u.title ? ' · ' : ''}${u.title || ''}`;
      return `<section class="stage${u.viva ? ' stage-viva' : ''}"><h2><input type="checkbox" class="sel-group" aria-label="Select all of ${esc(label)}">${u.viva ? icon('mic') : ''}${esc(label)}</h2>
      <ol class="rows">${u.items.map((id) => {
        const n = M.notes[id];
        const row = itemRow(id, k++, null, true);
        return row.replace('<span class="row-meta">', `<span class="row-meta"><span class="subj-chip">${esc(subjectTitle(n.subject))}</span>`);
      }).join('')}</ol></section>`;
    }).join('');
    const count = y.units.reduce((a, u) => a + u.items.length, 0);
    app.innerHTML = `<nav class="crumbs"><a href="index.html">Home</a></nav>
      <p class="card-kicker">${esc(y.code)}</p><h1>${esc(y.title)}</h1>
      ${y.programme ? `<p class="sub">${esc(y.programme)}</p>` : ''}
      <p class="sub">Notes for this course from every subject, grouped by syllabus unit. Each note also lives in its own subject.</p>
      ${count ? selectionBar() : ''}${units}`;
    setupSelection('syllabus page');
  }

  // ---------------- What's new (plan 12) ----------------

  function renderWhatsNew() {
    document.title = `What's new · ${M.site.title}`;
    const rows = Object.entries(M.notes).filter(([, n]) => n.updated)
      .sort((a, b) => new Date(b[1].updated) - new Date(a[1].updated)).slice(0, 50);
    const byDay = new Map();
    rows.forEach(([id, n]) => {
      const day = fmtDate(n.updated);
      if (!byDay.has(day)) byDay.set(day, []);
      byDay.get(day).push([id, n]);
    });
    const days = [...byDay].map(([day, list]) => `<section class="stage"><h2>${esc(day)}</h2><ul class="rows">${list.map(([id, n]) => {
      const isNew = !n.added || n.added === n.updated;
      return `<li class="row"><span class="badge ${isNew ? 'badge-new' : 'badge-updated'}">${isNew ? 'New' : 'Updated'}</span>
        <span class="row-title">${noteLink(id)}</span><span class="row-meta">${esc(subjectTitle(n.subject))}</span></li>`;
    }).join('')}</ul></section>`).join('');
    app.innerHTML = `<nav class="crumbs"><a href="index.html">Home</a></nav>
      <h1>What's new</h1><p class="sub">Notes added or changed recently, newest first.</p>
      ${days || '<p class="empty">Nothing yet. New and updated notes will appear here.</p>'}`;
  }

  // ---------------- Markdown → HTML (note pages) ----------------

  let markedReady = false;
  let noteDir = ''; // folder of the note being rendered, for relative image paths
  function setupMarked(notePath) {
    noteDir = notePath.slice(0, notePath.lastIndexOf('/') + 1);
    if (markedReady) return;
    markedReady = true;
    const katexHtml = (tex, display) => {
      try { return window.katex.renderToString(tex, { displayMode: display, throwOnError: false }); }
      catch (e) { return `<code>${esc(tex)}</code>`; }
    };
    // relative to the note's folder (as in Obsidian), or from the repo root when it starts with "content/"
    const resolveUrl = (href) => (/^(?:[a-z]+:|\/|#)/i.test(href) ? href
      : href.startsWith('content/') ? new URL(href, location.href).href
      : new URL(href, new URL(noteDir, location.href)).href);

    marked.use({
      gfm: true,
      breaks: true, // Obsidian shows single line breaks; options in [!quiz] rely on it
      extensions: [
        { // $$ display maths $$ on its own lines
          name: 'mathBlock', level: 'block',
          start(src) { const m = src.match(/^\$\$/m); return m ? m.index : undefined; },
          tokenizer(src) {
            const m = src.match(/^\$\$([\s\S]+?)\$\$[ \t]*(?:\n|$)/);
            if (m) return { type: 'mathBlock', raw: m[0], text: m[1].trim() };
          },
          renderer(t) { return `<div class="math-display">${katexHtml(t.text, true)}</div>\n`; },
        },
        { // $inline$ and $$display$$ inside a line
          name: 'mathInline', level: 'inline',
          start(src) { const m = src.match(/(?<!\\)\$/); return m ? m.index : undefined; },
          tokenizer(src) {
            let m = src.match(/^\$\$([\s\S]+?)\$\$/);
            if (m) return { type: 'mathInline', raw: m[0], text: m[1].trim(), display: true };
            m = src.match(/^\$(?!\s)((?:\\.|[^\\$\n])+?)(?<!\s)\$(?!\d)/);
            if (m) return { type: 'mathInline', raw: m[0], text: m[1], display: false };
          },
          renderer(t) { return t.display ? `<span class="math-display">${katexHtml(t.text, true)}</span>` : katexHtml(t.text, false); },
        },
        { // ==write this down== (Obsidian highlight): a highlighted line with a pen icon
          name: 'writeDown', level: 'inline',
          start(src) { const i = src.indexOf('=='); return i < 0 ? undefined : i; },
          tokenizer(src) {
            // a single "=" may appear inside (e.g. ==$MSE = 0.125$==); "==" ends the highlight
            const m = src.match(/^==(?=\S)((?:[^=\n]|=(?!=))*?[^\s=])==(?!=)/);
            if (m) return { type: 'writeDown', raw: m[0], tokens: this.lexer.inlineTokens(m[1]) };
          },
          renderer(t) {
            return `<mark class="wd" title="Write this down">${icon('pen-line', 'wd-pen')}${this.parser.parseInline(t.tokens)}</mark>`;
          },
        },
        { // ![[image.png]] embeds and [[note-id|text]] links
          name: 'wikilink', level: 'inline',
          start(src) { const i = src.search(/!?\[\[/); return i < 0 ? undefined : i; },
          tokenizer(src) {
            const m = src.match(/^(!?)\[\[([^\]\n]+?)\]\]/);
            if (!m) return;
            const [target, ...rest] = m[2].split('|');
            return { type: 'wikilink', raw: m[0], embed: !!m[1], target: target.split('#')[0].trim(), heading: target.split('#')[1], text: rest.join('|').trim() };
          },
          renderer(t) {
            if (t.embed) {
              const file = t.target.split('/').pop();
              const src = (M.assets || {})[file];
              return src ? `<img src="${esc(src)}" alt="${esc(t.text || file)}" loading="lazy">` : `<span class="missing">[missing image: ${esc(file)}]</span>`;
            }
            let html = noteLink(t.target, t.text || null, params.get('course'));
            if (t.heading && written(t.target)) html = html.replace(/href="([^"]+)"/, (_, h) => `href="${h}#${slugify(t.heading)}"`);
            return html;
          },
        },
      ],
      renderer: {
        image(href, title, text) {
          return `<img src="${esc(resolveUrl(href))}" alt="${esc(text)}"${title ? ` title="${esc(title)}"` : ''} loading="lazy">`;
        },
        link(href, title, text) {
          const t = title ? ` title="${esc(title)}"` : '';
          if (/^https?:/i.test(href)) return `<a href="${esc(href)}"${t} target="_blank" rel="noopener">${text}</a>`;
          if (/^(?:[a-z][a-z0-9+.-]*:|#)/i.test(href)) return `<a href="${esc(href)}"${t}>${text}</a>`;
          // a file in the repo (plan v4.6, decision 61): notebooks and datasets download; a data card opens
          // as a page with its Download CSV button
          const url = new URL(resolveUrl(href));
          const card = url.pathname.match(/\/content\/assets\/data\/([^/]+)\.md$/);
          if (card && M.datasets && M.datasets[decodeURIComponent(card[1])]) return `<a href="note.html?data=${encodeURIComponent(decodeURIComponent(card[1]))}"${t}>${text}</a>`;
          const file = decodeURIComponent(url.pathname.split('/').pop() || '');
          if (/\.(ipynb|csv)$/i.test(file)) {
            const kind = /\.ipynb$/i.test(file) ? 'Jupyter notebook' : 'CSV data';
            return `<a class="dl-link" href="${esc(url.href)}" download="${esc(file)}" title="${esc(title || `Download ${file} (${kind})`)}">${icon('download')}${text}</a>`;
          }
          return `<a href="${esc(url.href)}"${t}>${text}</a>`;
        },
      },
    });
  }

  // ---------------- DOM post-processing ----------------

  // Obsidian callouts: a blockquote whose first line is [!type], [!type]- (collapsed) or [!type]+ (open).
  function convertCallouts(root) {
    root.querySelectorAll('blockquote').forEach((bq) => {
      const first = bq.firstElementChild;
      if (!first || first.tagName !== 'P') return;
      const m = first.innerHTML.match(/^\s*\[!([a-z][a-z-]*)\]([+-]?)[ \t]*/i);
      if (!m) return;
      const type = m[1].toLowerCase(), fold = m[2];
      const rest = first.innerHTML.slice(m[0].length);
      const br = rest.search(/<br\s*\/?>/i);
      let titleHtml = (br < 0 ? rest : rest.slice(0, br)).trim();
      const bodyHtml = br < 0 ? '' : rest.slice(br).replace(/^<br\s*\/?>\s*/i, '');
      if (bodyHtml.trim()) first.innerHTML = bodyHtml; else first.remove();

      if (type === 'card') { bq.replaceWith(renderCard(titleHtml, bq)); return; }
      const style = CALLOUT_STYLES[type] || CALLOUT_STYLES.note;
      // "Answer: B" in a closed answer's title would give the answer away, so it shows only once opened.
      const hidesAnswer = type === 'answer' && fold === '-' && /answer\s*:/i.test(titleHtml.replace(/<[^>]+>/g, ''));
      if (!titleHtml) titleHtml = type === 'explain' ? 'What this does' : type[0].toUpperCase() + type.slice(1);
      const box = document.createElement(fold ? 'details' : 'div');
      box.className = 'callout callout-' + style.color + (type === 'quiz' ? ' quiz' : '') + (type === 'answer' ? ' callout-answer' : '') + (type === 'beyond' ? ' callout-beyond' : '') + (style.compact ? ' callout-compact callout-' + type : '');
      box.dataset.callout = type;
      if (fold === '+') box.open = true;
      if (hidesAnswer) box.classList.add('ans-hide');
      const title = document.createElement(fold ? 'summary' : 'div');
      title.className = 'callout-title';
      title.innerHTML = `${icon(style.icon)}` +
        (hidesAnswer ? '<span class="ans-closed">Show answer</span>' : '') +
        `<span class="callout-title-text">${titleHtml}</span>` +
        (style.label ? `<span class="callout-label">${esc(style.label)}</span>` : '');
      const body = document.createElement('div');
      body.className = 'callout-body';
      while (bq.firstChild) body.appendChild(bq.firstChild);
      box.append(title, body);
      if (type === 'quiz') formatQuiz(box, body);
      if (type === 'answer') {
        const a = (title.textContent.match(/Answer:\s*([A-E](?:\s*,\s*[A-E])*)/i) || [])[1];
        if (a) box.dataset.answer = a.replace(/\s/g, '');
      }
      bq.replaceWith(box);
    });
  }

  // Icon card (plan 8.5): "> [!card] id-card · Process ID (PID)" then its text. Cards next to each
  // other form a grid (groupCards).
  function renderCard(titleHtml, bq) {
    const m = titleHtml.match(/^([a-z0-9]+(?:-[a-z0-9]+)*)\s*·\s*([\s\S]+)$/);
    const card = document.createElement('div');
    card.className = 'icard';
    card.innerHTML = `<div class="icard-icon">${(m && icon(m[1])) || icon('square')}</div><div class="icard-title">${m ? m[2] : titleHtml}</div>`;
    const body = document.createElement('div');
    body.className = 'icard-body';
    while (bq.firstChild) body.appendChild(bq.firstChild);
    if (body.textContent.trim() || body.querySelector('img, svg, table')) card.appendChild(body);
    return card;
  }
  function groupCards(root) {
    root.querySelectorAll('.icard').forEach((c) => {
      if (c.parentElement.classList.contains('card-grid')) return;
      const grid = document.createElement('div');
      grid.className = 'card-grid';
      c.before(grid);
      let n = c;
      while (n && n.classList && n.classList.contains('icard')) { const next = n.nextElementSibling; grid.appendChild(n); n = next; }
    });
  }

  // (A) … (E) lines in a quiz become an option list. Stored as data for exit tickets (Phase 1.5).
  function formatQuiz(box, body) {
    body.querySelectorAll(':scope > p').forEach((p) => {
      const lines = p.innerHTML.split(/<br\s*\/?>\s*/i);
      if (!lines.some((l) => /^\s*\(([A-E])\)\s*/.test(l))) return;
      const frag = document.createDocumentFragment();
      let list = null, plain = [];
      const flush = () => { if (plain.length) { const q = document.createElement('p'); q.innerHTML = plain.join('<br>'); frag.appendChild(q); plain = []; } };
      lines.forEach((l) => {
        const m = l.match(/^\s*\(([A-E])\)\s*([\s\S]*)$/);
        if (m) {
          flush();
          if (!list) { list = document.createElement('ol'); list.className = 'quiz-options'; frag.appendChild(list); }
          const li = document.createElement('li');
          li.dataset.option = m[1];
          li.innerHTML = `<span class="opt-letter">${m[1]}</span><span class="opt-text">${m[2]}</span>`;
          list.appendChild(li);
        } else if (l.trim()) { list = null; plain.push(l); }
      });
      flush();
      p.replaceWith(frag);
    });
  }

  // Icon flow (plan 8.5, decision 55): "icon: Label -> icon: Label" as icons joined by arrows.
  // Alt text comes from the labels; arrows move gently unless the device asks for reduced motion.
  function renderFlow(src) {
    const steps = src.replace(/\s*\n\s*/g, ' ').split(/\s*->\s*/).map((s) => s.trim()).filter(Boolean).map((s) => {
      const m = s.match(/^([a-z0-9]+(?:-[a-z0-9]+)*)\s*:\s*(.+)$/);
      return m ? { icon: m[1], label: m[2] } : { icon: null, label: s };
    });
    const fig = document.createElement('figure');
    fig.className = 'flow';
    const plain = steps.map((s) => s.label.replace(/[*_`$]/g, ''));
    fig.setAttribute('role', 'img');
    fig.setAttribute('aria-label', `Flow: ${plain.join(', then ')}`);
    const inline = (t) => (window.marked ? marked.parseInline(t) : esc(t));
    fig.innerHTML = `<ol class="flow-steps" aria-hidden="true">${steps.map((s, i) =>
      `${i ? '<li class="flow-arrow"><span></span></li>' : ''}<li class="flow-step" style="--i:${i}"><span class="flow-icon">${icon(s.icon) || icon('circle-dot')}</span><span class="flow-label">${inline(s.label)}</span></li>`).join('')}</ol>`;
    return fig;
  }

  function convertCode(root) {
    let mermaidCount = 0, codeCount = 0;
    root.querySelectorAll('pre > code').forEach((code) => {
      const pre = code.parentElement;
      const lang = ((code.className.match(/language-(\S+)/) || [])[1] || '').toLowerCase();
      if (lang === 'mermaid') {
        // accTitle / accDescr (plan 8.5) are the diagram's alt text. Mermaid puts them inside the
        // drawn SVG for screen readers; the title is also shown as a caption, and both are shown
        // in place of the diagram while it loads or if it can't be drawn (slow or no connection).
        const src = code.textContent;
        const accTitle = ((src.match(/^\s*accTitle\s*:\s*(.+)$/m) || [])[1] || '').trim();
        let accDescr = ((src.match(/^\s*accDescr\s*:\s*(.+)$/m) || [])[1] || '').trim();
        if (!accDescr) { const mm = src.match(/^\s*accDescr\s*\{([\s\S]*?)\}/m); if (mm) accDescr = mm[1].replace(/\s+/g, ' ').trim(); }
        const wrap = document.createElement('figure');
        wrap.className = 'diagram';
        const m = document.createElement('pre');
        m.className = 'mermaid';
        m.dataset.src = src;
        m.textContent = src;
        const fb = document.createElement('div');
        fb.className = 'diagram-fallback';
        fb.innerHTML = `${icon('workflow')}<span>${accTitle || accDescr ? `<b>Diagram: ${esc(accTitle || 'untitled')}</b>${accDescr ? ` ${esc(accDescr)}` : ''}` : 'Drawing the diagram…'}</span>`;
        wrap.append(fb, m);
        if (accTitle) wrap.insertAdjacentHTML('beforeend', `<figcaption class="diagram-caption">${esc(accTitle)}</figcaption>`);
        pre.replaceWith(wrap);
        mermaidCount++;
      } else if (lang === 'flow') {
        pre.replaceWith(renderFlow(code.textContent));
      } else if (lang === 'output') {
        pre.className = 'output-block';
        pre.dataset.label = 'Output';
      } else {
        pre.className = 'code-block';
        if (lang) { pre.dataset.label = lang; codeCount++; }
        const btn = document.createElement('button');
        btn.type = 'button'; btn.className = 'copy-btn'; btn.title = 'Copy code'; btn.setAttribute('aria-label', 'Copy code');
        btn.innerHTML = icon('copy');
        btn.addEventListener('click', async () => {
          try { await navigator.clipboard.writeText(code.textContent); toast('Code copied'); } catch (e) { toast('Copy not allowed here'); }
        });
        pre.appendChild(btn);
      }
    });
    return { mermaidCount, codeCount };
  }

  // A trailing ⭐ on a ### heading marks an important question (plan v2.9, decision 47). It is taken
  // out of the heading text (so the anchor and section links don't change) and shown as a badge.
  // A trailing " [2M]" (either order with ⭐) marks a 2-mark question (plan v3.0, decision 48).
  const TAGS_RE = /(?:\s*(?:\u2B50\uFE0F?|\[2M\]))+\s*$/u;
  function takeTags(h) {
    const walker = document.createTreeWalker(h, NodeFilter.SHOW_TEXT);
    let last = null;
    for (let t = walker.nextNode(); t; t = walker.nextNode()) if (t.nodeValue.trim()) last = t;
    const m = last && last.nodeValue.match(TAGS_RE);
    if (!m) return { starred: false, marks: null };
    last.nodeValue = last.nodeValue.slice(0, m.index).replace(/\s+$/, '');
    return { starred: m[0].includes('\u2B50'), marks: m[0].includes('[2M]') ? 2 : null };
  }
  const starBadge = () => `<span class="star-badge" title="Important question">${icon('star')}<span>Important</span></span>`;
  const marksBadge = (n) => `<span class="marks-badge" title="${n}-mark question">${n}M</span>`;
  const tagBadges = (h) => (h.classList.contains('is-starred') ? starBadge() : '') + (h.dataset.marks ? marksBadge(h.dataset.marks) : '');

  // Stable heading IDs for section links, e.g. note.html?id=normalization#q3-how-does-it-work
  function addHeadingIds(root) {
    const used = new Set();
    root.querySelectorAll('h2, h3, h4').forEach((h) => {
      [...h.childNodes].forEach((n) => { if (n.nodeType === 8) n.remove(); }); // drop <!-- template labels -->
      const tags = h.tagName === 'H3' ? takeTags(h) : { starred: false, marks: null };
      const text = h.textContent.trim();
      let id = slugify(text), k = 2;
      while (used.has(id)) id = slugify(text) + '-' + k++;
      used.add(id);
      h.id = id;
      h.innerHTML = `<span class="h-text">${h.innerHTML.trim()}</span>`;
      if (tags.starred) h.classList.add('is-starred');
      if (tags.marks) h.dataset.marks = tags.marks;
      if (tags.starred || tags.marks) h.insertAdjacentHTML('beforeend', tagBadges(h));
      const a = document.createElement('a');
      a.className = 'anchor';
      a.href = '#' + id;
      a.title = 'Link to this section';
      a.setAttribute('aria-label', 'Share a link to this section');
      a.innerHTML = icon('link');
      a.addEventListener('click', (e) => {
        e.preventDefault();
        history.replaceState(null, '', '#' + id);
        shareLink(location.href, document.title + ' · ' + text);
      });
      h.appendChild(a);
    });
  }

  // Each ## becomes its own <section> (present mode, Phase 1.5, turns these into slides).
  function wrapSections(root) {
    root.querySelectorAll(':scope > h2').forEach((h2) => {
      const sec = document.createElement('section');
      sec.className = 'note-section';
      h2.before(sec);
      let n = h2;
      while (n && !(n !== h2 && n.tagName === 'H2')) { const next = n.nextSibling; sec.appendChild(n); n = next; }
      const name = norm(h2.querySelector('.h-text').textContent);
      sec.dataset.section = slugify(name);
      const st = SECTION_STYLES[name] || SECTION_STYLES[name.replace(/[?:.]$/, '')];
      if (st) {
        sec.dataset.level = st.level;
        h2.insertAdjacentHTML('afterbegin', `<span class="sec-icon">${icon(st.icon)}</span>`);
        if (st.writeDown) {
          sec.classList.add('write-down');
          h2.insertAdjacentHTML('beforeend', `<span class="wd-chip" title="Write this down in your notebook">${icon('pen-line')}<span>Write down</span></span>`);
        }
        if (LEVEL_NAMES[st.level]) h2.insertAdjacentHTML('beforeend', `<span class="lvl-chip" title="Level of teaching">${LEVEL_NAMES[st.level]}</span>`);
      }
    });
  }

  // "front :: back" lines in the Flashcards section become tap-to-reveal cards.
  function convertFlashcards(root) {
    const sec = root.querySelector('.note-section[data-section="flashcards"]');
    if (!sec) return;
    const cards = [];
    sec.querySelectorAll('p, li').forEach((el) => {
      if (el.closest('.callout')) return;
      const lines = el.innerHTML.split(/<br\s*\/?>\s*/i);
      if (!lines.some((l) => l.includes(' :: '))) return;
      lines.forEach((l) => {
        const i = l.indexOf(' :: ');
        if (i >= 0) cards.push([l.slice(0, i).trim(), l.slice(i + 4).trim()]);
      });
      const list = el.closest('ul, ol');
      if (list && el.tagName === 'LI') { el.remove(); if (!list.children.length) list.remove(); } else el.remove();
    });
    if (!cards.length) return;
    const grid = document.createElement('div');
    grid.className = 'flashcards';
    grid.innerHTML = cards.map(([f, b]) => `<details class="flashcard"><summary><span class="fc-front">${f}</span><span class="fc-hint">Tap to reveal</span></summary><div class="fc-back">${b}</div></details>`).join('');
    sec.appendChild(grid);
  }

  function wrapTables(root) {
    root.querySelectorAll('table').forEach((t) => {
      const w = document.createElement('div');
      w.className = 'table-wrap';
      t.replaceWith(w); w.appendChild(t);
    });
  }

  // A picture on its own line becomes a figure whose caption is its alt text (plan 8.5).
  function captionImages(root) {
    root.querySelectorAll('p > img').forEach((img) => {
      const p = img.parentElement;
      if (p.childNodes.length !== 1 && [...p.childNodes].some((c) => c !== img && (c.nodeType !== 3 || c.textContent.trim()))) return;
      const fig = document.createElement('figure');
      fig.className = 'figure-img';
      fig.appendChild(img);
      const alt = img.getAttribute('alt');
      if (alt) fig.insertAdjacentHTML('beforeend', `<figcaption>${esc(alt)}</figcaption>`);
      p.replaceWith(fig);
    });
  }

  // A copy of part of a note without page-only controls or duplicate heading IDs
  // (used by Notebook view, present mode and printing).
  function cleanCopy(node) {
    const c = node.cloneNode(true);
    c.querySelectorAll('.anchor, .copy-btn, .sec-edit').forEach((e) => e.remove());
    c.querySelectorAll('[id]').forEach((e) => { if (!e.closest('svg')) e.removeAttribute('id'); });
    c.querySelectorAll('details.callout-answer[open], details.qq-answer[open], .flashcard[open]').forEach((d) => { d.open = false; });
    return c;
  }

  // Quick quiz (template v5, plan 8.0): each ### question's answer is collapsed, revealed on tap.
  // Quiz callouts ([!quiz] with a collapsed [!answer]-) already work that way and are left as they are.
  function setupQuickQuiz(root) {
    // (viva questions only in a viva note: older practicals keep their Viva questions section as it was)
    root.querySelectorAll(`.note-section[data-section="quick-quiz"]${root.dataset.type === 'viva' ? ', .note-section[data-section="viva-questions"]' : ''}`).forEach((sec) => {
      // a question's answer runs to the next question: a ### or a line that is all bold ("**Q3. …?**")
      const boldLine = (el) => el.tagName === 'P' && el.children.length === 1 && el.firstElementChild.tagName === 'STRONG' && el.textContent.trim() === el.firstElementChild.textContent.trim();
      [...sec.querySelectorAll(':scope > h3')].forEach((h) => {
        const body = [];
        for (let el = h.nextElementSibling; el && !/^H[23]$/.test(el.tagName) && !boldLine(el); el = el.nextElementSibling) body.push(el);
        if (!body.length || body.some((el) => el.matches('.callout.quiz, details.callout-answer'))) return;
        const d = document.createElement('details');
        d.className = 'qq-answer';
        d.innerHTML = '<summary>Show answer</summary>';
        const box = document.createElement('div');
        box.className = 'qq-body';
        body.forEach((el) => box.appendChild(el));
        d.appendChild(box);
        h.after(d);
      });
    });
  }

  // Practical Steps (plan 8.2, v4.0): a ⭐ at the end of a step's first line marks one of the commands
  // worth remembering. The star is taken out of the text and shown as a small badge; the journal sheet
  // then shows that step's code.
  const STEP_BLOCKS = new Set(['UL', 'OL', 'PRE', 'DIV', 'P', 'TABLE', 'BLOCKQUOTE', 'FIGURE', 'DETAILS']);
  function stepHead(li) {
    const first = li.firstElementChild;
    const before = (el) => { let t = ''; for (let n = li.firstChild; n && n !== el; n = n.nextSibling) t += n.textContent; return t; };
    if (first && first.tagName === 'P' && !before(first).trim()) return first; // "loose" list
    const span = document.createElement('span');
    span.className = 'step-head';
    while (li.firstChild && !(li.firstChild.nodeType === 1 && STEP_BLOCKS.has(li.firstChild.tagName))) span.appendChild(li.firstChild);
    li.prepend(span);
    return span;
  }
  function markStarredSteps(root) {
    root.querySelectorAll('.note-section[data-section="steps"] > ol > li').forEach((li) => {
      const head = stepHead(li);
      const t = takeTags(head);
      if (!t.starred) return;
      li.classList.add('is-starred-step');
      head.insertAdjacentHTML('beforeend', `<span class="star-badge step-star" title="Command worth remembering">${icon('star')}</span>`);
    });
  }
  // "Main steps" of the journal sheet: each step's highlighted phrases, plus the code of ⭐ steps.
  function stepsPart(sec) {
    const lis = [...sec.querySelectorAll(':scope > ol > li')];
    const rows = lis.map((li, i) => {
      const marks = [...li.querySelectorAll('mark.wd')].filter((m) => !m.closest('.callout-beyond'));
      const star = li.classList.contains('is-starred-step');
      if (!marks.length && !star) return null;
      const row = document.createElement('li');
      row.value = i + 1;
      if (marks.length) marks.forEach((m, k) => { if (k) row.append(' · '); row.appendChild(m.cloneNode(true)); });
      else row.append(li.querySelector('.step-head, :scope > p').textContent.trim());
      if (star) {
        row.classList.add('is-starred-step');
        row.insertAdjacentHTML('beforeend', `<span class="star-badge step-star" title="Command worth remembering">${icon('star')}</span>`);
        li.querySelectorAll('pre').forEach((pre) => row.appendChild(cleanCopy(pre.closest('.code-block') || pre)));
      }
      return row;
    }).filter(Boolean);
    if (!rows.length) return null;
    const box = document.createElement('section');
    box.className = 'note-section notebook-lines nb-steps';
    const h = document.createElement('h3');
    h.className = 'nb-section';
    h.innerHTML = sec.querySelector(':scope > h2 .h-text').innerHTML;
    const ol = document.createElement('ol');
    rows.forEach((r) => ol.appendChild(r));
    box.append(h, ol);
    return box;
  }

  // The write-down parts of a rendered note, in note order (plan 8.5 and 12): the write-down sections
  // in full, then elsewhere only ==highlighted== lines, grouped under their section and question.
  // Anything inside a [!beyond] box is left out. Returns an array of elements.
  function writeDownParts(art) {
    const out = [];
    // A viva note (decision 71): Notebook view and print show the questions with their answers.
    if (art.dataset.type === 'viva') {
      art.querySelectorAll(':scope > .note-section[data-section="viva-questions"]').forEach((sec) => {
        const c = cleanCopy(sec);
        c.querySelectorAll('details').forEach((d) => { d.open = true; });
        c.dataset.starred = '';
        out.push(c);
      });
      return out;
    }
    // Template v5 (plan 8.0): theory = the ⭐ answer skeletons + Summary; practical = Aim + the full Steps
    // (code and [!explain] boxes included) + Output: the journal.
    if (art.dataset.v5) {
      const prac = art.dataset.v5 === 'practical';
      art.querySelectorAll(':scope > .note-section').forEach((sec) => {
        const name = sec.dataset.section;
        if (prac ? ['aim', 'steps', 'output'].includes(name) : name === 'summary') {
          const c = cleanCopy(sec);
          c.querySelectorAll('.callout-beyond').forEach((b) => b.remove());
          c.dataset.starred = ''; // always shown, also with "⭐ only"
          out.push(c);
          return;
        }
        if (prac || name !== 'explained') return;
        sec.querySelectorAll(':scope > h3.is-starred').forEach((head) => {
          const marks = [];
          for (let el = head.nextElementSibling; el && !/^H[23]$/.test(el.tagName); el = el.nextElementSibling) {
            el.querySelectorAll('mark.wd').forEach((m) => { if (!m.closest('.callout-beyond')) marks.push(m); });
            if (el.matches('mark.wd')) marks.push(el);
          }
          if (!marks.length) return;
          const box = document.createElement('section');
          box.className = 'note-section notebook-lines';
          box.dataset.starred = '';
          const h = document.createElement('h3');
          h.className = 'nb-question';
          h.innerHTML = head.querySelector('.h-text').innerHTML;
          h.insertAdjacentHTML('beforeend', tagBadges(head));
          const ul = document.createElement('ul');
          marks.forEach((m) => { const li = document.createElement('li'); li.innerHTML = m.innerHTML; ul.appendChild(li); });
          box.append(h, ul);
          out.push(box);
        });
      });
      return out;
    }
    art.querySelectorAll(':scope > .note-section').forEach((sec) => {
      if (sec.classList.contains('write-down')) {
        const c = cleanCopy(sec);
        c.querySelectorAll('.callout-beyond').forEach((b) => b.remove());
        if (c.querySelector('h3.is-starred')) c.dataset.starred = '';
        out.push(c);
        return;
      }
      if (sec.dataset.section === 'steps' && sec.querySelector(':scope > ol > li')) {
        const part = stepsPart(sec);
        if (part) out.push(part);
        return;
      }
      // Answer skeletons (plan v2.6, decision 42): each ### question heading above its highlighted
      // points, so students see which question each skeleton answers. Highlights before the first
      // ### sit under the section's own name. Questions with no highlights are left out.
      const groups = new Map(); // heading element (h3, or the section's h2) -> marks
      sec.querySelectorAll('mark.wd').forEach((m) => {
        if (m.closest('.callout-beyond')) return;
        let head = sec.querySelector(':scope > h2');
        for (let n = m.closest('.note-section > *'); n; n = n.previousElementSibling) { if (n.tagName === 'H3') { head = n; break; } }
        if (!groups.has(head)) groups.set(head, []);
        groups.get(head).push(m);
      });
      groups.forEach((marks, head) => {
        const box = document.createElement('section');
        box.className = 'note-section notebook-lines';
        const h = document.createElement('h3');
        h.className = head.tagName === 'H3' ? 'nb-question' : 'nb-section';
        h.innerHTML = head.querySelector('.h-text').innerHTML; // keeps maths and formatting
        if (head.classList.contains('is-starred')) box.dataset.starred = '';
        h.insertAdjacentHTML('beforeend', tagBadges(head));
        const ul = document.createElement('ul');
        marks.forEach((m) => { const li = document.createElement('li'); li.appendChild(m.cloneNode(true)); ul.appendChild(li); });
        box.append(h, ul);
        out.push(box);
      });
    });
    return out;
  }

  function buildToc(root) {
    const items = [...root.querySelectorAll('h2, h3')].map((h) =>
      `<li class="toc-${h.tagName.toLowerCase()}"><a href="#${h.id}">${esc(h.querySelector('.h-text').textContent)}${h.classList.contains('is-starred') ? ` <span class="toc-star" title="Important">${icon('star')}</span>` : ''}${h.dataset.marks ? ` <span class="toc-marks" title="${h.dataset.marks}-mark question">${h.dataset.marks}M</span>` : ''}</a></li>`).join('');
    return items ? `<ul>${items}</ul>` : '';
  }

  // Print: answers go into an answer key at the end (owner's decision), so students can self-test on paper.
  function buildAnswerKey(root) {
    const entries = [];
    root.querySelectorAll('details.callout-answer').forEach((ans) => {
      const quiz = ans.closest('.quiz');
      const sec = ans.closest('.note-section');
      const label = quiz ? quiz.querySelector(':scope > .callout-title .callout-title-text').textContent.trim()
        : (sec ? sec.querySelector('h2 .h-text').textContent.trim() : 'Answer');
      const shortLabel = label.match(/^(Q\d+\.?)/) ? label.match(/^(Q\d+\.?)/)[1] : label;
      entries.push(`<li><b>${esc(shortLabel)}</b> ${ans.querySelector('.callout-title-text').innerHTML}
        <div class="key-body">${ans.querySelector('.callout-body').innerHTML}</div></li>`);
    });
    if (!entries.length) return '';
    return `<section class="answer-key print-only"><h2>Answer key</h2><ol>${entries.join('')}</ol></section>`;
  }

  async function renderMermaid(root) {
    const nodes = root.querySelectorAll('pre.mermaid');
    if (!nodes.length) return;
    try {
      await loadScript(LIBS.mermaid);
      // Diagrams always use the light theme on a light card, so they look the same in dark mode, print and projection.
      mermaid.initialize({ startOnLoad: false, securityLevel: 'strict', theme: 'default', fontFamily: 'IBM Plex Sans, sans-serif' });
      await mermaid.run({ nodes, suppressErrors: true }).catch((e) => console.warn('Mermaid could not draw a diagram', e));
    } catch (e) { console.warn(e); }
    // A drawn diagram replaces its fallback text; one that failed keeps the text (its alt text).
    nodes.forEach((n) => { if (n.querySelector('svg')) n.closest('.diagram').classList.add('is-drawn'); });
  }

  async function highlightCode(root) {
    const blocks = [...root.querySelectorAll('pre.code-block > code[class*="language-"]')];
    if (!blocks.length) return;
    try {
      await loadScript(LIBS.hljs);
      blocks.forEach((c) => {
        const lang = (c.className.match(/language-(\S+)/) || [])[1];
        if (lang && window.hljs.getLanguage(lang)) window.hljs.highlightElement(c);
      });
    } catch (e) { console.warn(e); }
  }

  // ---------------- note page ----------------

  function sequenceFor(id, course) {
    if (course) { const c = courseOf(course); if (c) return c.stages.flatMap((s) => s.items); }
    const n = M.notes[id];
    const s = n && subjectOf(n.subject);
    return s ? s.order : [];
  }

  function prevNext(id, course) {
    const seq = sequenceFor(id, course).filter(written);
    const i = seq.indexOf(id);
    if (i < 0) return '';
    const p = seq[i - 1], nx = seq[i + 1];
    const cell = (nid, dir) => nid
      ? `<a class="pn pn-${dir}" href="${noteHref(nid, course)}"><span class="pn-label">${dir === 'prev' ? icon('chevron-left') + 'Previous' : 'Next' + icon('chevron-right')}</span><span class="pn-title">${esc(titleOf(nid))}</span></a>`
      : '<span></span>';
    return `<nav class="prevnext" aria-label="Previous and next note">${cell(p, 'prev')}${cell(nx, 'next')}</nav>`;
  }

  function linkBox(cls, title, ic, ids, lead) {
    if (!ids || !ids.length) return '';
    const course = params.get('course');
    return `<aside class="linkbox ${cls}"><div class="linkbox-title">${icon(ic)}${title}</div>
      ${lead ? `<p>${lead}</p>` : ''}<ul>${ids.map((x) => `<li>${noteLink(x, null, course)}</li>`).join('')}</ul></aside>`;
  }

  // "Was this clear?" (plan 12): one site-wide Google Form, with the note ID prefilled.
  function feedbackLink(id) {
    const fb = M.site.feedback;
    if (!fb || !fb.formUrl) return '';
    let url = fb.formUrl;
    if (fb.noteField) url += (url.includes('?') ? '&' : '?') + 'usp=pp_url&' + encodeURIComponent(fb.noteField) + '=' + encodeURIComponent(id);
    return `<p class="feedback">${icon('message-circle-question')}<span>Was this clear?</span>
      <a href="${esc(url)}" target="_blank" rel="noopener">Tell us in a one-minute form</a></p>`;
  }

  function showQr(url, title) {
    let dlg = document.getElementById('qrDialog');
    if (!dlg) {
      dlg = document.createElement('dialog');
      dlg.id = 'qrDialog';
      dlg.className = 'qr-dialog';
      dlg.innerHTML = `<div class="qr-head"><b class="qr-title"></b><button type="button" class="icon-btn" aria-label="Close">${icon('x')}</button></div>
        <div class="qr-code"></div><p class="qr-url"></p><p class="sub">Scan with a phone camera to open this note.</p>`;
      dlg.querySelector('button').addEventListener('click', () => dlg.close());
      dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
      document.body.appendChild(dlg);
    }
    dlg.querySelector('.qr-title').textContent = title;
    dlg.querySelector('.qr-url').textContent = url;
    const box = dlg.querySelector('.qr-code');
    box.innerHTML = '';
    loadScript(LIBS.qrcode).then(() => {
      new QRCode(box, { text: url, width: 260, height: 260, correctLevel: QRCode.CorrectLevel.M });
    }).catch(() => { box.textContent = 'QR code unavailable offline.'; });
    dlg.showModal();
  }

  // Fetch one note's Markdown and turn it into an <article>, with every Section 8.5 block converted.
  // Used by the note page and by "Print selected" on the subject page.
  async function renderArticle(n) {
    let text;
    try {
      const r = await fetch(n.path);
      if (!r.ok) throw new Error('fetch');
      text = await r.text();
    } catch (e) { e.kind = 'fetch'; throw e; }
    const body = text.replace(/^﻿/, '').replace(/\r\n?/g, '\n').replace(/^---\n[\s\S]*?\n---[ \t]*(?:\n|$)/, '');
    const needs = [loadScript(LIBS.marked)];
    if (/(?<!\\)\$/.test(body)) { loadCss(LIBS.katexCss); needs.push(loadScript(LIBS.katex)); }
    try { await Promise.all(needs); } catch (e) { e.kind = 'libs'; throw e; }
    setupMarked(n.path);

    const article = document.createElement('article');
    article.className = 'note-body';
    article.innerHTML = marked.parse(body);
    convertCallouts(article);
    groupCards(article);
    const { mermaidCount, codeCount } = convertCode(article);
    addHeadingIds(article);
    wrapSections(article);
    article.dataset.type = n.type;
    if (n.v5) {
      article.dataset.v5 = n.type;
      // v5 write-down parts (plan 8.0): practical Aim, Steps, Output; theory Summary (+ ⭐ skeletons)
      const wd = n.type === 'practical' ? ['aim', 'steps', 'output'] : ['summary'];
      article.querySelectorAll(':scope > .note-section').forEach((s) => { if (wd.includes(s.dataset.section)) s.classList.add('write-down'); });
    }
    setupQuickQuiz(article);
    markStarredSteps(article);
    convertFlashcards(article);
    wrapTables(article);
    captionImages(article);
    return { article, mermaidCount, codeCount };
  }

  // A data card (plan 7.4a, decision 61): the dataset's .md shown as a page, with Download CSV.
  async function renderDataCard(name) {
    const d = M.datasets && M.datasets[name];
    if (!d) return notice(`No dataset called “${esc(name)}”. <a href="index.html">Back to home</a>.`);
    document.title = `${d.title} · Dataset · ${M.site.title}`;
    let md;
    try { const r = await fetch(d.card); if (!r.ok) throw new Error(); md = await r.text(); } catch (e) { return notice('Could not load the data card.'); }
    try { await loadScript(LIBS.marked); } catch (e) { return notice('Could not load the page libraries. Check your internet connection and reload.'); }
    setupMarked(d.card);
    md = md.replace(/^#\s+.+\n/, ''); // the title is shown above
    const mb = d.bytes ? (d.bytes >= 1048576 ? `${(d.bytes / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(d.bytes / 1024))} KB`) : '';
    const csvName = d.csv ? d.csv.split('/').pop() : '';
    app.innerHTML = `<nav class="crumbs"><a href="index.html">Home</a></nav>
      <p class="card-kicker">${icon('database')}Dataset</p><h1>${esc(d.title)}</h1>
      ${d.csv ? `<p class="dataset-dl"><a class="btn btn-accent" href="${esc(d.csv)}" download="${esc(csvName)}">${icon('download')}Download ${esc(csvName)}${mb ? ` (${mb})` : ''}</a>
        <span class="sub">Save it in the same folder as your notebook, then load it with <code>pd.read_csv("${esc(csvName)}")</code>.</span></p>` : ''}
      <article class="note-body data-card">${marked.parse(md)}</article>`;
    const art = app.querySelector('.data-card');
    convertCallouts(art); wrapTables(art); convertCode(art);
  }

  async function renderNote() {
    if (params.get('data')) return renderDataCard(params.get('data'));
    const id = params.get('id');
    const course = params.get('course');
    const n = id && M.notes[id];
    if (!n) {
      const p = id && M.planned[id];
      if (p) {
        document.title = `${p.title} · ${M.site.title}`;
        return notice(`<b>${esc(p.title)}</b> is planned but not written yet. <a href="javascript:history.back()">Go back</a> or visit the <a href="index.html">home page</a>.`);
      }
      return notice(`No note called “${esc(id || '')}”. <a href="index.html">Back to home</a>.`);
    }
    document.title = `${n.title} · ${M.site.title}`;
    app.innerHTML = '<p class="loading">Loading…</p>';

    let rendered;
    try { rendered = await renderArticle(n); }
    catch (e) {
      return notice(e.kind === 'libs' ? 'Could not load the page libraries. Check your internet connection and reload.'
        : `Couldn't load this note. If you opened the file directly from your computer, run <code>npm run serve</code> instead.`);
    }
    const { article, mermaidCount, codeCount } = rendered;
    const toc = buildToc(article);

    const subj = subjectOf(n.subject);
    const c = course && courseOf(course);
    const crumbs = [`<a href="index.html">Home</a>`];
    if (c) crumbs.push(`<a href="path.html?course=${encodeURIComponent(c.id)}">${esc(c.title)}</a>`);
    else if (subj) crumbs.push(`<a href="path.html?subject=${encodeURIComponent(subj.id)}">${esc(subj.title)}</a>`);
    const meta = [
      `<a href="path.html?subject=${encodeURIComponent(n.subject)}">${esc(subjectTitle(n.subject))}</a>`,
      n.time ? icon('clock') + esc(n.time) : '',
      n.level ? esc(n.level[0].toUpperCase() + n.level.slice(1)) : '',
      n.type && n.type !== 'theory' ? esc(n.type[0].toUpperCase() + n.type.slice(1)) : '',
      n.practical ? `<span>Practical ${n.practical}</span>` : '',
      (n.syllabus || []).length ? `<span title="Syllabus course codes">Syllabus: ${n.syllabus.map((c) => `<a href="syllabus.html?code=${encodeURIComponent(c)}">${esc(c)}</a>`).join(', ')}${n.unit ? `, unit ${n.unit}` : ''}</span>` : '',
      n.updated ? `<span class="updated" title="${n.added && n.added !== n.updated ? `Added ${esc(fmtDate(n.added))}` : 'Date added'}">Updated ${esc(fmtDate(n.updated))}</span>` : '',
    ].filter(Boolean).join('<span class="dot">·</span>');

    app.innerHTML = `
      <div class="note-layout">
        <div class="note-main">
          <nav class="crumbs">${crumbs.join(icon('chevron-right', 'crumb-sep'))}</nav>
          <header class="note-head">
            <h1>${esc(n.title)}</h1>
            <div class="note-meta">${meta}${badges(n)}</div>
            ${n.status === 'draft' ? `<p class="draft-note">${icon('pencil')}This note is a draft and has not been reviewed yet.</p>` : ''}
            <div class="note-actions">
              <button type="button" class="btn" id="shareBtn">${icon('share-2')}Share</button>
              <button type="button" class="btn" id="qrBtn">${icon('qr-code')}QR code</button>
              <button type="button" class="btn" id="printBtn">${icon('printer')}Print</button>
            </div>
            <div class="note-actions classroom-actions" aria-label="Classroom">
              <button type="button" class="btn btn-accent" id="presentBtn">${icon('presentation')}Present</button>
              <button type="button" class="btn" id="notebookBtn">${icon('notebook-text')}Notebook</button>
              <button type="button" class="btn" id="whiteboardBtn">${icon('pen-tool')}Whiteboard</button>
            </div>
          </header>
          ${toc ? `<details class="toc-inline"><summary>${icon('list')}Contents</summary>${toc}</details>` : ''}
          ${linkBox('prereq', 'Before you start', 'footprints', n.prerequisites, 'Read these first if they are new to you.')}
          <div id="noteBody"></div>
          ${linkBox('related', 'See also', 'link', n.related)}
          ${feedbackLink(id)}
          ${prevNext(id, course)}
          <footer class="print-only print-footer">${esc(M.site.title)} · ${esc(location.href.split('#')[0])} · Licensed CC BY-NC-SA 4.0</footer>
        </div>
        ${toc ? `<aside class="toc-side" aria-label="Contents"><div class="toc-title">Contents</div>${toc}</aside>` : ''}
      </div>`;
    const holder = document.getElementById('noteBody');
    holder.replaceWith(article);
    const key = buildAnswerKey(article);
    const related = app.querySelector('.linkbox.related');
    (related || article).insertAdjacentHTML(related ? 'afterend' : 'beforeend', key);

    const noteUrl = location.href.split('#')[0];
    document.getElementById('shareBtn').addEventListener('click', () => shareLink(noteUrl, document.title));
    document.getElementById('qrBtn').addEventListener('click', () => showQr(noteUrl, n.title));
    document.getElementById('printBtn').addEventListener('click', async () => {
      const opts = await printDialog(`Print ${n.title}`);
      if (!opts) return;
      if (opts.mode === 'full') return runPrint(opts, null); // the page itself prints as the full note
      const doc = printDoc('notebook');
      if (!printPiece(doc, n, 'notebook', article, opts.starred)) { doc.remove(); toast('This note has no ⭐ questions yet.'); return; }
      runPrint(opts, doc);
    });
    // Classroom tools live in classroom.js; they read what they need from window.Sutra.
    window.Sutra = { icon, esc, loadScript, LIBS, toast, note: n, noteUrl, subjectTitle: subjectTitle(n.subject), cleanCopy, writeDownParts };
    const classroom = (fn) => () => (window.SutraClassroom ? window.SutraClassroom[fn]() : toast('Still loading, try again'));
    document.getElementById('presentBtn').addEventListener('click', classroom('present'));
    document.getElementById('notebookBtn').addEventListener('click', classroom('notebook'));
    document.getElementById('whiteboardBtn').addEventListener('click', () => window.open('https://excalidraw.com/', '_blank', 'noopener'));
    setupTocTracking();
    setupPrint();
    setupAuthorTools(n, article);

    await Promise.all([mermaidCount ? renderMermaid(article) : null, codeCount ? highlightCode(article) : null]);
    jumpToHash();
  }

  // ---- Author tools, Step A (plan 12, decision 54) ----
  // Links to the note on GitHub: Edit, Copy file path, History, and "Edit this section" beside each
  // ##/### heading (the build records each heading's line). Students never see them: until the admin
  // unlock (Step B) exists they are behind a switch kept in this browser only. Turn it on by opening any
  // page with ?author=on, off with ?author=off or the "Turn off" button. These are only links; GitHub
  // itself decides who may edit.
  const AUTHOR_KEY = 'sutra_author_v1';
  const ADMIN_STORE_KEY = 'sutra_admin_token_v1'; // set by admin.html (Step B); its presence means "author device"
  function authorOn() {
    const q = new URLSearchParams(location.search).get('author');
    if (q === 'on' || q === 'off') {
      try { if (q === 'on') localStorage.setItem(AUTHOR_KEY, '1'); else localStorage.removeItem(AUTHOR_KEY); } catch (e) { /* ignore */ }
      const u = new URL(location.href); u.searchParams.delete('author');
      history.replaceState(null, '', u.pathname + u.search + u.hash);
      toast(q === 'on' ? 'Author tools on (this browser only)' : 'Author tools off');
    }
    try { return localStorage.getItem(AUTHOR_KEY) === '1' || !!localStorage.getItem(ADMIN_STORE_KEY); } catch (e) { return false; }
  }
  // Step B: status changes go through the admin tab (admin.html), the only page that holds the token.
  // Plan v4.1 (decision 56): draft and reviewed only
  const STATUS_MOVES = {
    reviewed: { from: ['draft'], label: 'Mark reviewed', icon: 'circle-check-big' },
    draft: { from: ['reviewed'], label: 'Back to Draft', icon: 'pencil' },
  };
  // the admin tab's state, checked in the background: 'unlocked' | 'locked' | 'closed'
  function watchAdmin(onChange, aliveEl) {
    let state = 'unknown';
    const check = async () => {
      let s;
      try { s = (await adminRequest({ type: 'ping' }, 800)).unlocked ? 'unlocked' : 'locked'; } catch (e) { s = 'closed'; }
      if (s !== state) { state = s; onChange(s); }
    };
    check();
    const t = setInterval(() => { if (aliveEl && !document.body.contains(aliveEl)) clearInterval(t); else if (!document.hidden) check(); }, 10000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) check(); });
    return { get: () => state, check };
  }
  function adminRequest(msg, ms = 2500) {
    return new Promise((resolve, reject) => {
      if (!('BroadcastChannel' in window)) { reject(new Error('This browser cannot talk to the admin page.')); return; }
      const ch = new BroadcastChannel('sutra-admin');
      const reqId = Math.random().toString(36).slice(2);
      const done = (fn, v) => { clearTimeout(timer); ch.close(); fn(v); };
      const timer = setTimeout(() => done(reject, Object.assign(new Error('The admin page is not open.'), { noAdmin: true })), ms);
      ch.onmessage = (ev) => {
        const d = ev.data || {};
        if (d.repo !== M.site.repo) return;
        if (msg.type === 'ping' && d.type === 'pong') done(resolve, d);
        if (d.type === 'result' && d.reqId === reqId) done(resolve, d);
      };
      ch.postMessage({ ...msg, reqId, repo: M.site.repo });
    });
  }
  const openAdmin = () => { const w = window.open('admin.html', 'sutra-admin'); if (w) w.focus(); };
  const ghFile = (path) => path.split('/').map(encodeURIComponent).join('/');
  function ghLinks(n) {
    const repo = M.site.repo, br = encodeURIComponent(M.site.branch || 'main');
    if (!repo || !n.path) return null;
    const base = `https://github.com/${repo}`, p = ghFile(n.path);
    return {
      edit: `${base}/edit/${br}/${p}`,
      history: `${base}/commits/${br}/${p}`,
      line: (l) => `${base}/blob/${br}/${p}?plain=1#L${l}`,
    };
  }
  // Review form (plan 8.0, decision 64; replaces "Report a fix"): Liked / Not clear / Suggestion, sent to
  // the admin tab, which opens a GitHub issue labelled "improvement" and the subject ID.
  const REVIEW_KINDS = [['liked', 'Liked', 'thumbs-up'], ['unclear', 'Not clear', 'message-circle-question'], ['suggestion', 'Suggestion', 'message-square-plus']];
  function openReview(n, article, stateOf) {
    let dlg = document.getElementById('reviewDialog');
    if (dlg) dlg.remove();
    const heads = [...article.querySelectorAll('h2, h3')].filter((h) => h.id && !h.closest('blockquote, .callout, .answer-key'));
    dlg = document.createElement('dialog');
    dlg.id = 'reviewDialog';
    dlg.className = 'review-dialog';
    dlg.innerHTML = `<form method="dialog" class="review-form">
      <h2>${icon('message-square-plus')}Review: ${esc(n.title)}</h2>
      <div class="review-kinds" role="radiogroup" aria-label="Kind">${REVIEW_KINDS.map(([v, l, ic], i) =>
        `<label class="review-kind"><input type="radio" name="kind" value="${v}"${i === 1 ? ' checked' : ''}>${icon(ic)}${l}</label>`).join('')}</div>
      <label>Section<select name="heading"><option value="">The whole note</option>${heads.map((h) =>
        `<option value="${esc(h.id)}">${h.tagName === 'H3' ? '— ' : ''}${esc(h.querySelector('.h-text') ? h.querySelector('.h-text').textContent : h.textContent)}</option>`).join('')}</select></label>
      <label>What to keep, fix or add<textarea name="text" rows="4" placeholder="e.g. Q2's example is confusing; use a UPI payment instead"></textarea></label>
      <p class="review-msg" aria-live="polite"></p>
      <div class="review-actions"><button type="button" class="btn" value="cancel">Cancel</button><button type="submit" class="btn btn-accent" value="send">Send</button></div>
    </form>`;
    document.body.appendChild(dlg);
    const f = dlg.querySelector('form');
    const msg = dlg.querySelector('.review-msg');
    f.querySelector('[value="cancel"]').addEventListener('click', () => dlg.close());
    const here = location.hash && document.getElementById(location.hash.slice(1));
    if (here && heads.includes(here)) f.heading.value = here.id;
    f.addEventListener('submit', async (e) => {
      e.preventDefault();
      const kind = f.kind.value, text = f.text.value.trim();
      if (kind !== 'liked' && !text) { msg.textContent = 'Write what is not clear or what to change.'; return; }
      if (stateOf() !== 'unlocked') { openAdmin(); msg.textContent = 'Unlock the admin page (it opens in another tab), then press Send again.'; return; }
      const h = heads.find((x) => x.id === f.heading.value);
      const line = h ? ((n.headings || []).find((x) => x.text && h.querySelector('.h-text') && x.text.replace(/\W+/g, '').toLowerCase() === h.querySelector('.h-text').textContent.replace(/\W+/g, '').toLowerCase()) || {}).line : null;
      msg.textContent = 'Sending…';
      try {
        const r = await adminRequest({ type: 'create-issue', id: params.get('id'), kind, text,
          heading: h ? (h.querySelector('.h-text') || h).textContent.trim() : '', anchor: h ? h.id : '', line: line || null }, 30000);
        if (!r.ok) { msg.textContent = r.error || 'Could not send.'; return; }
        dlg.close();
        toast(`Sent as issue #${r.number}.`);
      } catch (err) { msg.textContent = err.noAdmin ? 'The admin page did not answer. Is it open and unlocked?' : err.message; }
    });
    dlg.showModal();
  }

  function setupAuthorTools(n, article) {
    const on = authorOn();
    document.body.classList.toggle('author-on', on);
    const gh = ghLinks(n);
    if (!on || !gh) return;
    const bar = document.createElement('div');
    bar.className = 'author-bar';
    bar.setAttribute('aria-label', 'Author tools');
    bar.innerHTML = `
      <span class="author-label">${icon('user-pen')}Author</span>
      <a class="btn" href="${gh.edit}" target="_blank" rel="noopener">${icon('square-pen')}Edit on GitHub</a>
      <button type="button" class="btn" data-act="copy-path" title="${esc(n.path)}">${icon('copy')}Copy file path</button>
      <a class="btn" href="${gh.history}" target="_blank" rel="noopener">${icon('history')}History</a>
      <span class="author-status status-${esc(n.status)}">${esc(n.status)}</span>
      ${n.lectures ? `<span class="author-lectures" title="Private: for the lesson plan, never shown to students">${n.lectures} lecture${n.lectures === 1 ? '' : 's'}</span>` : ''}
      <button type="button" class="btn" data-act="review">${icon('message-square-plus')}Review</button>
      <span class="author-moves"></span>
      <span class="admin-chip" title="The admin page holds the GitHub token; status changes go through it"></span>
      <a class="btn" href="admin.html" target="sutra-admin" data-act="admin">${icon('layout-dashboard')}Admin</a>
      <button type="button" class="btn author-off" data-act="author-off" title="Hide the author tools in this browser">Turn off</button>`;
    document.querySelector('.note-head .note-actions').before(bar);
    bar.querySelector('[data-act="copy-path"]').addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(n.path); toast('File path copied'); } catch (e) { toast(n.path); }
    });
    bar.querySelector('[data-act="review"]').addEventListener('click', () => openReview(n, article, () => adminState));
    const moves = bar.querySelector('.author-moves');
    // know the admin tab's state before a tap, so the tap itself can open it (no popup blocking)
    let adminState = 'unknown';
    const chip = bar.querySelector('.admin-chip');
    const watcher = watchAdmin((st) => {
      adminState = st;
      chip.innerHTML = { unlocked: `${icon('lock-open')}Admin unlocked`, locked: `${icon('lock')}Admin locked`, closed: '' }[st] || '';
      chip.className = `admin-chip is-${st}`;
    }, bar);
    const checkAdmin = () => watcher.check();
    const drawMoves = () => {
      bar.querySelector('.author-status').className = `author-status status-${n.status}`;
      bar.querySelector('.author-status').textContent = n.status;
      moves.innerHTML = Object.entries(STATUS_MOVES).filter(([, mv]) => mv.from.includes(n.status))
        .map(([to, mv]) => `<button type="button" class="btn" data-to="${to}">${icon(mv.icon)}${mv.label}</button>`).join('');
      moves.querySelectorAll('[data-to]').forEach((b) => b.addEventListener('click', async () => {
        if (adminState !== 'unlocked') {
          openAdmin(); // inside the tap, so the browser allows it
          toast(adminState === 'locked' ? 'Unlock the admin page, then tap again.' : 'Opening the admin page: unlock it, then tap again.');
          checkAdmin();
          return;
        }
        b.disabled = true;
        try {
          const r = await adminRequest({ type: 'set-status', id: n.id || params.get('id'), to: b.dataset.to }, 20000);
          if (!r.ok) {
            toast(r.error || 'Could not change the status.');
            if (r.locked) { adminState = 'locked'; checkAdmin(); }
            b.disabled = false; return;
          }
          n.status = r.status;
          drawMoves();
          toast(`Now ${r.status}. The site updates in a minute or two.`);
        } catch (e) {
          b.disabled = false;
          toast(e.noAdmin ? 'The admin page did not answer. Open it and unlock it, then tap again.' : e.message);
          if (e.noAdmin) checkAdmin();
        }
      }));
    };
    drawMoves();
    bar.querySelector('[data-act="author-off"]').addEventListener('click', () => {
      try { localStorage.removeItem(AUTHOR_KEY); } catch (e) { /* ignore */ }
      document.body.classList.remove('author-on');
      bar.remove(); article.querySelectorAll('.sec-edit').forEach((a) => a.remove());
      toast('Author tools off. Open any page with ?author=on to show them again.');
    });
    // "Edit this section": match the page's ##/### headings to the build's list. When the two lists have
    // the same sequence of levels they line up one to one; otherwise match by text (maths read back
    // from its TeX source), and leave a heading without a link rather than point at a wrong line.
    const want = (n.headings || []).filter((h) => h.line && (h.level === 2 || h.level === 3));
    const heads = [...article.querySelectorAll('h2, h3')].filter((h) => !h.closest('blockquote, .callout, .answer-key'));
    const key = (t) => String(t).toLowerCase().replace(/\$/g, '').replace(/[^a-z0-9]+/g, '');
    const textOf = (h) => {
      const c = (h.querySelector('.h-text') || h).cloneNode(true);
      c.querySelectorAll('.katex').forEach((k) => { const tex = k.querySelector('annotation'); k.replaceWith(tex ? tex.textContent : k.textContent); });
      return c.textContent;
    };
    const sameShape = want.length === heads.length && want.every((w, i) => w.level === Number(heads[i].tagName[1]));
    let k = 0;
    heads.forEach((h, i) => {
      let j;
      if (sameShape) j = i;
      else {
        const t = key(textOf(h));
        j = k;
        while (j < want.length && j < k + 4 && !(want[j].level === Number(h.tagName[1]) && key(want[j].text) === t)) j++;
        if (j >= want.length || j >= k + 4) return;
        k = j + 1;
      }
      const a = document.createElement('a');
      a.className = 'sec-edit';
      a.href = gh.line(want[j].line);
      a.target = '_blank'; a.rel = 'noopener';
      a.title = `Edit this section on GitHub (line ${want[j].line})`;
      a.setAttribute('aria-label', a.title);
      a.innerHTML = icon('pencil');
      h.appendChild(a);
    });
  }

  function jumpToHash() {
    if (!location.hash) return;
    const el = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (!el) return;
    for (let d = el.closest('details'); d; d = d.parentElement.closest('details')) d.open = true;
    el.scrollIntoView();
  }
  window.addEventListener('hashchange', jumpToHash);

  function setupTocTracking() {
    const links = [...document.querySelectorAll('.toc-side a')];
    if (!links.length || !('IntersectionObserver' in window)) return;
    const byId = new Map(links.map((a) => [a.getAttribute('href').slice(1), a]));
    const obs = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        links.forEach((a) => a.classList.remove('active'));
        const a = byId.get(e.target.id);
        if (a) a.classList.add('active');
      });
    }, { rootMargin: '0px 0px -75% 0px' });
    document.querySelectorAll('.note-body h2, .note-body h3').forEach((h) => obs.observe(h));
  }

  // While printing, open collapsed boxes and flashcards (answers stay hidden: they print in the answer key).
  function setupPrint() {
    let opened = [];
    window.addEventListener('beforeprint', () => {
      opened = [...document.querySelectorAll('.note-body details:not([open]):not(.callout-answer)')];
      opened.forEach((d) => { d.open = true; });
    });
    window.addEventListener('afterprint', () => { opened.forEach((d) => { d.open = false; }); opened = []; });
  }

  // ---------------- boot ----------------

  setupSettings();
  authorOn(); // ?author=on / ?author=off work on every page
  loadManifest().then(() => {
    if (page === 'home') renderHome();
    else if (page === 'path') return renderPath();
    else if (page === 'note') return renderNote();
    else if (page === 'whatsnew') renderWhatsNew();
    else if (page === 'syllabus') renderSyllabus();
  }).catch((e) => {
    console.error(e);
    notice(`Couldn't load the site data. If you opened this file directly from your computer, run <code>npm run serve</code> and open <a href="http://localhost:8000">localhost:8000</a>.`);
  });
})();

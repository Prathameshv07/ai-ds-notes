// Tests for scripts/build.mjs. Each test writes a throwaway content tree of
// placeholder notes into a temp folder (never real teaching content).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { build } from '../scripts/build.mjs';
import { execFileSync } from 'node:child_process';

function tree(files) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'notes-'));
  for (const [p, text] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(root, p)), { recursive: true });
    fs.writeFileSync(path.join(root, p), text);
  }
  return root;
}

const quiz = (n) => `> [!quiz] Q${n}. Placeholder question?
> (A) one
> (B) two
>
> > [!answer]- Answer: A
> > Placeholder explanation.
`;

function note(id, { subject = 'databases', prerequisites = [], related = [], drop = [], body = '', extra = {} } = {}) {
  const fm = {
    id, title: `Title ${id}`, subject, level: 'core', type: 'theory', status: 'draft', time: '5 min',
    ...extra,
  };
  const fmText = Object.entries(fm).map(([k, v]) => `${k}: ${v}`).join('\n');
  const sections = {
    'Why should you care?': 'Placeholder text for engine testing.',
    'In one line': 'Placeholder.',
    'Explained': `### Q1. Placeholder?\nPlaceholder. ${body}`,
    'Key facts and formulas': '> [!important] Key facts\n> - Placeholder.',
    'Self-check': [1, 2, 3].map(quiz).join('\n'),
    'Flashcards': `Front ${id} one :: Back one\nFront ${id} two :: Back two`,
    'Sources': '- Placeholder source',
  };
  const md = Object.entries(sections)
    .filter(([k]) => !drop.includes(k))
    .map(([k, v]) => `## ${k}\n\n${v}\n`).join('\n');
  return `---\n${fmText}\nprerequisites: [${prerequisites.join(', ')}]\nrelated: [${related.join(', ')}]\nsources:\n  - "Placeholder"\n---\n\n${md}`;
}

const subject = (id, ids) => `---\nid: ${id}\ntitle: Subject ${id}\ntype: subject\n---\n${ids.map((x, i) => `${i + 1}. [[${x}]]`).join('\n')}\n`;
const course = `---\nid: data-scientist\ntitle: Data Scientist\ntype: course\nsummary: Placeholder.\n---\n## Stage 1 · Foundations\n*Why: placeholder.*\n- [[aa]]\n- [[future-note]]\n\n## Stage 2 · Core\n- [[bb]]\n`;

const registry = (...rows) => '| id | title | subject | type | status |\n|---|---|---|---|---|\n' +
  rows.map((r) => `| ${r.join(' | ')} |`).join('\n') + '\n';
const FUTURE = ['future-note', 'Future Note', 'databases', 'theory', 'planned'];

const errors = (r) => r.problems.filter((p) => p.level === 'error').map((p) => p.msg);
const warnings = (r) => r.problems.filter((p) => p.level === 'warning').map((p) => p.msg);

function validTree() {
  return tree({
    'content/concepts/databases/aa.md': note('aa', { related: ['bb'] }),
    'content/concepts/databases/bb.md': note('bb', { prerequisites: ['aa'], body: 'See [[aa|the first note]] and [[future-note]].' }),
    'content/subjects/databases.md': subject('databases', ['aa', 'bb']),
    'content/courses/data-scientist.md': course,
    'REGISTRY.md': registry(FUTURE),
  });
}

test('valid tree builds and writes all outputs', () => {
  const root = validTree();
  const r = build({ root });
  assert.deepEqual(errors(r), []);
  for (const f of ['manifest', 'graph', 'search', 'flashcards']) {
    assert.ok(fs.existsSync(path.join(root, 'dist/data', `${f}.json`)), `${f}.json missing`);
  }
  assert.ok(fs.existsSync(path.join(root, 'dist/content/concepts/databases/aa.md')));

  const m = JSON.parse(fs.readFileSync(path.join(root, 'dist/data/manifest.json'), 'utf8'));
  assert.deepEqual(Object.keys(m.notes), ['aa', 'bb']);
  assert.deepEqual(m.notes.aa.backlinks, ['bb']);
  assert.ok(m.planned['future-note'], 'unknown ID should become planned');
  assert.deepEqual(m.planned['future-note'].referencedBy.sort(), ['bb', 'course:data-scientist']);
  assert.deepEqual(m.subjects[0].order, ['aa', 'bb']);
  assert.equal(m.courses[0].stages[0].why, 'Why: placeholder.');
  assert.deepEqual(m.courses[0].stages[0].items, ['aa', 'future-note']);
  assert.equal(m.notes.aa.quizzes, 3);

  const cards = JSON.parse(fs.readFileSync(path.join(root, 'dist/data/flashcards.json'), 'utf8'));
  assert.equal(cards.length, 4);

  const reg = fs.readFileSync(path.join(root, 'REGISTRY.md'), 'utf8');
  assert.match(reg, /\| aa \| Title aa \| databases \| theory \| draft \|/);
  assert.match(reg, /\| future-note \| Future Note \| databases \| theory \| planned \|/);
});

test('card IDs are stable across builds', () => {
  const root = validTree();
  build({ root });
  const a = fs.readFileSync(path.join(root, 'dist/data/flashcards.json'), 'utf8');
  build({ root });
  const b = fs.readFileSync(path.join(root, 'dist/data/flashcards.json'), 'utf8');
  assert.equal(a, b);
});

test('duplicate ID fails', () => {
  const root = tree({
    'content/concepts/databases/aa.md': note('aa'),
    'content/concepts/ml/aa.md': note('aa', { subject: 'ml' }),
  });
  assert.ok(errors(build({ root })).some((e) => e.includes('duplicate id "aa"')));
});

const v5theory = (id, opts = {}) => `---\nid: ${id}\ntitle: T ${id}\nsubject: databases\nlevel: core\ntype: theory\nstatus: draft\nlectures: ${opts.lectures ?? 1}\nsources:\n  - "A. Author, Big Book, 2nd ed., Ch. 3 (verify)"\n---\n` +
  (opts.sections ?? ['Hook', 'Explained', 'Quick quiz', 'Summary']).map((h) => `## ${h}\n\n` + ({
    Hook: 'A real-life example.\n',
    Explained: (opts.explained ?? '### Q1. What is it? ⭐\n\n==It is a thing.==\n\n### Q2. Why? ⭐\n\n==Because.==\n') ,
    'Quick quiz': (opts.quiz ?? '### Q3. Quick one?\n\nAnswer.\n'),
    Summary: (opts.summary ?? '- one\n- two\n- three\n- four\n'),
  }[h] ?? 'Placeholder.\n')).join('\n');

test('template v5 (plan 8.0): a v5 note missing a section or out of order fails; an older note only warns', () => {
  let r = build({ root: tree({ 'content/concepts/databases/aa.md': v5theory('aa', { sections: ['Hook', 'Explained', 'Quick quiz'] }) }) });
  assert.ok(errors(r).includes('missing required section: ## Summary'), errors(r).join(' | '));
  r = build({ root: tree({ 'content/concepts/databases/aa.md': v5theory('aa', { sections: ['Explained', 'Hook', 'Quick quiz', 'Summary'] }) }) });
  assert.ok(errors(r).some((e) => e.includes('"## Hook" is out of order (template v5)')), errors(r).join(' | '));
  r = build({ root: tree({ 'content/concepts/databases/aa.md': v5theory('aa') }) });
  assert.deepEqual(errors(r), []);
  assert.ok(!r.problems.some((p) => p.file.endsWith('aa.md') && p.level === 'warning'), r.problems.filter((p) => p.file.endsWith('aa.md')).map((p) => p.msg).join(' | '));
  // an older note (old sections, even with some missing): one warning, no errors
  r = build({ root: tree({ 'content/concepts/databases/aa.md': note('aa', { drop: ['Flashcards', 'Self-check'] }) }) });
  assert.deepEqual(errors(r), []);
  const old = r.problems.filter((p) => p.file.endsWith('aa.md') && p.msg.startsWith('older template'));
  assert.equal(old.length, 1);
  assert.match(old[0].fix, /^v5 theory: Hook → Explained → Quick quiz → Summary; not in v5: Why should you care\?/);
  assert.ok(!r.problems.some((p) => p.msg.includes('missing required section') || p.msg.includes('out of order')));
});

test('template v5 limits: ⭐ count, quiz size, summary lines, lectures, [2M] (warnings)', () => {
  const root = tree({ 'content/concepts/databases/aa.md': v5theory('aa', {
    explained: '### Q1. Only one ⭐\n\n==x==\n\n### Q2. Other [2M]\n\nx\n', quiz: '### Q3. A? ⭐\n\nx\n\n### Q4. B?\n\nx\n\n### Q5. C?\n\nx\n', summary: '- one\n', lectures: 3 }) });
  const r = build({ root });
  assert.deepEqual(errors(r), []);
  const w = warnings(r).join(' | ');
  for (const t of ['Explained has 1 ⭐ question (template v5: 2–3)', 'Quick quiz has 3 questions (template v5: 1–2)', 'a Quick quiz question has a ⭐', 'Summary has 1 lines', 'lectures: 3 (expected 0.5, 1 or 2)', '[2M] in a v5 note']) assert.ok(w.includes(t), t);
});

test('malformed link fails', () => {
  const root = tree({ 'content/concepts/databases/aa.md': note('aa', { body: '[[Normalization]] and [[gradient descent]]' }) });
  const e = errors(build({ root }));
  assert.ok(e.some((x) => x.includes('malformed link [[Normalization]]')));
  assert.ok(e.some((x) => x.includes('malformed link [[gradient descent]]')));
});

test('link to an ID that is neither written nor planned fails, with a hint', () => {
  const root = tree({
    'content/concepts/databases/normalization.md': note('normalization'),
    'content/concepts/databases/aa.md': note('aa', { body: 'See [[normalisation]].' }),
  });
  const e = errors(build({ root }));
  assert.ok(e.some((x) => x.includes('broken link [[normalisation]]') && x.includes('did you mean "normalization"')));
});

test('link to a planned row is valid', () => {
  const root = tree({
    'content/concepts/databases/aa.md': note('aa', { body: 'See [[later-topic]].' }),
    'REGISTRY.md': registry(['later-topic', 'Later Topic', 'ml', 'theory', 'planned']),
  });
  assert.deepEqual(errors(build({ root })), []);
});

test('planned ID similar to an existing ID warns', () => {
  const root = tree({
    'content/concepts/databases/normalization.md': note('normalization'),
    'REGISTRY.md': registry(['normalisation', 'Normalisation', 'databases', 'theory', 'planned']),
  });
  assert.ok(warnings(build({ root })).some((w) => w.includes('"normalisation" looks very similar to written note "normalization"')));
});

test('incomplete planned row fails', () => {
  const root = tree({
    'content/concepts/databases/aa.md': note('aa'),
    'REGISTRY.md': registry(['later-topic', '?', 'maths', 'theory', 'planned']),
  });
  const e = errors(build({ root }));
  assert.ok(e.some((x) => x.includes('planned row "later-topic"') && x.includes('title is missing') && x.includes('unknown subject "maths"')));
});

test('written note replaces its planned row; differences warn', () => {
  const root = tree({
    'content/concepts/databases/aa.md': note('aa'),
    'REGISTRY.md': registry(['aa', 'Old Title', 'ml', 'theory', 'planned']),
  });
  const r = build({ root });
  assert.deepEqual(errors(r), []);
  assert.ok(warnings(r).some((w) => w.includes('"aa" is now written') && w.includes('title "Old Title"') && w.includes('subject "ml"')));
  const reg = fs.readFileSync(path.join(root, 'REGISTRY.md'), 'utf8');
  assert.match(reg, /\| aa \| Title aa \| databases \| theory \| draft \|/);
  assert.doesNotMatch(reg, /Old Title/);
});

test('practical v5 and project notes: required sections; no Sources section needed (decision 66)', () => {
  const doc = (id, type, sections) => `---\nid: ${id}\ntitle: T\nsubject: python\nlevel: core\ntype: ${type}\n${type === 'practical' ? 'practical: 1\n' : ''}status: draft\ntime: 5 min\nsources: [x]\n---\n` +
    sections.map((h) => `## ${h}\n\nPlaceholder.\n`).join('\n');
  const root = tree({
    'content/concepts/python/pr-ok-practical.md': doc('pr-ok-practical', 'practical', ['Aim', 'Before the lab', 'Steps', 'Output', 'Common errors and fixes']),
    'content/concepts/python/pr-bad-practical.md': doc('pr-bad-practical', 'practical', ['Aim', 'Steps', 'Output', 'Common errors and fixes']),
    'content/concepts/python/pj-ok.md': doc('pj-ok', 'project', ['Problem', 'Steps', 'Expected result', 'What interviewers ask about this']),
    'content/concepts/python/pj-bad.md': doc('pj-bad', 'project', ['Problem', 'Steps', 'What interviewers ask about this']),
  });
  const r = build({ root });
  const e = r.problems.filter((p) => p.level === 'error');
  assert.deepEqual(e.map((p) => `${p.file}: ${p.msg}`).sort(), [
    'content/concepts/python/pj-bad.md: missing required section: ## Expected result',
    'content/concepts/python/pr-bad-practical.md: missing required section: ## Before the lab',
  ]);
  assert.ok(!r.problems.some((p) => p.file.endsWith('pr-ok-practical.md')), 'a complete v5 practical has no problems');
});

test('prerequisite cycle fails', () => {
  const root = tree({
    'content/concepts/databases/aa.md': note('aa', { prerequisites: ['bb'] }),
    'content/concepts/databases/bb.md': note('bb', { prerequisites: ['aa'] }),
  });
  assert.ok(errors(build({ root })).some((e) => e.startsWith('prerequisite cycle')));
});

test('subject must match folder; id must match file name', () => {
  const root = tree({ 'content/concepts/ml/aa.md': note('bb', { subject: 'databases' }) });
  const e = errors(build({ root }));
  assert.ok(e.some((x) => x.includes('must match the file name')));
  assert.ok(e.some((x) => x.includes('file is in concepts/ml/')));
});

test('links and headings inside code blocks are ignored', () => {
  const body = '\n\n```python\n## Flashcards\nx = d[[0]]\n```\n\nInline `[[Bad Link]]` too.';
  const root = tree({ 'content/concepts/databases/aa.md': note('aa', { body }) });
  const r = build({ root });
  assert.deepEqual(errors(r), []);
  assert.ok(!warnings(r).some((w) => w.includes('appears twice')));
});

test('registry keeps hand-written planned rows and guards published IDs', () => {
  const root = validTree();
  fs.writeFileSync(path.join(root, 'REGISTRY.md'),
    '| id | title | subject | type | status |\n|---|---|---|---|---|\n' +
    '| future-note | Future Note | databases | theory | planned |\n' +
    '| gone-note | Gone | databases | theory | published |\n');
  const r = build({ root });
  assert.ok(errors(r).some((e) => e.includes('"gone-note" is "published" but no note file exists')));

  fs.writeFileSync(path.join(root, 'REGISTRY.md'),
    '| id | title | subject | type | status |\n|---|---|---|---|---|\n' +
    '| future-note | Future Note | databases | theory | planned |\n' +
    '| gradient-descent | Gradient Descent | calculus | theory | planned |\n');
  const r2 = build({ root });
  assert.deepEqual(errors(r2), []);
  const reg = fs.readFileSync(path.join(root, 'REGISTRY.md'), 'utf8');
  assert.match(reg, /\| future-note \| Future Note \| databases \| theory \| planned \|/);
  assert.match(reg, /\| gradient-descent \| Gradient Descent \| calculus \|/);
});

test('--check writes nothing and flags a stale registry', () => {
  const root = validTree();
  const r = build({ root, check: true });
  assert.deepEqual(errors(r), []);
  assert.ok(!fs.existsSync(path.join(root, 'dist')));
  assert.equal(fs.readFileSync(path.join(root, 'REGISTRY.md'), 'utf8'), registry(FUTURE));
  assert.ok(warnings(r).some((w) => w.includes('out of date')));
});

test('quiz without answer fails', () => {
  const md = note('aa').replace('> > [!answer]- Answer: A', '> > no answer here');
  const root = tree({ 'content/concepts/databases/aa.md': md });
  assert.ok(errors(build({ root })).some((e) => e.includes('each question needs one answer')));
});

test('similar-ID check: typos warn, distinct concepts do not', () => {
  const root = tree({
    'content/concepts/databases/normalization.md': note('normalization'),
    'REGISTRY.md': registry(
      ['denormalization', 'Denormalization', 'databases', 'theory', 'planned'],
      ['noramlization', 'Typo', 'databases', 'theory', 'planned'],
      ['normal-ization', 'Typo', 'databases', 'theory', 'planned'],
    ),
  });
  const w = warnings(build({ root })).filter((x) => x.includes('looks very similar'));
  assert.ok(!w.some((x) => x.includes('"denormalization"')));
  assert.ok(w.some((x) => x.includes('"noramlization"')));
  assert.ok(w.some((x) => x.includes('"normal-ization"')));
});

test('build copies the reader engine and adds site data to the manifest', () => {
  const root = validTree();
  fs.mkdirSync(path.join(root, 'content/assets/img/databases'), { recursive: true });
  fs.writeFileSync(path.join(root, 'content/assets/img/databases/er.png'), 'x');
  build({ root });
  for (const f of ['index.html', 'path.html', 'note.html', 'assets/reader.js', 'assets/notes.css', 'assets/icons.js', 'assets/sections.js', 'assets/classroom.js', 'whats-new.html', 'syllabus.html', '.nojekyll']) {
    assert.ok(fs.existsSync(path.join(root, 'dist', f)), `${f} missing from dist`);
  }
  const m = JSON.parse(fs.readFileSync(path.join(root, 'dist/data/manifest.json'), 'utf8'));
  assert.ok(m.site.title);
  assert.equal(m.subjectTitles.databases, 'Subject databases'); // subject index title wins
  assert.equal(m.subjectTitles.ml, 'Machine Learning'); // config fallback
  assert.equal(m.assets['er.png'], 'content/assets/img/databases/er.png');
});

test('subject index level headings become groups; flat order kept for navigation', () => {
  const root = validTree();
  fs.writeFileSync(path.join(root, 'content/subjects/databases.md'),
    '---\nid: databases\ntitle: DB\ntype: subject\n---\n## Basics\n1. [[aa]]\n\n## Design\n2. [[bb]]\n3. [[future-note]]\n');
  build({ root });
  const m = JSON.parse(fs.readFileSync(path.join(root, 'dist/data/manifest.json'), 'utf8'));
  assert.deepEqual(m.subjects[0].order, ['aa', 'bb', 'future-note']);
  assert.deepEqual(m.subjects[0].groups, [
    { title: 'Basics', sub: null, items: ['aa'] },
    { title: 'Design', sub: null, items: ['bb', 'future-note'] },
  ]);
});

test('a repository with no content/ yet still builds an empty site', () => {
  const root = tree({ 'README.md': 'x' });
  const r = build({ root });
  assert.deepEqual(errors(r), []);
  assert.ok(fs.existsSync(path.join(root, 'dist/index.html')));
  const m = JSON.parse(fs.readFileSync(path.join(root, 'dist/data/manifest.json'), 'utf8'));
  assert.deepEqual(m.notes, {});
});

test('registry: written rows get summary (first sentence of "In one line") and prerequisites', () => {
  const long = 'A database management system is software that stores, organises and protects shared data for many users at once, safely and efficiently';
  const root = tree({
    'content/concepts/databases/aa.md': note('aa').replace('## In one line\n\nPlaceholder.', '## In one line\n\nStores **shared** data, see [[bb|the bb note]]. Second sentence is ignored.'),
    'content/concepts/databases/bb.md': note('bb', { prerequisites: ['aa', 'cc'] }).replace('## In one line\n\nPlaceholder.', `## In one line\n\n${long}.`),
    'content/concepts/databases/cc.md': note('cc'),
  });
  build({ root });
  const reg = fs.readFileSync(path.join(root, 'REGISTRY.md'), 'utf8');
  assert.match(reg, /\| id \| title \| subject \| type \| status \| summary \| prerequisites \|/);
  assert.match(reg, /\| aa \| Title aa \| databases \| theory \| draft \| Stores shared data, see the bb note \|  \|/);
  const bb = reg.split('\n').find((l) => l.startsWith('| bb |'));
  const summary = bb.split(' | ')[5];
  assert.ok(summary.endsWith('…') && summary.length <= 121, `trimmed summary: ${summary}`);
  assert.ok(bb.endsWith('| aa, cc |'));
  const m = JSON.parse(fs.readFileSync(path.join(root, 'dist/data/manifest.json'), 'utf8'));
  assert.equal(m.notes.aa.summary, 'Stores shared data, see the bb note');
});

test('registry: planned rows keep hand-typed summary and prerequisites; old 5-column rows still parse', () => {
  const root = validTree();
  fs.writeFileSync(path.join(root, 'REGISTRY.md'),
    '| id | title | subject | type | status | summary | prerequisites |\n|---|---|---|---|---|---|---|\n' +
    '| future-note | Future Note | databases | theory | planned | Covers: a, b \\| c, and d | aa, bb |\n' +
    '| old-style | Old Style | ml | theory | planned |\n');
  const r = build({ root });
  assert.deepEqual(errors(r), []);
  const reg = fs.readFileSync(path.join(root, 'REGISTRY.md'), 'utf8');
  assert.match(reg, /\| future-note \| Future Note \| databases \| theory \| planned \| Covers: a, b \\\| c, and d \| aa, bb \|/);
  assert.match(reg, /\| old-style \| Old Style \| ml \| theory \| planned \|  \|  \|/);
  // a second build leaves the file unchanged
  build({ root });
  assert.equal(fs.readFileSync(path.join(root, 'REGISTRY.md'), 'utf8'), reg);
});

test('summary keeps maths subscripts and snake_case, drops emphasis markers', () => {
  const root = tree({
    'content/concepts/databases/aa.md': note('aa').replace('## In one line\n\nPlaceholder.',
      '## In one line\n\nThe mean $x_i$ of _each_ user_id is **bold**.'),
  });
  build({ root });
  const m = JSON.parse(fs.readFileSync(path.join(root, 'dist/data/manifest.json'), 'utf8'));
  assert.equal(m.notes.aa.summary, 'The mean $x_i$ of each user_id is bold');
});

test('syllabus field, answer-skeleton highlights and [!beyond] checks', () => {
  const eight = Array.from({ length: 8 }, (_, i) => `- ==point ${i + 1}== more words`).join('\n');
  const seven = Array.from({ length: 7 }, (_, i) => `- ==point ${i + 1}== more words`).join('\n');
  const body = `\n\n### Q2. Long answer?\n${eight}\n\n### Q3. Fine answer?\n${seven} and \`==code==\`\n\n> [!beyond] Extra\n> A ==beyond highlight==.`;
  const md = note('aa', { body }).replace('## In one line\n\nPlaceholder.', '## In one line\n\n==Do not highlight here.==')
    .replace('## Why should you care?\n\nPlaceholder text for engine testing.', '## Why should you care?\n\n==Not for copying.==');
  const w = warnings(build({ root: tree({ 'content/concepts/databases/aa.md': md }) }));
  assert.ok(w.some((x) => x.includes('already a write-down section')), 'highlight in a write-down section warns');
  assert.ok(w.some((x) => x.includes('"## Why should you care?" is for reading')), 'highlight in a reading section warns');
  assert.ok(w.some((x) => x.includes('"Q2. Long answer?" has 8 ==highlights==')), 'more than 7 in one answer warns');
  assert.ok(!w.some((x) => x.includes('Q3. Fine answer?')), '7 in one answer is fine (code ignored)');
  assert.ok(w.some((x) => x.includes('highlight inside a [!beyond] box')), 'highlight in [!beyond] warns');
  assert.ok(w.some((x) => x.includes('uses [!beyond] but has no "syllabus"')), '[!beyond] without syllabus warns');

  // many highlights across a note are fine when each answer stays within the limit (old 5-per-note cap gone)
  const many = [2, 3, 4].map((q) => `### Q${q}. Answer?\n${seven}`).join('\n\n');
  let root = tree({ 'content/concepts/databases/aa.md': note('aa', { body: `\n\n${many}\n\n> [!beyond] Extra\n> Placeholder.`, extra: { syllabus: '[UDSII-002]' } }) });
  const r = build({ root });
  assert.deepEqual(errors(r), []);
  assert.ok(!warnings(r).some((x) => /beyond|highlight/.test(x)), JSON.stringify(warnings(r)));
  const m = JSON.parse(fs.readFileSync(path.join(root, 'dist/data/manifest.json'), 'utf8'));
  assert.deepEqual(m.notes.aa.syllabus, ['UDSII-002']);

  root = tree({ 'content/concepts/databases/aa.md': note('aa', { extra: { syllabus: 'UDSII-002' } }) });
  assert.ok(errors(build({ root })).some((x) => x.includes('syllabus must be a list')));
});

const introNote = (subject, id = `${subject}-intro`) => `---\nid: ${id}\ntitle: Intro\nsubject: ${subject}\ntype: intro\nstatus: draft\ntime: 5 min\nsources: [x]\n---\n` +
  ['Why this subject matters', 'A short story', 'Where it is used today', 'What you will be able to do', 'Careers that use it', 'Map of the subject', 'Sources']
    .map((h) => `## ${h}\n\nPlaceholder.\n`).join('\n');

test('intro notes: required sections, ID rule, no level needed, first in the index', () => {
  let root = tree({
    'content/concepts/databases/databases-intro.md': introNote('databases'),
    'content/concepts/databases/aa.md': note('aa'),
    'content/subjects/databases.md': subject('databases', ['aa', 'databases-intro']),
  });
  let r = build({ root });
  assert.deepEqual(errors(r), []);
  assert.ok(warnings(r).some((w) => w.includes('"databases-intro" should be first')));
  const m = JSON.parse(fs.readFileSync(path.join(root, 'dist/data/manifest.json'), 'utf8'));
  assert.equal(m.subjects[0].intro, 'databases-intro');

  root = tree({ 'content/concepts/databases/db-start.md': introNote('databases', 'db-start') });
  assert.ok(errors(build({ root })).some((e) => e.includes('must be "databases-intro"')));
  root = tree({ 'content/concepts/databases/databases-intro.md': introNote('databases').replace('## A short story\n\nPlaceholder.\n', '') });
  assert.ok(errors(build({ root })).includes('missing required section: ## A short story'));
});

test('alt text: diagrams need accTitle and accDescr, images need alt text', () => {
  const md = note('aa', { body: '\n\n```mermaid\nflowchart LR\n  A --> B\n```\n\n```mermaid\nflowchart LR\n  accTitle: T\n  accDescr: D\n  A --> B\n```\n\n![](x.png) ![ok](y.png) ![[z.png]] ![[w.png|fine]]' });
  const w = warnings(build({ root: tree({ 'content/concepts/databases/aa.md': md }) }));
  assert.equal(w.filter((x) => x.includes('no accTitle or accDescr')).length, 1);
  assert.equal(w.filter((x) => x.includes('image without alt text')).length, 1); // one line, two bad images
});

test('last updated and added dates come from git history', () => {
  const root = validTree();
  const git = (...a) => execFileSync('git', ['-C', root, ...a], { stdio: 'ignore' });
  git('init', '-q'); git('config', 'user.email', 't@t'); git('config', 'user.name', 't');
  git('add', '-A');
  execFileSync('git', ['-C', root, '-c', 'commit.gpgsign=false', 'commit', '-q', '-m', 'first'], { stdio: 'ignore', env: { ...process.env, GIT_COMMITTER_DATE: '2026-01-01T10:00:00+05:30' } });
  fs.appendFileSync(path.join(root, 'content/concepts/databases/bb.md'), '\n');
  git('add', '-A');
  execFileSync('git', ['-C', root, '-c', 'commit.gpgsign=false', 'commit', '-q', '-m', 'second'], { stdio: 'ignore', env: { ...process.env, GIT_COMMITTER_DATE: '2026-02-01T10:00:00+05:30' } });
  build({ root });
  const m = JSON.parse(fs.readFileSync(path.join(root, 'dist/data/manifest.json'), 'utf8'));
  assert.ok(m.notes.bb.updated.startsWith('2026-02-01'), m.notes.bb.updated);
  assert.ok(m.notes.bb.added < m.notes.bb.updated);
  assert.equal(m.notes.aa.updated, m.notes.aa.added);
});

test('a note outside git has no dates; feedback link is off until configured', () => {
  const root = validTree();
  build({ root });
  const m = JSON.parse(fs.readFileSync(path.join(root, 'dist/data/manifest.json'), 'utf8'));
  assert.equal(m.notes.aa.updated, null);
  assert.equal(m.site.feedback, null);
});

test('unit and practical fields, Practicals heading and syllabus pages', () => {
  const prac = (id, n, extra = '') => `---\nid: ${id}\ntitle: P${n}\nsubject: databases\nlevel: core\ntype: practical\nstatus: draft\ntime: 5 min\nsources: [x]\n${extra}---\n` +
    ['Aim', 'Code', 'Output', 'Explanation', 'Viva questions', 'Sources'].map((h) => `## ${h}\n\nPlaceholder.\n`).join('\n');
  const root = tree({
    'content/concepts/databases/aa.md': note('aa', { extra: { syllabus: '[UDSVI-006]', unit: 2 } }),
    'content/concepts/databases/bb.md': note('bb', { extra: { syllabus: '[UDSVI-006]', unit: 1 } }),
    'content/concepts/databases/cc.md': note('cc', { extra: { syllabus: '[UDSVI-006]' } }),
    'content/concepts/databases/two-practical.md': prac('two-practical', 2, 'practical: 2\nsyllabus: [UDSVI-006]\nunit: 2\n'),
    'content/concepts/databases/one-practical.md': prac('one-practical', 1, 'practical: 1\nsyllabus: [UDSVI-006, XYZ-1]\nunit: 2\n'),
    'content/subjects/databases.md': '---\nid: databases\ntitle: DB\ntype: subject\n---\n## Basics\n1. [[bb]]\n2. [[aa]]\n3. [[cc]]\n4. [[two-practical]]\n\n## Practicals\n5. [[one-practical]]\n',
  });
  const r = build({ root });
  assert.deepEqual(errors(r), []);
  const w = warnings(r);
  assert.ok(w.some((x) => x.includes('practical "two-practical" should be listed under "## Practicals"')));
  assert.ok(w.some((x) => x.includes('syllabus code "XYZ-1" has no course name')));
  const m = JSON.parse(fs.readFileSync(path.join(root, 'dist/data/manifest.json'), 'utf8'));
  assert.equal(m.notes['one-practical'].practical, 1);
  const aba = m.syllabi.find((y) => y.code === 'UDSVI-006');
  assert.equal(aba.title, 'Applied Business Analytics');
  assert.deepEqual(aba.units.map((u) => [u.unit, u.items]), [
    [1, ['bb']],
    [2, ['aa', 'one-practical', 'two-practical']], // theory first, then practicals by number
    [null, ['cc']], // no unit: "Other notes", last
  ]);
  assert.equal(aba.units[0].title, 'Introduction to Business Analytics');
  assert.equal(m.syllabi.find((y) => y.code === 'XYZ-1').title, 'XYZ-1');
});

test('unit and practical must be whole numbers; practical warnings', () => {
  let root = tree({ 'content/concepts/databases/aa.md': note('aa', { extra: { unit: 'one' } }) });
  assert.ok(errors(build({ root })).some((e) => e.includes('unit must be a whole number')));
  root = tree({ 'content/concepts/databases/aa.md': note('aa', { extra: { practical: 3, unit: 1 } }) });
  const w = warnings(build({ root }));
  assert.ok(w.some((x) => x.includes('"practical" is only for practical notes')));
  assert.ok(w.some((x) => x.includes('has a "unit" but no "syllabus"')));
});

// ---------- class-notes profile (plan Section 18) ----------

const cnTheory = (id, subject, extra = '', drop = []) => `---\nid: ${id}\ntitle: T ${id}\nsubject: ${subject}\nunit: 1\ntype: theory\nsyllabus: [UITVI-001]\nstatus: draft\nsources: [x]\n${extra}---\n` +
  ['Why should you care?', 'In one line', 'Explained', 'Analogy and real-life example', 'Key points', 'Sources']
    .filter((h) => !drop.includes(h)).map((h) => `## ${h}\n\nPlaceholder.\n`).join('\n');
const cnIndex = (subject, body) => `---\nid: ${subject}\ntitle: Subject ${subject}\ntype: index\nclass: Sem 6 BSc IT\n---\nSome prose.\n\n${body}`;

test('class-notes profile: layout, _index.md, planned from index, unit titles, no registry', () => {
  const root = tree({
    'content/sec/sec-intro.md': introNote('sec').replace('status: draft', 'status: draft\nunit: 0\nsyllabus: [UITVI-001]'),
    'content/sec/alpha.md': cnTheory('alpha', 'sec', '', []).replace('Placeholder.\n\n## Analogy', 'See [[beta]] and [[gamma-practical]].\n\n## Analogy'),
    'content/sec/_index.md': cnIndex('sec', '## Start here\n\n0. [[sec-intro]]\n\n## Theory\n\n### Module 1\n\n**Unit 1 · Fundamentals (8 h)**\n1. [[alpha]]: what it is\n2. [[beta]]\n\n## Practicals\n\n**Unit 1 · Router security**\n1. [[gamma-practical]]\n'),
    'content/assets/img/sec/.gitkeep': '',
  });
  const r = build({ root, profile: 'class-notes' });
  assert.deepEqual(errors(r), []);
  assert.ok(!fs.existsSync(path.join(root, 'REGISTRY.md')), 'no registry written');
  const m = JSON.parse(fs.readFileSync(path.join(root, 'dist/data/manifest.json'), 'utf8'));
  assert.equal(m.site.title, 'Sutra · Class Notes');
  assert.equal(m.site.careerPaths, false);
  assert.deepEqual(Object.keys(m.notes).sort(), ['alpha', 'sec-intro']);
  assert.equal(m.planned.beta.title, 'Beta');
  assert.deepEqual(m.planned['gamma-practical'].referencedBy.sort(), ['alpha', 'subject:sec']);
  const s = m.subjects[0];
  assert.equal(s.about, 'Sem 6 BSc IT');
  assert.equal(s.intro, 'sec-intro');
  assert.deepEqual(s.groups.map((g) => [g.title, g.sub]), [['Start here', null], ['Theory', 'Unit 1 · Fundamentals (8 h)'], ['Practicals', 'Unit 1 · Router security']]);
  assert.equal(s.notes.alpha, 'what it is');
  const y = m.syllabi.find((x) => x.code === 'UITVI-001');
  assert.equal(y.title, 'Security in Computing');
  assert.deepEqual(y.units.map((u) => [u.unit, u.title]), [[1, 'Fundamentals']], 'intro notes are never on syllabus pages (plan 8.0)');
});

test('class-notes profile: v5 required sections and broken links name the file and the fix', () => {
  const v5 = (id) => `---\nid: ${id}\ntitle: T ${id}\nsubject: sec\nunit: 1\ntype: theory\nsyllabus: [UITVI-001]\nstatus: draft\nlectures: 1\nsources: [x]\n---\n## Hook\n\nx\n\n## Explained\n\n### Q1. A? ⭐\n\n==a==\n\n### Q2. B? ⭐\n\nTypo [[betta]].\n\n## Summary\n\n- a\n- b\n- c\n- d\n`;
  const root = tree({
    'content/sec/alpha.md': v5('alpha'),
    'content/sec/_index.md': cnIndex('sec', '## Theory\n1. [[alpha]]\n2. [[beta]]\n'),
    'content/stray.md': '# x',
  });
  const r = build({ root, profile: 'class-notes' });
  const e = r.problems.filter((p) => p.level === 'error');
  const miss = e.find((p) => p.msg === 'missing required section: ## Quick quiz');
  assert.equal(miss.file, 'content/sec/alpha.md');
  assert.match(miss.fix, /add a "## Quick quiz" heading.*template v5, plan 8\.0: Hook → Explained → Quick quiz → Summary/);
  const broken = e.find((p) => p.msg.includes('broken link [[betta]]'));
  assert.ok(broken.msg.includes('did you mean "beta"') && broken.msg.includes('_index.md'), broken.msg);
  assert.equal(broken.fix, 'correct the ID');
  assert.ok(r.problems.some((p) => p.file === 'content/stray.md' && p.fix.includes('content/<subject-id>/')));
  assert.ok(warnings(build({ root })).some((w) => w.includes('no notes found')));
});

test('every error carries a fix', () => {
  const root = tree({
    'content/concepts/databases/aa.md': note('aa', { drop: ['Flashcards'], body: '[[Bad Link]] [[nope-x]]', extra: { unit: 'x', level: 'expert' } }),
    'content/concepts/databases/bb.md': note('bb', { subject: 'ml' }),
  });
  const r = build({ root });
  const noFix = r.problems.filter((p) => p.level === 'error' && !p.fix);
  assert.deepEqual(noFix, []);
  assert.ok(r.problems.filter((p) => p.level === 'error').length >= 5);
});

test('career path format: What this job is, stages with why and milestone, Where am I?, Free resources', () => {
  const root = validTree();
  fs.writeFileSync(path.join(root, 'content/courses/data-scientist.md'),
    '---\nid: data-scientist\ntitle: Data Scientist\ntype: course\nsummary: S.\n---\n## What this job is\nA day at work with [[aa]].\n\n' +
    '## Stage 1 · Foundations\n*Why: because.*\n- [[aa]]\n- [[future-note]]\n\n**Milestone:** you can now\ndo X.\n\n' +
    '## Stage 2 · Core\n- [[bb]]\n\n## Stage 3 · Specialisation\n\n## Where am I?\n| Sem | Stage |\n|---|---|\n| 1 | 1 |\n\n## Free resources\n- [NPTEL](https://nptel.ac.in)\n');
  const r = build({ root });
  assert.deepEqual(errors(r), []);
  const w = warnings(r);
  assert.ok(w.some((x) => x.includes('"Stage 2 · Core" has no milestone')), 'stage with notes but no milestone warns');
  assert.ok(!w.some((x) => x.includes('Stage 3')), 'an empty future stage needs nothing');
  assert.ok(!w.some((x) => x.includes('not a stage')), 'the named sections are accepted');
  const m = JSON.parse(fs.readFileSync(path.join(root, 'dist/data/manifest.json'), 'utf8'));
  const c = m.courses[0];
  assert.equal(c.whatIs, 'A day at work with [[aa]].');
  assert.match(c.whereAmI, /^\| Sem \| Stage \|/);
  assert.equal(c.resources, '- [NPTEL](https://nptel.ac.in)');
  assert.deepEqual(c.stages.map((s) => [s.title, s.why, s.milestone, s.items]), [
    ['Stage 1 · Foundations', 'Why: because.', 'you can now do X.', ['aa', 'future-note']],
    ['Stage 2 · Core', null, null, ['bb']],
    ['Stage 3 · Specialisation', null, null, []],
  ]);
  assert.ok(m.notes.aa.backlinks.includes('course:data-scientist') === false); // backlinks list notes only
});

test('a path file without the new sections warns, naming the fix', () => {
  const root = validTree(); // old-format course
  const w = build({ root }).problems.filter((p) => p.file === 'content/courses/data-scientist.md' && p.level === 'warning');
  assert.ok(w.some((p) => p.msg.includes('no "### What this job is"') && p.fix.includes('Indian employers')));
  assert.ok(w.some((p) => p.msg.includes('no "### Where am I?"') && p.fix.includes('before Stage 1')));
});

test('Section 9 path rules: milestone stops at Free resources line; intro notes, >3 links and missing resources warn; seven paths listed', () => {
  const root = validTree();
  fs.writeFileSync(path.join(root, 'content/concepts/databases/databases-intro.md'), introNote('databases'));
  fs.writeFileSync(path.join(root, 'content/courses/data-scientist.md'),
    '---\nid: data-scientist\ntitle: Data Scientist\ntype: course\nsummary: S.\n---\n### What this job is\nA job.\n\n### Where am I?\n| a | b |\n|---|---|\n| 1 | 2 |\n\n' +
    '## Stage 1 · Foundations\n*Why: w.*\n- [[databases-intro]]\n- [[aa]]\n\n**Milestone:** you can now\ndo X.\n**Free resources:** [1](https://a.org) · [2](https://b.org) · [3](https://c.org) · [4](https://d.org)\n\n' +
    '## Stage 2 · Core\n*Why: w.*\n- [[bb]]\n\n**Milestone:** M.\n');
  const r = build({ root });
  assert.deepEqual(errors(r), []);
  const w = warnings(r);
  assert.ok(w.some((x) => x.includes('"databases-intro" is a subject intro note')), 'intro note listed warns');
  assert.ok(w.some((x) => x.includes('"Stage 1 · Foundations" has 4 free resource links')), 'more than 3 links warns');
  assert.ok(w.some((x) => x.includes('"Stage 2 · Core" has no Free resources line')), 'missing resources line warns');
  const m = JSON.parse(fs.readFileSync(path.join(root, 'dist/data/manifest.json'), 'utf8'));
  assert.equal(m.courses[0].stages[0].milestone, 'you can now do X.', 'milestone does not swallow the Free resources line');
  assert.deepEqual(m.site.pathList.map((p) => p.id), ['data-analyst', 'data-scientist', 'data-engineer', 'ml-engineer', 'ai-engineer', 'mlops-engineer', 'ai-researcher']);
});

test('practicals: older (v4.0) practical gets one "older template" warning; v5 practical is clean', () => {
  const prac = (sections, extra = {}) => `---\nid: p-practical\ntitle: P\nsubject: databases\nlevel: core\ntype: practical\npractical: 1\nstatus: draft\ntime: 5 min\nsources: [x]\n---\n` +
    sections.map((h) => `## ${h}\n\n${extra[h] ?? 'Placeholder.'}\n`).join('\n');
  const V4 = ['Aim', 'Before the lab', 'Diagram', 'Steps', 'Verify it worked', 'Output', 'Common errors and fixes', 'Journal', 'Full configuration', 'Why it works', 'Try it', 'Viva questions', 'Sources'];
  let r = build({ root: tree({ 'content/concepts/databases/p-practical.md': prac(V4) }) });
  assert.deepEqual(errors(r), []);
  const mine = r.problems.filter((p) => p.file.endsWith('p-practical.md'));
  assert.deepEqual(mine.map((p) => p.msg), ['older template: convert to v5 just before it is taught (plan 8.0)']);
  assert.match(mine[0].fix, /v5 practical: Aim → Before the lab → Steps → Output → Common errors and fixes; not in v5: Diagram, Verify it worked, Journal/);
  // v5 practical: Steps is write-down (no highlights needed), many steps fine, ⭐ misplaced still warns
  const steps = Array.from({ length: 16 }, (_, i) => `${i + 1}. Step ${i + 1}`).join('\n') + '\n\n   A ⭐ in the middle.';
  r = build({ root: tree({ 'content/concepts/databases/p-practical.md': prac(['Aim', 'Before the lab', 'Steps', 'Output', 'Common errors and fixes'], { Steps: steps }) }) });
  const w = r.problems.filter((p) => p.file.endsWith('p-practical.md')).map((p) => p.msg);
  assert.ok(!w.some((x) => x.includes('numbered steps')), 'no step-count limit in v5');
  assert.ok(w.some((x) => x.includes('a ⭐ in Steps that is not at the end')));
});

test('syllabus pages: a note with several codes appears under each; a combined subject is listed once (decisions 49, 50)', () => {
  const de = (id, unit, type = 'theory', codes = '[UITII-004, UDSII-005]') => cnTheory(id, 'digital-electronics', '').replace('subject: digital-electronics', 'subject: digital-electronics').replace(/unit: 1/, `unit: ${unit}`).replace('syllabus: [UITVI-001]', `syllabus: ${codes}`);
  const root = tree({
    'content/digital-electronics/_index.md': cnIndex('digital-electronics', '## Theory\n\n**Unit 1 · Number Systems**\n1. [[bin]]\n2. [[hex]]\n'),
    'content/digital-electronics/bin.md': de('bin', 1),
    'content/digital-electronics/hex.md': de('hex', 1),
  });
  const r = build({ root, profile: 'class-notes' });
  assert.deepEqual(errors(r), []);
  assert.ok(!warnings(r).some((x) => x.includes('UITII-004')), 'UITII-004 is a known code');
  const m = JSON.parse(fs.readFileSync(path.join(root, 'dist/data/manifest.json'), 'utf8'));
  const page = (c) => m.syllabi.find((s) => s.code === c);
  for (const [code, prog] of [['UITII-004', 'BSc IT · Semester II'], ['UDSII-005', 'BSc Data Science · Semester II']]) {
    assert.equal(page(code).title, 'Digital Electronics');
    assert.equal(page(code).programme, prog);
    assert.deepEqual(page(code).units.map((u) => [u.title, u.items]), [['Number Systems', ['bin', 'hex']]]);
  }
  assert.equal(m.subjects.filter((s) => s.id === 'digital-electronics').length, 1, 'subject listed once');
});

test('career path: ### intro sections, bold sub-groups and per-stage resources (paths chat layout)', () => {
  const root = validTree();
  fs.writeFileSync(path.join(root, 'content/courses/data-scientist.md'),
    '---\nid: data-scientist\ntitle: Data Scientist\ntype: course\nsummary: S.\n---\n### What this job is\n\nA job.\n\n### Where am I?\n\n| Sem | Stage |\n|---|---|\n| 1 | 1 |\n\n' +
    '## Stage 1 · Foundations\n*Why: because.*\n\n**Group A**\n- [[aa]]\n\n**Group B**\n- [[future-note]]\n\n**Milestone:** you can now do it.\n\n**Free resources:** [X](https://example.org)\n\n' +
    '## Stage 2 · Core\n- [[bb]]\n\n**Milestone:** more.\n**Free resources:** [Y](https://example.org/y)\n');
  const r = build({ root });
  assert.deepEqual(errors(r), []);
  assert.ok(!r.problems.some((p) => p.file === 'content/courses/data-scientist.md'), 'no warnings for this layout');
  const c = JSON.parse(fs.readFileSync(path.join(root, 'dist/data/manifest.json'), 'utf8')).courses[0];
  assert.equal(c.whatIs, 'A job.');
  assert.match(c.whereAmI, /\| Sem/);
  assert.deepEqual(c.stages[0].groups.map((g) => g.title), ['Group A', 'Group B']);
  assert.deepEqual(c.stages[1].groups, [], 'no sub-groups: flat list');
  assert.match(c.stages[0].resources, /example\.org/);
  assert.equal(c.stages[0].milestone, 'you can now do it.');
});

test('⭐ important questions: kept out of heading text, flagged, and checked (plan v2.9)', () => {
  const root = validTree();
  const f = path.join(root, 'content/concepts/databases/aa.md');
  const src = fs.readFileSync(f, 'utf8');
  fs.writeFileSync(f, src.replace(/\n## Sources/, '\n## Interview questions\n\n### What is aa? ⭐\n\n==A definition.==\n\n### Why aa? ⭐️\n\nNo highlight here.\n\n### ⭐ Misplaced star\n\nText.\n\n## Sources'));
  const r = build({ root });
  assert.deepEqual(errors(r), []);
  const w = warnings(r);
  assert.ok(w.some((x) => x.includes('"Why aa?" is starred ⭐ but has no ==highlights==')), 'starred without highlights warns');
  assert.ok(!w.some((x) => x.includes('"What is aa?" is starred')), 'starred with highlights is fine');
  assert.ok(w.some((x) => x.includes('not at the end')), 'misplaced star warns');
  const m = JSON.parse(fs.readFileSync(path.join(root, 'dist/data/manifest.json'), 'utf8'));
  const hs = m.notes.aa.headings.filter((h) => h.starred).map(({ line, ...h }) => h);
  assert.deepEqual(hs, [{ level: 3, text: 'What is aa?', starred: true }, { level: 3, text: 'Why aa?', starred: true }]);
});

test('[2M] marks tag: either order with ⭐, kept out of the heading, other marks warn (plan v3.0)', () => {
  const root = validTree();
  const f = path.join(root, 'content/concepts/databases/aa.md');
  fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replace(/\n## Sources/, '\n## Interview questions\n\n### Define aa. [2M]\n\n==A.==\n\n### Explain aa. ⭐ [2M]\n\n==B.==\n\n### Explain bb. [2M] ⭐\n\n==C.==\n\n### List cc. [5M]\n\nText.\n\n### [2M] Misplaced\n\nText.\n\n## Sources'));
  const r = build({ root });
  assert.deepEqual(errors(r), []);
  const w = warnings(r);
  assert.ok(w.some((x) => x.includes('"### List cc. [5M]" ends with [5M]')) && r.problems.some((p) => p.fix === 'remove it: 5 marks is the default'));
  assert.ok(w.some((x) => x.includes('[2M] that is not at the end')));
  assert.ok(!w.some((x) => x.includes('not at the end, so it is not read as "important"')), 'the ⭐ before [2M] counts as trailing');
  const hs = JSON.parse(fs.readFileSync(path.join(root, 'dist/data/manifest.json'), 'utf8')).notes.aa.headings.filter((h) => h.marks || h.starred).map(({ line, ...h }) => h);
  assert.deepEqual(hs, [
    { level: 3, text: 'Define aa.', marks: 2 },
    { level: 3, text: 'Explain aa.', starred: true, marks: 2 },
    { level: 3, text: 'Explain bb.', starred: true, marks: 2 },
  ]);
});

test('author tools: manifest headings carry their file line; site carries the repo (plan 12, decision 54)', () => {
  const root = validTree();
  const r = build({ root });
  assert.deepEqual(errors(r), []);
  const m = JSON.parse(fs.readFileSync(path.join(root, 'dist/data/manifest.json'), 'utf8'));
  assert.equal(m.site.repo, 'Prathameshv07/ai-ds-notes');
  assert.equal(m.site.branch, 'main');
  const n = m.notes.aa;
  const src = fs.readFileSync(path.join(root, n.path), 'utf8').split('\n');
  assert.ok(n.headings.length > 3);
  for (const h of n.headings) assert.ok(src[h.line - 1].startsWith('#'.repeat(h.level) + ' '), `line ${h.line}: ${src[h.line - 1]}`);
});

test('theory order (plan v4.0, decision 53): out-of-order sections warn; reorder script moves whole sections only', async () => {
  const { reorder } = await import('../scripts/reorder-sections.mjs');
  const note = '---\nid: t\ntitle: T\ntype: theory\n---\nIntro line.\n\n## Why should you care?\nWhy.\n\n## In one line\nOne.\n\n## Explained\n### Q1. A?\nA.\n\n```md\n## Not a heading\n```\n\n## Extra section\nKept with Explained.\n\n## Analogy and real-life example\nLike a library.\n\n## Diagram\nDiagram text.\n\n## Sources\n- S';
  const r = reorder(note);
  assert.ok(r.changed);
  const order = [...r.out.matchAll(/^## (.*)$/gm)].map((m) => m[1]);
  assert.deepEqual(order, ['Why should you care?', 'In one line', 'Diagram', 'Analogy and real-life example', 'Explained', 'Not a heading', 'Extra section', 'Sources']);
  const lines = (t) => t.split('\n').filter((l) => l.trim()).sort();
  assert.deepEqual(lines(r.out), lines(note), 'same lines, only moved');
  assert.ok(r.out.startsWith('---\nid: t\ntitle: T\ntype: theory\n---\nIntro line.\n\n## Why should you care?'), 'front matter and preamble untouched');
  assert.ok(r.out.endsWith('## Sources\n- S'), 'file ending kept');
  assert.equal(reorder(r.out).changed, false, 'running again changes nothing');
  assert.equal(reorder(note.replace('type: theory', 'type: practical')), null, 'only theory notes');
  // older notes no longer get section-order warnings (one "older template" warning instead)
  const root = validTree();
  const w = build({ root }).problems.filter((p) => p.msg.includes('out of order'));
  assert.equal(w.length, 0);
});

test('admin page (author tools Step B): strict CSP, only own scripts, no inline script, no outside fonts', () => {
  const html = fs.readFileSync(new URL('../engine/admin.html', import.meta.url), 'utf8');
  const csp = html.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/)[1];
  for (const d of ["default-src 'none'", "script-src 'self'", "style-src 'self'", "connect-src 'self' https://api.github.com", "base-uri 'none'", "form-action 'none'"]) assert.ok(csp.includes(d), d);
  assert.ok(!/unsafe-(inline|eval)/.test(csp));
  const scripts = [...html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)];
  assert.ok(scripts.length >= 2 && scripts.every((m) => /src="assets\//.test(m[1]) && !m[2].trim()), 'only src scripts from assets/');
  assert.ok(!/https?:\/\/(?!api\.github\.com)/.test(html.replace(/<!--[\s\S]*?-->/g, '')), 'no outside URLs');
  const js = fs.readFileSync(new URL('../engine/assets/admin.js', import.meta.url), 'utf8');
  assert.ok(!/console\.(log|info|debug)/.test(js), 'admin.js does not log');
  assert.ok(!/style="/.test(js), 'no inline styles (blocked by the CSP)');
  assert.ok(/PBKDF2/.test(js) && /AES-GCM/.test(js) && /15 \* 60 \* 1000/.test(js));
});

test('icon flows and cards (plan 8.5, decision 55): parsed, checked, icons bundled', async () => {
  const { parseFlow } = await import('../scripts/build.mjs');
  assert.deepEqual(parseFlow('user: User program -> cpu: CPU traps\n -> shield: Kernel runs the call'), [
    { icon: 'user', label: 'User program' }, { icon: 'cpu', label: 'CPU traps' }, { icon: 'shield', label: 'Kernel runs the call' }]);
  const root = validTree();
  const f = path.join(root, 'content/concepts/databases/aa.md');
  fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replace(/\n## Sources/, '\n## Interview questions\n\n```flow\nuser: A -> cpu: B -> shield: C\n```\n\n```flow\nuser: A -> not-an-icon: B -> no icon here\n```\n\n> [!card] id-card · One\n> First.\n\n> [!card] timer · Two\n> Second.\n\n> [!card] Missing icon\n> Text.\n\n```flow\nuser: A -> cpu: B\n```\n\n## Sources'));
  const r = build({ root });
  assert.deepEqual(errors(r), []);
  const w = warnings(r);
  assert.ok(w.some((x) => x.includes('"not-an-icon" is not a Lucide icon name')));
  assert.ok(w.some((x) => x.includes('flow step "no icon here" has no icon')));
  assert.ok(w.some((x) => x.includes('a flow with 2 steps')));
  assert.ok(w.some((x) => x.includes('a [!card] needs "icon-name · Title"')));
  assert.ok(w.some((x) => x.includes('4 flow/card blocks')), 'three flows + one row of cards = 4 blocks');
  const js = fs.readFileSync(path.join(root, 'dist/assets/icons-extra.js'), 'utf8');
  const icons = JSON.parse(js.match(/Object\.assign\(window\.ICONS \|\| \{\}, (\{[\s\S]*\})\);/)[1]);
  assert.deepEqual(Object.keys(icons).sort(), ['cpu', 'id-card', 'shield', 'timer', 'user']);
  assert.match(icons.cpu, /<rect|<path/);
});

test('statuses are draft and reviewed; an old "published" is read as reviewed (plan v4.1, decision 56)', () => {
  const root = validTree();
  const f = path.join(root, 'content/concepts/databases/aa.md');
  fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replace(/^status: \w+/m, 'status: published'));
  let r = build({ root });
  assert.deepEqual(errors(r), []);
  const m = JSON.parse(fs.readFileSync(path.join(root, 'dist/data/manifest.json'), 'utf8'));
  assert.equal(m.notes.aa.status, 'reviewed');
  assert.match(fs.readFileSync(path.join(root, 'REGISTRY.md'), 'utf8'), /\| aa \|[^\n]*\| reviewed \|/);
  fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replace(/^status: \w+/m, 'status: final'));
  r = build({ root });
  assert.ok(errors(r).some((e) => e.includes('status "final" is not one of: planned, draft, reviewed')));
});

test('links to repo files must exist; datasets listed with their CSV (plan v4.6, decision 61)', () => {
  const root = validTree();
  fs.mkdirSync(path.join(root, 'content/assets/data'), { recursive: true });
  fs.writeFileSync(path.join(root, 'content/assets/data/shop.csv'), 'a,b\n1,2\n');
  fs.writeFileSync(path.join(root, 'content/assets/data/shop.md'), '# Data card: Shop sales\n\n[CSV](shop.csv)\n');
  const f = path.join(root, 'content/concepts/databases/aa.md');
  fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replace(/\n## Sources/, '\n## Interview questions\n\n[ok](../../assets/data/shop.csv) [ok2](content/assets/data/shop.md) [web](https://example.org/x.csv)\n[missing](../../assets/notebooks/databases/aa.ipynb)\n[colab](https://colab.research.google.com/github/Prathameshv07/ai-ds-notes/blob/main/content/assets/notebooks/databases/nope.ipynb)\n`[in code](../../nope.csv)`\n\n## Sources'));
  const r = build({ root });
  assert.deepEqual(errors(r), []);
  const w = r.problems.filter((p) => p.msg.includes('does not exist')).map((p) => p.msg);
  assert.equal(w.length, 2, w.join(' | '));
  assert.ok(w.some((x) => x.includes('link to content/assets/notebooks/databases/aa.ipynb')));
  assert.ok(w.some((x) => x.includes('the Colab link opens content/assets/notebooks/databases/nope.ipynb')));
  const m = JSON.parse(fs.readFileSync(path.join(root, 'dist/data/manifest.json'), 'utf8'));
  assert.deepEqual(m.datasets.shop, { title: 'Shop sales', card: 'content/assets/data/shop.md', csv: 'content/assets/data/shop.csv', bytes: 8 });
  assert.ok(fs.existsSync(path.join(root, 'dist/content/assets/data/shop.csv')), 'assets copied into the site');
});

test('references: sources grouped by book with the topics that use them; v5 flags in the manifest (plan 8.0)', async () => {
  const { splitSource } = await import('../scripts/build.mjs');
  assert.deepEqual(splitSource('Silberschatz, Korth & Sudarshan, Database System Concepts, 7th ed., Ch. 1 (1.3)'), { book: 'Silberschatz, Korth & Sudarshan, Database System Concepts, 7th ed.', part: 'Ch. 1 (1.3)' });
  assert.deepEqual(splitSource('Raj Kamal, Embedded Systems: Architecture, Programming and Design, Tata McGraw Hill (verify)'), { book: 'Raj Kamal, Embedded Systems: Architecture, Programming and Design, Tata McGraw Hill', part: '(verify)' });
  assert.deepEqual(splitSource('pandas documentation: Series.quantile, https://x.org'), { book: 'pandas documentation', part: 'Series.quantile, https://x.org' });
  const root = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'sutra-')), 'site');
  fs.cpSync(new URL('./fixtures/site', import.meta.url), root, { recursive: true });
  const r = build({ root });
  assert.deepEqual(errors(r), []);
  const m = JSON.parse(fs.readFileSync(path.join(root, 'dist/data/manifest.json'), 'utf8'));
  const refs = m.subjects.find((s) => s.id === 'databases').references;
  const book = refs.find((x) => x.book === 'A. Author, Placeholder Database Book, 2nd ed.');
  assert.deepEqual(book.uses.map((u) => [u.id, u.part]), [['fixture-v5', 'Ch. 3 (verify)'], ['fixture-v5-practical', 'Ch. 5'], ['databases-unit-1-viva', 'Ch. 5']]);
  assert.equal(m.notes['fixture-v5'].v5, true);
  assert.equal(m.notes['fixture-v5'].lectures, 1);
  assert.equal(m.notes['fixture-alpha'].v5, undefined);
  assert.ok(!m.syllabi.some((y) => y.units.some((u) => u.items.includes('databases-intro'))), 'intro never on a syllabus page');
  // the fixture keeps one [!quiz] box (still rendered) to test the decision-72 warning
  assert.deepEqual(r.problems.filter((p) => p.file.includes('fixture-v5')).map((p) => p.msg.replace(/^line \d+: /, '')), ['a [!quiz] box in Quick quiz']);
});

test('v5 limits follow lectures: 0.5, 1 or 2 (plan v5.3, decision 68)', () => {
  const qn = (n, star) => Array.from({ length: n }, (_, i) => `### Q${i + 1}. Question ${i + 1}?${star ? ' ⭐' : ''}\n\n==Answer.==\n`).join('\n');
  const cases = [
    // [lectures, ⭐ questions, quiz questions, expected warnings]
    [0.5, 1, 1, []], [0.5, 2, 1, []], [0.5, 3, 1, ['Explained has 3 ⭐ questions (template v5: 1–2 for lectures: 0.5)']],
    [0.5, 1, 2, ['Quick quiz has 2 questions (template v5: 1 for lectures: 0.5)']],
    [1, 2, 2, []], [1, 1, 1, ['Explained has 1 ⭐ question (template v5: 2–3 for lectures: 1)']],
    [2, 6, 3, []], [2, 2, 1, ['Explained has 2 ⭐ questions (template v5: 3–6 for lectures: 2)']],
    [2, 3, 4, ['Quick quiz has 4 questions (template v5: 1–3 for lectures: 2)']],
  ];
  for (const [lec, stars, quiz, want] of cases) {
    const root = tree({ 'content/concepts/databases/aa.md': v5theory('aa', { lectures: lec, explained: qn(stars, true), quiz: qn(quiz, false).replace(/==Answer.==/g, 'Answer.') }) });
    const r = build({ root });
    assert.deepEqual(errors(r), [], `lectures ${lec}`);
    const got = r.problems.filter((p) => p.file.endsWith('aa.md') && p.level === 'warning').map((p) => p.msg);
    assert.deepEqual(got, want, `lectures ${lec}, ${stars} ⭐, ${quiz} quiz`);
  }
  const bad = build({ root: tree({ 'content/concepts/databases/aa.md': v5theory('aa', { lectures: 1.5 }) }) });
  assert.ok(warnings(bad).some((w) => w.includes('lectures: 1.5 (expected 0.5, 1 or 2)')));
});

test('viva notes (plan v5.5, decision 71): checks, ## Viva group, not exam questions, own syllabus group, both profiles', () => {
  const viva = (id, subject, extra = '') => `---\nid: ${id}\ntitle: V\nsubject: ${subject}\nunit: 1\ntype: viva\nsyllabus: [UITIV-006]\nstatus: draft\nsources: [x]\n${extra}---\n## Viva questions\n\n### Q1. Why?\n\nBecause.\n`;
  // ai-ds-notes: a good viva note gives no problems and appears only in its own syllabus group
  let root = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'sutra-')), 'site');
  fs.cpSync(new URL('./fixtures/site', import.meta.url), root, { recursive: true });
  let r = build({ root });
  assert.deepEqual(errors(r), []);
  // the fixture keeps one bold-line question (still rendered) to test the decision-72 warning
  assert.deepEqual(r.problems.filter((p) => p.file.includes('unit-1-viva')).map((p) => p.msg.replace(/^line \d+: /, '')), ['1 viva question is a bold line ("**Q1. …**")']);
  const m = JSON.parse(fs.readFileSync(path.join(root, 'dist/data/manifest.json'), 'utf8'));
  assert.equal(m.notes['databases-unit-1-viva'].type, 'viva');
  assert.equal(m.notes['databases-unit-1-viva'].exam, false, 'viva questions are not exam questions');
  assert.equal(m.notes['fixture-v5'].exam, true);
  assert.equal(m.notes['fixture-gamma'].exam, false, 'practicals are not exam questions');
  const y = m.syllabi.find((s) => s.code === 'UDSII-003');
  assert.deepEqual(y.units.at(-1), { unit: null, title: 'Viva', viva: true, items: ['databases-unit-1-viva'] });
  assert.ok(y.units.slice(0, -1).every((u) => !u.items.includes('databases-unit-1-viva')), 'not inside a unit list');
  assert.deepEqual(m.subjects.find((s) => s.id === 'databases').groups.at(-1).items, ['databases-unit-1-viva']);
  // problems: wrong ID, lectures:, extra section, listed outside ## Viva (class-notes profile)
  root = tree({
    'content/embedded-systems/_index.md': cnIndex('embedded-systems', '## Practicals\n1. [[es-viva]]\n'),
    'content/embedded-systems/es-viva.md': viva('es-viva', 'embedded-systems', 'lectures: 1\n').replace('## Viva questions', '## Hook\n\nx\n\n## Viva questions'),
  });
  r = build({ root, profile: 'class-notes' });
  assert.deepEqual(errors(r), [], errors(r).join(' | '));
  const w = r.problems.filter((p) => p.level === 'warning').map((p) => p.msg);
  for (const t of ['viva note ID "es-viva" should be "embedded-systems-unit-1-viva"', 'a viva note has "lectures:"', '"## Hook" in a viva note', 'viva note "es-viva" should be listed under "## Viva"', '"es-viva" is a viva note but is listed under "## Practicals"']) assert.ok(w.some((x) => x.includes(t)), t);
  assert.ok(!w.some((x) => x.includes('lectures: 1') && x.includes('expected')), 'no lecture-count check');
  assert.ok(!w.some((x) => x.includes('older template')), 'viva is not checked as a theory note');
  // class-notes: a correct one is clean
  root = tree({
    'content/embedded-systems/_index.md': cnIndex('embedded-systems', '## Viva\n- [[embedded-systems-unit-1-viva]]\n'),
    'content/embedded-systems/embedded-systems-unit-1-viva.md': viva('embedded-systems-unit-1-viva', 'embedded-systems'),
  });
  r = build({ root, profile: 'class-notes' });
  assert.deepEqual(r.problems.filter((p) => p.file.endsWith('-viva.md')).map((p) => p.msg), []);
  const missing = build({ root: tree({
    'content/embedded-systems/_index.md': cnIndex('embedded-systems', '## Viva\n- [[embedded-systems-unit-1-viva]]\n'),
    'content/embedded-systems/embedded-systems-unit-1-viva.md': viva('embedded-systems-unit-1-viva', 'embedded-systems').replace('## Viva questions', '## Questions'),
  }), profile: 'class-notes' });
  assert.ok(errors(missing).includes('missing required section: ## Viva questions'));
});

test('decision 72: Quick quiz and viva questions use "### Qn."; [!quiz] boxes and bold-line questions warn', () => {
  let r = build({ root: tree({ 'content/concepts/databases/aa.md': v5theory('aa', { quiz: '> [!quiz] Pick one\n> (A) x\n> (B) y\n>\n> > [!answer]- Answer: A\n> > x\n' }) }) });
  let w = r.problems.filter((p) => p.file.endsWith('aa.md'));
  assert.equal(w.length, 1);
  assert.match(w[0].msg, /a \[!quiz\] box in Quick quiz/);
  assert.match(w[0].fix, /### Q4/);
  r = build({ root: tree({ 'content/concepts/databases/aa.md': v5theory('aa') }) });
  assert.deepEqual(r.problems.filter((p) => p.file.endsWith('aa.md')).map((p) => p.msg), [], '### form is clean');
  const viva = (body) => `---\nid: databases-unit-1-viva\ntitle: V\nsubject: databases\nunit: 1\ntype: viva\nsyllabus: [UDSII-003]\nstatus: draft\nsources: [x]\n---\n## Viva questions\n\n${body}`;
  r = build({ root: tree({ 'content/concepts/databases/databases-unit-1-viva.md': viva('**Q1. Why?**\n\n> [!answer]- Answer\n> Because.\n\n**Q2. How?**\n\n> [!answer]- Answer\n> So.\n') }) });
  w = r.problems.filter((p) => p.file.endsWith('-viva.md'));
  assert.deepEqual(w.map((p) => p.msg.replace(/^line \d+: /, '')), ['2 viva questions are bold lines ("**Q1. …**")']);
  r = build({ root: tree({ 'content/concepts/databases/databases-unit-1-viva.md': viva('### Q1. Why?\n\nBecause.\n') }) });
  assert.deepEqual(r.problems.filter((p) => p.file.endsWith('-viva.md')).map((p) => p.msg), []);
  r = build({ root: tree({ 'content/concepts/databases/databases-unit-1-viva.md': viva('Just text.\n') }) });
  assert.ok(warnings(r).some((x) => x.includes('no "### Qn." questions')));
});

test('decision 73: a step ⭐ goes at the end of the step\'s first line', () => {
  const prac = (steps) => `---\nid: p-practical\ntitle: P\nsubject: databases\nlevel: core\ntype: practical\npractical: 1\nstatus: draft\ntime: 5 min\nsources: [x]\n---\n` +
    ['Aim', 'Before the lab', 'Steps', 'Output', 'Common errors and fixes'].map((h) => `## ${h}\n\n${h === 'Steps' ? steps : 'Placeholder.'}\n`).join('\n');
  const w = (steps) => build({ root: tree({ 'content/concepts/databases/p-practical.md': prac(steps) }) }).problems.filter((p) => p.file.endsWith('p-practical.md')).map((p) => p.msg.replace(/^line \d+: /, ''));
  assert.deepEqual(w('1. Open it ⭐\n2. Run it\n   ```python\n   x = 1  # ⭐ inside code is fine\n   ```\n'), []);
  assert.deepEqual(w('1. Open it\n   then press Enter ⭐\n'), ['a ⭐ at the end of a line that is not a step\'s first line, so it does not mark the step']);
  assert.deepEqual(w('1. Open ⭐ it\n'), ['a ⭐ in Steps that is not at the end of the line, so it does not mark the step']);
});

test('a highlight may contain a single "=" (e.g. ==$MSE = 0.125$==); "==" still ends it', () => {
  // inside a write-down section a highlight is reported, so the warning proves the build sees it
  const root = tree({ 'content/concepts/databases/aa.md': v5theory('aa', { summary: '- one\n- two\n- ==$MSE = 0.50 / 4 = 0.125$==\n- four\n' }) });
  const w = warnings(build({ root }));
  assert.ok(w.some((x) => x.includes('"## Summary" is already a write-down section')), w.join(' | '));
  const re = /==(?=\S)(?:[^=\n]|=(?!=))*?[^\s=]==(?!=)/g;
  assert.deepEqual('==$a = b$== and ==c== but not ==x == y=='.match(re), ['==$a = b$==', '==c==']);
});

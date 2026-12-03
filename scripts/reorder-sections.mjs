#!/usr/bin/env node
// One-off: move whole ## sections of theory notes into the plan's order (plan v4.0, decision 53;
// Sections 8.1 and 18). It never changes wording: each section is moved as a block, byte for byte.
//
//   node scripts/reorder-sections.mjs [--profile=class-notes] [--root=<repo>]           dry run: list changes
//   node scripts/reorder-sections.mjs [--profile=class-notes] [--root=<repo>] --write   rewrite the files
//
// Rules:
// - Only notes with `type: theory`. Front matter and anything before the first ## stay where they are.
// - Sections named in SECTION_ORDER.theory are sorted into that order (stable). A section not in the
//   list stays attached to the section just before it, so it moves with it.
// - ## lines inside fenced code blocks are not headings.
// - Each section keeps its own blank lines; only the section that used to be last gets the note's
//   usual gap, and the section that becomes last takes the file's ending.
// - Before writing, it checks that every non-blank line is still there exactly once as often as before,
//   and each section's text is unchanged; if not, it stops without writing anything.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { profileConfig } from './build.mjs';

const args = Object.fromEntries(process.argv.slice(2).map((a) => { const m = a.match(/^--([^=]+)(?:=(.*))?$/); return m ? [m[1], m[2] ?? true] : [a, true]; }));
const C = profileConfig(args.profile || 'ai-ds-notes');
const root = path.resolve(args.root || '.');
const contentDir = path.join(root, 'content');
const ORDER = (C.SECTION_ORDER?.theory ?? []).map((s) => s.toLowerCase());
if (!ORDER.length) { console.error('No SECTION_ORDER.theory for this profile.'); process.exit(1); }

const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : e.name.endsWith('.md') ? [path.join(d, e.name)] : []));
const baseName = (n) => n.toLowerCase().replace(/\s+/g, ' ').trim().replace(/\s*\(.*\)\s*$/, '');

export function reorder(text) {
  const fmMatch = text.match(/^---\r?\n[\s\S]*?\r?\n---\r?\n/);
  if (!fmMatch || !/^type:\s*theory\s*(#.*)?$/m.test(fmMatch[0])) return null;
  const nl = text.includes('\r\n') ? '\r\n' : '\n';
  const lines = text.slice(fmMatch[0].length).split(/\r?\n/);
  // find ## headings outside code fences
  const heads = [];
  let fence = null;
  lines.forEach((l, i) => {
    const f = l.match(/^ {0,3}(`{3,}|~{3,})/);
    if (f) { if (!fence) fence = f[1]; else if (f[1][0] === fence[0] && f[1].length >= fence.length) fence = null; return; }
    if (!fence && /^## \S/.test(l)) heads.push(i);
  });
  if (!heads.length) return null;
  const preamble = lines.slice(0, heads[0]);
  const blocks = heads.map((h, k) => ({ name: lines[h].slice(3).trim(), lines: lines.slice(h, heads[k + 1] ?? lines.length) }));
  // the note's usual gap between sections (blank lines at the end of a block)
  const trail = (b) => { let n = 0; for (let i = b.length - 1; i >= 0 && !b[i].trim(); i--) n++; return n; };
  const gaps = blocks.slice(0, -1).map((b) => trail(b.lines));
  const gap = gaps.length ? gaps.sort((a, b) => gaps.filter((x) => x === b).length - gaps.filter((x) => x === a).length)[0] : 1;
  const endTrail = trail(blocks.at(-1).lines);
  // units: a known section plus any unknown sections that follow it
  const units = [];
  for (const b of blocks) {
    const i = ORDER.indexOf(baseName(b.name));
    if (i >= 0 || !units.length) units.push({ i: i >= 0 ? i : -1, blocks: [b] });
    else units.at(-1).blocks.push(b);
  }
  const sorted = units.map((u, k) => ({ ...u, k })).sort((a, b) => a.i - b.i || a.k - b.k);
  if (sorted.every((u, k) => u.k === k)) return { changed: false };
  const strip = (b) => { const c = b.slice(); while (c.length && !c.at(-1).trim()) c.pop(); return c; };
  const outBlocks = sorted.flatMap((u) => u.blocks);
  const body = [];
  // each block keeps its own blank lines; only the old last block (which had none, or the file's
  // ending) gets the usual gap, and the new last block takes the file's ending
  outBlocks.forEach((b, k) => {
    const last = k === outBlocks.length - 1;
    const own = trail(b.lines);
    const wasLast = b === blocks.at(-1);
    body.push(...strip(b.lines));
    const n = last ? endTrail : wasLast ? gap : own;
    for (let g = 0; g < n; g++) body.push('');
  });
  const out = fmMatch[0] + [...preamble, ...body].join(nl);
  // checks: same non-blank lines, same section texts
  const count = (arr) => arr.filter((l) => l.trim()).reduce((m, l) => m.set(l, (m.get(l) || 0) + 1), new Map());
  const a = count(text.split(/\r?\n/)), b = count(out.split(/\r?\n/));
  const same = a.size === b.size && [...a].every(([l, n]) => b.get(l) === n);
  const intact = blocks.every((bl) => out.includes(strip(bl.lines).join(nl)));
  if (!same || !intact) throw new Error('moves-only check failed');
  return { changed: true, out, from: units.map((u) => u.blocks.map((x) => x.name).join(' + ')), to: sorted.map((u) => u.blocks.map((x) => x.name).join(' + ')) };
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const files = walk(contentDir).sort();
  const results = [];
  for (const f of files) {
    const text = fs.readFileSync(f, 'utf8');
    let r;
    try { r = reorder(text); } catch (e) { console.error(`✖ ${path.relative(root, f)}: ${e.message}; nothing written`); process.exit(1); }
    if (r && r.changed) results.push({ f, ...r });
  }
  for (const r of results) {
    console.log(`${args.write ? 'reordered' : 'would reorder'} ${path.relative(root, r.f)}`);
    if (args.verbose) console.log(`    ${r.from.join(' | ')}\n →  ${r.to.join(' | ')}`);
  }
  if (args.write) for (const r of results) fs.writeFileSync(r.f, r.out);
  console.log(`${results.length} theory note${results.length === 1 ? '' : 's'} ${args.write ? 'reordered' : 'to reorder (dry run; add --write to change the files)'}.`);
}

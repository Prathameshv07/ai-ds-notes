# Sutra (ai-ds-notes): engine

Sutra is a static notes website on GitHub Pages (NOTES_PROJECT_PLAN.md). Notes are Obsidian Markdown in
`content/`; this engine validates them and publishes them as a website. Phase 1 (reader) is built.

## Commands

```
npm install        # once
npm run build      # validate content/, update REGISTRY.md, write the site to dist/
npm run serve      # build, then preview at http://localhost:8000
npm run demo       # preview the reader with placeholder test notes (before real notes exist)
npm run check      # validate only, write nothing (what GitHub runs)
npm test           # test the build script
```

Opening `dist/index.html` by double-clicking won't work (browsers block local file loading);
use `npm run serve`.

## Folders

```
content/               notes (read-only for the engine; see the plan, Section 7.2)
engine/                the reader, copied into dist/ by the build
  index.html             home: career paths and subjects
  path.html              ?subject=<id> (grouped by level headings) or ?course=<id> (stages)
  syllabus.html          ?code=<course code>: notes for one university course, by unit
  whats-new.html         notes added or changed recently (from git history)
  note.html              ?id=<note-id>: one note
  assets/reader.js       the shared engine (rendering, navigation, settings, share, QR, print)
  assets/notes.css       styles, including dark mode and print
  assets/classroom.js    present mode, step-by-step reveal, exit ticket, Notebook view
  assets/sections.js     icon and colour for each section type and callout  ← edit to restyle
  assets/icons.js        the Lucide icons the site uses (ISC licence)
scripts/
  build.mjs              validation + site data (see scripts/README.md)
  config.mjs             subjects, paths, required sections, site title     ← edit when the plan changes
  serve.mjs              local preview server
tests/                 build tests; fixtures/site/ holds placeholder notes for the demo
.github/workflows/     tests, validation and deployment to GitHub Pages
```

## Publishing on GitHub Pages (one-time setup)

1. Push the repository to GitHub.
2. Settings → Pages → Source: **GitHub Actions**.
3. Every push to `main` now runs the tests, validates the notes, builds and publishes the site.
   If a note has an error (broken link, missing section…), the push is not published and the
   Actions tab shows what to fix.

## What the reader does (Phase 1)

- Renders the plan's Section 8.5 syntax exactly: callouts, `[!quiz]` with collapsed `[!answer]`,
  `$maths$`, Mermaid diagrams, highlighted code with a copy button, `output` blocks, wikilinks,
  and `front :: back` flashcards (tap to reveal; spaced repetition comes in Phase 2).
- Adds an icon and colour to every known section and callout; the chip shows the level of
  teaching (Memory, Understanding, Reflective, Practice). Authors never place icons.
- Planned notes appear greyed. Each note shows "Before you start" (prerequisites), "See also"
  (related), a table of contents, and previous/next along the subject, or along the course when
  opened from a career path.
- Draft notes are shown with a "Draft" badge.
- Reader settings: theme (auto/light/dark), text size, reading width. Saved in the browser.
- Every heading has a link button (share sheet on phones, copy on laptops). Links look like
  `note.html?id=normalization#q3-how-does-it-work`; renaming a heading changes its link.
- Share and QR code buttons on every note.
- Print (Ctrl+P): no menus or buttons, collapsed boxes opened, answers moved to an answer key on
  the last page, footer with the link and licence, extra left margin for binding.
- Libraries (marked, KaTeX, Mermaid, highlight.js, qrcodejs) load from cdnjs only when a note
  needs them, to keep data use low.

## Pages and print (plan v2.2, v2.3)

- **Subject page:** the intro note (`type: intro`, ID `<subject>-intro`) leads as a "Start here"
  card. Level headings (`## Basics`, `## Practicals`…) become groups; practicals show
  "Practical N" from their `practical:` field. Tick notes (or a whole group) and press
  **Print selected** to print them as one document.
- **Syllabus pages:** one per course code found in notes' `syllabus:` field, notes from every
  subject grouped by `unit:` (theory in subject order, then practicals by number; notes without a
  unit go to "Other notes"). Linked from the home page. Course names and unit titles are in
  `COURSES` in `scripts/config.mjs`; add an entry when a new course starts (the build warns).
- **Print** (button on each note, and Print selected): **Notebook sheet** (default; write-down
  parts only) or **Full note** (answers in a key at the end), page size **A4 or A5**, with a
  one-line booklet hint. The last choice is remembered. Ctrl+P prints the note as shown.
- **Last updated** under each note's title and the **What's new** page come from git history
  (the GitHub Action fetches the full history for this).
- **"Was this clear?"** link at the end of every note, once `FEEDBACK` in `scripts/config.mjs`
  has the form link and its note-ID field (instructions in that file). Hidden until then.
- **Alt text:** a diagram's `accTitle` is shown as its caption, and `accTitle`/`accDescr` replace
  the diagram while it loads or if it can't be drawn. A picture on its own line gets its alt text
  as a caption. The build warns about diagrams or pictures without alt text.

## Classroom (Phase 1.5)

Buttons under each note's title:

- **Present:** full-screen slides, one per `##` section. Slides never scroll: a long section is
  split at its `###` questions, text may shrink to 70%, and anything still too tall continues on
  "(continued)" slides, split between paragraphs, list items, table rows or callout parts. Slides
  are rebuilt when the window size changes (e.g. entering full screen). **Key points** (K) shows
  only headings, highlights, lists, tables, boxes, formulas and diagrams. The first slide shows the
  note's QR code; the last is an **exit ticket** with two random Self-check questions (tap to see
  the answer; "Other questions" picks two more). Self-check, Flashcards and Sources are not slides.
  Keys: → / Space next, ← back, Home / End, **K** key points, **R** step by step, **F** full screen, **Esc** exit.
  On a phone or tablet: swipe, or tap the right/left side.
- **Step by step** (in present mode): list items appear one at a time. The choice is remembered.
- **Notebook:** only the write-down parts, projector-sized, as a dictation sheet: "In one line",
  "Diagram", "Key facts and formulas" (class notes: "Key points"), and the answer skeletons: each
  `###` question heading above its `==highlighted==` points (decision 42). Questions with no
  highlights, and highlights inside `[!beyond]` boxes, are left out. The printed Notebook sheet is
  the same.
- **Whiteboard:** opens excalidraw.com in a new tab (also in the present-mode toolbar).

Write-down marking (plan 8.5): `==text==` shows as a highlight with a pen icon, on the page, in
slides and in print. The three write-down sections get a pen "Write down" chip automatically.
`> [!beyond]` boxes are muted and labelled "Not in syllabus". A note may list its course codes in
`syllabus: [UDSII-002]`, shown under the title. The build warns about a highlight inside a
write-down section, in "Why should you care?", the analogy, "Think deeper" or a `[!beyond]` box;
about more than 7 highlights in one answer (a definition plus 6 key phrases,
`HIGHLIGHT_MAX_PER_ANSWER`); and about `[!beyond]` without a `syllabus` field.

Self-check answers: a closed answer whose title gives the answer away (`Answer: B`) shows
"Show answer" instead; the full title appears once it is opened.

## Career paths and practicals (plan v2.7)

**Career path files** (`content/courses/<path>.md`, written by the paths chat) follow plan Section 9:

```
### What this job is        one paragraph (Markdown; [[links]] work)
### Where am I?             **BSc Data Science** table, then **BSc IT** table
## Stage 1 · Foundations    *Why: …* line
                            **Sub-group label** lines, each followed by - [[note-id]] lines
                            **Milestone:** you can now …
                            **Free resources:** [Name](https://…) · …   (at most 3 links)
## Stage 2 · Core … ## Stage 4 · Projects
```

The path page shows What this job is and Where am I? first, then the stages **collapsed**, each
summarised as "Stage 1 · Foundations · 12 of 20 written"; click to expand, or Expand all. Jump links
and `#p-stage-…` links open their stage; printing opens every stage. Planned notes are greyed.
The home page leads with **Choose your career path**: all seven paths from `CAREER_PATHS` in
`scripts/config.mjs` (plan Section 6), the ones without a file yet greyed as "coming soon".
The build warns about a missing What this job is / Where am I?, a stage with notes but no
Milestone or Free resources line, more than 3 resource links, and a subject intro note listed in
a path. (The older `## What this job is` / `## Free resources` headings are still read.)

**Practical notes** gain Before the lab, Steps and Common errors and fixes (plan 8.2, both sites).
On class-notes every practical already has them, so they are **required (errors)** there (its profile sets `PENDING_SECTIONS: {}`). On ai-ds-notes they are listed in `PENDING_SECTIONS` in `scripts/config.mjs`, so a missing one is a **warning**
for now; once the existing practicals have them, move them into `REQUIRED_SECTIONS` to make them
errors. Code is no longer a required section (it is required only when the practical has code).
In present mode, a **Steps** slide always reveals one numbered step per press (with its nested
points and code), whether or not Step by step is on.

## Template v5 (plan 8.0, decisions 62–66)

- **Sections.** Theory: Hook → Explained (2–3 ⭐ questions) → Quick quiz (1–2) → Summary (4–6 lines);
  front matter `lectures: 1` (shown only in author mode). Practical: Aim → Before the lab → Steps →
  Output → Common errors and fixes. A note whose sections are all from its v5 list is a v5 note: a missing
  section or wrong order is an **error**. Any other theory or practical note is in an older template and
  gets **one warning** ("convert to v5 just before it is taught"); old notes are never converted in bulk.
  The limits are warnings: `lectures:` is 0.5, 1 or 2 (v5.3, decision 68), and the expected ⭐ questions /
  quiz questions follow it: 0.5 → 1–2 / 1; 1 → 2–3 / 1–2; 2 → 3–6 / 1–3. Summary 4–6 lines; no `[2M]`.
- **Quick quiz:** questions are `### Qn. …?` with the answer below, collapsed (Show answer) (decision 72).
  `> [!quiz]` boxes still render but warn. In present mode each question is one slide; the next click opens its answer.
- **Notebook view and Notebook print:** v5 theory = the ⭐ answer skeletons + Summary; v5 practical = Aim +
  the full Steps (code and `> [!explain]` boxes) + Output. Older notes keep the earlier rules.
- **`> [!explain]`**: a small explainer box under a line of code (default title "What this does").
- **No Sources section:** each subject page ends with **References**, built from the notes' front-matter
  `sources:`, grouped by book, listing the topics that use it and the chapter.
- Intro notes are never listed on syllabus pages. All motion is removed (flows and cards are static).
- **Review form** (author mode): **Review** in the author bar → Liked / Not clear / Suggestion, optional
  section, comment → the admin tab opens a GitHub issue labelled `improvement` and the subject ID. The
  token needs **Issues: read and write** as well as Contents.
- Present mode: a single tall list item (a long step) or a long code block is split onto "continued" slides.

## Viva notes (plan v5.5, decision 71)

`type: viva`, one per unit of practicals, ID `<subject-id>-unit-<n>-viva`, with `unit:` and `syllabus:`
(the practical course code); no `lectures:` (and no `level:`/`time:` needed). The only section is
`## Viva questions`; anything else warns. Questions are `### Q1. …?` with the answer below (the site
collapses it; decision 72). The older bold-line form (`**Q1. …?**` + `> [!answer]- Answer`) still renders
but warns. In present mode each question is one slide and
the next click opens its answer; Notebook view and print show every question with its answer.

List viva notes under `## Viva` in the subject index (both sites; a mic icon on the subject page). On
syllabus pages they form their own **Viva** group at the end, never inside a unit's list. Viva notes are
not exam questions: the manifest's `notes[].exam` is true only for theory notes (for teacher-desk), and
viva notes have no lecture-count checks. Older practicals keep their own Viva questions section unchanged.

## Notebook and dataset downloads (plan v4.6, decision 61)

Everything under `content/` (so `content/assets/notebooks/` and `content/assets/data/`) is copied into the
site. In a note, link to a file relative to the note (as Obsidian does) or from the repo root:

```
[Download the notebook (.ipynb)](../../assets/notebooks/prob-stats/correlation-practical.ipynb)
[Sahyadri Mart sales](../../assets/data/sahyadri-mart-sales.md)      ← data card
[Download the CSV](content/assets/data/sahyadri-mart-sales.csv)
[Open in Colab](https://colab.research.google.com/github/Prathameshv07/ai-ds-notes/blob/main/content/assets/notebooks/…)   ← optional
```

- Links to `.ipynb` and `.csv` files **download** (with the file's name) instead of opening as text.
- A link to a data card (`content/assets/data/<dataset>.md`) opens it as a page, `note.html?data=<dataset>`,
  with a **Download <dataset>.csv** button and the size.
- The build warns when a link (or a Colab link to this repo) points to a file that does not exist.

## Icon flows, cards and motion (plan 8.5 and 12, decision 55)

````
```flow
user: User program -> cpu: CPU traps -> shield: Kernel runs the call -> user: Result returns
```

> [!card] id-card · Process ID (PID)
> Unique number given to each process, like an ID card.
````

- A **flow** is icons joined by arrows (`<lucide-icon>: <label>`, steps joined by `->`; 3–6 steps). Its
  alt text is made from the labels; on phones it runs top to bottom.
- **Cards** next to each other form a grid. Title: `<lucide-icon> · <title>`.
- Icon names are any [Lucide](https://lucide.dev/icons) icon. The build copies only the icons the notes
  name into `assets/icons-extra.js` (from the `lucide-static` package) and warns about unknown names,
  malformed steps or titles, a flow outside 3–6 steps, and more than about 2 flow/card blocks per note
  (a row of cards counts once).
- **Motion:** sections fade in as they scroll into view, flow arrows move gently. All motion is off when
  the device asks for reduced motion, and in print; a section reached by a link shows at once.

## Author tools, Step B: admin unlock (plan 12, decision 54)

`admin.html` (on both sites) holds the GitHub token; no other page ever sees it. It follows the
teacher-desk safeguards: a strict Content-Security-Policy (scripts only from the site, network only to
the site and api.github.com, no inline scripts, no outside fonts), refuses to run inside a frame, and
never logs or shows the token.

- **Set up once per device:** paste a fine-grained token (ai-ds-notes and class-notes only,
  Contents: read and write, with an expiry date) and choose a passphrase (10+ characters). The page
  checks the token against both repos, then stores it encrypted (PBKDF2-SHA256, 600,000 rounds +
  AES-GCM). After that, unlock with the passphrase.
- **Locks** after 15 minutes without activity, or with **Lock**. Shows "Token expires in N days"
  from GitHub's own expiry header (warning from 14 days).
- **Status dashboard:** every note with its status, subject, unit and type; filter by each, search,
  and change a status in one tap: **Mark reviewed** (draft) or **Back to Draft** (reviewed). Tick several
  rows (or the header box for all rows shown) for **Mark reviewed (n)** / **Back to Draft (n)**: one
  confirm with the count, then **one commit** for all of them (GitHub's Git Data API), each file changing
  only its `status:` line. Notes already in that status on GitHub are skipped.
- **Statuses** are `draft` and `reviewed` only (plan v4.1, decision 56). An old `status: published` is
  read as reviewed by the build and the admin page.
- **Subject and syllabus pages:** while the admin page is unlocked, the tick-box bar also shows
  **Mark reviewed (n)** and **Back to Draft (n)**, with **Select all** for the page and per unit/group;
  same confirm and one commit. Syllabus pages have the same tick boxes and **Print selected** as subject
  pages (useful for a course whose notes span several subjects, such as ABA).
- **On note pages** (author tools appear automatically on a device that has the token set up), the
  same buttons sit in the author bar. They send the request to the open admin tab (BroadcastChannel),
  which checks it and commits; with the admin tab closed or locked, the tap opens it instead.
- Lost device: revoke the token on GitHub. Remove it from a device with "Remove the token".

## Section order and the reorder script (plan v4.0, decision 53)

The build warns when a note's `##` sections are out of the plan's order (`SECTION_ORDER` in
`scripts/config.mjs`: theory per 8.1 or Section 18, practicals per 8.2), naming where the section belongs.

`scripts/reorder-sections.mjs` moves whole sections of **theory** notes into that order without changing
any wording (one-off, run by the engine chat only after the owner approves):

```
node scripts/reorder-sections.mjs                                   # dry run, ai-ds-notes
node scripts/reorder-sections.mjs --profile=class-notes --root=../class-notes --verbose
node scripts/reorder-sections.mjs ... --write                       # change the files
```

Each section moves as a block, keeping its own blank lines; a section the order doesn't name stays
attached to the one before it. Before writing it checks that every line is still there and every section's
text is unchanged, and stops without writing if not. `git diff --color-moved` then shows moves only.

## Author tools, Step A (plan 12, decision 54)

On every note, for the owner only: **Edit on GitHub**, **Copy file path**, **History** (GitHub's version
list) and a small pencil beside each `##`/`###` heading, **Edit this section**, which opens the file on
GitHub at that heading's line (`blob/main/<path>?plain=1#L<n>`; the pencil there opens the editor). The
build records each heading's line in the manifest; the repo comes from `SITE.repo` in each profile.

They are hidden from students. Until the admin unlock (Step B) exists, turn them on in a browser by
opening any page with `?author=on` (remembered in that browser), and off with `?author=off` or the
**Turn off** button. They are only links: GitHub decides who may edit.

## Practicals v4.0 (plan 8.2, decisions 51–52)

Section order: Aim → Before the lab → Diagram → Steps → Verify it worked → Output → Common errors and
fixes → Journal → Full configuration (collapsed `> [!example]-` box) → Why it works → Try it → Viva
questions → Sources. The build warns when a section is out of order (naming where it belongs), when a
practical still has the old Concepts used / Setup / Code / Explanation sections (one warning naming
where each goes), when Steps has more than 12 numbered steps or more than 5 ⭐ steps.

Required: Aim, Output, Viva questions, Sources are errors. Before the lab, Steps, Verify it worked,
Common errors and fixes, Journal and Why it works are in `PENDING_SECTIONS` (warnings) until the
existing practicals are rewritten; class-notes already requires Before the lab, Steps and Common errors.

**Journal sheet.** For a practical, the write-down sections are Aim, Diagram, Output and Journal, so
Notebook view (titled "Journal sheet") and the Notebook sheet print show those, plus **Main steps**: each
step's `==highlighted==` phrase, numbered as in the note, and the code of every ⭐ step. A ⭐ at the end of
a step's first line (`3. ==Set the IP address== on R1 ⭐`) marks it; the reader shows a small star badge. A ⭐ anywhere else in
Steps (mid-line, or at the end of a step's second line) warns (decision 73). Download links are written
relative to the note (decision 72).

## Important questions ⭐ (plan v2.9, decision 47)

End a `###` question heading with ` ⭐` to mark it important: `### Q1. What is the CIA triad? ⭐`.
The reader takes the star out of the heading text (so its anchor and section links stay the same) and
shows an **Important** badge; the contents list marks it too. Notebook view has a **⭐ only** switch
(remembered between notes), and the print dialog's Notebook sheet has a **⭐ only** option; both keep
just the starred questions' answer skeletons, and a unit print leaves out notes with none. The build
warns about a starred question with no `==highlights==` (it would be empty in ⭐ only), a ⭐ that is
not at the end of the heading, and a ⭐ on a `##` heading.

## Marks tag [2M] (plan v3.0, decision 48)

End a `###` question heading with ` [2M]` for a 2-mark question (5 marks is the default, so it has no
tag). It may come before or after the ⭐: `### Q4. Define CRC. ⭐ [2M]`. Like the star, it is taken out
of the heading text (anchors unchanged) and shown as a small **2M** badge, also in the contents list and
Notebook view. The build warns about `[2M]` not at the end and any other marks tag such as `[5M]`.

class-notes theory notes no longer need an **Exam questions** section (decision 48): exam questions
are the notes' ⭐ `###` questions. Notes that still have one show it as before.

## Two sites, one engine (plan Section 18)

The same engine also publishes **class-notes** (Prathameshv07/class-notes) as
"Sutra · Class Notes". That repo holds only notes and one workflow; on every push (and daily, to
pick up engine changes) the workflow checks out this repo and runs:

```
node scripts/build.mjs --profile=class-notes --root=<class-notes checkout> --out=_site
```

The `class-notes` profile (in `PROFILES`, `scripts/config.mjs`) differs from the default:

- notes in `content/<subject>/<note>.md`; each subject's index is `content/<subject>/_index.md`
  (`type: index`), with `## Start here`, `## Theory` and `## Practicals`, and units as
  `**Unit N · Title**` lines, shown as sub-groups and used as syllabus-page unit names;
- no registry and no career paths: an ID listed in an `_index.md` counts as planned;
- the Section 18 template (Why should you care?, In one line, Explained, Analogy and real-life
  example, Key points, Exam questions, Sources); "Key points" is a write-down section;
- `unit: 0` marks the intro note ("Introduction" on syllabus pages).

Everything else (present mode, Notebook view, print, syllabus pages, Draft badge) is shared.
**Changing the engine changes both sites**, so test both before pushing:

```
npm run build -- --profile=class-notes --root=../class-notes --out=/tmp/cn
```

Every error and warning names its file and says how to fix it (`fix:` line; on GitHub also as an
annotation on the run's page), because the subject chats read them.

## Changing things

- **Site title and tagline:** `SITE` in `scripts/config.mjs` (title: Sutra).
- **Subjects, paths, required sections, registry summary length:** `scripts/config.mjs`.
- **REGISTRY.md** is the topic map (plan Section 10): `id | title | subject | type | status |
  summary | prerequisites`. Written-note rows are generated by `npm run build`; planned rows are
  typed by hand and kept as written. See `scripts/README.md`.
- **Write-down sections and highlight limit:** `WRITE_DOWN_SECTIONS`, `HIGHLIGHT_MAX_PER_ANSWER` and `NO_HIGHLIGHT_SECTIONS` in
  `scripts/config.mjs`, plus `writeDown: true` in `engine/assets/sections.js` (keep both in step).
- **Section icons and colours:** `engine/assets/sections.js`. To add an icon, copy its inner SVG
  from lucide.dev into `engine/assets/icons.js`.
- **Reusing the engine for `class-notes`:** the reader (`engine/`) works as is. The build
  script needs a small change for that repo's folder layout and lighter template (plan,
  Section 18); do that when the repo is ready to become a website.

## Licence

The notes in `content/` are licensed **CC BY-NC-SA 4.0** (plan Section 7.6); the full text is in
`LICENSE`.

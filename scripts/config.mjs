// Allowed values from NOTES_PROJECT_PLAN.md.
// When the planning chat changes the plan, update this file (and only this file).

// Section 5: subject catalogue
export const SUBJECTS = [
  'linear-algebra', 'calculus', 'prob-stats', 'python', 'databases',
  'data-analysis', 'data-viz', 'ml',
  'dl', 'nlp', 'cv', 'data-eng', 'bi',
  'genai', 'mlops', 'rl', 'research',
];

// Section 6: career paths
export const PATHS = [
  'data-analyst', 'data-scientist', 'data-engineer', 'ml-engineer',
  'ai-engineer', 'mlops-engineer', 'ai-researcher',
];

// Section 7.4 and 8.4
export const LEVELS = ['foundation', 'core', 'advanced'];
// viva (plan v5.5, decision 71): one per unit of practicals, ID <subject-id>-unit-<n>-viva
export const TYPES = ['theory', 'practical', 'project', 'intro', 'paper', 'viva'];
// Only these types' ### questions are exam questions (manifest notes[].exam, read by teacher-desk).
export const EXAM_TYPES = ['theory'];
export const TAGS = ['interview'];

// Section 10
// Plan v4.1 (decision 56): a note is draft or reviewed. An old "status: published" is read as reviewed.
export const STATUSES = ['planned', 'draft', 'reviewed'];
export const STATUS_ALIASES = { published: 'reviewed' };

// Section 8.1 front matter
export const REQUIRED_FIELDS = ['id', 'title', 'subject', 'level', 'type', 'status'];
export const RECOMMENDED_FIELDS = ['time', 'sources'];

// Section 8: required H2 sections per note type (plan v1.3).
// All other sections listed in the templates are optional.
// Paper notes have no template yet (8.4, later).
// Template v5 (plan 8.0, decisions 62-66), frozen for the semester. A theory or practical note whose
// ## sections are all in this list is a v5 note: missing sections and wrong order are errors. Any other
// note is in an older template: one warning (it is converted just before it is taught, never in bulk).
export const TEMPLATE_V5 = {
  theory: ['Hook', 'Explained', 'Quick quiz', 'Summary'],
  practical: ['Aim', 'Before the lab', 'Steps', 'Output', 'Common errors and fixes'],
};
// v5 write-down parts (Notebook view and Notebook sheet): theory = the ⭐ answer skeletons + Summary;
// practical = Aim + the full Steps (code and [!explain] boxes included) + Output.
export const V5_WRITE_DOWN = { theory: ['Summary'], practical: ['Aim', 'Steps', 'Output'] };
// Expected counts by the note's lectures: value (plan v5.3, decision 68). All are warnings.
export const V5_LIMITS = {
  summaryLines: [4, 6],
  byLectures: {
    0.5: { starred: [1, 2], quiz: [1, 1] },
    1: { starred: [2, 3], quiz: [1, 2] },
    2: { starred: [3, 6], quiz: [1, 3] },
  },
};
export const REQUIRED_SECTIONS = {
  theory: [
    'Why should you care?', 'In one line', 'Explained',
    'Key facts and formulas', 'Self-check', 'Flashcards', 'Sources',
  ],
  // Plan v4.0 (8.2, decision 51). Code is no longer a section: commands sit inside the steps.
  // The sections still missing from existing practicals are in PENDING_SECTIONS (warnings for now).
  practical: ['Aim', 'Output', 'Viva questions', 'Sources'],
  // No Sources section in any note any more (decision 66): sources live in the front matter.
  project: ['Problem', 'Steps', 'Expected result', 'What interviewers ask about this'],
  // viva (decision 71): only "Viva questions"; any other section warns
  viva: ['Viva questions'],
  // Section 8.6: subject intro note, ID <subject-id>-intro, first in the subject index.
  intro: [
    'Why this subject matters', 'A short story', 'Where it is used today',
    'What you will be able to do', 'Careers that use it', 'Map of the subject',
  ],
  paper: [],
};

// Section 8.5 and 11: write-down marking. These sections count as write-down automatically
// (never highlight inside them). Elsewhere ==highlights== build answer skeletons (decision 42):
// per ### answer, a definition plus at most 6 key phrases.
// Keep in step with writeDown in engine/assets/sections.js.
export const WRITE_DOWN_SECTIONS = ['In one line', 'Key facts and formulas', 'Diagram'];
// Per note type, where it differs (plan v4.0, decision 52): a practical's write-down parts are the
// journal sheet: Aim, Diagram, Output, Journal, plus the ==highlighted== step phrases and ⭐ commands.
export const WRITE_DOWN_BY_TYPE = { practical: ['Aim', 'Diagram', 'Output', 'Journal'] };
// Plan 8.2: about 12 steps at most; ⭐ on the 3–5 commands worth remembering.
export const PRACTICAL_MAX_STEPS = 12;
export const PRACTICAL_MAX_STARRED_STEPS = 5;
export const HIGHLIGHT_MAX_PER_ANSWER = 7;
// Sections that are for reading, never for copying: no highlights here (Section 11).
export const NO_HIGHLIGHT_SECTIONS = ['Why should you care?', 'Analogy and real-life example', 'Think deeper'];

// Section 10: REGISTRY.md summary column for written notes = first sentence of "In one line",
// trimmed to about this many characters.
export const REGISTRY_SUMMARY_MAX = 120;

// Newly required practical sections (plan v2.7 decision 44, v4.0 decision 51). They warn until the
// existing practicals are updated; then move them into REQUIRED_SECTIONS above to make them errors.
export const PENDING_SECTIONS = {
  practical: ['Before the lab', 'Steps', 'Verify it worked', 'Common errors and fixes', 'Journal', 'Why it works'],
};

// Section order per note type (plan v4.0). Sections not listed here (e.g. Flashcards) are not checked.
// A section out of order is a warning, naming where it belongs.
export const SECTION_ORDER = {
  // plan 8.1 (v4.0, decision 53): Diagram and Analogy come before Explained
  theory: ['Why should you care?', 'In one line', 'Diagram', 'Analogy and real-life example', 'Explained', 'Worked example',
    'Try it', 'Key facts and formulas', 'Common mistakes', 'Think deeper', 'Self-check', 'Flashcards', 'Sources'],
  practical: ['Aim', 'Before the lab', 'Diagram', 'Steps', 'Verify it worked', 'Output', 'Common errors and fixes',
    'Journal', 'Full configuration', 'Why it works', 'Try it', 'Viva questions', 'Sources'],
};
const BASE_PRACTICAL_ORDER = SECTION_ORDER.practical;
// Old practical sections replaced in v4.0 (decision 51), with where their content goes now.
export const RETIRED_SECTIONS = {
  practical: {
    'Concepts used': 'Before the lab (what to revise, with links)',
    'Setup': 'Before the lab (software, kit, files)',
    'Code': 'the step that uses each command; the complete program can go in a collapsed "> [!example]- Full configuration (reference)" under ## Full configuration',
    'Explanation': '## Why it works (at most about 120 words)',
  },
};

// Career path files (plan Sections 6 and 9): sections besides the stages, kept as Markdown.
// The seven career paths, in home-page order (plan Section 6). A path whose file is not written yet
// shows as a greyed "coming soon" card.
export const CAREER_PATHS = [
  ['data-analyst', 'Data Analyst'], ['data-scientist', 'Data Scientist'], ['data-engineer', 'Data Engineer'],
  ['ml-engineer', 'ML Engineer'], ['ai-engineer', 'AI / GenAI Engineer'], ['mlops-engineer', 'MLOps Engineer'],
  ['ai-researcher', 'AI Researcher'],
];
export const PATH_MAX_RESOURCE_LINKS = 3;
// Tags at the end of a ### question heading, in any order (plan v2.9 decision 47, v3.0 decision 48):
// " ⭐" marks it important; " [2M]" makes it a 2-mark question (5 marks is the default).
export const HEADING_TAGS_RE = /(?:\s*(?:\u2B50\uFE0F?|\[2M\]))+\s*$/u;
export function headingTags(raw) {
  const m = raw.match(HEADING_TAGS_RE);
  if (!m) return { name: raw, starred: false, marks: null };
  return { name: raw.slice(0, m.index).trimEnd(), starred: m[0].includes('\u2B50'), marks: m[0].includes('[2M]') ? 2 : null };
}
// Icon flows and cards (plan 8.5, decision 55): steps per flow, and blocks per note (a row of cards counts once).
export const FLOW_STEPS = [3, 6];
export const VISUAL_BLOCKS_MAX = 2;
export const COURSE_SECTION_NAMES = { whatIs: 'What this job is', whereAmI: 'Where am I?', resources: 'Free resources' };
export const COURSE_SECTIONS = { 'what this job is': 'whatIs', 'where am i': 'whereAmI', 'free resources': 'resources' };

// Section 8.1: "Self-check: 3–5 questions"
export const SELF_CHECK_MIN = 3;
export const SELF_CHECK_MAX = 5;

// ---------- Site settings (used by the reader) ----------
// Decision 13 (final): repository ai-ds-notes, site title Sutra.
export const SITE = {
  title: 'Sutra',
  tagline: 'AI, ML and Data Science, one concept at a time',
  // Author tools (plan 12): links to the notes on GitHub
  repo: 'Prathameshv07/ai-ds-notes', branch: 'main',
  // Step B: the one token must reach both repos (checked when it is set up on a device)
  adminRepos: ['Prathameshv07/ai-ds-notes', 'Prathameshv07/class-notes'],
};

// Section 12: "Was this clear?" link on every note, opening one Google Form with the note ID prefilled.
// formUrl: the form's link ending in /viewform. noteField: the prefill field for the note ID, e.g.
// 'entry.123456789' (Google Forms → ⋮ → Get pre-filled link, type anything in that field, copy the
// link: the field ID is the "entry.…" part). Leave formUrl empty to hide the link.
export const FEEDBACK = {
  formUrl: '',
  noteField: '',
};

// Section 12: syllabus pages, one per course code used in notes' "syllabus" field.
// Names and unit titles come from the university syllabus. A code missing here still gets a page
// (titled by its code) and the build warns, so add its entry when a new course starts.
export const COURSES = {
  'UDSII-002': {
    title: 'Database Management System', programme: 'BSc Data Science · Semester II',
    units: {
      1: 'DBMS Fundamentals and Data Modelling', 2: 'ER Modelling and Advanced Design',
      3: 'Normalization and Database Design', 4: 'Transactions, Performance and Security',
    },
  },
  'UDSII-003': {
    title: 'Advanced Python Programming & Database Management System Practical', programme: 'BSc Data Science · Semester II (practical)',
    units: {
      1: 'Advanced Python Utilities and Programming Concepts', 2: 'Data Analysis and Visualization using Python',
      3: 'Database Fundamentals and Data Modelling', 4: 'Database Design, Transactions, and Security',
    },
  },
  'UDSVI-003': {
    title: 'Deep Learning', programme: 'BSc Data Science · Semester VI (theory)',
    units: {
      1: 'Introduction to Deep Learning and Neural Networks', 2: 'Training Mechanisms and Optimization Techniques',
      3: 'Convolutional Neural Networks (CNN)', 4: 'Recurrent and Generative Deep Learning Models',
    },
  },
  // Code to be confirmed by the HOD: the syllabus prints UDSV-004, which is Cloud Computing Practical (plan Section 5).
  'UDSVI-004': {
    title: 'Deep Learning Practical', programme: 'BSc Data Science · Semester VI (practical)',
    units: {
      1: 'Artificial Neural Networks and Feedforward Networks', 2: 'Optimization and Regularization Techniques',
      3: 'Convolutional and Recurrent Neural Networks', 4: 'Generative Models and Deep Learning Frameworks',
    },
  },
  'UDSVI-006': {
    title: 'Applied Business Analytics', programme: 'BSc Data Science · Semester VI (theory and practical)',
    units: {
      1: 'Introduction to Business Analytics', 2: 'Business Intelligence and Statistical Foundations',
      3: 'Regression and Forecasting', 4: 'Optimization and Simulation Techniques',
    },
  },
};

// Display names for subjects (Section 5). A subject index file's own title takes priority.
export const SUBJECT_TITLES = {
  'linear-algebra': 'Linear Algebra', calculus: 'Calculus & Optimization',
  'prob-stats': 'Probability & Statistics', python: 'Python for Data & AI',
  databases: 'Databases & SQL', 'data-analysis': 'Data Analysis',
  'data-viz': 'Data Visualization & Storytelling', ml: 'Machine Learning',
  dl: 'Deep Learning', nlp: 'Natural Language Processing', cv: 'Computer Vision',
  'data-eng': 'Data Engineering', bi: 'BI & Dashboards', genai: 'Generative AI',
  mlops: 'MLOps', rl: 'Reinforcement Learning', research: 'Research Methods',
};

// ---------- Profiles (plan Section 18, decision 39) ----------
// The same engine builds two sites. Everything above is the "ai-ds-notes" profile (the default).
// A profile below overrides only what differs. Build with: node scripts/build.mjs --profile=class-notes
export const PROFILES = {
  'ai-ds-notes': {
    layout: 'concepts',      // content/concepts/<subject>/<note>.md, indexes in content/subjects/<subject>.md
    indexType: 'subject',    // the "type" a subject index declares
    registry: true,          // REGISTRY.md: planned rows, generated rows
    courses: true,           // career paths in content/courses/
    fixedSubjects: true,     // subjects must be in SUBJECTS (plan Section 5)
    templates: {
      theory: 'plan Section 8.1', practical: 'plan Section 8.2', project: 'plan Section 8.3', intro: 'plan Section 8.6',
    },
  },
  'class-notes': {
    layout: 'flat',          // content/<subject>/<note>.md, index in content/<subject>/_index.md
    indexType: 'index',
    registry: false,         // no registry: IDs listed in a subject's _index.md count as planned
    courses: false,          // no career paths
    fixedSubjects: false,    // any kebab-case subject folder
    SITE: { title: 'Sutra · Class Notes', tagline: 'Lecture notes for BSc IT and Data Science classes', repo: 'Prathameshv07/class-notes', branch: 'main', adminRepos: ['Prathameshv07/ai-ds-notes', 'Prathameshv07/class-notes'] },
    TYPES: ['theory', 'practical', 'intro', 'viva'],
    REQUIRED_FIELDS: ['id', 'title', 'subject', 'type', 'status'],
    RECOMMENDED_FIELDS: ['sources'],
    // Section 18 template; practicals as Section 8.2; intro as Section 8.6. No self-check or flashcards.
    // Theory and practical notes follow template v5 (plan 8.0), as on the main site.
    REQUIRED_SECTIONS: {
      viva: ['Viva questions'],
      intro: ['Why this subject matters', 'A short story', 'Where it is used today', 'What you will be able to do', 'Careers that use it', 'Map of the subject'],
    },
    // Section 18 theory order (v4.0, decision 53); practicals as in 8.2
    SECTION_ORDER: {
      theory: ['Why should you care?', 'In one line', 'Diagram', 'Analogy and real-life example', 'Explained', 'Key points', 'Common mistakes', 'Sources'],
      practical: BASE_PRACTICAL_ORDER,
    },
    // still missing from every class-notes practical (plan v4.0): warnings for now
    PENDING_SECTIONS: { practical: ['Verify it worked', 'Journal', 'Why it works'] },
    WRITE_DOWN_SECTIONS: ['In one line', 'Key points', 'Diagram'],
    templates: { theory: 'templates/theory-note.md', practical: 'templates/practical-note.md', intro: 'templates/intro-note.md' },
    // Unit titles come from the "**Unit N · Title**" lines in each _index.md, so only names are needed here.
    COURSES: {
      'UITIV-005': { title: 'Embedded System', programme: 'BSc IT · Semester IV' },
      'UITIV-006': { title: 'Embedded System Practical', programme: 'BSc IT · Semester IV' },
      'UDSIV-005': { title: 'Embedded System', programme: 'BSc Data Science · Semester IV' },
      'UDSIV-006': { title: 'Embedded System Practical', programme: 'BSc Data Science · Semester IV' },
      // Digital Electronics: combined FY IT + FY DS lecture; DE notes carry both codes (decisions 49, 50)
      'UITII-004': { title: 'Digital Electronics', programme: 'BSc IT · Semester II' },
      'UDSII-005': { title: 'Digital Electronics', programme: 'BSc Data Science · Semester II' },
      'UITVI-001': { title: 'Security in Computing', programme: 'BSc IT · Semester VI' },
      'UITVI-002': { title: 'Security in Computing Practical', programme: 'BSc IT · Semester VI' },
    },
    FEEDBACK: { formUrl: '', noteField: '' },
  },
};

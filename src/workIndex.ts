// When the work behind each story happened, and which group it sits in on
// the Articles page (the owner, 2026-12-17). One source for both pages: the
// Articles page and the Story page show this month, never the publish date.
// The publish date stays in front matter (`date`) and in each page's
// "Written ..." line, because an entry keeps the date it records.
//
// A new article needs a line in WORK and a place in exactly one group, or the
// build fails (checkIndex, called by src/pages/articles/index.astro).
import { ORDER } from './chapters';

/** Month the work happened, as YYYY-MM, read from each article's opening. */
export const WORK: Record<string, string> = {
  'a-thousand-houses': '2026-10',
  'ask-the-cloud-sometimes': '2026-09',
  'bake-off-bars-realism-check': '2026-12',
  'built-by-parallel-claude-code-sessions': '2026-12',
  'collisions-made-the-rules': '2026-10',
  'early-features': '2026-09',
  'edge-perception-bench': '2026-09',
  'fifty-household-hurdles': '2026-12',
  'hailo-10h-pricing-notes': '2026-09',
  'jetson-rover-kits-compared': '2026-12',
  'judge-safety-on-ground-truth': '2026-09',
  'learning-when-to-ask': '2026-10',
  'microduck-borrowings': '2026-09',
  'mujoco-for-the-rover': '2026-12',
  'never-trust-obstacle-ahead': '2026-08',
  'newer-small-models': '2026-12',
  'one-8-gb-board': '2026-12',
  'one-brain-three-links': '2026-09',
  'perception-on-the-car': '2026-12',
  'pi5-vs-jetson': '2026-09',
  'qwen-vs-gemma-on-the-jetson': '2026-10',
  'remembering-where-things-were': '2026-11',
  'room-prior-models': '2026-11',
  'ros2-for-rover': '2026-11',
  'rover-steering-comparison': '2026-10',
  'same-price-two-bills': '2026-09',
  'seven-questions-for-the-sensors': '2026-12',
  'small-model-yes-no': '2026-10',
  'teaching-a-car-to-look': '2026-10',
  'ten-facts-in-one-score-out': '2026-10',
  'the-bar-before-the-test': '2026-09',
  'the-rover-never-said-found': '2026-12',
  'the-twin-drives-the-nav-stack': '2026-09',
  'the-word-grey': '2026-09',
  'two-loops-turn-the-wheels': '2026-12',
  'two-processes-three-failsafes': '2026-08',
  'two-reviewers-more-bugs': '2026-10',
  'two-simulators-two-jobs': '2026-12',
  'ugv-rover-vs-roboclaw': '2026-12',
  'ugv-rover-vs-turtlebot3': '2026-12',
  'which-vision-model': '2026-09',
  'wrong-bag': '2026-10',
};

export interface Group { id: string; title: string; intro: string; entries: string[]; keepOrder?: boolean }

/** The Articles page's groups, in page order. Inside a group, entries sort by
 *  work month, then by the Story page's reading order, unless keepOrder. */
export const GROUPS: Group[] = [
  {
    id: 'start', title: 'Start here', keepOrder: true,
    intro: 'The whole project on one page. The October piece shows where it stood then.',
    entries: ['one-8-gb-board', 'teaching-a-car-to-look'],
  },
  {
    id: 'which-model', title: 'Which model can tell it’s the thing',
    intro: 'Models tried on the same recorded frames, on one question. Is this the thing I was sent to find?',
    entries: ['edge-perception-bench', 'which-vision-model', 'the-word-grey', 'same-price-two-bills', 'small-model-yes-no', 'newer-small-models'],
  },
  {
    id: 'found', title: 'How the robot decides “found”',
    intro: 'Who gets asked, and when, and what has to be true before the robot says “found”.',
    entries: ['perception-on-the-car', 'ask-the-cloud-sometimes', 'learning-when-to-ask', 'wrong-bag', 'the-rover-never-said-found'],
  },
  {
    id: 'where-to-look', title: 'Where to look next',
    intro: 'How the robot picks the next place to search in a house it has never seen, and what it remembers.',
    entries: ['rover-steering-comparison', 'qwen-vs-gemma-on-the-jetson', 'ten-facts-in-one-score-out', 'a-thousand-houses', 'room-prior-models', 'remembering-where-things-were'],
  },
  {
    id: 'safety', title: 'Mapping, driving and staying safe',
    intro: 'What may move the wheels, and what stops them.',
    entries: ['never-trust-obstacle-ahead', 'two-processes-three-failsafes', 'microduck-borrowings', 'one-brain-three-links', 'the-twin-drives-the-nav-stack', 'judge-safety-on-ground-truth', 'ros2-for-rover', 'two-loops-turn-the-wheels', 'seven-questions-for-the-sensors'],
  },
  {
    id: 'hardware', title: 'The computer and the body',
    intro: 'The computer and the chassis we chose, and the ones we turned down.',
    entries: ['hailo-10h-pricing-notes', 'pi5-vs-jetson', 'jetson-rover-kits-compared', 'ugv-rover-vs-turtlebot3', 'ugv-rover-vs-roboclaw'],
  },
  {
    id: 'physics', title: 'The floor, in physics',
    intro: 'What happens where the wheels meet the floor, and the physics simulator that copies it.',
    entries: ['fifty-household-hurdles', 'bake-off-bars-realism-check', 'mujoco-for-the-rover', 'two-simulators-two-jobs'],
  },
  {
    id: 'built', title: 'How it was built',
    intro: 'How one person and a team of AI coding sessions built it.',
    entries: ['early-features', 'the-bar-before-the-test', 'two-reviewers-more-bugs', 'built-by-parallel-claude-code-sessions', 'collisions-made-the-rules'],
  },
];

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/** "2026-09" for a story's work month; undefined when it has none. */
export function workMonth(id: string): string | undefined {
  return WORK[id];
}

/** "September 2026". */
export function fmtMonth(ym: string): string {
  const [y, m] = ym.split('-');
  return `${MONTHS[Number(m) - 1]} ${y}`;
}

/** A group's entries in page order. */
export function ordered(g: Group): string[] {
  if (g.keepOrder) return g.entries;
  const rank = (id: string) => { const i = ORDER.indexOf(id); return i < 0 ? ORDER.length : i; };
  return [...g.entries].sort((a, b) => (WORK[a] ?? '').localeCompare(WORK[b] ?? '') || rank(a) - rank(b));
}

/** Throws unless every article has a work month and exactly one group, and
 *  nothing in the index names a missing article. */
export function checkIndex(articleIds: string[]): void {
  const problems: string[] = [];
  const ids = new Set(articleIds);
  for (const id of articleIds) {
    if (!/^\d{4}-\d{2}$/.test(WORK[id] ?? '')) problems.push(`${id}: no work month in src/workIndex.ts WORK`);
    const n = GROUPS.filter((g) => g.entries.includes(id)).length;
    if (n !== 1) problems.push(`${id}: in ${n} groups, needs exactly 1 (src/workIndex.ts GROUPS)`);
  }
  for (const id of [...Object.keys(WORK), ...GROUPS.flatMap((g) => g.entries)]) {
    if (!ids.has(id)) problems.push(`${id}: listed in src/workIndex.ts but no such article`);
  }
  if (problems.length) throw new Error(`Articles index:\n  ${[...new Set(problems)].join('\n  ')}`);
}

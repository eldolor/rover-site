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
  'reinforcement-learning-a-thousand-houses': '2026-10',
  'model-cascade-ask-the-cloud-sometimes': '2026-09',
  'physics-simulation-bake-off-bars-realism-check': '2026-12',
  'ai-coding-agents-built-by-parallel-claude-code-sessions': '2026-12',
  'ai-coding-agents-collisions-made-the-rules': '2026-10',
  'learning-from-demonstration-early-features': '2026-09',
  'object-detection-edge-perception-bench': '2026-09',
  'physics-simulation-fifty-household-hurdles': '2026-12',
  'edge-ai-hailo-10h-pricing-notes': '2026-09',
  'odometry-jetson-rover-kits-compared': '2026-12',
  'ground-truth-testing-judge-safety': '2026-09',
  'cloud-model-cost-learning-when-to-ask': '2026-10',
  'safety-veto-microduck-borrowings': '2026-09',
  'physics-simulation-mujoco-for-the-rover': '2026-12',
  'safety-veto-never-trust-obstacle-ahead': '2026-08',
  'vision-language-models-newer-small-models': '2026-12',
  'edge-ai-one-8-gb-board': '2026-12',
  'ros2-one-brain-three-links': '2026-09',
  'model-cascade-perception-on-the-car': '2026-12',
  'edge-ai-pi5-vs-jetson': '2026-09',
  'vision-language-models-qwen-vs-gemma-on-the-jetson': '2026-10',
  'object-memory-remembering-where-things-were': '2026-11',
  'room-prior-models': '2026-11',
  'ros2-for-rover': '2026-11',
  'path-planning-rover-steering-comparison': '2026-10',
  'cloud-model-cost-same-price-two-bills': '2026-09',
  'sensor-fusion-on-the-rover': '2026-12',
  'vision-language-models-small-model-yes-no': '2026-10',
  'robot-architecture-teaching-a-car-to-look': '2026-10',
  'learned-ranking-ten-facts-in-one-score-out': '2026-10',
  'acceptance-criteria-the-bar-before-the-test': '2026-09',
  'lidar-the-rover-never-said-found': '2026-12',
  'path-planning-the-twin-drives-the-nav-stack': '2026-09',
  'vision-language-models-the-word-grey': '2026-09',
  'motor-control-two-loops-turn-the-wheels': '2026-12',
  'watchdogs-two-processes-three-failsafes': '2026-08',
  'ai-coding-agents-two-reviewers-more-bugs': '2026-10',
  'ai-coding-agents-one-bug-through-the-software-factory': '2026-12',
  'sim-to-real-two-simulators-two-jobs': '2026-12',
  'motor-control-ugv-rover-vs-roboclaw': '2026-12',
  'odometry-ugv-rover-vs-turtlebot3': '2026-12',
  'vision-language-models-which-vision-model': '2026-09',
  'evidence-over-time-wrong-bag': '2026-10',
};

export interface Group { id: string; title: string; intro: string; entries: string[]; keepOrder?: boolean }

/** The Articles page's groups, in page order. Inside a group, entries sort by
 *  work month, then by the Story page's reading order, unless keepOrder. */
export const GROUPS: Group[] = [
  {
    id: 'start', title: 'Start here', keepOrder: true,
    intro: 'The whole project on one page. The October piece shows where it stood then.',
    entries: ['edge-ai-one-8-gb-board', 'robot-architecture-teaching-a-car-to-look'],
  },
  {
    id: 'which-model', title: 'Which model can tell it’s the thing',
    intro: 'Models tried on the same recorded frames, on one question. Is this the thing I was sent to find?',
    entries: ['object-detection-edge-perception-bench', 'vision-language-models-which-vision-model', 'vision-language-models-the-word-grey', 'cloud-model-cost-same-price-two-bills', 'vision-language-models-small-model-yes-no', 'vision-language-models-newer-small-models'],
  },
  {
    id: 'found', title: 'How the robot decides “found”',
    intro: 'Who gets asked, and when, and what has to be true before the robot says “found”.',
    entries: ['model-cascade-perception-on-the-car', 'model-cascade-ask-the-cloud-sometimes', 'cloud-model-cost-learning-when-to-ask', 'evidence-over-time-wrong-bag', 'lidar-the-rover-never-said-found'],
  },
  {
    id: 'where-to-look', title: 'Where to look next',
    intro: 'How the robot picks the next place to search in a house it has never seen, and what it remembers.',
    entries: ['path-planning-rover-steering-comparison', 'vision-language-models-qwen-vs-gemma-on-the-jetson', 'learned-ranking-ten-facts-in-one-score-out', 'reinforcement-learning-a-thousand-houses', 'room-prior-models', 'object-memory-remembering-where-things-were'],
  },
  {
    id: 'safety', title: 'Mapping, driving and staying safe',
    intro: 'What may move the wheels, and what stops them.',
    entries: ['safety-veto-never-trust-obstacle-ahead', 'watchdogs-two-processes-three-failsafes', 'safety-veto-microduck-borrowings', 'ros2-one-brain-three-links', 'path-planning-the-twin-drives-the-nav-stack', 'ground-truth-testing-judge-safety', 'ros2-for-rover', 'motor-control-two-loops-turn-the-wheels', 'sensor-fusion-on-the-rover'],
  },
  {
    id: 'hardware', title: 'The computer and the body',
    intro: 'The computer and the chassis we chose, and the ones we turned down.',
    entries: ['edge-ai-hailo-10h-pricing-notes', 'edge-ai-pi5-vs-jetson', 'odometry-jetson-rover-kits-compared', 'odometry-ugv-rover-vs-turtlebot3', 'motor-control-ugv-rover-vs-roboclaw'],
  },
  {
    id: 'physics', title: 'The floor, in physics',
    intro: 'What happens where the wheels meet the floor, and the physics simulator that copies it.',
    entries: ['physics-simulation-fifty-household-hurdles', 'physics-simulation-bake-off-bars-realism-check', 'physics-simulation-mujoco-for-the-rover', 'sim-to-real-two-simulators-two-jobs'],
  },
  {
    id: 'built', title: 'How it was built',
    intro: 'How one person and a team of AI coding sessions built it.',
    entries: ['learning-from-demonstration-early-features', 'acceptance-criteria-the-bar-before-the-test', 'ai-coding-agents-two-reviewers-more-bugs', 'ai-coding-agents-built-by-parallel-claude-code-sessions', 'ai-coding-agents-collisions-made-the-rules', 'ai-coding-agents-one-bug-through-the-software-factory'],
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

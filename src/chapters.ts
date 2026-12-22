// The notebook's story, in reading order. Each chapter lists its entries
// (notebook ids, i.e. file names without .md) in the order to read them.
// An entry not listed here still builds, under "More from the notebook".
export interface Chapter { n: number; title: string; intro: string; entries: string[] }

export const CHAPTERS: Chapter[] = [
  {
    n: 1, title: 'Where it started',
    intro: 'I started with a small car, a camera and one question. Could it find a backpack? These are the first answers.',
    entries: ['teaching-a-car-to-look', 'early-features', 'microduck-borrowings'],
  },
  {
    n: 2, title: 'A brain small enough to carry',
    intro: 'The robot has to see for itself. I had to find a computer it could carry, and AI models good enough and fast enough on that computer.',
    entries: ['edge-perception-bench', 'hailo-10h-pricing-notes', 'pi5-vs-jetson', 'qwen-vs-gemma-on-the-jetson', 'perception-on-the-car', 'ask-the-cloud-sometimes', 'small-model-yes-no', 'newer-small-models', 'which-vision-model', 'the-word-grey', 'same-price-two-bills', 'one-8-gb-board'],
  },
  {
    n: 3, title: 'Wiring it together',
    intro: 'A phone, a brain, a robot body and a robotics framework have to talk to each other. None of them may be able to make the robot unsafe.',
    entries: ['one-brain-three-links', 'two-processes-three-failsafes', 'never-trust-obstacle-ahead', 'the-twin-drives-the-nav-stack', 'ros2-for-rover', 'two-loops-turn-the-wheels', 'seven-questions-for-the-sensors', 'rover-steering-comparison'],
  },
  {
    n: 4, title: 'Learning to search',
    intro: 'Seeing the object is half the job. The other half is deciding where to look next in a house the robot has never seen.',
    entries: ['ten-facts-in-one-score-out', 'a-thousand-houses', 'room-prior-models', 'learning-when-to-ask', 'wrong-bag', 'remembering-where-things-were'],
  },
  {
    n: 5, title: 'Getting ready for the real world',
    intro: 'I chose the body that carries it all and listed what a real home will throw at it. Then I made the simulator honest about those things.',
    entries: ['jetson-rover-kits-compared', 'ugv-rover-vs-turtlebot3', 'ugv-rover-vs-roboclaw', 'fifty-household-hurdles', 'bake-off-bars-realism-check', 'mujoco-for-the-rover', 'two-simulators-two-jobs', 'judge-safety-on-ground-truth', 'the-rover-never-said-found'],
  },
  {
    n: 6, title: 'How it was built',
    intro: 'I built Rover with a team of AI coding agents working side by side. The short version has its own page. This is the detail.',
    entries: ['built-by-parallel-claude-code-sessions', 'the-bar-before-the-test', 'collisions-made-the-rules', 'two-reviewers-more-bugs'],
  },
];

/** Reading order across the whole notebook. */
export const ORDER: string[] = CHAPTERS.flatMap((c) => c.entries);

export function chapterOf(id: string): Chapter | undefined {
  return CHAPTERS.find((c) => c.entries.includes(id));
}

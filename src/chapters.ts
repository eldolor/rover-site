// The notebook's story, in reading order. Each chapter lists its entries
// (notebook ids, i.e. file names without .md) in the order to read them.
// An entry not listed here still builds, under "More from the notebook".
export interface Chapter { n: number; title: string; intro: string; entries: string[] }

export const CHAPTERS: Chapter[] = [
  {
    n: 1, title: 'Where it started',
    intro: 'I started with a small car, a camera and one question. Could it find a backpack? These are the first answers.',
    entries: ['robot-architecture-teaching-a-car-to-look', 'learning-from-demonstration-early-features', 'safety-veto-microduck-borrowings'],
  },
  {
    n: 2, title: 'A brain small enough to carry',
    intro: 'The robot has to see for itself. I had to find a computer it could carry, and AI models good enough and fast enough on that computer.',
    entries: ['object-detection-edge-perception-bench', 'edge-ai-hailo-10h-pricing-notes', 'edge-ai-pi5-vs-jetson', 'vision-language-models-qwen-vs-gemma-on-the-jetson', 'model-cascade-perception-on-the-car', 'model-cascade-ask-the-cloud-sometimes', 'vision-language-models-small-model-yes-no', 'vision-language-models-newer-small-models', 'vision-language-models-which-vision-model', 'vision-language-models-the-word-grey', 'cloud-model-cost-same-price-two-bills', 'edge-ai-one-8-gb-board'],
  },
  {
    n: 3, title: 'Wiring it together',
    intro: 'A phone, a brain, a robot body and a robotics framework have to talk to each other. None of them may be able to make the robot unsafe.',
    entries: ['ros2-one-brain-three-links', 'watchdogs-two-processes-three-failsafes', 'safety-veto-never-trust-obstacle-ahead', 'path-planning-the-twin-drives-the-nav-stack', 'ros2-for-rover', 'motor-control-two-loops-turn-the-wheels', 'sensor-fusion-on-the-rover', 'path-planning-rover-steering-comparison'],
  },
  {
    n: 4, title: 'Learning to search',
    intro: 'Seeing the object is half the job. The other half is deciding where to look next in a house the robot has never seen.',
    entries: ['learned-ranking-ten-facts-in-one-score-out', 'reinforcement-learning-a-thousand-houses', 'room-prior-models', 'cloud-model-cost-learning-when-to-ask', 'evidence-over-time-wrong-bag', 'object-memory-remembering-where-things-were'],
  },
  {
    n: 5, title: 'Getting ready for the real world',
    intro: 'I chose the body that carries it all and listed what a real home will throw at it. Then I made the simulator honest about those things.',
    entries: ['odometry-jetson-rover-kits-compared', 'odometry-ugv-rover-vs-turtlebot3', 'motor-control-ugv-rover-vs-roboclaw', 'physics-simulation-fifty-household-hurdles', 'physics-simulation-bake-off-bars-realism-check', 'physics-simulation-mujoco-for-the-rover', 'sim-to-real-two-simulators-two-jobs', 'ground-truth-testing-judge-safety', 'lidar-the-rover-never-said-found'],
  },
  {
    n: 6, title: 'How it was built',
    intro: 'I built Rover with a team of AI coding agents working side by side. The short version has its own page. This is the detail.',
    entries: ['ai-coding-agents-built-by-parallel-claude-code-sessions', 'acceptance-criteria-the-bar-before-the-test', 'ai-coding-agents-collisions-made-the-rules', 'ai-coding-agents-two-reviewers-more-bugs', 'ai-coding-agents-one-bug-through-the-software-factory'],
  },
];

/** Reading order across the whole notebook. */
export const ORDER: string[] = CHAPTERS.flatMap((c) => c.entries);

export function chapterOf(id: string): Chapter | undefined {
  return CHAPTERS.find((c) => c.entries.includes(id));
}

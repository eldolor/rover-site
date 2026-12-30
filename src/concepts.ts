// The robotics and AI concepts each story carries. One source for the "Key
// concepts" box on every notebook entry and article, the names on the index
// cards, and the "Our stories" lists on the Learn page.
//
// A concept's id is its module id on the Learn page (src/pages/learn.astro).
// The first id in a page's list is its main concept: its name starts the
// title, and its slug starts the page's address. A new story needs a line in
// PAGE_CONCEPTS or the build fails (checkConcepts).

export interface Concept {
  name: string;
  /** What an address starts with when this is the page's main concept. */
  slug: string;
  /** One plain sentence, shown under the name. */
  says: string;
}

const c = (name: string, slug: string, says: string): Concept => ({ name, slug, says });

export const CONCEPTS: Record<string, Concept> = {
  system: c('Robot architecture', 'robot-architecture', 'The programs a robot is split into, what each one owns and how they talk.'),
  ros: c('ROS 2', 'ros2', 'The standard robotics toolkit, where programs pass messages on named channels.'),
  odometry: c('Odometry', 'odometry', 'The robot’s own guess of where it has gone, added up from its wheel counts.'),
  frames: c('Coordinate frames', 'coordinate-frames', 'Each position is measured from somewhere, such as the house, the start or the robot.'),
  motors: c('Motor control', 'motor-control', 'Turning a wanted wheel speed into motor power, and checking it with encoders.'),
  lidar: c('Lidar', 'lidar', 'A spinning laser that measures the distance to the nearest surface at each angle.'),
  depth: c('Depth cameras', 'depth-cameras', 'A camera that measures how far away each part of the picture is.'),
  imu: c('Sensor fusion', 'sensor-fusion', 'Combining sensors, such as wheels, lidar and a tilt sensor, so one covers another’s blind spot.'),
  grid: c('Occupancy grids', 'occupancy-grids', 'A map of small squares, each marked free, occupied or unknown.'),
  slam: c('SLAM', 'slam', 'Building the map and finding the robot on it at the same time.'),
  nav2: c('Path planning', 'path-planning', 'Finding a route across the map and steering along it.'),
  frontier: c('Frontier exploration', 'frontier-exploration', 'Driving to the edges of the mapped floor to see what lies beyond.'),
  movers: c('Motion prediction', 'motion-prediction', 'Guessing where a person or a pet will be a moment from now.'),
  veto: c('Safety veto', 'safety-veto', 'One check that every move must pass, and that can only slow or stop it.'),
  failsafes: c('Watchdogs and failsafes', 'watchdogs', 'Guards that stop the wheels when software hangs or goes quiet.'),
  'ground-truth': c('Ground-truth testing', 'ground-truth-testing', 'Judging the robot against the true geometry, which only a simulator knows.'),
  nn: c('Embeddings', 'embeddings', 'Lists of numbers that place similar pictures and words close together.'),
  detect: c('Object detection', 'object-detection', 'Drawing a box around each thing in a picture, including things named in words.'),
  vlm: c('Vision-language models', 'vision-language-models', 'AI models that take a picture and a question and answer in words.'),
  ladder: c('Model cascade', 'model-cascade', 'Asking the cheapest model first and a bigger one only when it cannot say.'),
  'over-time': c('Evidence over time', 'evidence-over-time', 'Combining answers from many frames, so a "no" is remembered.'),
  'when-to-ask': c('Cloud model cost', 'cloud-model-cost', 'What a cloud call costs in money and time, and when it is worth it.'),
  edge: c('Edge AI', 'edge-ai', 'Running AI models on a small computer the robot carries.'),
  bt: c('Behavior trees', 'behavior-trees', 'A decision written as a tree of small steps.'),
  missions: c('Mission state machines', 'mission-state-machines', 'The named states of a search and every way it can end.'),
  rooms: c('Room priors', 'room-prior', 'A belief, held before looking, about which room usually holds a thing.'),
  memory: c('Object memory', 'object-memory', 'Remembering where things were seen, and knowing when to stop trusting it.'),
  scorer: c('Learned ranking', 'learned-ranking', 'A small model that scores each choice from facts about it.'),
  imitation: c('Imitation learning', 'imitation-learning', 'Training a model to copy an expert’s choices.'),
  rl: c('Reinforcement learning', 'reinforcement-learning', 'Improving a rule for choosing by trial and reward.'),
  demos: c('Learning from demonstration', 'learning-from-demonstration', 'Using a person’s driving as examples to learn from.'),
  distill: c('Model distillation', 'model-distillation', 'Teaching a small model from a large model’s answers.'),
  sim: c('Sim-to-real', 'sim-to-real', 'Closing the gap between what a simulator does and what the robot does.'),
  physics: c('Physics simulation', 'physics-simulation', 'A simulator that works out contact, friction and mass.'),
  measure: c('Acceptance criteria', 'acceptance-criteria', 'The pass mark for a test, written down before it runs.'),
  agents: c('AI coding agents', 'ai-coding-agents', 'AI programs that write and test code, several at a time.'),
};

/** Page id (notebook and Articles share it) to concept ids, main one first. */
export const PAGE_CONCEPTS: Record<string, string[]> = {
  'robot-architecture-teaching-a-car-to-look': ['system', 'detect', 'lidar', 'veto', 'sim'],
  'learning-from-demonstration-early-features': ['demos', 'vlm', 'sim'],
  'safety-veto-microduck-borrowings': ['veto', 'failsafes', 'depth', 'motors'],
  'object-detection-edge-perception-bench': ['detect', 'edge'],
  'edge-ai-hailo-10h-pricing-notes': ['edge', 'detect'],
  'edge-ai-pi5-vs-jetson': ['edge', 'detect'],
  'vision-language-models-qwen-vs-gemma-on-the-jetson': ['vlm', 'edge', 'memory'],
  'model-cascade-perception-on-the-car': ['ladder', 'detect', 'vlm', 'lidar', 'bt'],
  'model-cascade-ask-the-cloud-sometimes': ['ladder', 'when-to-ask', 'detect', 'vlm'],
  'vision-language-models-small-model-yes-no': ['vlm', 'ladder', 'edge'],
  'vision-language-models-newer-small-models': ['vlm', 'edge', 'distill'],
  'vision-language-models-which-vision-model': ['vlm', 'when-to-ask'],
  'vision-language-models-the-word-grey': ['vlm'],
  'cloud-model-cost-same-price-two-bills': ['when-to-ask', 'vlm'],
  'edge-ai-one-8-gb-board': ['edge', 'detect', 'vlm', 'slam', 'veto', 'memory'],
  'ros2-one-brain-three-links': ['ros', 'system', 'frames'],
  'watchdogs-two-processes-three-failsafes': ['failsafes', 'system'],
  'safety-veto-never-trust-obstacle-ahead': ['veto', 'vlm', 'depth', 'lidar'],
  'path-planning-the-twin-drives-the-nav-stack': ['nav2', 'ros', 'sim'],
  'ros2-for-rover': ['ros', 'slam', 'odometry', 'veto'],
  'motor-control-two-loops-turn-the-wheels': ['motors', 'odometry', 'failsafes'],
  'sensor-fusion-on-the-rover': ['imu', 'lidar', 'odometry', 'depth', 'slam'],
  'path-planning-rover-steering-comparison': ['nav2', 'vlm', 'frontier', 'distill'],
  'learned-ranking-ten-facts-in-one-score-out': ['scorer', 'frontier', 'grid'],
  'reinforcement-learning-a-thousand-houses': ['rl', 'imitation', 'frontier', 'sim'],
  'room-prior-models': ['rooms', 'vlm'],
  'cloud-model-cost-learning-when-to-ask': ['when-to-ask', 'ladder', 'bt'],
  'evidence-over-time-wrong-bag': ['over-time', 'ladder', 'vlm'],
  'object-memory-remembering-where-things-were': ['memory'],
  'odometry-jetson-rover-kits-compared': ['odometry'],
  'odometry-ugv-rover-vs-turtlebot3': ['odometry', 'lidar'],
  'motor-control-ugv-rover-vs-roboclaw': ['motors', 'odometry'],
  'physics-simulation-fifty-household-hurdles': ['physics', 'lidar', 'imu', 'movers', 'veto'],
  'physics-simulation-bake-off-bars-realism-check': ['physics', 'ground-truth', 'sim'],
  'physics-simulation-mujoco-for-the-rover': ['physics', 'sim'],
  'sim-to-real-two-simulators-two-jobs': ['sim', 'physics'],
  'ground-truth-testing-judge-safety': ['ground-truth', 'veto', 'sim'],
  'lidar-the-rover-never-said-found': ['lidar', 'ladder', 'missions'],
  'acceptance-criteria-the-bar-before-the-test': ['measure'],
  'ai-coding-agents-built-by-parallel-claude-code-sessions': ['agents', 'measure'],
  'ai-coding-agents-collisions-made-the-rules': ['agents'],
  'ai-coding-agents-two-reviewers-more-bugs': ['agents'],
  'ai-coding-agents-one-bug-through-the-software-factory': ['agents', 'measure'],
};

export const mainConcept = (id: string): Concept | undefined => CONCEPTS[PAGE_CONCEPTS[id]?.[0] ?? ''];

/** Throws unless every page has known concepts and its main one starts both its
 *  title and its address, and nothing here names a missing page. */
export function checkConcepts(pages: { id: string; title: string }[]): void {
  const problems: string[] = [];
  const ids = new Set(pages.map((p) => p.id));
  for (const { id, title } of pages) {
    const list = PAGE_CONCEPTS[id];
    if (!list?.length) { problems.push(`${id}: no line in PAGE_CONCEPTS`); continue; }
    for (const k of list) if (!CONCEPTS[k]) problems.push(`${id}: unknown concept "${k}"`);
    const main = mainConcept(id);
    if (!main) continue;
    if (!title.startsWith(`${main.name}: `)) problems.push(`${id}: title must start "${main.name}: "`);
    if (!id.startsWith(`${main.slug}-`)) problems.push(`${id}: file name must start "${main.slug}-"`);
  }
  for (const id of Object.keys(PAGE_CONCEPTS)) if (!ids.has(id)) problems.push(`${id}: in PAGE_CONCEPTS, but there is no such page`);
  if (problems.length) throw new Error(`src/concepts.ts:\n${problems.join('\n')}`);
}

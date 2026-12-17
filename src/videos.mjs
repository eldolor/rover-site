// The project's YouTube videos: the one place their titles and local posters
// are set. Used by the YouTube component and by the markdown plugin that turns
// a bare YouTube link on its own line into the same click-to-play player.
/** square: a 1:1 video (a YouTube Short), shown in a square player.
 * @type {Record<string, { title: string, poster: string, square?: boolean }>} */
export const VIDEOS = {
  '2KL57IlpkrM': { title: 'Rover: why the robot never asks an AI model whether the way is clear (explainer)', poster: 'media/explainer-2-poster.jpg' },
  '68tqIBD7sAg': { title: "Rover: how do you test a robot's safety check without trusting its own eyes? (explainer)", poster: 'media/explainer-4-poster.jpg' },
  '8ObxvHJPgYs': { title: 'Rover: an open-source robot driving itself in a real home (autonomous, real-time)', poster: 'media/real-run-poster.jpg' },
  '8pDU4pznq0Y': { title: 'Rover: can a vision model tell the robot which way to turn? (explainer)', poster: 'media/explainer-13-poster.jpg' },
  '9jnxCza2WFA': { title: 'Rover: how does the robot score the places it could look next? (explainer)', poster: 'media/explainer-14-poster.jpg' },
  'F2N3-9Rl840': { title: 'Rover: which cloud model should the robot ask when it is unsure? (explainer)', poster: 'media/explainer-5-poster.jpg' },
  'FqyCuwGVggA': { title: 'Rover: the robot remembers where it saw things. What should it do when they move? (explainer)', poster: 'media/explainer-10-poster.jpg' },
  'GIWQQt88NGE': { title: 'Rover: what is ROS 2, and why does this robot keep it in a box? (explainer)', poster: 'media/explainer-12-poster.jpg' },
  'O32XvGMCSqU': { title: 'Rover: can a small robot find the thing you ask for? (explainer)', poster: 'media/explainer-1-poster.jpg' },
  'PHcMyo_7vCI': { title: 'Rover: what stops the robot when its own software fails? (explainer)', poster: 'media/explainer-3-poster.jpg' },
  'S-sF-3FOYuY': { title: 'Rover: which AI model should guess the room an object is in? (explainer)', poster: 'media/explainer-15-poster.jpg' },
  'U-N8XphJ0F8': { title: "Rover: the on-board model said 'wrong bag' every time. Why did the steering ignore it? (explainer)", poster: 'media/explainer-9-poster.jpg' },
  'YV2kXwWJZT4': { title: 'Rover: find the blue running shoes (autonomous, real-time)', poster: 'media/blue-shoes-poster.jpg' },
  '_YJRff6rnjg': { title: 'Rover: what can stop a small robot on a house floor? (explainer)', poster: 'media/explainer-8-poster.jpg' },
  'm_nxqD23Hn8': { title: 'Rover: how the robot learned where to look, in a thousand practice houses (explainer)', poster: 'media/explainer-7-poster.jpg' },
  'mSAHT6cZBQQ': { title: 'Rover: the robot saw the shoes. Why did it never say "found"? (explainer)', poster: 'media/explainer-11-poster.jpg' },
  'w8MGTV4HBZc': { title: "Rover: did a small model on the robot say 'yes, that's it' more carefully than the cloud?", poster: 'media/explainer-6-poster.jpg' },
};

/** The video id in a YouTube link, or undefined.
 * @param {unknown} href
 * @returns {string | undefined} */
export function youtubeId(href) {
  const m = String(href).match(/^https?:\/\/(?:youtu\.be\/|(?:www\.)?youtube\.com\/(?:watch\?v=|shorts\/))([\w-]{11})(?:[?&#].*)?$/);
  return m ? m[1] : undefined;
}

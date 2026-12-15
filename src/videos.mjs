// The project's YouTube videos: the one place their titles and local posters
// are set. Used by the YouTube component and by the markdown plugin that turns
// a bare YouTube link on its own line into the same click-to-play player.
/** square: a 1:1 video (a YouTube Short), shown in a square player.
 * @type {Record<string, { title: string, poster: string, square?: boolean }>} */
export const VIDEOS = {
  '2KL57IlpkrM': { title: 'Rover: why the robot never asks an AI model whether the way is clear (explainer)', poster: 'media/explainer-2-poster.jpg' },
  '68tqIBD7sAg': { title: "Rover: how do you test a robot's safety check without trusting its own eyes? (explainer)", poster: 'media/explainer-4-poster.jpg' },
  '8ObxvHJPgYs': { title: 'Rover: an open-source robot driving itself in a real home (autonomous, real-time)', poster: 'media/real-run-poster.jpg' },
  'F2N3-9Rl840': { title: 'Rover: which cloud model should the robot ask when it is unsure? (explainer)', poster: 'media/explainer-5-poster.jpg' },
  'O32XvGMCSqU': { title: 'Rover: can a small robot find the thing you ask for? (explainer)', poster: 'media/explainer-1-poster.jpg' },
  'PHcMyo_7vCI': { title: 'Rover: what stops the robot when its own software fails? (explainer)', poster: 'media/explainer-3-poster.jpg' },
  'YV2kXwWJZT4': { title: 'Rover: find the blue running shoes (autonomous, real-time)', poster: 'media/blue-shoes-poster.jpg' },
};

/** The video id in a YouTube link, or undefined.
 * @param {unknown} href
 * @returns {string | undefined} */
export function youtubeId(href) {
  const m = String(href).match(/^https?:\/\/(?:youtu\.be\/|(?:www\.)?youtube\.com\/(?:watch\?v=|shorts\/))([\w-]{11})(?:[?&#].*)?$/);
  return m ? m[1] : undefined;
}

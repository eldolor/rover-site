// The project's YouTube videos: the one place their titles and local posters
// are set. Used by the YouTube component and by the markdown plugin that turns
// a bare YouTube link on its own line into the same click-to-play player.
/** @type {Record<string, { title: string, poster: string }>} */
export const VIDEOS = {
  '8ObxvHJPgYs': { title: 'Rover: an open-source robot driving itself in a real home (autonomous, real-time)', poster: 'media/real-run-poster.jpg' },
  'YV2kXwWJZT4': { title: 'Rover: find the blue running shoes (autonomous, real-time)', poster: 'media/blue-shoes-poster.jpg' },
};

/** The video id in a YouTube link, or undefined.
 * @param {unknown} href
 * @returns {string | undefined} */
export function youtubeId(href) {
  const m = String(href).match(/^https?:\/\/(?:youtu\.be\/|(?:www\.)?youtube\.com\/watch\?v=)([\w-]{11})(?:[?&#].*)?$/);
  return m ? m[1] : undefined;
}

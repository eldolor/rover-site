// rehype plugin: a paragraph holding only a link to one of our YouTube videos
// (VIDEOS in videos.mjs) becomes the click-to-play player the YouTube component
// renders. A link to any other video, or a link inside a sentence, is left as is.
import { VIDEOS, youtubeId } from './videos.mjs';

export default function rehypeYoutube({ base = '/' } = {}) {
  const root = base.replace(/\/$/, '');
  const walk = (node) => {
    if (!node.children) return;
    node.children = node.children.map((child) => {
      if (child.type === 'element' && child.tagName === 'p') {
        const kids = child.children.filter((k) => !(k.type === 'text' && !k.value.trim()));
        const a = kids.length === 1 && kids[0].type === 'element' && kids[0].tagName === 'a' ? kids[0] : undefined;
        const id = a && youtubeId(a.properties?.href);
        const v = id && VIDEOS[id];
        if (v) {
          return {
            type: 'element', tagName: 'a',
            properties: { className: v.square ? ['yt-facade', 'yt-square'] : ['yt-facade'], href: `https://youtu.be/${id}`, dataYt: id, dataTitle: v.title, ariaLabel: `Play video: ${v.title}` },
            children: [
              { type: 'element', tagName: 'img', properties: { src: `${root}/${v.poster}`, alt: '', width: 640, height: v.square ? 640 : 360, loading: 'lazy', decoding: 'async' }, children: [] },
              { type: 'element', tagName: 'span', properties: { className: ['yt-play'], ariaHidden: 'true' }, children: [] },
            ],
          };
        }
      }
      walk(child);
      return child;
    });
  };
  return (tree) => walk(tree);
}

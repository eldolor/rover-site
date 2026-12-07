#!/usr/bin/env node
/*
 * scripts/og_cards.cjs -- one social-preview card (1200x630 JPEG) per story
 * entry, written to public/og/<entry id>.jpg. The card shows the entry's
 * title and chapter beside the robot photo (public/og-rover.jpg).
 *
 *     npm run og            # (re)make every card; commit the JPEGs
 *
 * Run it after adding an entry or changing a title. An entry with no card
 * still builds and falls back to og-rover.jpg (src/pages/notebook/[id].astro).
 * Needs Playwright with Chromium (dev machines and cloud sessions have it).
 */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const NOTEBOOK = path.join(ROOT, 'src/content/notebook');
const OUT = path.join(ROOT, 'public/og');

function frontmatter(text) {
  const m = text.match(/^---\n([\s\S]*?)\n---/);
  const fm = {};
  if (!m) return fm;
  for (const line of m[1].split('\n')) {
    const kv = line.match(/^(\w+):\s*(.*)$/);
    if (!kv) continue;
    let v = kv[2].trim();
    if (/^".*"$/.test(v)) v = JSON.parse(v);
    else if (/^'.*'$/.test(v)) v = v.slice(1, -1).replace(/''/g, "'");
    fm[kv[1]] = v;
  }
  return fm;
}

function chapters() {
  const src = fs.readFileSync(path.join(ROOT, 'src/chapters.ts'), 'utf8');
  const map = {};
  const re = /n:\s*(\d+),\s*title:\s*'([^']+)'[\s\S]*?entries:\s*\[([^\]]*)\]/g;
  let m;
  while ((m = re.exec(src))) {
    for (const id of m[3].match(/'([^']+)'/g) || []) map[id.slice(1, -1)] = `Chapter ${m[1]}: ${m[2]}`;
  }
  return map;
}

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function html(title, chapter) {
  const photo = 'data:image/jpeg;base64,' + fs.readFileSync(path.join(ROOT, 'public/og-rover.jpg')).toString('base64');
  const logo = fs.readFileSync(path.join(ROOT, 'public/favicon.svg'), 'utf8');
  const size = title.length > 70 ? 50 : title.length > 45 ? 58 : 66;
  return `<!doctype html><html><head><meta charset="utf-8"><style>
  * { box-sizing: border-box; margin: 0; }
  body { width: 1200px; height: 630px; display: grid; grid-template-columns: 720px 480px; background: #12151A;
         font-family: -apple-system, "Segoe UI", Inter, Roboto, "DejaVu Sans", sans-serif; color: #E8ECEF; }
  .text { padding: 56px 48px 48px 64px; display: flex; flex-direction: column; }
  .eyebrow { color: #3ECF8E; font-size: 24px; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; }
  h1 { font-size: ${size}px; line-height: 1.12; letter-spacing: -0.01em; margin-top: 28px; font-weight: 800; }
  .foot { margin-top: auto; display: flex; align-items: center; gap: 16px; font-size: 28px; }
  .foot svg { width: 56px; height: 56px; }
  .foot b { font-size: 32px; }
  .foot span { color: #8A93A0; }
  .photo { background: url("${photo}") 52% 50% / cover no-repeat; border-left: 4px solid #5B9DF5; }
  </style></head><body>
  <div class="text">
    <p class="eyebrow">${esc(chapter || 'From the story')}</p>
    <h1>${esc(title)}</h1>
    <p class="foot">${logo}<b>Rover</b><span>eldolor.github.io/rover-site</span></p>
  </div>
  <div class="photo"></div>
  </body></html>`;
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const chap = chapters();
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  let n = 0;
  for (const file of fs.readdirSync(NOTEBOOK).filter((f) => f.endsWith('.md')).sort()) {
    const id = file.replace(/\.md$/, '');
    const fm = frontmatter(fs.readFileSync(path.join(NOTEBOOK, file), 'utf8'));
    if (!fm.title || fm.draft === 'true') continue;
    await page.setContent(html(fm.title, chap[id]), { waitUntil: 'load' });
    await page.screenshot({ path: path.join(OUT, `${id}.jpg`), type: 'jpeg', quality: 82 });
    n++;
  }
  await browser.close();
  console.log(`${n} cards in public/og/`);
})();

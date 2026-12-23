// Links to the stories are posted on several channels, so an address that was
// once published must keep resolving. src/published.txt is that list.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export default function checkPublished() {
  return {
    name: 'check-published',
    hooks: {
      'astro:build:done': ({ dir }) => {
        const out = fileURLToPath(dir);
        const listed = readFileSync(new URL('./published.txt', import.meta.url), 'utf8')
          .split('\n').filter((l) => l && !l.startsWith('#'));
        const problems = listed.filter((p) => !existsSync(`${out}${p}/index.html`))
          .map((p) => `${p}: published, but no page or redirect now (src/redirects.ts)`);
        for (const section of ['articles', 'notebook']) {
          for (const e of readdirSync(`${out}${section}`, { withFileTypes: true })) {
            const p = `${section}/${e.name}`;
            if (e.isDirectory() && !listed.includes(p)) problems.push(`${p}: add it to src/published.txt`);
          }
        }
        if (problems.length) throw new Error(`Published addresses:\n${problems.join('\n')}`);
      },
    },
  };
}

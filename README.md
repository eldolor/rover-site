# rover-site

The website for **Rover**, the open-source robot that finds things in your
home. The code lives in
[eldolor/physical-ai-rover](https://github.com/eldolor/physical-ai-rover);
this repo is only the site.

Astro 5 with React islands, static output, deployed to GitHub Pages.

```bash
npm install
npm run dev        # http://localhost:4321/rover-site/
npm run build      # type-checks, then writes dist/
```

## Layout

| Path | What |
|---|---|
| `src/pages/` | Home, How it works, Get started, the lab notebook |
| `src/content/notebook/` | Lab-notebook articles in Markdown, one per project write-up |
| `src/components/` | React islands (interactive parts only) |
| `src/styles/global.css` | Colours and type, from the Rover app's own design tokens |
| `.github/workflows/deploy.yml` | Build and publish to Pages (manual until launch) |

## Adding a lab-notebook entry

Add `src/content/notebook/<slug>.md` with front matter `title`,
`description` (under 160 characters, used for link previews), `date`
(the date it records), `tags`, and optionally `sourceArtifact` and
`draft: true` to keep it off the site. Name its concepts as `STORY-GUIDE.md`
"Concepts" says (the build fails otherwise). See `CLAUDE.md` for the rules every
page follows.

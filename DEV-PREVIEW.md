# The dev branch and its private preview

Decided by the owner on 2026-12-08.

* **`main` is the public site.** Every push to it deploys to
  https://eldolor.github.io/rover-site/, so it changes only on the owner's yes.
* **`dev` is where work is read before it goes public.** Work branches merge
  into `dev`; the owner reads it in the private preview; `dev` merges into
  `main` on the owner's yes.
* **The preview is a private Claude artifact** that only the owner can open,
  on claude.ai or the phone app: "Rover site (dev preview)". GitHub Pages
  serves one public site per repo, so `dev` has no Pages site of its own.

## Updating the preview after a push to dev

From a Claude Code session with the artifacts tools:

```bash
git checkout dev && git pull
npm run build && python3 scripts/site_quality.py check dist --base /rover-site/
python3 scripts/preview_bundle.py dist preview-dist
```

Then republish `preview-dist/` to the preview artifact with `publish_files`
in `replace` mode (every file, served at the same relative path; slug in the
marketing session's notes and below), and tell the owner what changed.

`preview_bundle.py` rewrites the site's `/rover-site/` paths and folder
links to relative `index.html` links, because an artifact serves files by
relative path only, and strips the Google Analytics tag so preview visits are
never counted. `preview-dist/` is not committed.

Preview artifact slug: `82c01827-8468-4743-8c69-8774a61bcd06` (https://claude.ai/artifact/H9Sqq8fXbfss1Zb1SLXZTb). Publish from a copy of preview-dist/ in the session scratchpad (publish_files reads only files the session may send). The YouTube embed on the home page does not play in the preview (the viewer blocks frames from other sites); everything else does.

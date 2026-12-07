# Website checklist

The list every publish of this site is held to (the owner, 2026-12-07).
The site is published two ways: a push to `main` deploys it to GitHub
Pages, and the claude.ai artifact "Rover website preview" carries a built
copy for review.

`scripts/site_quality.py` checks the items a script can check. Claude Code
`PreToolUse` hooks in `.claude/settings.json` run it:

* before a `git push` that names `main`: the hook builds the site with
  `npm run build`, as the deploy workflow does, and checks `dist/`;
* before every `publish_files`, `publish_version` and `edit_version` call
  to the preview artifact.

Either way:

* A failed **hard** check denies the publish, with the reasons. Fix the
  pages and publish again.
* **Soft** findings and the judgement items below come back to the agent
  as a reminder. Check them by eye before calling the publish done.

Run it by hand:

```bash
npm run build && python3 scripts/site_quality.py check dist --base /rover-site/
python3 -m pytest scripts/tests -q          # the checker's own tests
```

The artifact the hook guards is set in `scripts/site_quality.py`
(`WEBSITE_SLUGS`). Calls to any other artifact, and pushes to any other
branch, pass untouched. The hooks run only in a Claude Code session opened
in this repository.

## The ten qualities

| # | Quality | What the script checks | What a person or agent judges |
|---|---|---|---|
| 1 | A clear purpose, with a one-line pitch at the top | One `h1` a page (hard); a meta description (soft) | The home page says what Rover is and does in its first screen |
| 2 | Simple navigation with an obvious next step | Every page has the main nav and its "Try it" link (soft) | The next step is visible at 390 px without scrolling the nav |
| 3 | Scannable pages: short sections, headings, a TL;DR | No skipped heading levels (hard); each story entry has an "In short" summary (soft) | Sections stay short; a summary still matches its article |
| 4 | Fast loading: compressed images and video, lazy loading | Images below the fold carry `loading="lazy"`; images over 300 KB and videos over 2 MB (soft) | Media shown on phones has a phone-sized version |
| 5 | Works well on phones | A viewport meta tag (hard) | A 390 px screenshot, taken with the stylesheet loaded |
| 6 | Accessibility: contrast, alt text, keyboard navigation, proper headings | `lang` and `<main>` (hard); every `img` has `alt` (hard); an autoplaying video has `muted` and `controls` (hard); every video has a label or caption (soft) | Contrast stays at WCAG AA in light and dark mode; focus is visible; the skip link works |
| 7 | One consistent visual style | Every page links the shared stylesheet (soft) | New colours are tokens; new parts reuse existing ones |
| 8 | Current content, with dates | Every story entry has a `<time>` date (soft) | "As of" lines and status claims are still true |
| 9 | Visuals or demos of the rover in action | None | The home page still shows the robot and a search |
| 10 | No broken links or dead ends | Every internal link and `#anchor` resolves: a missing page, stylesheet or script is hard when the whole site is local; a missing image or video is soft, because a local copy often leaves out media already published | Every page has a way onward (pager, nav, call to action) |

## Publication rules

The script refuses a publish whose text breaks this one (hard):

* Nothing about the Rover's hardware faults (`CLAUDE.md` rule 4). Items
  that wait on hardware just say "waiting on the Rover".

The rest of `CLAUDE.md`'s rules are not checked by the script and still
bind: say where every number came from; nothing claimed as trained,
measured or deployed unless its record says so, and a failed pass mark
stays recorded as failed; no price claim; no spending decisions or
personal items; never a map, frame or detail of the owner's home.

---
name: publish-article
description: "Write, review and ship a long-form article for the Rover site's Articles section (src/content/articles/) and its LinkedIn copy. Use when the user asks for a new article, an Articles page for a notebook entry, a LinkedIn article, or types /publish-article. Arguments name the slug or the notebook entry. Not for short feed posts, share notes or replies."
---

# Publish an article

An article goes out in this order: the site's Articles page first (on `dev`, then `main` on the owner's yes), then the LinkedIn copy a few days later. This skill covers every step. The rules it applies live in rover-site's `CLAUDE.md` and `STORY-GUIDE.md` and in physical-ai-rover-marketing's `CLAUDE.md`. Where this file and those disagree, those govern. Change this file when they change.

This file exists twice, in rover-site and in physical-ai-rover-marketing, both under `.claude/skills/publish-article/`. Change both together.

Questions for the owner go one at a time, each in its own pop-up, with your recommendation first. Nothing goes to rover-site `main`, LinkedIn or anywhere public without the owner's yes for that item. One yes covers one item.

## 0. Start clean

- `git fetch origin` in rover-site and physical-ai-rover-marketing. Branch from the latest `origin/dev` in rover-site. Other sessions change the Articles section often; read `git log origin/dev -- src/content/articles` before you start.
- Read the existing articles in `src/content/articles/` as models, especially their `tldr` blocks. `a-thousand-houses` in the articles is the model for structure; `newer-small-models` in the notebook is the model for a short entry.

## 1. Find the story and its records

- The source is usually a live notebook entry, `src/content/notebook/<slug>.md`. Its story comes first and its original record follows, verbatim, in `<details class="notes">`.
- Some entries have no notes block. Their records are in the main repo, physical-ai-rover. Search `origin/dev` there with `git grep`, not the working tree, which may be stale: `docs/plans/ros-alignment/3.N-*.md` first, then `evaluations/`. Limit `git grep` to `docs/plans` when you can; the whole of `evaluations/` takes minutes.
- Write down, for yourself, the record behind every number you will use. The reviewer gets this list.
- Never add a number the records do not hold. Never move a claim to "I" that the records do not attribute to the owner. Never invent a feeling or reaction.

## 2. Write the Articles page

File: `src/content/articles/<slug>.md`. Front matter:

```yaml
---
title: "<Concept>: ..." # the main concept, then a question or a plain statement; same title as the notebook entry
description: "..."      # at most 200 characters; used for cards and search
date: YYYY-MM-DD        # the date the record holds, not today
tldr:
  - "..."               # two to five lines, four is the norm; the build fails without it
---
```

The main concept also starts the file name, its two addresses go in `src/published.txt`, and the slug needs a line in `src/concepts.ts` (`STORY-GUIDE.md`, "Concepts"); the build fails without it.

Add `alsoOn: { name: "LinkedIn", url: "<link>" }` only after the LinkedIn copy is live.

### The TL;DR

- A reader who reads only the TL;DR must get the true picture: the result, where it came from (simulator, Jetson, recorded walks or the real Rover) and the main caveat.
- Every number in it must also appear in the article. Say median when it is a median. If the slow case is much slower, say so.
- Full sentences. No fragments.
- The TL;DR must not read better or claim more than the article. Check them against each other.

### One story a newcomer can follow

1. Open with the situation in time ("In September 2026 the robot..."), the question, and why it matters for a robot that finds things.
2. Give an everyday comparison for the core idea.
3. By the end of the opening, give the answer in one sentence and say where the results come from.
4. Put the hook early: the surprising failure or the mystery. Then the tool or test that explains it, then the detective work, then the fix and its numbers, then later uses, then the limits, then "What it led to".
5. Introduce each term where it is first needed, explained in a clause: "lidar (a spinning laser that measures distance)". Do not stack several new terms in the opening.
6. Headings state their point ("Rewording the question only moved the failure"), not a label ("Results").
7. Open each section with a sentence that ties it to the thread.
8. If a section explains an earlier result, put it before the table it explains, or point back to that table.
9. Paragraphs of one to three sentences. Split anything longer.
10. Keep the details that carry the story: the turning points, the detective work, the failures, with the concrete case. Cut secondary numbers that do not.
11. Short bulleted lists for a set of cases, each with its count.
12. Honest caveats in the body: what the result does not cover, what was later thrown out and why the lesson held. A missed goal stays missed.
13. End with "What it led to": what changed, and the next question, linking the next notebook entry.
14. 900 to 1,800 words.

### A technical layer for readers who know the field (the owner, 2026-12-14)

The story stays newcomer-first. Two light additions keep a practitioner comfortable.

- Bracketed terms. Where the plain words describe a technique, add the field's name in brackets at its first use: "a 4-bit version (Q4_K_M)", "nine in ten took 1.32 s or less (the p90)", "its table of word meanings (the input embedding)". One term per idea, once. Skip it where the plain word already is the term (lidar, median, precision).
- An "Under the hood" box after "What it led to" and before the closing records line. At most six bullets: the exact models, runtimes, versions and settings; how each metric is defined; the test setup in one line; and links to the public GitHub folders that hold the records or the code (`https://github.com/eldolor/physical-ai-rover/tree/main/...`, folders that exist on `main`). Leave the box out when a practitioner would miss nothing. Markup:

  ```html
  <aside class="under-hood" aria-label="Under the hood">

  <p class="uh-title">Under the hood</p>

  For readers who build these systems.

  - ...

  </aside>
  ```

- Scan every folder before the box links it, even though it is already public on `main`: `git -C /home/user/physical-ai-rover grep -I -n -E '[0-9]{12}|/home/[a-z]+|ssh |picar-jetson|ngrok|session_01|amazonaws' origin/main -- <path>`, and list its binaries (`ls-tree -r --name-only origin/main -- <path>`; `.gz` logs are not searched, so open them). Link nothing that holds an account id, a hostname, a home path with a name, a session id, or photos, frames or maps of the real home; link a narrower clean folder or a single file (`/blob/main/<file>`) instead, or leave the link out. File names with clock times (walk ids, run folders) are a reason to prefer another folder. On 2026-12-14 four of the first fifteen linked folders failed this check.
- Technical terms follow the same rule as numbers: each comes from the records. If a record says "breeding" and never names the method, the article does not name one.
- The TL;DR stays plain. The box does not count toward the 900 to 1,800 words.
- GitHub links go in the box only. The story keeps no plan numbers or file paths, and the box keeps no plan numbers.

### Labels and the rules that leave no room

- Label every number with its source. One blanket line ("every result comes from the simulator") is wrong if a single timing came from the Jetson; say both.
- American English, never British, in the page, the TL;DR, the box and the LinkedIn copy: "color", "center", "meters", "gray", "judgment", "labeled", "-ize". Dates month first ("December 7, 2026"). Exact quotes (a model's reply, the words sent to a model, code) stay as written (the owner, 2026-12-14).
- No price for the robot or the kit, and nothing that reveals it.
- No time of day for a real event: no clock time, no timestamp with a time, no "that evening" or "overnight". Dates and durations are fine.
- Nothing private: no maps, frames or layout of the home, no people's names other than vendors, no hostnames, keys, account ids or ticket numbers, nothing about the Rover's hardware or board faults.
- No real find on the Rover claimed or implied. The real Rover has run autonomous surveys and missions in a real home since 2026-11-26; a result on it is claimed only if it is recorded.
- Third parties named factually only. The chassis is "the Waveshare UGV Rover".
- Nothing about the owner's job or employer, and no finance or banking framing.
- No internal plan numbers or file paths in the story.

### Links, tables and videos

- Links to other stories go to their Articles page, relative: `[Title](../../articles/<slug>/)` (the owner, 2026-12-17). Only the closing line points to this story's own notebook entry. Add the slug to `src/workIndex.ts`: its work month (`YYYY-MM`, from the opening) and exactly one Articles group; the build fails without both. End the page with: `The records behind these numbers are in the notebook entry, [<title>](../../notebook/<slug>/).` If the entry has no notes block, that line is false; end with `This story first appeared in the notebook entry, [<title>](../../notebook/<slug>/).` instead. While the notebook entry is long, the Articles page names it as search's main copy (rel=canonical) automatically; once the entry is short (step 2b), the Articles page is its own main copy.
- At most two tables. Short column and row names. Say what the numbers mean in the sentence before the table. Put the goal beside the result when there was one.
- A video: the bare YouTube link on a line of its own; add its title and poster to `src/videos.mjs`.
- If the title changed, run `npm run og` and commit the social card that changes.

## 2b. Shorten the notebook entry (the owner, 2026-12-16)

Every notebook entry must have an Articles page of the same slug (the owner, 2026-12-16), and every entry with one is short; the full story lives on the Articles page. A new notebook entry ships with its article, never alone; `scripts/site_quality.py` fails an entry without one. Follow `STORY-GUIDE.md`, "Short entries":

- Add `short: true` to its front matter. Change no other field but `title` and `description`.
- Keep the opening, then one or two sections with the result and its limits, a link to the article, and "What it led to". 300 to 500 words, no tables.
- Every number must be in the entry's records block. Leave the block byte for byte as it was; check with a `diff` of everything from `<details class="notes">` on against `origin/dev`.
- The review in step 5 covers the short entry too: its numbers against the records, and that it claims nothing the article does not.

Site-only Articles pages do not count toward the two-posts-a-month pace; only a copy posted to LinkedIn or another channel does (the owner, 2026-12-16).

## 3. Write-as-me pass

Run the write-as-me skill on the article, its TL;DR and the short notebook entry before any review. Things it caught before:

- paragraphs of four or more sentences;
- negative phrasing ("will not let it drive closer than 20 cm" became "keeps it at least 20 cm from anything");
- a colon before a reveal;
- a rhetorical question answered at once ("Would they be right? They did both.");
- a sentence fragment in a TL;DR;
- "However," four times in one piece.

Then reread line by line. Rewrite any line that sounds like AI wrote it.

## 4. Check it at phone width

1. `npm run build`, then `python3 scripts/site_quality.py check dist --base /rover-site/`. It must say 0 hard, 0 soft.
2. `npx astro preview`, then open the page in Playwright at a 390 px wide viewport.
3. For every table, compare its `scrollWidth` with its parent's `clientWidth`. They must be equal. The page must not scroll sideways (`document.documentElement.scrollWidth` equals the viewport width).
4. Look at a screenshot of the TL;DR box and each table yourself.

The vision-model tables were 25 px too wide until their columns were trimmed.

## 5. Independent review

A separate Sonnet agent that did not write the article reviews it. Run one agent per article, in parallel when there are several.

Write each brief with the real slug and paths filled in. Do not send a template with placeholders; an agent once came back with nothing because the brief said `SLUG`.

Give it:

- the Articles page, the notebook entry, and the records list from step 1 (and the main repo path, for records outside the notes block);
- the rules: rover-site `CLAUDE.md` and `STORY-GUIDE.md`; physical-ai-rover-marketing `CLAUDE.md`, sections "Write as me", "Articles", "No specific time of day", "It must read as Anshu wrote it", "Robot price" and the employer policy; and `.claude/skills/write-as-me/SKILL.md`;
- the instruction to report only, edit nothing, and propose no wording that adds a number the records lack.

Ask for a MUST FIX list and a SHOULD FIX list, each item with the quoted line, why, and an exact replacement. It must check:

- every number against the records, and every source label;
- that the TL;DR matches the article;
- where a newcomer would get lost, and any term used before it is explained;
- every bracketed term and every line of the "Under the hood" box against the records, and that each GitHub link resolves on `main`;
- voice, line by line, and American spelling and month-first dates;
- table width and the two-table limit;
- privacy, price, time of day, employer, and no claimed find on the Rover.

When it comes back:

- A finding only the reviewer raised is a claim to check, not an order. Check each against the records yourself. A reviewer once called four lines unsourced that were all in the main repo's plans.
- Fix every must-fix that holds, or record the disagreement and its reason in the LinkedIn draft's header.
- Things reviews found before: a heading or TL;DR saying a goal was met when it passed only after the bar was lowered; a cause stated as fact that the record calls inferred; a mislabelled percentile ("the slowest tenth took 110 ms" where the record says nine frames in ten took 110 ms or less); a blanket "all from the simulator" over Jetson timings; TL;DRs that read better than their articles; "the table" left in a LinkedIn copy that has a list.

## 6. Ship to dev and the preview

1. Commit on your work branch. End the message with the Co-Authored-By and Claude-Session lines. Push the branch.
2. Merge into `dev`, build, run the quality check again, push `dev`.
3. Republish the private preview as `DEV-PREVIEW.md` says (slug `82c01827-8468-4743-8c69-8774a61bcd06`). Patch mode with only the changed files is fine.
4. Tell the owner what changed and where to read it in the preview. Then ask for the yes for `main`, one article per question.
5. On the yes, merge `dev` into `main` and push. Check the live page loads.

If a fix touches an article whose LinkedIn copy is already live, tell the owner that the copy still has the old text. Site fixes go first; the owner decides whether to edit LinkedIn.

## 7. The LinkedIn copy

Built from the Articles page as it stands on `main`, never from the notebook story (the owner, 2026-12-14). The copy and the page match word for word except for the edits below.

File: physical-ai-rover-marketing `drafts/<campaign>/<n>-<slug>.md`. Header (not posted):

```
# LinkedIn article <n>: <slug>

Status: DRAFT, waiting on review and the owner's yes. <campaign and date>. Feed share: yes | no (profile Articles list only).

Source: rover-site src/content/articles/<slug>.md on main. Edits for LinkedIn: the first line, the TL;DR, tables as lists, the closing lines. No other wording changed.

Title for LinkedIn: <title>

---
```

The text below the `---` is what gets pasted. Edits allowed:

- First line: `First published on the Rover site on <Month d, yyyy>, with the original records: https://eldolor.github.io/rover-site/articles/<slug>/?utm_source=linkedin&utm_medium=social&utm_campaign=<campaign>&utm_content=article-<slug>`
- The TL;DR as an "In short:" list under the first line, its lines unchanged (the owner, 2026-12-14).
- Each table becomes a lead sentence and a bulleted list with every number kept. Change any "the table" in the text to "the list".
- Relative links become absolute site links with the same UTM tags. Never tag other sites.
- The forward reference in "What it led to" links its notebook entry, tagged.
- Drop the closing "records are in the notebook entry" line; the first line covers it.
- Keep the "Under the hood" box as a short section titled "Under the hood", its links untagged (they go to GitHub, not the site).
- Last line: `A personal project; views are my own.`

Then a sheet row in "Rover campaign log", tab Posts, before it goes up, and the owner's yes for that article.

## 8. After it is posted

When the owner sends the link:

- Mark the sheet row posted, with the date and the link.
- Add it to the marketing repo's `REPLIES-HANDOFF.md`, "Live posts to watch".
- Add `alsoOn` to the Articles page on a branch, merge to `dev`, republish the preview, then `main` on the owner's yes.
- Set the draft's status line to posted, with the date.

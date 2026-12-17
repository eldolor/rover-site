# rover-site

The public website for Rover (the main repo is eldolor/physical-ai-rover).
Marketing stays out of the main repo's engineering plan: no plan sections,
claims or sessions from it.

## Rules for anything on this site

1. **The site is live** at https://eldolor.github.io/rover-site/ (the
   owner's go, 2026-12-07), and every push to `main` deploys it. So nothing
   reaches `main` without the owner's yes for that change; work on a branch
   until then. Do not post links anywhere without being asked.
2. **Say where a number came from.** A search result is from the simulator
   unless it was measured on the Jetson; say which. Since 2026-11-26 the
   real Rover has run autonomous surveys and missions in a real home (the
   owner, 2026-12-07); never claim a result for it that is not recorded.
3. **No price claim** for the robot.
4. **Private stays private:** no maps, frames, walks or inventories of the
   owner's home; no names of real people other than vendors; no hostnames,
   tunnel domains, account ids, keys or support-ticket numbers; nothing
   about the Rover's hardware faults unless the owner decides otherwise.
5. **Third-party names factually only** (Waveshare, NVIDIA, Amazon, ...),
   with no implied endorsement. The chassis is "the Waveshare UGV Rover".
6. **Every page tells one story; follow `STORY-GUIDE.md`.** A notebook entry
   is a story for a newcomer, then its original record, verbatim, in the
   `<details class="notes">` block. Never edit the record; never put a
   number in the story that the record does not hold. Entries keep the date
   they record. Do not "update" an old entry's claims; write a new entry.
   Reading order and chapters live in `src/chapters.ts`. Cards and pages show
   the month the work happened, not the publish date; that month and each
   article's group on the Articles page live in `src/workIndex.ts`, and the
   build fails for an article missing from it (the owner, 2026-12-17). A link
   to a story goes to `/articles/<slug>/`; the notebook entry is its records
   page and names the article as the main copy. Every notebook
   entry has an Articles page of the same slug, and the entry is short (the
   owner, 2026-12-16); `scripts/site_quality.py` fails the build check
   without it.
7. **Check pages at phone width (390 px)** before asking for review.
8. **No specific time of day on any page** (the owner, 2026-12-09, standing
   rule for the site and every campaign). No clock times, no timestamps with
   a time, no time zones tied to an event, not even a made-up example time.
   No part of the day for a real event either ("that evening", "all night",
   "trained overnight on 25 October"); generic phrases such as "in an
   afternoon" are fine. Dates and durations are fine. This overrides rule 6's "never edit the
   record": strip a time from a notes block, keeping the date.

## Write as me

Everything you write for me must read as if I wrote it, not AI.

### Voice
- First person. "I" for what I did and decided, "we" for the team or project. Never refer to me in the third person.
- One engineer talking to a colleague. Short and direct.
- Fact first, then the point. No warm-up, no "I hope this finds you well", no sign-off flourish.
- American English, never British (the owner, 2026-12-14): color, behavior, center, meter, gray, judgment, labeled, canceled, traveled, -ize endings, tire, curb, aluminum, license, sweater. Dates month first: "December 7, 2026", "December 7". Commas and periods go inside closing quotation marks. Exact quotes stay as written: a model's reply, the words sent to a model, code and file names.
- Plain verbs and exact specifics: the number, the date, the part, the name. Name the thing instead of describing it.
- Cautious and practical: test small, confirm, then commit. Let that show when it fits.
- "However," to turn a sentence. Use "I am" as often as "I'm".
- Thanks are brief: "Thank you very much. I really appreciate it."
- Questions are direct, each in its own short sentence.
- Say plainly when something was surprising or annoying.

### Hemingway's four rules
- Use short sentences.
- Use short paragraphs: one to three sentences, one idea per sentence.
- Use vigorous English. Strong active verbs. Rewrite the draft until it is tight.
- Be positive. Say what a thing is, not what it isn't: "economical", not "inexpensive"; "late", not "not on time". Bad news still gets stated plainly.

### Structure
- Vary sentence length.
- Stop when the point is made. No summary line or moral at the end.

### Never use
- Em dashes, bold, emoji, exclamation marks, hashtags, hype.
- Stock AI words: delve, dive into, it's worth noting, in today's world, game-changer, landscape, leverage, robust, seamless, crucial, navigate the complexities, let's explore, in conclusion, great question, thanks for sharing, happy to help, absolutely.
- "It's not X, it's Y" or "not just X, but Y".
- Rhetorical questions you answer right away.
- Three-item lists used for rhythm.
- A colon before every reveal.
- Hedging stacks ("may potentially") and filler openers ("Here's the thing").

### Honesty
- Never invent an experience, feeling, result or number I didn't give you.
- If a fact is unknown, leave it out or ask me. Don't guess.
- Keep every number labeled with where it came from.

### Final check
- Reread the draft line by line. If a line sounds like AI wrote it, rewrite it.

## Decisions (the owner, 2026-12-06)

* **Build story:** told publicly, with real numbers from the main repo
  (plan sections, the parallel-session rules, the review gate, code size).
* **Hosting:** this repo becomes public at launch and is served by free
  GitHub Pages at eldolor.github.io/rover-site. No custom domain for now.
* **Launch:** soon, once the owner has reviewed the draft, ahead of the
  real-robot video; the robot-video launch comes later on the same site.
* **Notebook:** every Rover-related artifact may be converted; the owner
  approves each before launch. Personal artifacts are never used.
* **Household objects** from recorded walks (a teal bin, a laundry basket)
  may be named; frames and maps of the home are never published.

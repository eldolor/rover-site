# Story guide

The site tells one story: **can a small, affordable robot learn to find
things in a real home, and what does it take to get there?** Every page is a
part of that story. A reader who arrives from LinkedIn and knows nothing about
robots must be able to follow any page, and want to read the next one.

## The arc (the notebook's chapters)

1. **Where it started.** The idea, the first robot, what we borrowed.
2. **A brain small enough to carry.** Which computer and which AI models can
   see well enough, fast enough, on the robot itself.
3. **Wiring it together.** How the parts talk: phone, brain, robot, ROS.
4. **Learning to search.** Where to look next in a house it has never seen.
5. **Getting ready for the real world.** The chassis, the hurdles of a real
   home, and making the simulator honest.
6. **How it was built.** One person and parallel AI coding agents.

## Shape of every notebook entry

**The model story is `a-thousand-houses`** (the owner, 2026-12-08; since 2026-12-16 its full
story is the Articles page `src/content/articles/a-thousand-houses.md`): structure every
article like it. It opens with where the project stood plus an everyday comparison, and keeps
its honest caveats in the body, not in a footnote. A newcomer must be able to follow it start to end.

Front matter keeps its fields. You may change `title` and `description`;
never change `date`, `tags` or `sourceArtifact`.

1. **Title:** a plain claim or question a newcomer understands. "Which
   computer can the robot carry?" beats "Edge Perception Bench".
2. **Opening, 2-4 short paragraphs, no heading:** the question in plain
   words; why it matters for a robot that finds things; the answer in one
   sentence. A reader who stops here has the point.
3. **The story, under 3-5 `##` headings that state their point** ("The cheap
   board was fast enough, until the models grew", not "Results"). What we
   tried, in order, and what happened. Keep the turning points and the
   failures: they are the interesting part.
4. **At most two tables,** of the numbers that carry the argument. Every
   number you keep must be in the original.
5. **`## What it led to`:** one short paragraph: what changed because of this,
   and what question it handed to the next entry.
6. **The full original**, untouched, after the story, wrapped exactly so
   (blank lines matter):

   ```
   <details class="notes">
   <summary>Full technical notes, as recorded</summary>

   ...the original body, verbatim...

   </details>
   ```

900-1,800 words for parts 1-5.

## Concepts (the owner, 2026-12-22)

Every story names its robotics and AI concepts. The main one leads the title
and the address:

* **Title:** `<Concept>: <the plain claim or question>`, for the entry and its
  article alike.
* **File name (the address):** `<concept-slug>-<short-slug>.md`, for both.
* **`src/concepts.ts`:** add the slug to `PAGE_CONCEPTS`, main concept first,
  then the others the page really explains or uses. A concept is a module on
  the Learn page; a new one needs a module there and a line in `CONCEPTS`. The
  module's heading takes the concept name from `CONCEPTS`, so its own title does
  not repeat it.
* The build fails without all three. The "Key concepts" box, the index cards
  and the Learn page's "Our stories" come from that one list.
* **Every story address goes in `src/published.txt`,** and no line ever leaves
  it. Links are posted on several channels.
* **Renaming a published page:** add the old slug to `src/redirects.ts`. Never
  remove a line, and point older lines at the newest address.

## Short entries (the owner, 2026-12-16)

Every notebook entry must have an Articles page of the same slug. A new
entry and its article go to `dev` together; `scripts/site_quality.py`
reports an entry without one as a hard failure.

An entry with an Articles page of the same slug is short; the full story
lives on the Articles page, and the entry keeps the records. Every entry
that gets an Articles page becomes short. Write one with the
`publish-article` skill.

1. **Front matter:** add `short: true`, and change no field but `title`
   and `description`. The Articles page then becomes
   search's main copy (rel=canonical); a long entry stays the main copy.
2. **Opening, as above:** the situation in time, the everyday comparison,
   the answer in one sentence and where the numbers come from.
3. **One or two `##` sections that state their point:** the result with
   its key numbers, then the limits. No tables; the article has them.
4. **A link to the full story:** `The full story is in the article
   [<title>](../../articles/<slug>/).`, with a sentence on what it adds.
5. **`## What it led to`,** as above.
6. **The full original,** untouched, as above.

7. **`src/workIndex.ts`:** add the work month (`YYYY-MM`, read from the
   opening) and put the slug in exactly one Articles group. The build fails
   without both.

A link from any story to another story points to its Articles page
(`../../articles/<slug>/`); only an article's own "records" line points to
its notebook entry (the owner, 2026-12-17).

300-500 words for parts 2-5. Every number must be in the records block,
like any entry.

## Voice

Follow "Write as me" in `CLAUDE.md`.

## Privacy (unchanged from CLAUDE.md)

No people's names, no details of the owner's home beyond generic household
objects, no hostnames, account ids, keys, ticket numbers, prices claimed for
the robot, or the Rover's hardware fault.

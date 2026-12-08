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

**The model entry is `a-thousand-houses.md`** (the owner, 2026-12-08): structure every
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

## Voice

* Plain English. Short sentences. Explain every term the first time, in a
  clause: "lidar (a spinning laser that measures distance)". Then use it.
* No internal plan numbers (3.80.S), file paths, command lines, or jargon
  in the story part. They stay in the technical notes.
* Concrete before abstract: an example, then the rule.
* Honest: say "in the simulator" for simulator results and "on the Jetson"
  for board measurements. Since 2026-11-26 the real Rover has run autonomous surveys and missions in a
  real home; say so, and never claim a result for it that is not recorded (no find on it has ended
  `found` as of 2026-12-07).
  Keep failures as failures.
* No hype words (revolutionary, game-changing, cutting-edge), no emoji, no
  exclamation marks.
* "We" for the project. The human is "the owner" only where it matters.
* Never invent a number, quote, result or event. If the original does not
  say it, the story does not either.

## Privacy (unchanged from CLAUDE.md)

No people's names, no details of the owner's home beyond generic household
objects, no hostnames, account ids, keys, ticket numbers, prices claimed for
the robot, or the Rover's hardware fault.

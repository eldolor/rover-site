---
title: "The robot remembers where it saw things. What should it do when they move?"
description: "A memory that sends the robot straight to where it last saw a thing, what happened when the thing had moved, and three fixes that each failed a bar. All results from the simulator."
date: 2026-12-11
tldr:
  - "In November 2026 we gave the robot a memory of where earlier searches saw things. In eight simulated searches it then found 8 of 8, with a median of 134 seconds against 502 without it."
  - "Then we moved the things, in 75 simulator trials. By the second search after a move, the robot still went back to the old, empty spot in 41 of them."
  - "Three fixes followed, and each missed a bar set before its run. The first cut the return trips to 23 and is in use; the other two cost finds and are off."
  - "Every search here ran in the simulator, and nothing in this article was measured on the real Rover. On the real robot the memory would hold only things someone has searched for."
---

In November 2026 we tested the robot's searches in the simulator, a house made of software that answers the robot's sensors as a real house would. Each search kept a list of what the robot saw and where (an inventory of landmarks), on a saved map (the floor plan the robot built on an earlier search). Until then, the next search ignored that list and started from scratch.

You keep your keys in the bowl by the door. One day they are in a coat pocket. You check the bowl first, and that costs you a few seconds.

However, if you checked the bowl first every day for a week after, you would be doing something wrong.

A robot that finds things needs the same habit. It should go first to where it last saw the thing, and stop going there once the thing has moved.

The first half works. The second half has failed three fixes so far.

Every search in this article ran in the simulator. The real Rover has run missions in a real home since November 26, but nothing in this article was measured on it.

## Going first to the last place cut a search from 502 seconds to 134

Each entry in the list has a confidence score (a belief) between 0 and 1. A sighting from a new viewpoint raises it. Looking at the spot and seeing nothing lowers it (a miss).

At 0.8 or above, the robot trusts the entry enough to drive there.

In November we gave each new search that list. A search now goes first to the places where earlier searches saw its target (a recall goal), up to three places, one try each. Then it searches as before.

We ran eight searches in a simulated furnished house, for things like a washer, a bookcase and a red backpack. The first time through, with no memory, the robot found 6 of 8, with a median (the middle result) of 502 seconds a search.

With memory it found 8 of 8, with a median of 134 seconds. All eight drove to the remembered place first.

## Once a thing moved, the robot kept going back

Nothing had moved in those eight searches. So we wrote a harder test, with its pass marks set before the first run.

We took small things in three simulated houses, such as a mug, a towel, headphones, a pet bowl and a red backpack. The robot searched for each one twice where it stood, which built up its memory. Then we moved the thing to another room, to a spot at least 1.5 m away in the same room, or out of the house.

That made 75 trials, 56 of them with the thing still somewhere in the house. After each move the robot searched for it twice more on the same saved map.

The bar that mattered most was simple. By the second search after a move, the robot should not go back to the old spot at all. It went back in 41 of 75 trials.

The reason was in the scores. A thing seen several times reaches a confidence of about 0.98.

One empty look leaves it above the 0.8 bar, and it takes about three to bring it below. So one wasted trip set up the next.

Two things held. When a thing was gone from the house, the robot never called it found. And it never touched a wall or an object in any run.

## Each of three fixes missed a bar

The first fix had two parts. One empty look at a remembered spot now drops its confidence to 0.7, below the bar to drive there.

And when the robot remembers several spots, it tries the newest sighting first. Return trips fell from 41 to 23.

That fix has a cost. If the robot's detector (the part that spots objects in the camera image) misses a thing on the first look, the thing drops below the bar while it is still there. It comes back only when the robot sees it again from somewhere new.

The remaining 23 had a different cause. In every one, the robot set off for the old spot once and never got to look at it.

In the case we traced, the route planner (the simulator's stand-in for the robot's navigation, which works out a path to a goal and drives it) gave up on the goal (an abort) after 11 seconds and about a meter. So the memory never learned the spot was empty.

The second fix sent the robot back to try from a different point. That made things worse.

The new point had to be at least 0.3 m from the first. We think the same obstacle stopped the robot again, but we did not trace it.

Return trips rose to 30, fewer moved things were found, and it did not ship.

The third fix counted a trip that never arrived as an empty look (an abort miss). Return trips fell to zero.

However, it failed three other bars. Fewer moved things were found, on both searches after the move, and it forgot places (below).

It also cost the memory of things that had not moved. In 23 trials the thing had not moved and the first search found it.

In 11 of those, the next search could not reach the remembered spot because the planner gave up. The third fix made the robot forget all 11 places.

The table puts the versions side by side. Its first count is the trials, of 75, where the robot went back to the old spot on the second search after the move. Its second count is the moved things, of 56, found on the first search after the move.

A search with no memory has no old spot to go back to, so that row has a dash.

| Version | Back to old spot | Found next search |
|---|---|---|
| No memory | - | 23 |
| Memory | 41 | 21 |
| Fix 1 | 23 | 21 |
| Fix 2 | 30 | 17 |
| Fix 3 | 0 | 20 |

The second search after the move found 20 with memory, 19 with fix 1, 14 with fix 2 and 17 with fix 3, against the same 23 with no memory.

Find rates are low for every version. Most trials are in a test house built to be hard, with a loop, dead ends and 16 small things on the floor. Each search had 20 minutes.

Fix 1 missed its bars too. It cut the return trips from 41 to 23 and found about as many things as memory without it.

We kept fix 1 in use and left fixes 2 and 3 off. The 23 trips that never reached the old spot are still open.

## The old spot was sometimes a good lead

Over the two searches after a move, fix 3 lost four finds that fix 1 made, and won one. All four were things moved within their room or to another room. In each, the trip toward the old spot had taken the robot into the right part of the house, where it saw the thing in its new place.

Without that trip, those searches ran out of places to look.

So two of the bars pull against each other. One counts every trip to the old spot as wasted. The other counts where the trip led, and for a thing moved nearby the old spot is still a useful lead.

There is a caveat. Whether the real robot gives up on the same trips is something only the Rover can tell us.

## Two smaller pieces that work

The first gap was a search on a saved map with no memory of its target. It looked at the unseen floor once, from the middle, found nothing left to explore, and stopped with most of the house unseen. In 20 simulated searches, 12 ended that way.

Now the robot treats floor its camera has not seen as unexplored (open to frontier search), and it found all 20.

The second piece answers "where did you last see it?" without driving. The robot reads its memory and gives the place, the room, how long ago, and a small picture from that sighting.

In the simulator it named the right place for 47 of 47 remembered things. It said "not seen" for all 25 names it had never seen, made-up names among them. On a development computer, not the robot's own Jetson board, the answer took 11.1 ms or less in 95% of asks, and the robot did not move.

One limit applies to all of this on the real robot. On real camera frames, the robot looks only for the thing it was sent to find. So its memory there holds only things someone has searched for.

## What it led to

A reviewer wrote that "an object seen in the kitchen on Tuesday is a different memory from the same object seen in the hallway on Friday." I agreed on December 10. One confidence number cannot hold that.

The next step keeps a short history for each spot. Each entry says whether the thing was seen, looked for and missing, or out of reach, with the date and the room. A trip that never arrives counts against that spot in the order of trips and leaves its confidence alone.

After that, confidence will fade with time (decay), quickly for things people carry and slowly for furniture. How quickly a mug or a set of keys really moves in a home is something only the Rover's own runs can measure.

<aside class="under-hood" aria-label="Under the hood">

<p class="uh-title">Under the hood</p>

For readers who build these systems.

- The memory: each landmark holds a label, a place on the saved map and a belief. A miss costs 0.4 per independent look, inside the camera's view and within 3 meters. A landmark is carried to later searches while its belief is 0.5 or more, and recalled at 0.8 or more.
- Recall: at most three landmarks whose label names the target, newest sighting first, then by belief. Each gets one goal, to reachable floor 0.5 to 1.0 meters from the place, which the robot faces on arrival and then drops, reached or not. Fix 1 caps a carried landmark at 0.7 on its first miss in a search where it has not been seen.
- The first eight searches ran in the simulator on the live stack, the brain and robot services over HTTP with ROS doing the mapping and navigation, on one saved map.
- The moved-thing test ran in process on the simulator's clock with the stand-in navigator, 20 minutes a search. Each of the 75 trials (56 moved, 19 gone) is a chain on one saved map: two searches before the move, two after, and one with no memory after the move as the baseline. Each search in the chain starts from the map the search before it ended with.
- The counts: "back to the old spot" is a second search after the move that sends a recall goal to, or faces, a remembered place within 1.0 meter of where the thing was. A find more than 0.9 meters from the thing counts as wrong. A contact is a drive cut short by a wall or an object.
- Records and code on GitHub: the [moved-thing sweeps](https://github.com/eldolor/physical-ai-rover/tree/main/evaluations/memory-moved-3175), the [first eight searches](https://github.com/eldolor/physical-ai-rover/tree/main/evaluations/rehearsal-fixes-3172), the [saved map with no memory](https://github.com/eldolor/physical-ai-rover/tree/main/evaluations/carried-no-memory-3205), the ["where did you last see it?" test](https://github.com/eldolor/physical-ai-rover/tree/main/evaluations/last-seen-3175c) and the [robot's brain code](https://github.com/eldolor/physical-ai-rover/tree/main/brain).

</aside>

This story first appeared in the notebook entry, [The robot remembers where it saw things. What should it do when they move?](../../notebook/remembering-where-things-were/).

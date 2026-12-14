---
title: "The robot remembers where it saw things. What should it do when they move?"
description: "A memory that sends the robot straight to where it last saw a thing, what happened when the thing had moved, and three fixes that each failed a bar. All results from the simulator."
date: 2026-12-11
tags: [memory, search, simulation, decision]
draft: false
---

You keep your keys in the bowl by the door. One day they are in a coat pocket. You check the bowl first, and that costs you a few seconds. However, if you checked the bowl first every day for a week after, you would be doing something wrong.

A robot that finds things in a home needs the same habit. It should go first to where it last saw the thing. When the thing has moved, it should stop going there. The first half works. The second half has failed three fixes in the simulator so far.

Every number in this entry comes from the simulator. The real Rover has run missions in a real home, but nothing here was measured on it.

## A search now starts where the last one saw the thing

Each search keeps a list of what the robot saw and where, on its saved map. Each entry has a confidence score between 0 and 1. A sighting from a new viewpoint raises it. Looking at the spot and seeing nothing lowers it. At 0.8 or above, the robot trusts the entry enough to drive there.

In November we gave each new search that list. It goes first to the places where earlier searches saw its target, up to three places, one try each. Then it searches as before.

We ran eight searches in a simulated furnished house, for things like a washer, a bookcase and a red backpack. The first time through, with no memory, the robot found 6 of 8, with a median of 502 seconds a search. With memory, it found 8 of 8, with a median of 134 seconds. Every search drove to the remembered place first.

## Then we moved the targets

In those eight searches nothing had moved. So we wrote a harder test, with its pass marks set before the first run.

We took small things in three simulated houses: a mug, a towel, headphones, a pet bowl, a red backpack and others. The robot searched for each one twice where it stood, which built up its memory. Then the thing was moved, either to another room, to a spot at least 1.5 m away in the same room, or out of the house. That makes 75 trials. The robot then searched for it twice more on the same saved map.

The bar that mattered most was simple. By the second search after a move, the robot should not go back to the old spot at all.

It went back in 41 of 75 trials. The reason was in the numbers. A thing seen several times reaches a confidence of about 0.98. One empty look leaves it above the 0.8 bar. It takes about three to bring it below. So one wasted trip set up the next wasted trip.

When a thing was gone from the house, the robot never called it found, and it never touched a wall or an object in any run. It still went back to the old spot in some of those trials.

## Three fixes, and what each cost

The first fix had two parts. One empty look at a remembered spot now drops its confidence to 0.7, below the bar to drive there. And when the robot remembers several spots, it tries the newest sighting first. Return trips fell from 41 to 23. It has a cost. One missed detection on the first look demotes a thing that is still there, until the robot sees it again from somewhere new.

The remaining 23 were stranger. In every one, the robot set off for the old spot once and never looked at it. In the case we traced, the route planner gave up after 11 seconds and about a meter. So the memory never learned the spot was empty.

The second fix sent the robot back to try from a different point. That made things worse. The new attempt started 0.3 m from the first and failed the same way. Return trips rose to 30, and fewer moved things were found. It did not ship.

The third fix counted a trip that never arrived as an empty look. Return trips fell to zero. However, it failed two other bars. Of the 23 trials where the first search had found the thing, the robot could not reach 11 because the planner gave up, and the fix would have made it forget all 11. And fewer moved things were found.

| Version | Return trips (of 75) | Found next search (of 56) | Found search after (of 56) |
|---|---|---|---|
| No memory at all | - | 23 | 23 |
| Memory, before any fix | 41 | 21 | 20 |
| Fix 1: one empty look, newest first | 23 | 21 | 19 |
| Fix 2: try again from another point | 30 | 17 | 14 |
| Fix 3: a failed trip counts as empty | 0 | 20 | 17 |

The find rates are low for every version. Most trials are in a test house built to be hard, with a loop, dead ends and 16 small things on the floor. Each search had 20 minutes.

Fix 1 also missed its bars, but it did better than the memory without it, so it is the one in use. Fixes 2 and 3 are off. The 23 trips that never reached the old spot are still open.

## The old spot was sometimes a good lead

Fix 3 lost four finds. All four were things moved to another room or within the room. In each, the trip toward the old spot had taken the robot into the right part of the house. It saw the thing in its new place and found it. Without that trip, those searches ran out of places to look.

So the two bars pull against each other. One counts every trip to the old spot as wasted. The other counts where the trip led. For some moved things, the old spot is still a useful lead.

There is a caveat. The route planner in these sweeps is a simple stand-in. Whether the real robot's navigation gives up on the same trips is something only the Rover can tell us.

## Two smaller pieces that work

The first gap was a search on a saved map with no memory of its target. It looked at the unseen floor once from the middle, found nothing left to explore, and stopped with most of the house unseen. In 20 simulated searches, 12 ended that way. Now the robot treats floor its camera has not seen as unexplored. It found all 20.

The second piece answers "where did you last see it?" without driving. The robot reads its memory and gives the place, the room, how long ago, and a small picture from that sighting. In the simulator it named the right place for 47 of 47 remembered things and said "not seen" for all 25 things it had never seen. The answer took 11.1 milliseconds or less in 95% of asks, and the robot did not move.

One limit applies to all of this on the real robot. On real camera frames, the robot looks only for the thing it was sent to find. So its memory there holds only things someone has searched for.

## What it led to

A reviewer put the problem well: an object seen in the kitchen on Tuesday is a different memory from the same object seen in the hallway on Friday. One confidence number cannot hold that. The next step keeps a short history for each spot: seen, looked and empty, or could not get there, with the date and the room. A trip that never arrives moves that spot down the order of trips and leaves its confidence alone. After that, confidence will fade with time, quickly for things people carry and slowly for furniture. How quickly a mug or a backpack really moves in a home is something only the Rover's own runs can measure.

<details class="notes">
<summary>Sources, as recorded</summary>

*This entry draws on several records in the project's repository, so this block lists them, with the numbers each one holds, in place of a single record.*

- Plan section 3.175, memory when things move: 41 of 75, 30 down to 23, 11 of 23, 0.98 with three misses, 47 of 47, 25 of 25, a p95 of 11.1 ms, its bars A1 to A7, and the two fixes.
- Plan section 3.172, autonomy rehearsal fixes: 6 of 8 in 502 s, then 8 of 8 in 134 s.
- Plan section 3.205, a carried map with no memory: 12 of 20 runs ended with nowhere left to look, then 20 of 20.
- Plan section 3.175 also holds the planner giving up after 11.3 s and 1.02 m. The 20 minutes is the robot's 1,200-second search limit.

</details>

---
title: "The robot remembers where it saw things. What should it do when they move?"
description: "A memory that sends the robot straight to where it last saw a thing, what happened when the thing had moved, and three fixes that each failed a bar. All results from the simulator."
date: 2026-12-11
tags: [memory, search, simulation, decision]
short: true
draft: false
---

You keep your keys in the bowl by the door. One day they are in a coat pocket. You check the bowl first. However, if you checked the bowl first every day for a week after, you would be doing something wrong.

In November 2026 we gave the robot the same habit. Each new search goes first to where earlier searches saw its target. When the thing has moved, it should stop going there.

The first half works. The second half has failed three fixes so far. Every number here comes from the simulator, none from the real Rover.

## Memory made searches faster, until the things moved

The robot keeps a list of what it saw and where, each with a confidence score between 0 and 1. At 0.8 or above, it drives there first.

In eight simulated searches, it found 8 of 8 with memory, in a median of 134 seconds. Without memory it found 6 of 8, in a median of 502.

Then we moved the targets, in 75 trials across three simulated houses. The main bar, set before the first run, said the robot should stay away from the old spot by the second search after a move.

It went back in 41 of 75. A thing seen several times reaches a confidence of about 0.98, and it takes about three empty looks to bring it below 0.8.

## Three fixes, each short of a bar

The first fix drops a remembered spot to 0.7 after one empty look and tries the newest sighting first. Return trips fell from 41 to 23. It missed its bars too, but beat memory with no fix, so it is in use.

In the other 23, the route planner gave up on the way, so the memory never learned the spot was empty.

A second fix tried again from another point and raised return trips to 30. A third counted a trip that never arrived as an empty look. Return trips fell to zero. However, fewer moved things were found. The trip toward the old spot had sometimes led the robot to the thing in its new place.

The route planner in these sweeps is a simple stand-in. Only the Rover can show whether its own navigation gives up on the same trips.

The full story is in the article [The robot remembers where it saw things. What should it do when they move?](../../articles/remembering-where-things-were/). It adds the table of every version and two smaller pieces that work.

## What it led to

One confidence number cannot tell a thing seen in the kitchen on Tuesday from the same thing seen in the hallway on Friday. The next step keeps a short history for each spot, with the date and the room.

After that, confidence will fade with time, quickly for things people carry and slowly for furniture. Only the Rover's own runs can measure how quickly a mug or a backpack really moves in a home.

<details class="notes">
<summary>Sources, as recorded</summary>

*This entry draws on several records in the project's repository, so this block lists them, with the numbers each one holds, in place of a single record.*

- Plan section 3.175, memory when things move: 41 of 75, 30 down to 23, 11 of 23, 0.98 with three misses, 47 of 47, 25 of 25, a p95 of 11.1 ms, its bars A1 to A7, and the two fixes.
- Plan section 3.172, autonomy rehearsal fixes: 6 of 8 in 502 s, then 8 of 8 in 134 s.
- Plan section 3.205, a carried map with no memory: 12 of 20 runs ended with nowhere left to look, then 20 of 20.
- Plan section 3.175 also holds the planner giving up after 11.3 s and 1.02 m. The 20 minutes is the robot's 1,200-second search limit.

</details>

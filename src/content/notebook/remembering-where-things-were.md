---
title: "The robot remembers where it saw things. What should it do when they move?"
description: "A memory that sends the robot straight to where it last saw a thing, what happened when the thing had moved, and three fixes that each failed a bar. All results from the simulator."
date: 2026-12-11
tags: [memory, search, simulation, decision]
short: true
draft: false
---

In November 2026 we gave the robot a memory. Each new search goes first to where earlier searches saw its target.

You keep your keys in the bowl by the door. One day they are in a coat pocket. You check the bowl first.

However, checking it first every day for a week after wastes trips.

Going first to the old spot works. Stopping once the thing has moved has failed three fixes so far, all in the simulator (a computer model of a house), none on the real Rover.

## Memory made searches faster, until the things moved

Each remembered sighting has a confidence score between 0 and 1. At 0.8 or above, the robot drives there first.

In eight simulated searches, it found 8 of 8 with memory, in a median (the middle result) of 134 seconds. Without memory it found 6 of 8, in a median of 502.

Then we moved the targets, in 75 trials across three simulated houses. The main goal, set before the first run, was no visit to the old spot by the second search after a move.

It went back in 41 of 75. A thing seen several times reaches a confidence of about 0.98, and it takes about three empty looks (the robot checks the spot and sees nothing) to bring it below 0.8.

## Three fixes, each short of a goal

The first fix drops a remembered spot to 0.7 after one empty look and tries the newest sighting first. Return trips fell from 41 to 23. It missed its goals too, but beat memory with no fix, so it is in use.

In the case we traced among the other 23, the route planner (the part that works out a path) gave up on the way, so the memory never learned the spot was empty.

A second fix tried again from another point and raised return trips to 30. A third counted a trip that never arrived as an empty look, and return trips fell to zero.

However, fewer moved things were found. Some trips toward the old spot had led the robot to the thing in its new place.

Find rates were low for every version, because most trials ran in a test house built to be hard. The route planner in these sweeps is a simple stand-in. Only the Rover can show whether real navigation gives up on the same trips.

The full story is in the article [The robot remembers where it saw things. What should it do when they move?](../../articles/remembering-where-things-were/). It adds the table of every version and two smaller pieces that work.

## What it led to

One confidence number cannot tell a thing seen in the kitchen on Tuesday from the same thing in the hallway on Friday. The next step keeps a short history for each spot, with the date and the room.

After that, confidence will fade with time, at a rate only the Rover's own runs can measure.

<details class="notes">
<summary>Sources, as recorded</summary>

*This entry draws on several records in the project's repository, so this block lists them, with the numbers each one holds, in place of a single record.*

- Plan section 3.175, memory when things move: 41 of 75, 30 down to 23, 11 of 23, 0.98 with three misses, 47 of 47, 25 of 25, a p95 of 11.1 ms, its bars A1 to A7, and the two fixes.
- Plan section 3.172, autonomy rehearsal fixes: 6 of 8 in 502 s, then 8 of 8 in 134 s.
- Plan section 3.205, a carried map with no memory: 12 of 20 runs ended with nowhere left to look, then 20 of 20.
- Plan section 3.175 also holds the planner giving up after 11.3 s and 1.02 m. The 20 minutes is the robot's 1,200-second search limit.

</details>

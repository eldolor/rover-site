---
title: "Ground-truth testing: How do you test a robot's safety check without trusting its own eyes?"
description: "A wall stop read 18.0 cm. The real gap was 25.4 cm, and the robot was driving with its camera turned sideways. Why we judge safety against where the walls really are."
date: 2026-12-08
tags: [safety, simulation, design-decisions, lidar, testing]
short: true
---

In September 2026 our robot drove only in the simulator, a house made of software. Every move passed a veto (a final say that can refuse any move) that keeps the robot at least 20 cm from anything. Its first check reads the depth camera (a camera that measures distance across its whole view), through a narrow cone straight ahead.

You cannot check a bathroom scale by asking the same scale. You check it with a known weight.

So we made a rule. Every change to safety is judged on ground truth, the true position of every wall and chair, which the simulator knows because it drew them. Every number here comes from the simulator.

## The unreliable 18.0 cm was a camera looking sideways

We built a ruler for this, a short program. It places a rectangle the size of the robot's body in the simulator's houses and works out how far the body could move before touching anything. The bar is 18 cm of room, set inside the veto's line to allow for sensor error and the distance moved between checks.

One test drove the robot slowly into a wall. Run with all our automated tests together, it read 18.0 cm in two of five runs. Run alone, it read 19.5 cm every time.

We first guessed a late control step and measured it. No step ran late, and the slowest took 63 ms, so the guess was wrong. A test had left the camera turned aside.

The veto's cone was cast along the camera, so the robot drove north guarded by a cone looking west. By the ruler, the true distance to the wall ahead was 25.4 cm.

The fix added a second check, fixed to the robot's body, on the lidar (a spinning laser that measures distance all around). Runs that ended under the 18 cm bar fell from 25 of 1,440 to 0 of 5,760 (the second sweep was four times larger). Of the runs with room to travel, 98.8% still covered 25 cm in three seconds.

## The ruler is only as true as the simulated house

The ruler knows only the walls the simulator drew, and a real home has no perfect map. How far the real Rover slides before stopping on a real floor is still unmeasured. A later, harsher test in a physics simulator missed the bar in 4 of 5,760 runs, and stays missed.

The full story is in the article [Ground-truth testing: How do you test a robot's safety check without trusting its own eyes?](../../articles/ground-truth-testing-judge-safety/). It adds the detective work, the tables and a timing fix for the lidar.

## What it led to

Since then, every safety change is judged by a ruler that shares no code with it, with the goal written first. The work also left one thing our simple simulator cannot tell us, which is how the body behaves where the wheels meet a real floor. That is the subject of [Sim-to-real: Why does the Rover need two simulators?](../sim-to-real-two-simulators-two-jobs/)

<details class="notes">
<summary>Sources, as recorded</summary>

*This entry draws on several records in the project's repository, so this block lists them, with the numbers each one holds, in place of a single record.*

- Plan section 3.18, the two safety findings: the 18 cm bar, 25 of 1,440, 214 of 1,440 with the deepest at 8.0 cm, 0 of 5,760, 2 of 5 at 18.0 cm with 63 ms, 10 of 10 at 19.5 cm, 25.4 cm of truth under an 18.0 cm reading, and 98.8%.
- Plan section 3.42, the D500 lidar: 0 of 432, 105 of 120, 6 to 9 degrees, 18 of 18 on the Jetson, and 97.9% beam fidelity.
- Plan section 3.329, the MuJoCo contact body: 0 of 5,760 with the closest at 18.78 cm, then 4 of 5,760 with the closest at 17.86 cm, with readings 250 to 350 ms old.
- Plan section 3.42 also holds 0 of 120 after the fix. The turn rate of 1 rad/s is about 57 degrees a second.
- Plan section 3.329's follow-up: 18.01 cm against the 18.0 cm bar at 150 ms of reading age, and the limit put between 150 and 200 ms.

</details>

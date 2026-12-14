---
title: "How do you test a robot's safety check without trusting its own eyes?"
description: "A wall stop read 18.0 cm. The real gap was 25.4 cm, and the robot was driving with its camera turned sideways. Why we judge safety against where the walls really are."
date: 2026-12-08
tags: [safety, simulation, design-decisions, lidar, testing]
---

In September 2026 our robot drove only in the simulator, a house made of software that answers the robot's sensors as a real house would. Every move it made, whoever asked for it, passed one safety check in the robot's own server. That check is a veto (a final say that can refuse any move). It reads the sensors and will not let the robot drive closer than 20 cm to anything. The veto's first check reads the robot's depth camera (a camera that reports the distance to whatever is in each part of its view), looking through a narrow cone straight ahead, about 15 degrees either side. How would we know the veto works?

You cannot check a bathroom scale by asking the same scale. If it reads a few pounds light, it will agree with itself every time you step on it. You check it with a known weight. A safety check that runs on sensor readings has the same weakness. If a reading is wrong, the check is fooled. The same reading will then tell you all is well.

So we made a rule. Every change to safety is judged on ground truth, never on the readings the veto itself uses. Ground truth is the true position of every wall and chair, which the simulator knows exactly because it drew them. The case that taught us was a test where the veto reported 18.0 cm of clearance to a wall. By the simulator's own plan of the house the real distance was 25.4 cm. The veto had been looking sideways, because the robot's camera was turned aside. The results here come from the simulator and from the Jetson, the robot's on-board computer. One accuracy check ran on the real Rover's lidar (a spinning laser that measures distance all around the robot).

## A ruler that shares nothing with what it measures

The measuring tool is a short program we call the footprint sweep. A footprint is the outline of the robot's body seen from above, here a rectangle the size of the real chassis. The sweep places that rectangle in the simulator's houses and works out, from the house plan alone, one number after every step. We call it travel-to-contact, how far the body could still move straight ahead before it touches anything.

The bar is 18 cm. That is the veto's 20 cm line, less the half centimeter the robot travels between two safety checks, less the 1.5 cm the simulator's sensor can over-read in the worst case.

One sweep is thousands of short drives in three houses, forward and backward, from random starts with something close by.

The sweep shares almost nothing with the code it judges. The part that measures ignores the robot's sensors, the safety code's geometry and the simulator's own collision check. Only the loop being tested (ask the veto, then move) is borrowed. Its geometry is written from scratch, so a bug in any of those cannot hide inside the ruler.

## The sensor said 40 cm while the robot was inside the furniture

In the furnished test house, a robot approaching furniture at a slant drove its body into a piece of it and stayed overlapping for about three seconds. All that time, the reading the veto trusted said the path was 40 to 80 cm clear.

The cone was the problem. Inside about 30 cm it is narrower than the robot's body, so furniture off the front corner was outside it.

The ruler also caught the simulator itself. Its collision check was a single line from the center of the robot, so it let the body's corners pass into furniture. With the veto switched off, 214 of 1,440 runs went more than half a centimeter into something, the deepest by 8.0 cm.

## The flaky 18.0 cm was a camera looking sideways

An earlier test drove the robot slowly into a wall and checked that it stopped at least 19.4 cm away. It had passed. Run again five times as part of the full test suite, it read 18.0 cm in three of the five. It did the same on the previous version of the code, so the fault was older than the work that found it. 18.0 is exactly one step of the simulator's distance measurement below 19.5 cm, the usual stopping distance.

We first guessed a late control step. If a step ran late, the robot would travel farther than was checked. Before fixing anything we measured it. We added a readout of each step's lateness and repeated the five suite runs. The wall stop read 18.0 cm in two of five runs with zero late steps, and the slowest step took 63 ms. The timing guess was wrong.

Three more clues followed:

- It needed company (10 of 10 clean alone). Run alone, the test read 19.5 cm every time (10 of 10). It failed only after other tests had run before it.
- The reading jumped (24.0 to 18.0 cm in one sample). The robot moved about half a centimeter per sample, so the wall could not have come 6 cm closer.
- The readings matched one pose exactly (all eight parts of the camera's view). Replayed offline, the depth readings matched the robot's position only with its camera turned 90 degrees to the left.

One earlier test cut a search short while the camera was turned aside for a look, and nothing turned it back. The veto's cone was cast along the camera, so the robot drove north guarded by a cone looking west. The "18.0 cm" was the west wall, seen at a slant. By the ruler, the true distance to the wall ahead at that stop was 25.4 cm.

With the camera turned right instead of left, the same drive went on until the simulator's own collision stopped it, 3.1 cm from the wall, while the cone reported 30 cm clear to the east. By its readings, the wall stop was off by 1.5 cm. On ground truth, it could drive to within 3 cm of a wall.

## A second check, tied to the body, closed the gap

Two changes went in. The veto gained a second check in series with the cone, so a move must pass both. It tests the strip of floor the body will sweep through, a little wider than the chassis, against the lidar's scan. That check is fixed to the robot's body instead of the camera. And the cone now picks its readings by where the body faces, whatever the camera is doing. If there is no lidar scan and the camera faces away, a forward move is refused.

Every goal was confirmed failing on the old code before the fix was written. The fix was checked on a sweep four times larger, so the "before" and "after" totals differ. The numbers below are runs in the simulator that ended closer than the 18 cm bar, or touched something.

| Check | Before | After |
|---|---|---|
| Under 18 cm | 25 of 1,440 | 0 of 5,760 |
| Touched | 9 | 0 |
| Camera turned, under 18 cm | 42 and 43 of 144 | 0 and 0 |
| Live wall test failing | 2 of 5 | 0 of 5 |

The fix also had to keep the robot moving. Of the runs with room to travel, 98.8% still covered 25 cm in three seconds, against a goal of 95%. In the live wall test the veto then read 19.7 to 19.9 cm and the ruler 19.8 to 19.9 cm.

## A real lidar's timing needed a fix the simulator never asked for

The simulator's sensors were instant. Every reading described the world at one moment. A real lidar is not. It spins about ten times a second, so the points in one scan were measured at different instants, and the oldest can be about 150 ms old by the time the veto reads it.

In October we built a fake lidar that sends data exactly as the real one does. It measures every point at its own instant as the simulated robot moves. Then the ruler judged the veto on those scans. We wrote down beforehand that a failure here would be recorded as the finding and left untuned.

Straight runs passed, with none of 432 under 18 cm and none touching. Turns on the spot did not. 105 of 120 came within 1 cm of furniture, the worst touching it. The same turns on scans measured all at once gave none, so the cause was timing. At about 57 degrees a second, the robot had turned 6 to 9 degrees since the scan was taken, and the turn check never allowed for it. The check now accounts for the turn the scan has missed. After the fix, 0 of 120 came that close.

On the Jetson, the same setup passed all 18 of its tests (two sets of tests). One goal, measured in the simulator, was missed and stays missed. 97.9% of the fake lidar's beams were within 3 cm, against 98%, because an edge thinner than the gap between two laser beams falls between them. On the real Rover, the lidar later read a taped wall at 182.5 cm against a measured 182.9 cm.

## The ruler is only as true as the simulated house

The ruler knows every wall the simulator drew. It knows nothing the simulator leaves out, and a real home has no perfect map to check against. On the real Rover, how far it slides before stopping on a real floor is still unmeasured.

In December we added a physics simulator, one that models weight and grip, and ran the veto on the same ruler. The plain sweep passed: 0 of 5,760 runs under 18 cm, the closest at 18.78 cm. A harsher version, with readings estimated from the code at 250 to 350 ms old instead of measured, failed with 4 of 5,760 runs under 18 cm, the closest at 17.86 cm, none touching. It is recorded as not met. A follow-up found the bar still held at 150 ms of age, but by 0.01 cm, and put the limit between 150 and 200 ms.

## What it led to

Since then, a safety change counts as done when a ruler that shares no code with it says so, on thousands of runs, with the goal written first. Later safety work was judged the same way, including the fake lidar and the physics simulator. The work also left a question our simple simulator cannot answer. It is how the body behaves where the wheels meet a real floor, from braking to rug edges. That is the subject of [Why does the Rover need two simulators?](../two-simulators-two-jobs/)

<details class="notes">
<summary>Sources, as recorded</summary>

*This entry draws on several records in the project's repository, so this block lists them, with the numbers each one holds, in place of a single record.*

- Plan section 3.18, the two safety findings: the 18 cm bar, 25 of 1,440, 214 of 1,440 with the deepest at 8.0 cm, 0 of 5,760, 2 of 5 at 18.0 cm with 63 ms, 10 of 10 at 19.5 cm, 25.4 cm of truth under an 18.0 cm reading, and 98.8%.
- Plan section 3.42, the D500 lidar: 0 of 432, 105 of 120, 6 to 9 degrees, 18 of 18 on the Jetson, and 97.9% beam fidelity.
- Plan section 3.329, the MuJoCo contact body: 0 of 5,760 with the closest at 18.78 cm, then 4 of 5,760 with the closest at 17.86 cm, with readings 250 to 350 ms old.
- Plan section 3.42 also holds 0 of 120 after the fix. The turn rate of 1 rad/s is about 57 degrees a second.
- Plan section 3.329's follow-up: 18.01 cm against the 18.0 cm bar at 150 ms of reading age, and the limit put between 150 and 200 ms.

</details>

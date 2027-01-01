---
title: "Ground-truth testing: How do you test a robot's safety check without trusting its own eyes?"
description: "A wall stop read 18.0 cm. The real gap was 25.4 cm, and the robot was driving with its camera turned sideways. Why we judge safety against where the walls really are."
date: 2026-12-08
tldr:
  - "Every move the robot makes must pass a safety check that keeps it 20 cm from anything. In September 2026 that check was fooled twice in the simulator, and both times its own readings said all was well."
  - "So we judge every safety change against where the walls really are, which the simulator knows because it drew them. A separate program does the measuring and shares almost no code with the check."
  - "The fix added a second check on the lidar, fixed to the robot's body. Simulator runs that ended with less than 18 cm of room, the bar for a pass, fell from 25 of 1,440 to 0 of 5,760."
  - "The same ruler later caught a lidar timing fault. It cannot judge a real floor, and how far the real Rover slides before it stops is still unmeasured."
---

In September 2026 our robot drove only in the simulator, a house made of software that answers the robot's sensors as a real house would. Every move, whoever asked for it, had to pass one safety check in the robot's own server. We call it the veto, because it can refuse any move.

The veto reads the sensors and keeps the robot at least 20 cm from anything.

We needed a way to know the veto works. You cannot test a bathroom scale by asking the same scale. If it reads two kilos light, it agrees with itself every time.

You test it with a known weight. A safety check that runs on sensor readings has the same weakness. If a reading is wrong, the check is fooled, and the same reading tells you all is well.

So we made a rule. Every safety change is judged on ground truth, the true position of every wall and chair, which the simulator knows exactly because it drew them. The readings the veto itself uses never judge it.

Two bugs taught us why. The results come from the simulator and from the Jetson, the robot's on-board computer. One accuracy check ran on the real Rover.

https://youtu.be/68tqIBD7sAg

## Two bugs hid behind the veto's own readings

The veto's main check read the depth camera (a camera that reports how far away things are across its view). It looked through a narrow cone straight ahead, about 15 degrees either side. In late September, tests turned up two problems with it.

In the first, the robot approached furniture at a slant in the furnished test house. It drove its body into a piece of it and stayed overlapping for about three seconds. All that time, the cone said the path was 40 to 80 cm clear.

The second was a flaky test. It drove the robot slowly into a wall and checked that it stopped at least 19.4 cm away. It had passed before.

Run five times as part of the full test suite, it read 18.0 cm in three of the five. The previous version of the code did the same, so the fault was older than the work that found it.

In both cases the veto's own readings had been fooled, so they were no help in finding out why. We needed a ruler that never looked through the robot's eyes.

## A ruler that never looks through the robot's eyes

We wrote a short program we call the footprint sweep. A footprint is the robot's outline seen from above, here a rectangle the size of the real chassis. The sweep drives the robot through the simulator's houses. After every step it uses that rectangle and the house plan alone to work out how far the body could still move before it touches anything.

One sweep is thousands of short drives in three houses, forwards and backwards, each from a random start with something close by. The ruler borrows only the loop under test (ask the veto, then move).

It ignores the robot's sensors, the safety code's geometry and the simulator's own collision check, and its geometry is written from scratch. A bug in any of those cannot hide inside the ruler.

The bar is 18 cm of room. That is the veto's 20 cm line, less the half centimeter the robot moves between two checks, less the 1.5 cm the simulated sensor can over-read in the worst case.

The ruler explained the first bug. Inside about 30 cm the cone is narrower than the robot's body, so furniture off a front corner was outside it.

It also caught the simulator. Its collision check was a single line from the robot's center, so the body's corners could slip into furniture. With the veto switched off, 214 of 1,440 runs went more than half a centimeter into something, the deepest by 8.0 cm.

## The 18.0 cm came from the wrong wall

The flaky test took detective work. We first guessed timing. If one control step ran late, the robot would travel further than the veto had checked.

Before fixing anything, we measured it. We logged how late every step ran and repeated the five suite runs. The stop read 18.0 cm in two of five runs with zero late steps, and the slowest step took 63 ms. The guess was wrong.

These clues pointed elsewhere:

- Run alone, the test was clean in 10 of 10 runs, at 19.5 cm. It failed only after other tests had run first.
- In one sample the reading jumped from 24.0 to 18.0 cm. The robot moves about half a centimeter per sample, so the wall could not have come 6 cm closer.
- The depth camera reports eight distances, one per slice of its view. Replayed offline, all eight matched the robot's real position only if the camera was turned 90 degrees to the left.

The camera can swing sideways to look around. An earlier test had cut a search short in the middle of such a look, and nothing swung it back. The cone was cast along the camera. So the robot drove north, guarded by a cone looking west. The "18.0 cm" was the west wall, seen at a slant. By the ruler, the real distance to the wall ahead was 25.4 cm.

With the camera turned right, it was worse. The same drive went on until the simulator's collision check stopped it, 3.1 cm from the wall, while the cone reported 30 cm clear to the east. By the veto's own readings, the stop looked only 1.5 cm short of its mark. On ground truth it could drive to within 3 cm of a wall.

## One fix closed both gaps

Both bugs had one root. The veto watched where the camera pointed, through a cone narrower than the body. It never checked the floor the body was about to cross.

So the veto gained a second check, in series with the cone. It takes the strip of floor the body will sweep through, a little wider than the chassis, and tests it against the lidar's scan (a spinning laser that measures distance all around the robot). That check is fixed to the robot's body, whatever the camera does.

The cone now picks its readings by where the body faces. With no lidar scan and the camera facing away, a forward move is refused.

Every goal was confirmed failing on the old code before the fix was written. The table counts simulator runs that ended under the 18 cm bar, or touched something. The "after" sweep was four times larger, so the totals differ.

| Check | Before | After |
|---|---|---|
| Under 18 cm | 25 of 1,440 | 0 of 5,760 |
| Touched | 9 | 0 |
| Camera turned 90 degrees left and right, under 18 cm | 42 and 43 of 144 | 0 and 0 |
| Wall test failing | 2 of 5 | 0 of 5 |

A veto that refuses every move would also score zero there, so the fix had to keep the robot moving. Of the runs with room to travel, 98.8% still covered 25 cm in three seconds, against a goal of 95%. In the wall test the veto then read 19.7 to 19.9 cm, and the ruler 19.8 to 19.9 cm.

## The same ruler judged what came later

The simulator's sensors were instant. A real lidar spins about ten times a second, so the points in one scan are measured at different moments. The oldest can be about 150 ms old when the veto reads it.

In October we built a fake lidar for the simulator. It sends data exactly as the real one does, measuring every point at its own instant as the simulated robot moves, and we ran the ruler on it. We wrote down beforehand that a failure would be recorded and left untuned.

Straight runs passed, with none of 432 under 18 cm. Turns on the spot did not. 105 of 120 came within 1 cm of furniture. The same turns on scans measured all at once gave none, so the cause was timing.

At about 57 degrees a second, the robot had turned 6 to 9 degrees since its scan, and the turn check never allowed for it. Once it did, 0 of 120 came that close.

On the Jetson the same setup passed all 18 of its tests (two sets of tests).

One goal, measured in the simulator, was missed and stays missed. 97.9% of the fake lidar's beams were within 3 cm, against a goal of 98%, because an edge thinner than the gap between two beams falls between them. On the real Rover, the lidar later read a taped wall at 182.5 cm against a measured 182.9 cm.

In December we added a physics simulator, one that models weight and grip, and ran the veto on the same ruler. The plain sweep passed, with 0 of 5,760 runs under 18 cm and the closest at 18.78 cm.

A harsher version, with readings 250 to 350 ms old (estimated from the code, not measured), failed. 4 of 5,760 runs came under 18 cm, the closest at 17.86 cm, none touching. It is recorded as not met. A follow-up found the bar still held at 150 ms, by 0.01 cm, and put the limit between 150 and 200 ms.

## The ruler sees only what the simulator drew

The ruler knows every wall the simulator drew. It knows nothing the simulator leaves out, and a real home has no perfect map to check against. On the real Rover, how far it slides before stopping on a real floor is still unmeasured.

## What it led to

Since then, a safety change counts as done when a ruler that shares no code with it says so, on thousands of runs, with the goal written first.

The work also left an open question. Our simple simulator cannot say how the body behaves where the wheels meet a real floor, from braking to rug edges. That is the subject of [Sim-to-real: Why does the Rover need two simulators?](../../articles/sim-to-real-two-simulators-two-jobs/)

The records behind these numbers are in the notebook entry, [Ground-truth testing: How do you test a robot's safety check without trusting its own eyes?](../../notebook/ground-truth-testing-judge-safety/).

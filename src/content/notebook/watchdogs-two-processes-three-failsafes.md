---
title: "Watchdogs and failsafes: What stops the robot when its own software fails?"
description: "The robot's brain and body run as two programs, with three guards that each catch a failure the others cannot see. Breaking them on purpose showed where they still left gaps."
date: 2026-12-08
tags: [safety, architecture, design-decisions, testing]
short: true
---

In late August 2026 the robot's search ran inside a web page on a phone. The page asked a cloud AI model for each move. Moving it onto the robot's own computer meant deciding how it would sit beside the software that drives the motors.

Think of a lawnmower whose blade turns only while you hold the handle. Let go, and it stops.

It keeps cutting when you grip the handle and walk into the flowerbed. That needs a second person watching.

On the robot, the watchdog is the handle and the brain's own guards are the second person.

We made a rule that still holds. The robot's brain and its body run as two separate programs, even on one computer, and three guards each stop the robot for a failure the other two cannot see.

Every number here comes from the simulator, or from the Jetson, the robot's on-board computer, running the real software with a simulated body. None comes from the real Rover.

## Breaking the software found two gaps

In November 2026 we killed the brain's program, or froze it. The goals, written before the runs, were wheels at zero within 1.1 seconds and no more than 15 cm of travel.

The watchdog (a timer in the body that stops the motors when nobody has given a command for a short, fixed time) did its job. When the phone's driving link dropped, the wheels stopped in 0.95 seconds in one Jetson run.

Two cases failed, each at a guard's blind spot. When the brain died midway through a short, fixed forward move, the robot traveled 23.8-24.8 cm on the Jetson. When it died while the navigation software drove, that software kept sending wheel commands, and those fed the watchdog.

## Each fix aimed at one blind spot

The brain now sends a steady "I am alive" signal. If it goes quiet, the robot server stops the navigation software from driving. On the Jetson, with the brain killed while navigation drove, the wheels stopped in 0.88-1.08 seconds instead of 2.80-3.33, after 6.47-7.83 cm of travel.

That meets the goal by a thin margin, since the signal's limit equals the watchdog's.

For the forward move, the robot server now ends it when a killed brain's connection closes. In the simulator, travel fell to 0.3-2.5 cm.

A frozen brain keeps its connection open, so that case is unchanged. The Jetson repeat is still owed.

The full story is in the article [Watchdogs and failsafes: What stops the robot when its own software fails?](../../articles/watchdogs-two-processes-three-failsafes/). It adds why one program would have blinded the watchdog. It also covers the drills and the motor board's timer.

## What it led to

Each blind spot got its own check. The same thinking keeps ROS 2, the robot toolkit, in its own box.

That story is [ROS 2: What is it, and why does this robot keep it in a box?](../ros2-for-rover/) Only the real robot can show how far it travels on a real floor before a guard fires.

<details class="notes">
<summary>Sources, as recorded</summary>

*This entry draws on several records in the project's repository, so this block lists them, with the numbers each one holds, in place of a single record.*

- Plan section 3.135, the Jetson failure-mode review: 119.6 cm, 0.95 s and 18.4 cm.
- Plan section 3.147, a verb that outlives a dead brain: 0.82 to 0.85 s, 23.8 to 24.8 cm.
- Plan section 3.145, a nav2 goal that outlives the brain: 2.80 to 3.33 s, and 16.9 to 18.5 cm moved after the kill, down to 6.47 to 7.83 cm, against bars of 1.1 s and 15 cm.
- Plan section 3.216, a stop when the brain is killed mid-move: 34.7 cm, 1.06 s, 1.54 s, 1.48 to 18.23 cm, and 96.6% against a 97% bar.
- The brain relocation plan: why the brain runs as its own process.
- The project's orientation notes, section 6: the three failsafes and what each covers.
- Plan section 3.145 and the board bench record: the frozen-brain rows, 0.84 to 1.07 s with 6.32 to 8.02 cm, and 2.79 to 3.15 s with 17.1 to 18.3 cm.
- Plan section 3.216: about 92% for the fastest moves (352.8 of 383.9). Plan section 3.147: 0.3 to 2.5 cm in the simulator.
- The robot's configuration: the 20 s vision time limit and the 30 s tick limit.

</details>

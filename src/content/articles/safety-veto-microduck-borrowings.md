---
title: "Safety veto: Borrowing six ideas from another open-source robot"
description: "What we took from the design notes of Microduck, a small walking robot: ask the camera only what it can answer, let a person take over, and check health honestly."
date: 2026-09-02
tldr:
  - "On September 2, 2026, before we had any hardware, we read the design notes of Microduck, a 25 cm walking robot from Pollen Robotics, and borrowed six of its decisions and none of its code."
  - "Earlier photo tests on recorded phone walks had shown one vision model seeing an obstacle ahead in every frame and another never seeing one, so I decided to ask the camera only for direction and let a sensor measure distance."
  - "I also wrote down who may drive the robot, with stop first and a person ahead of any automation, and planned one health check whose verdict counts only what a software release could be blamed for."
  - "Four of the six ideas could be built and tested before any hardware arrived, and no result here comes from the real Rover."
---

In early September 2026 the robot was still a plan, a small wheeled car kit on a Raspberry Pi. We had no hardware yet. On September 2 we read the design notes of Microduck, an open-source robot from Pollen Robotics, and took six ideas from them.

Before buying hardware, we read how another team had answered questions we were about to face.

That matters for a robot that searches a house. Seeing and steering are hard, and so are the quiet questions of running a machine.

Who is in charge when two drivers disagree? What happens when a camera hangs?

How do you know the robot is healthy? How do you undo a bad software update?

Microduck's authors had worked through several of these questions, in writing, while they were still open here.

We borrowed six of Microduck's decisions and none of its code. Four of them could be built and tested before we had any hardware. The figures about Microduck come from its design notes; the only test results here are our earlier photo tests on recorded phone walks.

## A walking duck with lessons for a rover

Microduck is a 25 cm robot that walks on two legs. It runs on a small computer board, uses seven separate programs (daemons) written in the Rust language, and drives fifteen servo motors fifty times a second. Its walking is learned by trial and error in a physics simulator (reinforcement learning, in MuJoCo).

That is a long way from our robot. Its code stays where it is.

What carries over is the design record. Its pages explain what was decided, and why, often after something went wrong. Each borrowed idea below names the gap it filled.

| What Microduck does | What I had on September 2, 2026 |
|---|---|
| The camera gives direction; a depth sensor gives distance | One prompt asked the vision model for both, and the photo tests showed it could not answer the second |
| Perception runs in its own program, so a stuck camera never stalls the motors | Camera capture would live inside the motor program |
| A decided order of who may drive | One brain at a time, and nothing governing the arrow pad during a search |
| A health check that gives a verdict, then a description | Two health pages with no verdict, and nothing a deploy could check |
| Updates swapped in safely, checked, and rolled back if unhealthy | A plan to restart the program if it crashed, and no answer for a bad update |

The six ideas fell into three groups by when they could be built. One idea, the start that never moves the robot, split in two: a test now and the code later, so the groups hold seven parts.

- Before any hardware (four parts): ask the camera only for direction, say why a move was refused and let a person take over, one health check, and a test that a start never moves the robot.
- On hardware day (two parts): a camera that cannot block "stop", and a small updater.
- On the buy list (one part): a depth sensor that answers "is the way clear?"

## Ask the camera only what a camera can answer

This was the most important borrowing, and it came from our own failure. The photo tests had shown that every vision model recognized the backpack. What failed was obstacles and distance.

For the same photos, one model said there was an obstacle ahead in every frame, and another said there never was. After five wordings of the question, the notes concluded that the next attempt had to change the shape of the question. New words would not do it.

Microduck's rule supplied that shape. The camera gives direction and a depth sensor gives distance. Its detector even reduces a box around an object to one number, a bearing from left to right, because "turn towards it" needs a direction, and a box adds nothing.

So I decided to ask the vision model only for the direction and the room, and to let a sensor answer "is the way clear?" The first step was a version of the question with the obstacle part removed and every other question left exactly as it was. A test would pin that, so nothing else could drift.

The plan also called for a small depth sensor, a grid of 8 by 8 distance readings (a time-of-flight sensor, which measures distance by timing light), so that clearance came from hardware instead of a question to an AI.

## Say why a move was refused, and let a person take over

Microduck's notes insist on one detail. When the robot refuses a move, it must say so, with a reason. A remote control screen that shows the stick pushed forward while the robot sits still is useless if nobody can see why.

Here, a refused move showed up only as a line in a log file.

The same notes say to decide on purpose who outranks whom (authority arbitration) among the physical controls, the app and the autonomous brain, the software that decides where to go.

Here, the phone's arrow pad could talk straight to the robot during a search, and the robot had no idea there were two drivers. Whoever spoke last won (last-writer-wins).

I wrote the order down. Stop comes first, then a person on the arrow pad, then a search started from the phone, then a brain running in the page. A person always beats automation.

Every command would name its driver. Every refusal would carry a reason, such as the watchdog (a timer that stops the motors when commands stop arriving) or the safety distance. A search interrupted by a person would end as "preempted", with the robot stopped.

The plan named its check. Start a remote search, tap the arrow pad, and the search should end "preempted" while the car does what the pad said.

## One honest health check, and a start that never moves the robot

Microduck's notes say you cannot sort "What is wrong with this robot?" into hardware or software until it has been answered. So Microduck answers it with one command that fails (exits non-zero) when the robot is unhealthy or unreachable.

The subtle part is what may count. Only conditions a new software release could be blamed for decide the verdict.

In their example, a robot updated on a low battery must keep the update. Rolling it back would judge the replacement on the same low battery. A low battery goes in the description, and the verdict ignores it.

I copied that split. A process that cannot be reached is unhealthy.

So is a control loop running at 60% of its target speed. It is alive and answers every request, yet it is broken, and only its rate shows it.

A distance reading of 0 cm with everything else fine goes in the description.

Two more of Microduck's rules came across. Starting a program must never move the robot. A restart in the middle of a search leaves a standing robot standing.

That rule could be pinned by a test long before any motors existed. Each of the four kinds of body the software could drive would be started, given no command, and checked for no motion.

The camera must also be unable to block "stop". Bringing a camera up can take seconds and fail, and that retry loop belongs away from the motors. A stuck camera returns an error and leaves the caller free.

## Take the shape of safe updates and leave the machinery

Microduck's update notes record three failures.

An update was killed before its health check ran. A board quietly came back on a release nobody asked for. A log kept only in memory (a volatile journal) was empty after a power cut.

A plain "pull the new code and restart" on a small board invites all three.

I took the shape and left the machinery. Each install goes into its own folder behind a pointer to the current one (a symlink). After an install, the health check runs, and if it fails the pointer flips back to the previous release.

Logs are kept on disk. A check runs a minute after boot and records its answer.

Signing releases, release channels and the rest were left out. They were built for many robots in strangers' homes, and this is one robot on one home network.

I also turned down several things on purpose. They were rewriting the brain in Rust, a different way for programs to talk to each other, live video streaming, and Microduck's trained walking models, which walk a biped.

One idea I deferred instead, a target detector running on the robot itself.

## What it led to

Several of these ideas outlived the plan they were written for. By early October a laser gave the distance to obstacles, and the robot's vision no longer had to. A stop beat a person, who beat any automated driver.

The deferred detector on the robot itself became its fast first layer of looking.

That handed the next chapter, A brain small enough to carry, its question. Which computer, and which AI models, can see well enough and fast enough on the robot itself? The chapter opens with [Object detection: The best model for finding things would not fit on the cheap chip](../../articles/object-detection-edge-perception-bench/).

<aside class="under-hood" aria-label="Under the hood">

<p class="uh-title">Under the hood</p>

For readers who build these systems.

- Source: Microduck's design pages on its architecture, its motor daemon (`robotd`) and its updater, read September 2, 2026. Microduck is a biped on a Rockchip board with a 50 Hz control loop over fifteen servos and a 500 ms deadman; our watchdog then was 1.0 s.
- The split question: a `bearing-only` variant of the navigation prompt drops only the obstacle question, and every other question stays byte-identical, pinned by a test. The planned sensor was a VL53L5CX, an 8×8 depth matrix at 15 Hz over I²C. Microduck's detector gives a bearing from -1 to 1.
- Who drives: stop > manual arrow pad > remote mission > local brain. Every command carries a driver name in a header (`twin-dpad`, `brain`, `teleop`), and every refusal a reason (`watchdog`, `safety_distance`, `mission_ended`, `preempted`).
- Health: `python -m control.health` asks the robot's `/health` and the brain's `/status` and exits non-zero if either is unhealthy or unreachable. The verdict reads only reachability, the watchdog loop's last poll and the brain's tick rate against its target. Both servers log an identity line first: service, git revision, executable path, config path.
- Updates: installs land in `releases/<git-rev>/` under a `current` symlink, one previous release kept, config outside the release directory. A timer runs the health check a minute after boot, and journald keeps its logs on disk with a size cap.
- Records on GitHub: the [plan](https://github.com/eldolor/physical-ai-rover/blob/main/docs/plans/PLAN-microduck-transplants.md) and the [health command](https://github.com/eldolor/physical-ai-rover/blob/main/control/health.py). The plan has grown since; this article follows its first version of September 2, 2026.

</aside>

The records behind these numbers are in the notebook entry, [Safety veto: Borrowing six ideas from another open-source robot](../../notebook/safety-veto-microduck-borrowings/).

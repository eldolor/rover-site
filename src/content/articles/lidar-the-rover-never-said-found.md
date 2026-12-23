---
title: "Lidar: The Rover saw the shoes. Why did it never say \"found\"?"
description: "December 2026: the real Rover's first searches in a real home. It saw a pair of running shoes clearly, yet its rule for declaring \"found\" never ran. Why, and the planned fix."
date: 2026-12-12
tldr:
  - "From November 26, 2026 the real Rover mapped a real home on its own, and from December 6 I sent it to search for named objects."
  - "On December 9 its on-board AI saw a pair of running shoes on 62 of 70 camera frames and the robot drove toward them, yet the arrival check that declares \"found\" ran 0 times, and it ran 0 times again in eight searches on December 10."
  - "The laser that must confirm the distance sweeps a slice 12 cm above the floor, which the shoes barely reach, and in the simulator a target at that height got the arrival check on 1 of 21 close, centered searches, against 18 of 22 for a taller one."
  - "A fix is planned and not yet built, and as of December 12, 2026 the Rover had not found an object; apart from that simulator test and the camera's design figures, every number here comes from the real Rover's logs."
---

In October the robot's brain, its search and its safety layer all worked in a simulator, and the real robot was still on its way. It arrived in November. By the end of that month, the Waveshare UGV Rover was mapping a real home on its own.

The goal has not changed. You name a thing, and the robot finds it and stops in front of it. In its first real searches, it never got that far.

On December 9 it saw a pair of running shoes on 62 of 70 camera frames and drove toward them. The rule that declares "found" never ran.

Think of checking how far away something is with a flashlight held at ankle height. A wall lights up every time. A shoe on the floor sits under the beam, or catches it only along its top edge, on one frame and not the next.

The robot confirms distance with a lidar, a spinning laser that measures distance. It sweeps a flat slice 12 cm above the floor (the lidar's plane), and a shoe barely reaches it. Everything below comes from the real Rover's logs, except one test, which ran in the simulator and is labeled as such.

https://youtu.be/mSAHT6cZBQQ

## The first drives went well, and backing up was the problem

On November 26 I checked the laser first, with the Rover on a stand facing a wall. My tape measure said 182.9 cm. The lidar said 182.5 cm.

The same day I drove it across the floor from the phone for the first time, then let it run its first two surveys on its own. A survey has no target. The robot explores and draws a map.

Both surveys stopped after about 100 seconds. The motors pull the battery's voltage down while they work, and the battery check read that dip as a battery running out, so it called the robot home.

The fix was in before the next surveys. On November 27 two surveys each ran close to 10 minutes and stopped on their time limit, as they should.

Two problems stayed. The trip back to the start failed all four times it was tried. Most stops came from reversing.

The laser sits in front of the mast that carries the camera, so it cannot see straight behind the robot. The safety layer refuses to back into what it cannot see.

We added a way to back up along the robot's own track, the strip of floor it has just driven over. It helped. Reversing is still the commonest stall.

## Twenty-five searches, and the arrival check never ran

From December 6 I ran searches. Through December 10, none reached the arrival check, so "found" was never judged, right or wrong.

Most never got close. The robot's log for December 6 to 11 holds 25 searches, and only 5 of them reached the final approach. The robot's own motion guards stopped the rest first.

Over all 27 runs in that log, the 25 searches and 2 surveys, here is the refusal logged most often in each run's last 30 seconds:

- a refused reverse: 8
- a move or a route that stalled: 8
- the guards that watch for a drop, such as a stair edge: 4
- the safety layer's check of the robot's outline: 2
- the tilt guard, which holds the robot when it pitches: 1
- nothing logged: 4

Each guard did what it was written to do. Together they made a robot that stopped often and rarely got close.

That is its own work, already queued. This story is about the searches that did get close.

## The shoes were seen clearly, then lost under the laser

Here is the rule from October. The robot declares "found" only when three witnesses agree.

The camera sees the target within 3 degrees of straight ahead. The lidar reads it within 0.40 m, on two frames running (a streak). Then a model on the robot, or one in the cloud, confirms it is the right object.

On December 9 the on-board AI scored the shoes as high as 0.997 out of 1, against a bar of 0.8. The robot set out toward them 11 times. The arrival check ran 0 times, and no model was asked to confirm.

On December 10 I ran eight searches for the same shoes. The arrival check ran 0 times in all eight. In one of them, 32 of 39 candidate frames passed the 0.8 bar, with the shoes nearly straight ahead.

The log and the code show what went wrong:

- The top of the shoes meets the laser's slice. On one frame the safety layer refused to move forward because something was 5.8 cm away. Four and a half seconds later it allowed a 31 cm move toward the same shoes.
- The arrival check read those flickering returns as the edge of something, such as a door frame, and started counting again.
- Closing in, the robot drove a full 30 cm step after the first good frame instead of waiting for the second. Two such steps put its front onto the shoes, and the tilt guard tripped at 4.2 degrees.
- Turns asked for 5 to 19 degrees came out at 3.2 to 20.6. Holding a target within 3 degrees of center was hard with turns that uneven.
- The camera's hazard detector also listed the shoes as hazards, so the robot refused some of its own turns beside them.

One caveat. The arrival check does not log each frame, so why it read an edge is inferred from the code, not read from the log.

## The simulator showed the same failure

Before changing anything, I wanted the simulator to show the failure. Otherwise a fix that passed there would prove little.

We wrote the bar down before the run. Today's code must judge arrival on no more than 20% of the searches where a target at laser height came within 0.6 m and nearly straight ahead.

We added a target whose top sits in the laser's slice and catches some beams on some scans. That hit-and-miss rate (a noise model on the target's top) is a stand-in I chose before measuring, not the Rover's own.

Then we ran 55 searches for it, 11 model houses times 5 starts, and 55 for a taller target as the control. The first column below counts the searches where the target was within 0.6 m and centered.

| Target | Centered, close | Arrival ran | Found |
|---|---|---|---|
| At laser height | 21 | 1 | 1 |
| Taller (control) | 22 | 18 | 18 |

The failure reproduced. Arrival ran on 1 in 21, against 18 in 22 for the tall target on the same starts.

The simulated robot also touched the laser-height target 224 times across the 55 searches, as the real one drove onto the shoes.

## Three witnesses still, with a better second one

I still think the three-witness rule is right. A camera still cannot judge distance from one photo, which is why the rule exists, and a model still has to rule out a look-alike. What failed is that the laser was the only witness for distance, and it cannot see a low thing.

The fix is planned and not yet built. It changes five things:

- The camera tilts down 15 degrees. By the robot's design figures, not yet measured, it then sees the floor from 0.18 m out instead of 0.28 m. The cost is that floor beyond about 3 m drops out of view.
- A target that is centered, with its box touching the bottom of the picture, counts as close. It is nearer than any floor the camera can see.
- A laser return within 0.10 m of where the camera puts the target's foot on the floor (its floor contact) counts as the target, not an edge.
- Inside 0.6 m the robot steps 5 to 10 cm at a time and waits for the second frame.
- The arrival check logs every frame.

A model still confirms the object at the end. The bars were written before any of it was built, and they are judged in the simulator.

Arrival must run on at least 80% of those close, centered searches. The found rate must rise by at least 30 points, and the robot must touch the target no more often than today. Tall targets must do as well as now, within 5 points.

After that, the depth camera can measure distance inside the target's box, and the box's width can give a second distance for a target of known size.

## What it led to

The fix will be built and measured in the simulator first. Then the Rover gets one test, a search for the same running shoes with the camera tilted down.

The arrival check must run at least once and a model must be asked. "Found" is recorded if it happens, and not required.

As of December 12, 2026, the Rover had not yet found an object. The October overview of the whole project is [Robot architecture: Can a small robot find the thing you ask for?](../../articles/robot-architecture-teaching-a-car-to-look/).

<aside class="under-hood" aria-label="Under the hood">

<p class="uh-title">Under the hood</p>

For readers who build these systems.

- On the Rover, December 9: one track of 70 frames, 62 over the 0.8 gate, a peak of 0.997, 11 approach goals; `arrivals_judged`, `local_vlm_asked` and `cloud_asked` were all 0. In the one December 10 mission analyzed, the depth camera was off and the camera tilt was 0.
- Camera geometry, from the design model (the xacro) and a 640x480 frame assumed, not measured: at tilt 0 the floor is visible from about 0.28 m to 5.3 m; at a tilt of -15 degrees, from 0.18 m to about 3.0 m. The tilt is open loop (commanded, not read back).
- The simulator test ran in process through the real path (MissionRunner, the explore agent, the safety layer, the simulated robot), with sightings from perception, a lidar-only body as on the Rover with its depth camera off, 11 houses and 5 starts, and a 1,200 s limit. `found` counts only an arrival whose identity was confirmed.
- The noise model: on each scan the target's top is in the lidar's plane with probability 0.5, and on such a scan each beam that reaches it returns with probability 0.7, else passes over to what stands behind. Seeded; a stand-in, not the Rover's rates.
- On the 267 centered frames within 0.6 m of the laser-height target, arrival read "not yet within the radius" 191 times, "an edge" 53 times, and a streak of 1 that the next frame broke 22 times.
- Code on GitHub: the [arrival rule](https://github.com/eldolor/physical-ai-rover/blob/main/brain/arrival.py) and the [simulator sweep](https://github.com/eldolor/physical-ai-rover/blob/main/evaluations/arrival-3374/sweep.py).

</aside>

The records behind these numbers are in the notebook entry, [Lidar: The Rover saw the shoes. Why did it never say "found"?](../../notebook/lidar-the-rover-never-said-found/).

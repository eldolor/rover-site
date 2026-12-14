---
title: "What can stop a small robot on a house floor?"
description: "Fifty everyday things on a house floor, sorted by the physics a simulator needs to copy them. Our physics-engine contest had tested three kinds of physics out of ten."
date: 2026-12-04
tldr:
  - "In December 2026 we listed fifty everyday things on a house floor that could stop the Rover, from socks and cables to stairs. Sorted by the physics a simulator must copy, they came down to ten jobs."
  - "Our contest between four physics engines had tested three of those ten jobs. Thirty-one of the fifty hurdles need at least one job it never tested, such as cloth, cables or a spill."
  - "The real Rover had met eight of the fifty in its first drives in a real home, and some engines had gone out on tests that missed what it did. So we wrote pass marks for a fairer re-run of all four engines before building any scene for it."
  - "I stopped that re-run early and picked MuJoCo for now. One warning stands. The simulated Rover got stuck on a 6 mm edge, while the real one crossed its doormat lip 7 times out of 7, so no edge result counts until the Rover's weight on each axle is measured."
---

A robot that searches a house spends its whole working life on the floor, and a house floor always holds something. There are socks, phone cables, a doormat with a raised edge, a dog's ball, a pair of shoes by the door.

An adult steps over all of them without noticing. A toddler trips on the rug edge, and a curb an adult never sees can stop a wheelchair. Our robot, the Rover, carries its belly a few centimeters off the floor, so it lives at the toddler's scale.

Before the Rover searches a real home, we want it to practice those encounters in a simulator, a program that pretends to be the robot and the house around it. That practice only helps if the simulator's physics engine (the part that works out how things move when they push on each other) copies what a real wheel does to a sock or a cable.

In early December 2026 we had just run a contest between four free physics engines, MuJoCo, Drake, Genesis and Chrono. Three were knocked out. However, the contest put only three things in the Rover's way, a raised lip, a patch of shaggy carpet and a balance board.

That is a driving test held in an empty car park. Passing it says little about roundabouts or rain.

So by December 4 we had listed fifty things a real house puts in the Rover's way, and asked what physics each one needs. They come down to ten physics jobs, and the contest had tested three. The evidence comes from the real Rover's recorded first drives in a real home, which met eight of the fifty, and from our simulator runs.

## A few centimeters decide what stops a robot this size

Whether a thing is trouble depends on its size against three numbers on the Rover. Its wheels are 40 mm in radius. Its lidar (a spinning laser that measures distance all around, in one flat slice) sits 12 cm up.

Its belly sits a few centimeters off the floor. We first guessed 25 to 40 mm. The maker's design drawings (the CAD) later put it at 23.4 mm under the center and 37.6 mm at the nose and tail.

The lidar sees nothing lower than 12 cm. The robot gets no warning, so what happens next is pure physics. Typical sizes, not measured ones, split the household into four bands.

* Under 10 mm (tile lips, cables, a pen, paper): the wheels should roll over, unless the thing rolls, slides or wraps.
* 10 to 25 mm (thresholds, mat lips, books, toy bricks): near the limit of what a 40 mm wheel can climb. Speed, grip and which wheels are driven decide.
* 25 to 40 mm (a balled-up sock, slippers, a chair base): the belly can land on it and lift the drive wheels off the floor. The robot is "high-centered", its wheels spinning in the air.
* Over 40 mm and under 12 cm (shoes, bowls, boxes, pillows): it gets pushed, climbed or wedged against, and the lidar never sees it.

## The real Rover had already met eight of them

From November 27 to December 2, 2026 the real Rover made its first drives in a real home. These were short bring-up runs and careful tests over rugs and mats, not searches. It met eight of the fifty hurdles, and each left a record.

* A doormat lip held the Rover when it crept forward slowly. At about 0.3 m/s it crossed 7 times out of 7.
* On a shag rug the wheels spun and turns scrubbed (the wheels slid sideways instead of rolling).
* A carpet-to-hardwood edge pitched the nose up 4.8 degrees. That tripped the tilt guard, a safety check that stops the robot when its body tilts.
* A tile lip lifted one side, rolling the body 1.7 degrees.
* A balance board stalled it, wheels spinning, nose up.
* It drove up onto a pair of shoes.
* It got wedged among chair legs.
* In a wall corner with a step below the lidar it got stuck, and reversing was refused.

Those eight rank first on the list, because they are evidence. We ranked the other 42 by judgment, on how common each is and how badly it would stop a robot with 40 mm wheels, and the list says so.

## The contest had tested three jobs out of ten

Sorting the fifty by what an engine must do with them gave ten physics jobs. A hurdle can need more than one. A bath mat is cloth, a slippery patch and a soft floor all at once.

The table counts the hurdles that need each job.

| Job | Of 50 |
|---|---:|
| Rigid steps | 14 |
| Soft floors | 10 |
| Free objects | 20 |
| Rollers | 5 |
| Cloth | 6 |
| Cables and cords | 5 |
| Slippery patches | 6 |
| Caught underneath | 8 |
| Drops and tips | 2 |
| Moving things | 4 |

The contest covered the first three rows. A 12 mm lip stood in for rigid steps (hard edges from 3 to 20 mm), and the shag patch for soft floors and cushions.

The balance board stood in for free objects, the things that get pushed, climbed, tipped or wedged against.

It never asked an engine for the other seven jobs.

* Rollers: a pen or a ball that turns under a wheel or rolls away.
* Cloth: socks and towels that drape, drag or wrap a wheel.
* Cables and cords: thin lines that get rolled over, dragged or caught.
* Slippery patches: a spill, paper or plastic, where grip drops suddenly.
* Caught underneath: high-centering, overhangs, a wedge between chair legs.
* Drops and tips: stairs and edges.
* Moving things: pets, feet, doors, another robot.

Thirty-one of the fifty hurdles need at least one of those.

The engines differ most in exactly those places, such as cloth, cables and many loose objects at once. We noted from memory what each engine's documentation offers for each job, so every entry stays unverified until the scene is built in that engine.

## Some knock-outs rested on tests that missed what the real Rover did

We went back over each engine's exit and held it against what the real Rover had shown.

* Genesis went out partly because the balance board's deck rose too little when the simulated Rover pushed it. The real Rover met a board that held still. Genesis also missed a speed goal of five times faster than real time (a real-time factor of 5), when the real need is twice.
* Chrono went out for speed, at 0.29 times real time, so a simulated second took longer than a real one. It was slow because our own test harness made the engine slice each second into very small steps (a 0.1 ms time step), by driving the motors from outside the engine's own calculation. The fault was ours.
* Drake went out for speed too, using its smooth but slower way of working out contact (hydroelastic contact). We never tried its faster, simpler one (point contact).
* MuJoCo survived, but its first-round failure on the board looks unfair for the same reason as Genesis's.

The knock-outs might still stand. They rested partly on guesses, though, and a fairer contest should bring all four engines back.

## We wrote the pass marks before building a single scene

The fairer contest has one rule. An engine is out only for a defect that tuning it to real measurements cannot fix later. Such a defect is too little speed for the real need, a simulation that blows up, runs that do not repeat, or no plausible setting that produces a hurdle's outcome.

* Every engine gets its own best documented settings, and a motor model inside its own solver (a velocity servo the engine integrates).
* One scene per physics job, built from the hurdles, such as a threshold and a tile lip, a charger cable and an extension cord, or a walking pet and a swinging door.
* Where the real Rover has evidence, the engine must reproduce it somewhere in its plausible range. That means the stall against the board with wheels spinning, the mat lip crossed at 0.3 m/s, the slip on shag, the shoes climbed and the wedge among chair legs.
* In a cluttered house, with 30 small loose objects, two cables, a piece of cloth and the lidar running ten times a second, it must run at least twice real time.
* Every scene must be stable and repeatable: no blow-ups, runs that repeat exactly (bit-identical), and a parked robot drifting no more than 1 mm.

Everywhere the Rover has no evidence yet, we record the outcome and judge it once the Rover meets that hurdle. We wrote all of these pass marks down before a single new scene was built.

## The re-run stopped early, and edges still wait on a real measurement

The re-run became a plan of its own, ten hurdle scenes plus a flat floor, a glare room and a cluttered house. It started on December 5, 2026.

On December 6 I stopped it early. No engine had beaten MuJoCo so far, and most failures came from our own judging code rather than from the engines. Drake and Genesis also ran far slower than MuJoCo.

Scenes that had not finished were recorded as not measured, not as failed. I picked MuJoCo for now, with Drake as the runner-up.

On December 6 and 7 we fixed that judging code and re-ran the affected scenes on MuJoCo alone.

One warning came before any of that. Built from the maker's design drawings, the simulated Rover high-centered on a rigid 6 mm edge in both MuJoCo and Drake. That was a modeled edge, separate from the doormat.

Still, it sat badly with the real Rover crossing its doormat lip 7 times out of 7 at about 0.3 m/s. So no edge result, in any engine, counts as evidence until the weight on each axle (the per-axle loads) is measured on the real Rover.

## What it led to

The list gave us ten scenes with pass marks written first. It also reopened a contest that had seemed settled.

It left a sharper question. Some engines went out on tests that missed what the real Rover does, so we needed to know whether the contest's other pass marks were right. The next entry, [Did our physics tests reward what the real Rover does?](../../notebook/bake-off-bars-realism-check/), holds each pass mark up against the Rover's own logs.

<aside class="under-hood" aria-label="Under the hood">

<p class="uh-title">Under the hood</p>

For readers who build these systems.

- Engines, as pinned for the re-run: MuJoCo 4.1.0, Drake 1.58.0, Genesis 1.5.0 (with torch 2.15.0) and Chrono through pychrono 10.0.0.
- Contact, as the re-run planned it: Drake with both point and hydroelastic contact, Chrono with both NSC and SMC, and the faster setting that stays stable and repeatable counts. Every driven wheel is a velocity servo the engine integrates, never a torque computed in Python between steps.
- The simulated Rover: Waveshare's own URDF and STL meshes, with collision shapes measured from the CAD. From the CAD: six 80 mm wheels, a 174.5 mm track, the lidar 120 mm up. In the model all six wheel bottoms sit within 0.1 mm of one plane, and in MuJoCo and Drake it high-centers on its free middle wheels at a rigid 6 mm edge.
- Scenes: ten hurdle scenes plus a flat floor, a glare room and a cluttered house. Each runs at 0.03, 0.1, 0.2 and 0.3 m/s, square on and at 30 degrees, five seeds a point, in three phases (approach with every sensor on, forced contact, 0.3 m of reverse). Measured: hold speed, pitch, roll, slip, wedging, the real-time factor with the lidar at 10 Hz.
- Pass marks: frozen on December 4, 2026, before any scene ran. The first contest's thresholds were judgment calls. A judged mark here comes from a real-Rover record and must be met at some point of a plausible parameter range; everything else is recorded only. Real-Rover evidence: short bring-up drives from November 27 to December 2, 2026, such as the doormat-lip survey and the 4.81-degree pitch at a carpet edge.
- Records and code on GitHub: the [simulated Rover from its CAD](https://github.com/eldolor/physical-ai-rover/tree/main/evaluations/rover-cad-sim), the [re-run's harness and engine setups](https://github.com/eldolor/physical-ai-rover/tree/main/evaluations/engine-reeval-3332) and the [first contest](https://github.com/eldolor/physical-ai-rover/tree/main/evaluations/mujoco-3329).

</aside>

The records behind these numbers are in the notebook entry, [What can stop a small robot on a house floor?](../../notebook/fifty-household-hurdles/).

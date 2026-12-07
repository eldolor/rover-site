---
title: "Which physics engine should the Rover practise in?"
description: "MuJoCo, with Drake as runner-up: why a robot needs a physics engine, how the contest was decided, and the two loops that carry simulator practice to the real Rover."
date: 2026-12-06
tags: [simulator, physics, mujoco, sim-to-real]
sourceArtifact: "c3b49214-f77f-4b5c-9a6f-00700f6128b1"
---

The simulator the Rover's code has grown up in moves the robot exactly as it is told. Ask for 0.3 m/s and it goes exactly 0.3 m/s, on any floor. It has no weight, no grip and no height. A rug edge, a wheel slipping on shag carpet, a balance board that rocks when pushed: none of these exist in it. Each is faked with a hand-written rule and a guessed number, and several of those rules have already failed against the real Rover.

The Rover is in hand now, so the work has moved to what roboticists call sim-to-real: build the Rover's body in a physics simulator, make the code good there, then carry it to the real Rover and check the simulator against it.

That needs a physics engine, the part of a simulator that works out how things move when forces act on them. The answer is MuJoCo, with Drake as runner-up. MuJoCo was the only engine to pass every pass mark in a head-to-head contest, and in a wider comparison across household scenes it was the fastest, the most stable and the best at simulating the Rover's sensors.

## Practice is cheap in a simulator, and the floor is where it is needed

Pilots train in flight simulators because mistakes are cheap there. A crash costs a restart, not an aircraft. For us it costs a few seconds of computer time, not a damaged Rover or a lost test day.

What we most need to practise is contact: what happens where wheels meet the world. The Rover is a skid-steer robot. It has six wheels and no steering, and turns by driving one side faster than the other, so its wheels scrub, sliding sideways, on every turn. Whether it goes where it was told depends on friction, the grip between tyre and floor. In a home that decides four things we care about:

* **Rug and mat edges** a few millimetres high: does the Rover climb a 6 or 12 mm lip, or sit with its wheels spinning?
* **Soft floors** like shag carpet, where the wheels sink in and slip, so the Rover moves less than its wheels turned.
* **Braking on slippery hardwood,** where the Rover slides further before it stops, and the safety code must start braking early enough.
* **Things that move,** like a balance board whose deck rocks and rises when pushed while its base stays below where the lidar (the spinning laser on top that measures distance) can see.

<div class="clips">
<figure><video src="../../media/mujoco-edge.mp4" poster="../../media/mujoco-edge.jpg" controls muted playsinline preload="none"></video><figcaption>A 12 mm hard edge, like a mat lip.</figcaption></figure>
<figure><video src="../../media/mujoco-board.mp4" poster="../../media/mujoco-board.jpg" controls muted playsinline preload="none"></video><figcaption>A balance board with a sloped edge.</figcaption></figure>
<figure><video src="../../media/mujoco-chair-legs.mp4" poster="../../media/mujoco-chair-legs.jpg" controls muted playsinline preload="none"></video><figcaption>Four chair legs, where a robot can get wedged.</figcaption></figure>
</div>

*The Rover's model, built from the maker's design drawings, on scripted test drives in MuJoCo. These are physics simulations, not the real Rover and not searches.*

## Every engine failed the first round

We started with ten engines and five practical gates: it runs on an ordinary computer, it can be driven from Python, it installs with one command, it has an open licence, and it has had a release in the past year. Four went through: MuJoCo, Drake, Genesis and Chrono, all free and widely used in robotics research.

Those four met a simple stand-in Rover, a box on six wheels, in four small scenes: a flat floor, a 12 mm lip, a patch of shag and the balance board. Because there was no real Rover data yet, the contest asked whether each engine's physics responds the right way, not whether it is accurate. Nine pass marks were written down before anything ran.

In the first round each engine was set up the way its own documentation recommends, and every one broke at least two pass marks. MuJoCo's default way of shaping friction locked the board's deck against the Rover, so the two slid along as one block. Drake ran at only about half of real time. Genesis's speed controller added phantom weight to each wheel, so it braked in 70 mm whatever the floor. Chrono needed such a tiny time step that it ran at under a third of real time.

## A better friction setting put MuJoCo through

With nobody left standing, a second round took the two engines fast enough to matter, MuJoCo and Genesis. The pass marks stayed the same. Each engine could use only settings its documentation offers, and those were written down before the run.

For MuJoCo the key change was the friction cone. Real friction can push in any direction along the floor, up to a limit that forms a circle. MuJoCo normally approximates that circle with a pyramid, which is fast. For a skid-steer robot pushing a board at a slight angle, that shortcut was what locked the two together. Switching to the exact shape, and making friction firmer, fixed it.

| MuJoCo | Round 1 | Round 2 |
|---|---|---|
| Speed (times faster than real time) | 113× | 32× |
| Board's deck rise when pushed | ≤ 5.2 mm | 16–19 mm |
| Deepest contact (how far surfaces sank into each other) | 2.08 mm | 1.98 mm |

MuJoCo became about three and a half times slower, still six times faster than its pass mark, and passed everything. Genesis went out: its board rose too little in half the pushes, it ran at 3.25 times real time against a bar of five, and its lidar scan was too slow.

Two caveats travelled with the win. The deepest contact sat at 1.98 mm against a 2 mm limit, a margin of 1 percent. And MuJoCo turned only 10 to 23 degrees of a commanded 90, the least of the four. The realism check in the previous entry later showed both that the turn came from a guessed motor and that some of the contest's tests did not match the real Rover.

## The household comparison could not rank anyone

The next contest was wider: the Rover's real shape, built from the maker's design drawings, in household scenes from our list of fifty hurdles, with every sensor on. The real shape is 245 by 230 by 121 mm and 3.92 kg, on six 80 mm wheels, with the outer four driven and the middle pair free.

It did not rank the engines. Almost every failure, on every engine, came from the same two checks in the shared scoring code, the judge: one for how far things sink into each other, one for recovering after contact. A failure caused by the judge rather than by the engine is a judge artefact, and on MuJoCo's braking scene a separate probe proved exactly that. Because the same faulty checks failed every engine alike, the table could not tell their physics apart. The rule we had written down says a harness fault is fixed and re-run, never counted against an engine, so the sweep stopped there and MuJoCo's contest result stands.

On what it could measure, MuJoCo was again the fastest, the most stable and the one whose simulated sensors worked best. Drake is the runner-up. Chrono got only as far as its setup checks, which it failed.

The real shape also brought a surprise. The drawings put all six wheel bottoms in one plane and the centre of mass just behind the middle axle. So at a hard 6 mm edge the simulated Rover balanced on its free middle wheels like a seesaw while its driven wheels spun, in MuJoCo and in Drake. The real Rover had crossed a mat lip 7 times out of 7. Until the load on each axle is measured on the real Rover, no edge result in any engine counts as evidence.

## Two loops carry practice to the real Rover

The plan runs in two loops.

**The first loop improves the code.** Build a faithful copy of the Rover in MuJoCo, with every unmeasured value marked as a placeholder. Plug it in behind the same fixed set of questions and commands the real robot answers, so the brain, the safety code and the phone app drive it exactly as they will drive the real one. Build the hard scenes the old simulator cannot represent: rug edges of 3, 6, 12 and 20 mm, shag, a step below the lidar's view, the board, braking on a slippery floor. Run the real code through them hundreds of times, each run fixed by a seed so any failure can be replayed exactly. Fix what goes wrong, prove the fix with pass marks written beforehand, and lock it in with an automated test. Fixes already waiting include braking earlier, going slower near obstacles, rug crossings, a tilt guard, and trusting the lidar when reversing.

**The second loop keeps the simulator honest.** Write down what the simulator predicts before the real Rover is tested, so it cannot be quietly adjusted to match afterwards. Run the real Rover on the same edges, floors and speeds. Tune the simulator on half of those runs and judge it on the other half, which the tuning never saw. Each situation ends marked "trusted" or "flagged: the simulator is wrong here". We tightened the plan so that a real run measured without a prediction written first can be used for tuning, never for judging.

An early warning already came from the first loop. The prototype simulated Rover turned much less than commanded on a plain floor. The fitted wheel-slip factor was about 4, against an agreed limit of 3, and only 12 of 50 trial runs ended within 2 cm and 2 degrees of where they should. These are prototype numbers, not a recorded result. Either the simulator's slip model is off, or the real Rover also turns less than the code assumes. Only measurements on the Rover can say which, and either answer is useful.

| Part | State |
|---|---|
| The Rover's body drives a test house on a scripted route | in progress |
| Plugged in where the code expects a robot | next |
| Fixing the judge, then re-running MuJoCo's affected scenes | starting |
| Hard scenes and their written predictions | after the first drive |
| The same situations measured on the real Rover | after the predictions |

## What it led to

MuJoCo is now the body the Rover's code practises against, and the work moves towards the real robot. Since late November the real Rover has been running autonomous surveys and missions in a real home, and its results are still being gathered. What comes next is the second loop on the real Rover: the same edges, floors and speeds, measured and compared with predictions written beforehand. After that comes the step this whole notebook has been building towards: the real Rover's searches in a real home, measured, where we will find out how much of what it learned in simulation carries over.

<details class="notes">
<summary>Full technical notes, as recorded</summary>

*The simulator, sim to real. Every result on this page comes from physics simulators; the real Rover has not yet been measured on these situations.*

We have the Rover. The work now is the sim-to-real transition: build the Rover's body in a physics simulator, make the code good there, then carry it to the real Rover and check the simulator against it. MuJoCo is the physics engine for that simulator. This page explains what that means, why MuJoCo, and how practice in simulation makes the real Rover safer and better.

**Status:** Engine: MuJoCo. Runner-up: Drake. Building: the Rover's body in MuJoCo. Then: the same situations on the Rover.

The first four sections are in plain words. Every technical term is explained the first time it appears and again in the glossary at the end. The detail sections after them carry the exact numbers.

## 1. A physics engine lets the Rover practise before it touches a real floor

A **simulator** is a program that pretends to be the robot and the house around it. The robot's real code drives it exactly as it will drive the real car, and we watch what happens.

Pilots train in flight simulators for the same reason: mistakes are cheap there. A crash costs a restart, not an aircraft. For us it costs a few seconds of computer time, not a damaged Rover or a lost test day.

A **physics engine** is the part of a simulator that works out how things move when forces act on them: weight, grip, bumps and bounces. The engines compared here (MuJoCo, Drake, Genesis, Chrono) are free libraries used widely in robotics research.

### "Contact physics": what happens where wheels meet the world

The Rover is a **skid-steer** robot: it has six wheels and no steering. It turns by driving one side faster than the other, so its wheels **scrub** (slide sideways) on every turn. Whether it goes where it was told depends on **friction**, the grip between tyre and floor. Contact physics is the maths of that touching. In a home it decides:

- **Rugs and mat edges: a lip of a few millimetres.** Does the Rover climb a 6 or 12 mm rug edge, or get stuck with its wheels spinning?
- **Soft floors: shag carpet.** The wheels sink in and slip, so the Rover moves less than its wheels turned.
- **Braking: slippery hardwood.** On a smooth floor it slides further before it stops. The safety code must start braking early enough.
- **Things that move: the balance board.** Its deck rocks and rises when pushed, while its base stays below where the lidar can see.

**Why today's simulator cannot show any of this.** The current one is a **grid simulator**: it divides the house into small squares and moves the Rover exactly as commanded. It is **kinematic**: tell it 0.3 m/s and it goes exactly 0.3 m/s, on any floor. It has no weight, no grip and no height, so a rug edge, a slip or a rocking board simply do not exist in it. Today each of these is faked with a hand-written rule and a guessed number, and several of those rules have already failed against the real Rover.

## 2. The decision: MuJoCo is the engine; Drake is the runner-up

MuJoCo is the only engine that passed every bar of the head-to-head bake-off. In the larger household comparison, where engines could be told apart, it was the fastest, the most stable and the best at simulating the Rover's sensors.

1. **Screen: the long list.** Ten engines checked against five practical gates (runs on a normal computer, drives from Python, open licence...). Four went through.
2. **Bake-off: four engines, one simple Rover.** MuJoCo, Chrono, Drake and Genesis on a flat floor, a 12 mm lip, a shag patch and the balance board.
3. **Result: only MuJoCo passes.** Set up as each engine's documentation suggests, all four fail something. With its better friction settings, MuJoCo passes every bar; nobody else does.
4. **Household sweep: inconclusive on physics.** The real Rover's shape in many household scenes. Its fails come from the scoring code, not the engines (below).

### The household sweep, scene by scene

Each row is a household situation built in every engine. A **judge** is the shared scoring code that watches every run and marks it pass or fail against **bars** (pass marks written down before anything is measured). A **judge artefact** is a fail caused by that scoring code itself, not by the engine's physics. Almost every red cell, on every engine, comes from the same two checks: the depth check ("nothing sinks into anything too far") and the recovery-physics check. Because the same faulty checks fail every engine alike, this table cannot rank engines on physics. That is why the sweep was not run further, and why MuJoCo's bake-off result stands.

| Scene | MuJoCo | Drake (point) | Drake (hydroelastic) | Genesis |
|---|---|---|---|---|
| H0 braking | fail (judge artefact, proven by a probe) | fail | not run | not run |
| H1 steps | not run | fail | not run | fail |
| H2 soft floors | fail | fail | not run | not run |
| H3 loose objects | not run | fail | not run | not run |
| H4 rollers | not run | fail | pass | fail |
| H5 cloth | not run | not run | not run | fail |
| H6 cables | not run | crashed | crashed | not run |
| H7 slippery | fail | fail | fail | fail |
| H8 under furniture | fail | fail | fail | fail |
| H9 drops | fail | fail | pass | fail |
| H10 moving pet | not run | fail | fail | fail |

Fails are mostly judge artefacts.

**Drake** ran in two forms: **point contact** (each touch is a single point) and **hydroelastic** contact (touching bodies as overlapping pressure fields, slower but smoother). **Chrono** got only as far as its setup checks, which it failed. On MuJoCo's braking scene (H0) a separate probe proved the fail was the judge's.

> **What the sweep does tell us.** On what it could measure, MuJoCo was the fastest, the most stable and the one whose simulated sensors worked best, matching the bake-off. Drake is the runner-up. The judge's faults are fixed as part of the MuJoCo work, and MuJoCo's affected scenes are then re-run.

## 3. How what we learn in MuJoCo makes the real Rover better

Two loops. The first uses the simulator to find and fix problems in the Rover's code. The second checks the simulator against the real Rover so we know which of its answers to believe.

[Diagram: two loops side by side. Loop 1, "improve the code", runs steps 1 to 6 and repeats for every fix. Loop 2, "keep the simulator honest", runs steps 7 to 10 and gets more accurate with every real run. Between them, the real Rover (same edges, floors and speeds, filmed and measured) feeds its data into loop 2, and a trusted simulator, with each situation marked "trusted" or "flagged", makes loop 1's results count.]

### The ten steps, one at a time

**Loop 1: improve the code**

1. **Build a faithful copy of the Rover in MuJoCo.** The real size, weight, six wheels, motors and sensors, taken from the maker's CAD files (the 3-D design drawings). Any number nobody has measured yet is marked as a **placeholder** so it cannot pass for a fact.
2. **Plug it in where the code expects a robot.** All the Rover's code talks to one **interface**, `RobotInterface`: a fixed list of questions and commands ("how far is the wall?", "drive forward"). The code never knows whether a real car or a simulation answers. MuJoCo goes into that slot, so the same brain, safety code and phone twin (the phone app that shows and drives the Rover) drive the MuJoCo Rover exactly as they drive the real one. It runs "in process": inside the robot server's own program, as today's simulated body does.
3. **Build the hard situations the grid simulator cannot represent:**
   - rug and mat edges of 3, 6, 12 and 20 mm;
   - shag carpet;
   - a step below the lidar's view (the **lidar** is the spinning laser on top that measures distances all around, in one flat slice);
   - the balance board that rocks;
   - braking on a slippery floor.
4. **Run the real code through them hundreds of times.** Each run starts from a **seed**, a number that fixes every random choice. The engine is **deterministic**: the same seed gives the same run to the last bit, so any failure can be replayed and studied. We look for where the code behaves badly, for example:
   - stuck on a 12 mm rug lip without the stall detector noticing;
   - stopping too late on hardwood, because braking takes longer than the safety code assumes;
   - climbing onto the balance board instead of treating it as an obstacle.
5. **Fix the code and prove the fix in the simulator.** Fixes already waiting:
   - **Braking:** slow down earlier, from the measured stopping distance.
   - **Speed by clearance:** go slower when obstacles are closer.
   - **Rug crossings:** their check does not yet pass on rug and carpet crossings.
   - **A tilt guard:** stop when the body tilts, as on the board.
   - **Trusting the lidar when reversing.**

   Each is re-run in the same scenes, with pass and fail bars written beforehand.
6. **Lock the fix in with a test.** The numbers become automated tests. A later change that breaks braking or rug crossing then fails the test suite at once, before it ever reaches the car.

**Loop 2: is the simulator telling the truth?**

7. **Write the simulator's predictions down first.** For example: "at 0.2 m/s the Rover crosses a 6 mm mat edge in 0.4 s and pitches 3 degrees" (an illustrative example, not a result). They are written before the real Rover is tested, so the simulator cannot be quietly adjusted to match afterwards.
8. **Test the real Rover on the same things.** Same edges, floors and speeds, filmed and measured on the Rover.
9. **Tune on some runs, judge on the rest.** Half the real runs are used to adjust MuJoCo's friction and stiffness. The other half, never seen by the tuning, test whether it can predict them. Each situation ends "trusted" or "flagged: the simulator is wrong here", and keeps that mark until new data changes it.
10. **Re-judge the earlier work on the trusted simulator.** Braking, rug crossings and the balance board are checked again, now on a simulator we know where to trust.

### Why this matures the Rover

- **Minutes, not damage.** Problems show up in minutes in simulation, not as a damaged Rover or a lost test day.
- **Hundreds of edges an hour.** A safety fix is checked on hundreds of rug edges in an hour, far more than any floor session.
- **Simulation first, the Rover to confirm.** The code is made good in simulation, where trying is cheap; runs on the Rover then confirm or correct it.
- **It compounds.** Every real run makes the simulator more accurate, which makes the next code change safer.

> **An early warning already.** The step 1 prototype shows the simulated Rover turning much less than commanded on a plain floor. The fitted wheel-slip factor is about 4, against an agreed limit of 3 (amendment 7, [below](#the-two-amendments)), and 12 of 50 trial runs ended within 2 cm and 2 degrees of where they should. These are prototype numbers, not yet a recorded result.
>
> Either the simulator's slip model is off, or the real Rover also turns less than the code assumes. Only measurements on the Rover can say which, and either answer is useful.

## 4. Where we are now

The first loop is under way in simulation; the second loop runs on the Rover once the first has something to test.

| Part | What it is | State |
|---|---|---|
| **First drive** (loop step 1) | The CAD Rover drives `scaled_house` on a scripted route. Checked at rest, on a straight-and-turn test, and that the same seed gives the same run. A video and a results page go into the admin console. | in progress |
| **Plugged in** (loop step 2) | `mode: mujoco` in the robot server: the robot test suite passes, the lidar agrees with the map, at least 2× real time, and the twin's D-pad drives it. | next |
| **Safety on real collisions** (loop step 2) | The safety sweep judged on MuJoCo's own collisions; one explore mission through the brain. | after plugged in |
| **Fix the judge** | Fix the household sweep's shared judge artefacts; re-run MuJoCo's affected scenes. | starting |
| **Hard scenes** (loop steps 3, 7) | The scenes (edges, shag, a corner, the balance board) and their written predictions. | after the first drive |
| **On the Rover** (loop steps 8–10) | Measure the Rover on the same situations; tune on part, judge on the rest; re-judge the earlier work. | after the predictions |

## What you can see in the console

Everything lands in the admin console's **Evaluations** tab. Every result and video goes there, and every new step uploads its own.

- **Coming next: the first drive.** The CAD Rover driving `scaled_house` on its scripted route, with its results page.
- **There now: `rover-cad-sim`.** The CAD Rover clips (MuJoCo driving, MuJoCo stalled on a rug, Drake), stills and a README.
- **There now: `mujoco-3329/videos`.** The bake-off's videos, with Drake's interactive 3-D replays.
- **Household sweep: `engine-reeval-3332/R1/`.** The sweep's results page, data, stills and videos.

## Details: the bake-off (A1)

The bake-off compared four engines on one simple, generic Rover (a box, 3.2 kg, six 40 mm wheels, four of them driven) in four small scenes. Because there was no Rover data yet, it asked whether each engine's physics **responds the right way**, not whether it is accurate.

### The four contenders, and the ideas you need

A0 screened ten engines through five gates: runs on a CPU, drives from Python in one process, installs with one command here, an open licence, a release in the past year. Isaac Sim, Webots, Gazebo and PyBullet each failed a gate.

- **MuJoCo 4.1** (DeepMind, pip): the robotics and reinforcement-learning standard. Soft contact constraints solved together, built for speed.
- **Drake 1.58** (Toyota Research, pip): built for accuracy. Hydroelastic contact, good for edges and the board.
- **Genesis 1.5** (pip + PyTorch): newest, GPU-first with a CPU backend, and soft materials.
- **Chrono 10** (conda): made for vehicles and soft soil, with ready vehicle templates.

**Contact.** Every engine lets surfaces overlap very slightly to work out how hard they push. That overlap is **interpenetration**; too much and a hard floor behaves like mud.

**Friction.** Sideways grip can reach friction × the weight on the wheel, no more. Engines shape that limit as a **pyramid** (fast, approximate) or a true **ellipse** (a "friction cone").

**Compliance.** Shag carpet is a soft contact, described by **rest sinkage**: how far the parked Rover sinks in, 2 to 15 mm.

**Time step.** An engine advances in slices of time, 0.1 to 10 ms here. **Real-time factor** is simulated seconds per real second: 32 means a 10 s drive computes in a third of a second.

**Determinism.** The same inputs must give an identical answer, so a failure found once can be replayed.

### The nine bars (K1 to K6), written before measuring

An engine failing stability, repeatability, physics response or the board was out. Speed or scan failures were out unless every engine failed them.

| Bar | Question | Pass mark |
|---|---|---|
| K1 | Fast enough? | 5× real time in the slowest scene |
| K2 | Stable? | Parked drift ≤ 1 mm; 40 of 40 drives with no blow-up and hard contact ≤ 2 mm |
| K3 | Repeatable? | 10 of 10 runs identical to the bit |
| K4a | Braking | Longer when faster, shorter when grippier |
| K4b | The 12 mm lip | Holds a slow Rover, lets a fast one over |
| K4c | Pivoting | Turns less than commanded, more so on grippy floors |
| K4d | Shag | Slip grows as the carpet gets softer |
| K5 | The board | Rocks or slides and its deck rises ≥ 5 mm; never a wall; 10 of 10 |
| K6 | Lidar | A 450-ray scan in ≤ 2 ms |

**Exact procedures**

- **Seeds:** each start within ±1 cm and ±2°; seed 0 is nominal. Every run settles 1 s before driving.
- **K1:** 10 s of simulation at 0.3 m/s in each of four scenes, rendering off; the slowest scene counts.
- **K2:** blow-up is a non-finite state, a speed over 5 m/s, or the chassis outside −5 cm to 1 m. The patch's designed sinkage is not counted as interpenetration.
- **K3:** the lip scene, 2 m then a 2 s pivot, the full state hashed every 0.1 s, in 10 fresh processes.
- **K4:** sweeps over friction 0.3–1.0, speed 0.05–0.5 m/s and sinkage 2–15 mm. Monotone within 0.5 mm, 0.5° or 0.005, and the ends must differ.
- **K5:** 8 s at 0.2 m/s from 0.32 m short of the board; a pass is a tilt ≥ 2° or a move ≥ 10 mm, plus the highest deck corner up ≥ 5 mm.
- **K6:** median over 100 poses in `scaled_house`; also checked against an exact answer so a fast wrong scan shows.

**Where the bars came from**

Every bar was written before measuring, but most are **judgement**: no Rover data existed to derive them from. K1's 5× was a guessed margin over the later target of 2× real time with every sensor on. K2's 1 and 2 mm are choices, not physical limits. K3 is inherited: the finished simulator must replay any failure. K4 judges direction only, because accuracy needs the real Rover. K5's thresholds are judgement. K6's 2 ms had no reason written down at the time.

**Did the guessed numbers decide anything?** No. Drake and Chrono missed K1 by 9× and 17×, so a bar of 2 would have failed them too. The only engine 5× rejected that 2× would have passed is Genesis in round 2 (3.25×), already out on the board (5 of 10).

### Bake-off round 1: every engine broke at least two bars

Each engine set up the way its own documentation recommends.

| Bar | MuJoCo (2 ms step) | Drake (1 ms) | Genesis (10 ms) | Chrono (0.1 ms) |
|---|---|---|---|---|
| K1 speed ≥ 5× | pass: 113× | fail: 0.56× | pass: 29× | fail: 0.29× |
| K2 stable 40/40 | fail: 39/40 (board 2.08 mm) | fail: 39/40 (board 3.29 mm) | fail: 20/40 (4.31 mm) | fail: 33/40 (patch 4.42 mm) |
| K3 repeatable | pass: 10/10 | pass: 10/10 | pass: 10/10 | pass: 10/10 |
| K4a braking | fail: out of order by 3.8 mm | pass | fail: same at all μ (70 mm) | pass |
| K4b lip | pass | pass | pass | pass |
| K4c pivot | pass: 24→10° | pass: 42→41° | fail: flat (32–34°) | pass: 38→26° |
| K4d shag slip | pass: 0.02→0.14 | fail: none | pass: 0.03→0.20 | fail: none |
| K5 board 10/10 | fail: 2/10 (+3–5 mm) | fail: 9/10 | pass: 10/10 (+17–27 mm) | pass: 10/10 (+10–13 mm) |
| K6 scan ≤ 2 ms | pass: 0.14 ms | pass: 1.37 ms | fail: 2.06 ms | pass: 1.29 ms |
| **Verdict** | Out | Out | Out | Out |

- **MuJoCo:** the default pyramid cone locked the deck against the Rover; the deck rose under 5 mm in 8 of 10 pushes. Braking order broke by up to 3.8 mm.
- **Drake:** hydroelastic contact ran at 0.56× real time on this CPU. Its softness acts only straight down, so the shag patch gave no slip.
- **Genesis:** its speed controller adds phantom inertia to each wheel, so braking was 70 mm at every friction. The 10 ms step let impacts sink 4 mm.
- **Chrono:** the motor law forced a 0.1 ms step: 0.29× real time. Like Drake, no slip on the patch.

With nobody left, a second round tested the two engines fast enough to matter, MuJoCo and Genesis, with the bars unchanged and only settings their documentation offers.

### Bake-off round 2: MuJoCo passes every bar

MuJoCo: elliptic cone, `impratio` 10, 1 ms step. Genesis: 1 ms step. Both written down before the run.

| Bar | MuJoCo (elliptic, 1 ms) | Genesis (1 ms) |
|---|---|---|
| K1 speed ≥ 5× | pass: 32× | fail: 3.25× |
| K2 stable 40/40 | pass: 40/40 (deepest 1.98 mm) | pass: 40/40 (1.02 mm) |
| K3 repeatable | pass: 10/10 | pass: 10/10 |
| K4a braking | pass: 67→21 mm (μ 0.3→1.0) | pass: 44→20 mm |
| K4b lip | pass | pass |
| K4c pivot | pass: 23→10° | pass: 33→29° |
| K4d shag slip | pass: 0.02→0.18 | pass: 0.03→0.17 |
| K5 board 10/10 | pass: 10/10 (+16–19 mm) | fail: 5/10 (+4–7 mm) |
| K6 scan ≤ 2 ms | pass: 0.14 ms | fail: 2.27 ms |
| **Verdict** | Chosen | Out |

**What the change bought, and what it cost (MuJoCo)**

| Measure | Round 1 | Round 2 |
|---|---|---|
| Speed | 113× | 32× |
| Board rise | ≤ 5.2 mm | 16–19 mm |
| Deepest contact | 2.08 mm | 1.98 mm |

MuJoCo became about 3.5 times slower, from 113× to 32× real time, still six times the bar. In exchange, braking orders correctly (67 mm at friction 0.3, 21 mm at 1.0, from 0.5 m/s), the board's deck rises 16 to 19 mm in every push, and every drive stays under 2 mm of hard contact. Genesis went out: its board rose under 5 mm in half the pushes, it ran at 3.25× real time, and its scan took 2.27 ms.

**Why the friction cone mattered.** Coulomb's law lets friction point any way along the floor, up to a circle of radius μN. MuJoCo's default pyramid approximates that circle; for a skid-steer Rover pushing a board at a slight angle, the error locked the deck against the Rover so the two slid as one block. The elliptic cone solves the true circle, and `impratio` 10 enforces friction ten times more firmly than contact softness.

### Watch the bake-off side by side

[The page embeds 12 videos, all filmed from the same fixed camera, with stills taken at the same moment: 5 s into the board push, 2.2 s into the lip. Their captions follow.]

**The balance board, pushed at 0.2 m/s**

| Run | K5 | What happens |
|---|---|---|
| MuJoCo, round 1 | failed | The Rover parks against the deck; the board barely moves. Deck up 3–5 mm: 2 of 10. |
| MuJoCo, round 2 | passed | The deck tips and the board is carried ahead of the Rover. Deck up 16–19 mm: 10 of 10. |
| Genesis, round 1 | passed | The board is driven off across the floor, rocking. 10 of 10, but braking and impacts failed. |
| Genesis, round 2 | failed | Looks much like round 1, but the deck rises only 4–7 mm: 5 of 10. |
| Drake | failed | The Rover presses into the deck and tilts it 7°; one push in ten did not. Too slow regardless. |
| Chrono | passed | The board is pushed away along the floor. 10 of 10, but 17× too slow. |

**The 12 mm lip**

Every engine agrees here: held at 0.3 m/s or slower, over at 0.5. All six runs (MuJoCo rounds 1 and 2, Genesis rounds 1 and 2, Drake, Chrono) passed K4b: over at 0.5 m/s.

### Caveats carried into the design

- **A 1 % margin:** the deepest board contact is 1.98 mm against a 2 mm bar. A heavier Rover or stiffer board after measurement may cross it; the time step can halve if so.
- **The pivot:** MuJoCo turned 10 to 23 of a commanded 90 degrees, the least of the four engines. Whether that is right is judged against the real Rover. Under pure Coulomb friction, how far a skid-steer pivot falls short may depend on the wheel layout rather than on friction, so the K4c bar itself may not be real physics.
- **Placeholders:** masses, friction and softness are guesses until they are measured on the Rover (3.329.D).
- **Seen early:** the elliptic cone's effect showed up in a harness check before round 2; round 2's settings were still fixed before its run.

## Details: the CAD Rover and the household sweep (3.332)

The household sweep widened the test: fifty household hurdles rather than one board, on the Rover's real shape, with every sensor on. Its first round (R1) is the table in section 2.

### The Rover from Waveshare's CAD

Built from Waveshare's own URDF and STL meshes (`waveshareteam/ugv_ws` at `2680d2d`, Apache-2.0), with collision shapes measured from them.

| Measure | A1's box | The CAD Rover |
|---|---|---|
| Shell | a box | 245 × 230 × 121 mm |
| Mass | 3.2 kg | 3.92 kg in the CAD; 4.02 kg in the model (each free middle wheel adds 0.05 kg the CAD chassis already holds) |
| Wheels | six, 40 mm radius, track 172 mm, four driven | six, 80 mm diameter, at x 0 and ±85.5 mm, track 174.5 mm; outer four driven, middle pair free |
| Belly clearance | 25 mm | 23.4 mm under the centre, 37.6 mm at the sloped nose and tail |
| Lidar | 12 cm | (39.8, 0, 120) mm |
| Cameras | – | OAK-D at x 65.3 mm, 102 mm up; pan-tilt about 210 mm up, tilt −30 to +90° |

[Two stills, both in simulation. MuJoCo, the stall clip: reversing onto the 6 mm rug, speed 0.00 m/s, resting on its middle wheels. Drake, the same script: stuck going forward, middle wheels on the rug edge, driven wheels spinning unloaded.]

**The seesaw at a 6 mm edge, in both engines.** The CAD puts all six wheel bottoms within 0.1 mm of one plane and the centre of mass 0.5 mm behind the middle axle, so a rigid model balances on its free middle wheels while the driven wheels spin. Drake stalled with point contact, with hydroelastic tyres at 0.5–5 MPa and with a compliant rug. The real Rover crossed a mat lip 7 of 7 at about 0.3 m/s (3.230). So edge results are not evidence in any engine until the Rover's per-axle loads are measured; until then the sweeps vary mass (3.9–4.4 kg), centre of mass (±2 cm) and edge softness.

### 3.332's decision rule

An engine is out only for a defect that fitting to the Rover cannot fix later:

- it fails H12 (stable and repeatable);
- it misses a judged bar at every plausible point of the parameter range, or has no such point;
- it cannot produce the sensors, the camera view, the bump signals, the faults, the glare or the wheel torque at all;
- it fails E4 (2× real time with every sensor on), unless every engine fails it.

A failure shown to be a harness artefact is fixed and re-run, never counted against the engine. That rule is why R1's table cannot rank anyone, and why step 3.329.J fixes the judge.

### The explore goal network on contact physics (R4)

Explore picks its next goal with a small learned network (`explore_goal_policy: rooms`, the default). On 588 test houses in the simulator it cut the median number of goals by 14 % (R) and 22 % (U), with finds within 1 %. It was trained on the grid simulator, where moves never stall, slip or wedge. R4a runs it in a handful of houses on the contact body and compares goals, time and finds, with the rule policy as a control; R4b retrains only if R4a shows a loss beyond its bar.

## The two amendments

An amendment is a change to a bar or a plan, written down before the run it affects, and checked by a second opinion.

### Amendment 7: B2 judges the Rover against its own wheels

**The problem.** B2 asked that 50 open-loop drives (straights, arcs, pivots, stops) end within 2 cm and 2 degrees of today's simulator, which turns exactly as commanded. A skid-steer body scrubs on every turn, and its motor lags on every start and stop, so B2 as written would fail because the physics is right.

**The change.** The reference becomes the Rover's own wheels: where their rotations say it went (its **odometry**), using one effective track width, `track_scrub` × 0.172 m. The factor is fitted once on a pivot that is not one of the 50, then frozen. It must be at least 1.0; a fitted value above 3 (under about 30 degrees turned per 90 commanded) is reported as a finding, not passed quietly. That is the early warning in section 3: the prototype fitted about 4.

If one factor cannot cover arcs and pivots both, B2 fails and is recorded failed, with the arc radii where it fails.

### Amendment 8: predictions before the real runs

**The problem.** C4 asks that the simulator's prediction tables be committed before the Rover is measured. The plan's step order would have let D (the Rover runs) start before C (the predictions) existed.

**The change.** D now needs C. "Predicted" means the prediction table's commit comes before the first real run for that condition. A condition measured without a committed table is recorded as unpredicted: usable for tuning, never for judging.

## Glossary

| Word | Meaning |
|---|---|
| Simulator | A program that pretends to be the robot and its surroundings, so real code can be tested without the real car. |
| Physics engine | The part of a simulator that computes motion from forces: weight, grip, contact. |
| Contact physics | How touching things push and grip each other: wheels on floors, the Rover against a board. |
| Grid simulator | Today's simulator: the house as a grid of squares, the Rover moved exactly as commanded. |
| Kinematic | Motion as commanded, with no forces. |
| Skid steer | Turning by driving one side faster than the other, with no steering wheels. |
| Scrub | The sideways sliding of a skid-steer's wheels during a turn; it makes the Rover turn less than commanded. |
| Friction | The grip between two surfaces. Higher friction: shorter braking, harder turning. |
| Friction cone | How an engine shapes the limit on grip: a pyramid (fast, approximate) or an ellipse (exact). |
| impratio | MuJoCo's ratio of friction stiffness to contact stiffness; higher means less unwanted sliding. |
| Point / hydroelastic | Two Drake contact models: touches as single points, or as overlapping pressure fields (smoother, slower). |
| Rest sinkage | How far the parked Rover sinks into a soft floor; our measure of carpet softness. |
| Seed | A number that fixes every random choice in a run. |
| Deterministic | Same seed, same run, to the last bit, so any failure can be replayed. |
| Real-time factor | Simulated time divided by wall-clock time. 2× means a minute of driving computes in 30 s. |
| Lidar | The spinning laser on the Rover (a D500) that measures distance all around in one flat slice; things below that slice are invisible to it. |
| Odometry | Where the Rover thinks it went, counted from its wheel rotations. |
| Interface / RobotInterface | The fixed set of questions and commands all the code uses to talk to a robot, real or simulated. Swapping what sits behind it is a config change. |
| In process | Running inside the robot server's own program, not as a separate one. |
| CAD | The maker's 3-D design files for the Rover. |
| Placeholder | A value in the model nobody has measured yet, marked so it is never mistaken for a fact. |
| Bar / criterion | A pass mark written down before measuring, so the result is a test, not a description. |
| Judge | The shared scoring code that marks each simulated run pass or fail. |
| Judge artefact | A fail caused by the judge's own code, not by the engine's physics. |
| Twin | The phone app that shows the Rover and drives it with a D-pad. |

## Sources

Every model value is a placeholder until it is measured on the Rover.

- The plan: `docs/plans/ros-alignment/3.329-mujoco-contact-body.md` (A0, A1, amendments 1–8, steps B-1 to F and J)
- A1's results: `evaluations/mujoco-3329/engines/RESULTS.md`, raw numbers in `results/` and `results/round2/`
- The re-evaluation: `docs/plans/ros-alignment/3.332-engine-reeval.md`; the CAD Rover: `evaluations/rover-cad-sim/README.md`
- Companions: Bake-off Bars, Realism Check; Fifty Household Hurdles
- Series: Teaching a Car to Look; Perception on the Car

</details>

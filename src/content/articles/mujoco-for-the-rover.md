---
title: "Which physics engine should the Rover practice in?"
description: "MuJoCo, with Drake as runner-up: why a robot needs a physics engine, how a contest in the simulator decided it, and the two loops that carry practice to the real Rover."
date: 2026-12-06
tldr:
  - "In December 2026 we chose MuJoCo as the physics engine for the Rover's simulator, with Drake as runner-up, after ten engines were screened and four went into a contest."
  - "Set up as their own documentation recommends, all four engines broke pass marks, and with an exact friction setting MuJoCo passed all nine at 32 times real time against a bar of five."
  - "A wider household comparison could rank no engine, because two checks in the shared scoring code failed every engine alike, so MuJoCo's contest result stands."
  - "Every contest result is from the simulator, and the first real Rover measurements, on hardwood on December 6 and 7, showed it turning about 41 to 43 degrees for every 90 commanded, which tunes the simulator and does not yet judge it."
---

In December 2026, the simulator the Rover's code had grown up in moved the robot exactly as it was told. Ask for 0.3 m/s and it went exactly 0.3 m/s, on any floor. It was weightless, gripless and flat.

It left out rug edges, wheels slipping on shag carpet and a balance board that rocks when pushed. Each was faked with a hand-written rule and a guessed number, and several of those rules had already failed against the real Rover.

The Rover is in hand now, so the work has moved to what roboticists call sim-to-real. We build the Rover's body in a physics simulator and make the code good there. Then we carry it to the real Rover and check the simulator against it.

That needs a physics engine, the part of a simulator that works out how things move when forces act on them. The answer is MuJoCo, with Drake as runner-up. MuJoCo was the only engine to pass every pass mark in a head-to-head contest, and in a wider comparison across household scenes it led on speed, stability and simulated sensors.

Every contest result here comes from physics simulators. The few real Rover numbers are labeled where they appear.

## Practice is cheap in a simulator, and the floor is where it is needed

Pilots train in flight simulators because mistakes are cheap there. A crash costs a restart instead of an aircraft. For us it costs seconds of computer time instead of a damaged Rover.

What we most need to practice is contact, where wheels meet the world. The Rover is a skid-steer robot. It has six wheels and no steering, and turns by driving one side faster than the other, so its wheels scrub, sliding sideways, on every turn.

Whether it goes where it was told depends on friction, the grip between tire and floor. In a home that decides four things we care about.

* Rug and mat edges a few millimeters high. Does the Rover climb a 6 or 12 mm lip, or sit with its wheels spinning?
* Soft floors like shag carpet, where the wheels sink in and slip, so the Rover moves less than its wheels turned.
* Braking on slippery hardwood, where the Rover slides farther before it stops, and the safety code must start braking early enough.
* Things that move, like a balance board whose deck rocks and rises when pushed while its base stays below where the lidar (the spinning laser on top that measures distance) can see.

<div class="clips">
<figure><video src="../../media/mujoco-edge.mp4" poster="../../media/mujoco-edge.jpg" controls muted playsinline preload="none"></video><figcaption>A 12 mm hard edge, like a mat lip.</figcaption></figure>
<figure><video src="../../media/mujoco-board.mp4" poster="../../media/mujoco-board.jpg" controls muted playsinline preload="none"></video><figcaption>A balance board with a sloped edge.</figcaption></figure>
<figure><video src="../../media/mujoco-chair-legs.mp4" poster="../../media/mujoco-chair-legs.jpg" controls muted playsinline preload="none"></video><figcaption>Four chair legs, where a robot can get wedged.</figcaption></figure>
</div>

*The Rover's model, built from the maker's design drawings, on scripted test drives in MuJoCo. These are physics simulations of scripted drives, separate from the real Rover and from searches.*

## Every engine failed the first round

We started with ten engines and five practical gates, among them an open license, a one-command install and a release in the past year. Four went through. They were MuJoCo, Drake, Genesis and Chrono, all free and widely used in robotics research.

Those four met a simple stand-in Rover, a box on six wheels, in four small scenes. There was a flat floor, a 12 mm lip, a patch of shag and the balance board.

Because there was no real Rover data yet, the contest asked whether each engine's physics responds the right way. Accuracy had to wait. Nine pass marks were written down before anything ran.

In the first round each engine was set up the way its own documentation recommends, and every one broke at least two pass marks.

* MuJoCo's default way of shaping friction locked the board's deck against the Rover, so the two slid along as one block.
* Drake ran at only about half of real time.
* Genesis's speed controller added phantom weight (inertia) to each wheel, so it braked in 70 mm whatever the floor.
* Chrono needed such a tiny time step that it ran at under a third of real time.

## A better friction setting put MuJoCo through

All four engines broke pass marks in round one, so a second round took the two fast enough to matter, MuJoCo and Genesis. The pass marks stayed the same. Each engine could use only documented settings, written down before the run.

For MuJoCo the key change was the friction cone. Real friction can push in any direction along the floor, up to a limit that forms a circle. MuJoCo normally approximates that circle with a pyramid, which is fast.

For a skid-steer robot pushing a board at a slight angle, that shortcut was what locked the two together. Switching to the exact shape (the elliptic cone), and making friction firmer, fixed it.

The table shows what the change bought and what it cost. Speed is how many times faster than real time the simulation ran (the real-time factor). Deepest contact is how far surfaces sank into each other (interpenetration).

| MuJoCo | Round 1 | Round 2 |
|---|---|---|
| Speed | 113× | 32× |
| Board's deck rise | ≤ 5.2 mm | 16–19 mm |
| Deepest contact | 2.08 mm | 1.98 mm |

MuJoCo became about three and a half times slower. At 32 times real time it was still six times faster than its pass mark of five, and it passed all nine.

Genesis went out. Its board rose too little in half the pushes, it ran at 3.25 times real time against a bar of five, and its lidar scan was too slow.

Two caveats traveled with the win. The deepest contact sat at 1.98 mm against a 2 mm limit, a margin of 1 percent. And MuJoCo turned only 10 to 23 degrees of a commanded 90, the least of the four.

The realism check in [Did our physics tests reward what the real Rover does?](../../notebook/bake-off-bars-realism-check/) later traced the turn to a guessed motor, and found tests that missed what the real Rover does.

## The household comparison ranked nobody

The next contest was wider. It used the Rover's real shape from the maker's design drawings (its CAD files), in household scenes from our list of fifty hurdles, with every sensor on.

That shape has six 80 mm wheels, the outer four driven. The drawings say 3.92 kg, but in early December the real Rover weighed about 2.9 kg.

It left the engines unranked. Almost every failure, on every engine, came from two checks in the shared scoring code, the judge. One checks how far things sink into each other, and one checks recovery after contact.

A failure caused by the judge instead of the engine is a judge artifact. A separate probe on MuJoCo's braking scene proved one. Failing every engine alike, those checks could not tell their physics apart.

Our written rule says a harness fault is fixed and re-run, never counted against an engine. So the sweep stopped there, and MuJoCo's contest result stands.

On what it could measure, MuJoCo was again the fastest, the most stable and the best at simulated sensors. Drake is the runner-up. Chrono failed its setup checks.

## The real shape balanced like a seesaw at an edge

The real shape also brought a surprise. All six wheel bottoms sit in one plane, and the center of mass sits just behind the middle axle.

At a hard 6 mm edge the simulated Rover balanced on its free middle wheels, like a seesaw, while its driven wheels spun. It happened in MuJoCo and in Drake.

That was a modeled edge. However, the real Rover had crossed its doormat lip 7 times out of 7. Until the load on each axle is measured on the real Rover, no edge result in any engine counts as evidence.

## Two loops carry practice to the real Rover

The plan runs in two loops.

The first loop improves the code. Build a faithful copy of the Rover in MuJoCo, every unmeasured value marked as a placeholder. Plug it in behind the same commands the real robot answers, so the brain, the safety code and the phone app drive it as they will drive the real one.

Then build the hard scenes beyond the old simulator's reach. They are rug edges of 3, 6, 12 and 20 mm, shag, a step below the lidar's view, the board, and braking on a slippery floor.

Run the real code through them hundreds of times. Each run is fixed by a seed (a number that fixes every random choice), so any failure can be replayed exactly. Fix what goes wrong, prove the fix against pass marks written first, and lock it in with an automated test.

Fixes already waiting include braking earlier, going slower near obstacles, rug crossings, a tilt guard, and trusting the lidar when reversing.

The second loop keeps the simulator honest. Write down what the simulator predicts before the real Rover is tested, so it cannot be quietly adjusted to match afterwards. Then run the real Rover on the same edges, floors and speeds.

Tune the simulator on half of those runs and judge it on the other half, which the tuning never saw. Each situation ends marked "trusted" or "flagged: the simulator is wrong here". A real run with no prediction written first may tune the simulator, never judge it.

## The first warning came from the turn

An early warning already came from the first loop. The prototype simulated Rover turned much less than commanded on a plain floor.

The fitted wheel-slip factor was about 4, against an agreed limit of 3. Only 12 of 50 trial runs ended within 2 cm and 2 degrees of where they should. These are prototype numbers and remain unrecorded.

Either the simulator's slip model is off, or the real Rover also turns less than the code assumes. Only measurements on the Rover can say which.

Update, December 2026. The first real Rover measurements for this loop were taken by the lidar on hardwood on December 6 and 7. The Rover turned about 41 to 43 degrees for every 90 commanded, so the real Rover does turn less than assumed.

Those runs tune the simulator. Judging it waits for runs it never saw.

The table shows where each part stood on December 8, 2026.

| Part | State |
|---|---|
| The Rover's body drives a test house on a scripted route | done |
| Plugged in where the code expects a robot | done, December 7 |
| Fixing the judge, then re-running MuJoCo's affected scenes | done, December 7; some checks still fail |
| Hard scenes and their written predictions | done, December 7 |
| The same situations measured on the real Rover | begun: hardwood, for tuning only |

## What it led to

MuJoCo is now the Rover's practice body. Since late November the real Rover has run autonomous surveys and missions in a real home, and its results are still being gathered.

Next is the second loop on the real Rover, with the same edges, floors and speeds, measured against predictions written first. Then come the real Rover's searches in a real home, measured, to see how much of its simulated practice carries over.

MuJoCo did not replace the old grid simulator, though. The next entry, [Why does the Rover need two simulators?](../../notebook/two-simulators-two-jobs/), gives each its own job.

<aside class="under-hood" aria-label="Under the hood">

<p class="uh-title">Under the hood</p>

For readers who build these systems.

- Engines: MuJoCo 4.1, Drake 1.58, Genesis 1.5 and Chrono 10, screened from ten through five gates (runs on a CPU, drives from Python in one process, installs with one command, an open license, a release in the past year).
- The contest Rover: a box of 3.2 kg on six 40 mm wheels, four of them driven, in four scenes. Round 1 time steps were 2 ms (MuJoCo), 1 ms (Drake), 10 ms (Genesis) and 0.1 ms (Chrono). Round 2 ran MuJoCo with the elliptic cone, `impratio` 10 and a 1 ms step, and Genesis with a 1 ms step.
- Speed bar: 10 s of simulation at 0.3 m/s in each of four scenes, rendering off, at least 5× real time in the slowest. The lidar bar: a 450-ray scan in 2 ms or less. Stability: 40 of 40 drives with no blow-up and hard contact of 2 mm or less.
- The CAD Rover: built from Waveshare's own URDF and STL meshes (`waveshareteam/ugv_ws` at `2680d2d`, Apache-2.0), 3.92 kg in the CAD. Masses, friction and softness are placeholders until measured on the Rover.
- Records on GitHub: the [engine contest results](https://github.com/eldolor/physical-ai-rover/blob/main/evaluations/mujoco-3329/engines/RESULTS.md) and the [CAD Rover model](https://github.com/eldolor/physical-ai-rover/blob/main/evaluations/rover-cad-sim/README.md).

</aside>

The records behind these numbers are in the notebook entry, [Which physics engine should the Rover practice in?](../../notebook/mujoco-for-the-rover/)

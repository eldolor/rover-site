---
title: "Physics simulation: Did our tests reward what the real Rover does?"
description: "We held the physics-engine contest's bars up against the real Rover's first drives. Three stand, three need tightening, and three rewarded behavior the Rover never showed."
date: 2026-12-04
tldr:
  - "In December 2026 I checked the nine bars, the results an engine needed to pass, that we had used to choose a physics engine for the Rover's simulator against the real Rover's first logged drives."
  - "Three bars stand and three need tightening, and three rewarded behavior the real Rover never showed, such as a balance board that slid 41 to 50 cm in the simulator where the real one held like a wall."
  - "In quick probes of MuJoCo in the simulator, a soft placeholder motor turned only 10 to 23 degrees of a commanded 90 and a stiffer one up to 96, so one unmeasured number, the motor's stiffness, decided two verdicts."
  - "The probes ran after the contest's numbers were seen, so they describe and cannot overturn the choice of MuJoCo, and the first job they set is to measure the motor on the real Rover."
---

By early December 2026 the real Rover had run its first autonomous surveys of a real home, along with careful tests over rugs and mats. That gave us a little real evidence about how it moves.

Earlier, to choose a physics engine (the code that works out how bodies move, collide and slip) for the Rover's simulator, I had set nine bars an engine had to clear. They asked how fast an engine runs, whether it stays stable, and whether a run repeats exactly. They also asked whether a simulated Rover brakes, climbs a lip, turns on the spot, slips on shag carpet and pushes a balance board the way a real robot would.

The bars were set before anything was measured, as they should be. However, they were also set before the real Rover had driven anywhere, so most of them were judgment.

It was like a driving test written before anyone had driven the car. It looked sensible on paper, and the car was still an unknown.

So I checked whether our tests asked for what the real robot actually does. The Rover will practice in the simulator, so a test that rewards the wrong behavior would teach it the wrong lessons.

Three tests stand, three should be tightened, and three rewarded behavior the Rover has never shown. One unmeasured number, how stiff the motors are, decided two of the verdicts on its own. Every engine number here comes from the simulator; every Rover number comes from the real Rover.

## The real Rover had shown only a little, but it was real

Everything the check could stand on came from the real Rover's logs.

* On thick shag carpet it drove into a balance board and stalled. Its wheels turned 0.46 m, and its body moved 1 cm. Its nose rode up the board's sloped edge by about 2.7 degrees.
* Told to turn 10 degrees on shag, it turned 6.66, about two thirds.
* At a doormat lip, 1 to 2 cm high but never measured, it crossed 7 times out of 7 at 0.3 m/s. Creeping at 0.03 m/s, it was held 5 times out of 6, though that speed was perhaps too small to start the wheels.
* With a front wheel on the mat's lip, it completed a turn of 96 degrees.

Just as important was what nobody had measured. That covers the Rover's mass, its braking distance, how its motors respond, the board's size and weight, and the height of any lip.

In the simulator every one of those was a placeholder, a guessed value marked so it cannot pass for a fact.

## The turning test was really a test of a guessed motor

We picked MuJoCo, the engine that had passed the contest, and ran three quick probes on it. Each changed one placeholder and nothing else.

The first was the motor. A simulated motor has a gain (kv), which is how hard it pushes to hold the speed it was asked for. The contest used a placeholder gain of 1, a soft motor.

With it, MuJoCo turned only 10 to 23 degrees of a commanded 90 in the simulator, which looked like a serious flaw. (On hardwood in December, the real Rover itself turned about 41 to 43 degrees of a commanded 90.)

A real geared motor under a speed controller is much stiffer. Raising the gain changes the picture. The real Rover's 41 to 43 sits far below the stiff motor's 89 to 96 in the simulator, so the gain that matches the real motor is still unknown.

The table gives the degrees turned of a commanded 90, in the simulator, for three gains and three floors. Friction is the grip between tire and floor; higher numbers grip harder.

| Gain | Friction 0.3 | 0.7 | 1.0 |
|---|---:|---:|---:|
| 1 (placeholder) | 23° | 15° | 10° |
| 10 | 89° | 34° | 15° |
| 50 | 89° | 96° | 43° |

So the turning verdict reflected a guess about the motor. The physics was fine.

The test also asked that grippier floors make the turn fall further short. That direction could come from the layout of the wheels instead of from friction itself, so I dropped it as a requirement.

The proposed replacement is simpler. A turn made without feedback (open loop) reaches at least half of what was asked at ordinary grip. A turn with feedback (closed loop, where the robot keeps correcting until it gets there) always completes 90 degrees.

## Braking moved with the motor too

The same gain set the braking verdict. From 0.5 m/s on a slippery floor, physics alone allows a stop in 42 mm (the friction floor).

In the simulator the Rover stopped in 67 mm with the soft motor and 276 mm with the stiff one. The robot's safety code assumes 250 mm, itself a placeholder.

A braking test can fairly demand only that a stop is never shorter than physics allows. Its accuracy waits until the motor is measured.

## The board test rewarded the opposite of what happened

MuJoCo had passed the board test because, when pushed, the board slid 41 to 50 cm ahead of the Rover and the board's top surface (its deck) rose. The test treated that as success and a board that held still as failure. The idea was that a board should always give way.

The real Rover met a board that acted exactly like a wall. So the second probe made the board grip the floor harder, or weigh more, the way it might on carpet.

In the simulator, two of five settings passed the test as written and three failed it. The real Rover's own run is added last.

* The contest's setting (grip 0.6, a 1.8 kg board): the board slid 41–50 cm and its deck rose 17 mm. Pass.
* More grip (1.0, 1.8 kg): it slid 19–23 cm and rose 7–8 mm. Pass.
* Carpet-like grip or a heavier board (3 settings: grip 1.5 alone, a 3.0 kg board alone, or both): it moved 3–20 mm and rose 0.3–1.2 mm. Fail.
* The real Rover on thick shag (board unweighed): the board held, and the Rover's nose rode up about 2.7°. It would fail.

With carpet-like grip MuJoCo held the board as the real one did, and the test as written would have marked that a failure.

One more thing differed. The simulated board had a square edge, so the simulated Rover could not ride up onto it the way the real one did.

The proposed fix is a test with two sides. On a slippery floor the board may rock or slide. On carpet the Rover must stall, with at least 80 percent wheel slip (the wheels turning, the body barely moving) and its nose pitched up at least a degree.

On December 4 I made the point sharper. What matters is that the robot detects the board and avoids it.

## The lip held the simulated Rover where the real one crossed

The third probe was the 12 mm lip. At ordinary grip, MuJoCo held the Rover back at every speed from 0.05 to 0.3 m/s and let it over only at 0.5, at every motor setting I tried. The real Rover crossed a mat lip 7 times out of 7 at 0.3 m/s.

Something in the simulated lip held the Rover too hard. The rewritten test says what the real Rover does. At ordinary grip it should cross at 0.3 m/s or slower, and stay held when creeping at 0.03.

MuJoCo missed it, and that miss stands.

Finding out why became a task of its own. The later model built from the maker's design drawings gave one lead. At a hard edge the simulated Rover balanced on its free middle wheels, like a seesaw, while its driven wheels spun.

## Three tests stand, three tighten

The rest held up better.

Three tests stand as they are.

* Speed. An engine must run at least five times faster than real time (a real-time factor of 5), when the real need is two with every sensor running in a full house. MuJoCo ran at 32 times.
* Exact repeatability (bit-identical runs), needed to replay any failure.
* A scan from the lidar (a spinning laser that measures distance) in under 2 ms. MuJoCo took 0.14 ms.

Three tighten.

* How far hard surfaces may sink into each other (contact depth). The contest allowed 2 mm, but some planned lips are only 3 mm high, and a 2 mm sink would shrink one to about 1 mm. The proposal is 0.5 mm at rest and when rolling slowly.
* Braking, as above.
* Slip on shag keeps its direction, with more slip on softer carpet, and gains a progress check. The Rover must still move forward through deep pile.

One caution applies to all of this. The probes were run after the contest's numbers had been seen, so they count as descriptions, written after the fact.

They show which verdicts hang on a placeholder. They cannot overturn the choice of engine. MuJoCo still stands, and two other engines in the contest, Drake and Chrono, 9 and 17 times too slow, stay out on speed.

## What it led to

The first job became clear. Measure the motor on the real Rover before fitting anything else, since turning, braking and the board all hinge on it.

The placeholders also disagreed with each other. One model used a 3.2 kg Rover with 25 mm under the belly, and another 4.0 kg with 40 mm. By December 4 the maker's design drawings had put them at 3.92 kg and 23.4 mm under the center, though the real Rover later weighed about 2.9 kg on a scale.

Every bar, kept, tightened or rewritten, went into a fairer re-run of all four engines on the Rover's real shape and the household hurdles. It was proposed on December 4 and waited on my yes.

The re-run's bars were frozen that day. It started on December 5 and was stopped early on December 6, with MuJoCo the provisional pick and Drake now the runner-up. On December 7 fixes to how its scenes are judged were re-run on MuJoCo alone.

The next entry, [Physics simulation: Which engine should the Rover practice in?](../../articles/physics-simulation-mujoco-for-the-rover/), tells how the contest ended and how practice in the simulator will reach the real robot.

<aside class="under-hood" aria-label="Under the hood">

<p class="uh-title">Under the hood</p>

For readers who build these systems.

- Engine and settings: MuJoCo 4.1 with the contest's round 2 settings (elliptic friction cone, impratio 10, 1 ms), the contest's own procedures, one placeholder changed per probe.
- The motor: `kv` is the motor's stiffness in N·m per rad/s, swept at 1, 10 and 50. The torque limit (0.5 to 4 N·m) changed nothing until `kv` rose.
- The board probe: 3 seeds per setting, pushed at 0.2 m/s for 8 s. The simulated chassis pitched only 0.1–0.5°, because the board's edge is square.
- Braking: stopping distance from 0.5 m/s against the friction floor v²/2μg. The safety code's 250 mm comes from an assumed deceleration of 0.5 m/s², a placeholder.
- Driven wheels: the outer four, with the middle pair free. Driving the middle pair as well raised the pivot from 15° to 24° at friction 0.7.
- Code on GitHub: the contest's [test procedures](https://github.com/eldolor/physical-ai-rover/blob/main/evaluations/mujoco-3329/engines/bakeoff/protocol.py) and its [shared parameter file](https://github.com/eldolor/physical-ai-rover/blob/main/evaluations/mujoco-3329/engines/bakeoff/params.json), where every unmeasured value is marked as a placeholder.

</aside>

The records behind these numbers are in the notebook entry, [Physics simulation: Did our tests reward what the real Rover does?](../../notebook/physics-simulation-bake-off-bars-realism-check/).

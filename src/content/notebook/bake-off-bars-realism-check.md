---
title: "Did our physics tests reward what the real Rover does?"
description: "We held the physics-engine contest's pass marks up against the real Rover's first drives. Three stand, three need tightening, and three rewarded behaviour the Rover never showed."
date: 2026-12-04
tags: [simulator, physics-engines, evaluation]
sourceArtifact: "2eb06a55-c09b-4833-8920-bd17b77af326"
---

To choose a physics engine for the Rover's simulator, we had set nine pass marks. They asked how fast an engine runs, whether it stays stable, and whether a run repeats exactly. They also asked whether a simulated Rover brakes, climbs a lip, turns on the spot, slips on shag carpet and pushes a balance board the way a real robot would.

The pass marks were written before anything was measured, as they should be. However, they were also written before the real Rover had driven anywhere, so most of them were judgement. It was like a driving test written before anyone had driven the car. It looked sensible on paper, and nobody yet knew what the car could do.

By early December the real Rover had run its first autonomous surveys of a real home, along with careful tests over rugs and mats. That gave us a little real evidence. So we checked whether our tests asked for what the real robot actually does.

Three tests stand, three should be tightened, and three rewarded behaviour the Rover has never shown. One number nobody had measured, how stiff the motors are, decided two of the verdicts on its own.

## The real Rover had shown only a little, but it was real

Everything the check could stand on came from the Rover's own logs:

* On thick shag carpet it drove into a balance board and stalled. Its wheels turned 0.46 m; its body moved 1 cm. Its nose rode up the board's sloped edge by about 2.7 degrees.
* Told to turn 10 degrees on shag, it turned 6.66, about two thirds.
* At a doormat lip, 1 to 2 cm high but never measured, it crossed 7 times out of 7 at 0.3 m/s. Creeping at 0.03 m/s, it was held 5 times out of 6, though that speed may simply have been too small to start the wheels.
* With a front wheel on the mat's lip, it completed a turn of 96 degrees.

Just as important was what nobody had measured. That covers the Rover's mass, its braking distance, how its motors respond, the board's size and weight, and the height of any lip. In the simulator every one of those was a placeholder, a guessed value marked so it cannot pass for a fact.

## The turning test was really a test of a guessed motor

We picked MuJoCo, the engine that had passed the contest, and ran three quick probes on it. Each changed one placeholder and nothing else.

The first was the motor. A simulated motor has a gain, which is how hard it pushes to hold the speed it was asked for. The contest used a placeholder gain of 1, a soft motor. With it, MuJoCo turned only 10 to 23 degrees of a commanded 90, which looked like a serious flaw. (On hardwood in December, the real Rover itself turned about 41 to 43.) A real geared motor under a speed controller is much stiffer. Raising the gain changes the picture.

| Motor gain | Friction 0.3 | Friction 0.7 | Friction 1.0 |
|---|---:|---:|---:|
| 1 (the contest's placeholder) | 23° | 15° | 10° |
| 10 | 89° | 34° | 15° |
| 50 | 89° | 96° | 43° |

*Degrees turned of a commanded 90, in the simulator. Friction is the grip between tyre and floor; higher numbers grip harder.*

So the turning verdict reflected a guess about the motor, not the physics. The test also asked that grippier floors make the turn fall further short. That direction may come from the layout of the wheels rather than from friction itself, so it should not be a requirement.

The proposed replacement is simpler. A turn made without feedback reaches at least half of what was asked at ordinary grip. A turn with feedback (the robot keeps correcting until it gets there) always completes 90 degrees.

Braking moved with the motor too. From 0.5 m/s on a slippery floor, physics alone allows a stop in 42 mm. The simulated Rover stopped in 67 mm with the soft motor and 276 mm with the stiff one. The robot's safety code assumes 250 mm, itself a placeholder. A braking test can fairly demand only that a stop is never shorter than physics allows. Whether it is accurate has to wait until the motor is measured.

## The board test rewarded the opposite of what happened

MuJoCo had passed the board test because, when pushed, the board slid 41 to 50 cm ahead of the Rover and its deck rose. The test treated that as success and a board that held still as failure. The idea was that a board should never act like a wall.

The real Rover met a board that acted exactly like a wall. So the second probe made the board grip the floor harder, or weigh more, the way it might on carpet. In the simulator, two of five settings passed the test as written and three failed it. The real Rover's own run is added last.

* **The contest's setting** (grip 0.6, a 1.8 kg board): the board slid 41–50 cm and its deck rose 17 mm. Pass.
* **More grip** (1.0, 1.8 kg): it slid 19–23 cm and rose 7–8 mm. Pass.
* **Carpet-like grip or a heavier board** (3 settings: grip 1.5 alone, a 3.0 kg board alone, or both): it moved 3–20 mm and rose 0.3–1.2 mm. Fail.
* **The real Rover on thick shag** (board unweighed): the board held, and the Rover's nose rode up about 2.7°. It would fail.

With carpet-like grip MuJoCo reproduced the real stall, and the test would have marked it a failure. One more thing did not match. The simulated board had a square edge, so the simulated Rover could not ride up onto it the way the real one did.

The proposed fix is a test with two sides. On a slippery floor the board may rock or slide. On carpet the Rover must stall, with at least 80 percent wheel slip (the wheels turning, the body barely moving) and its nose pitched up at least a degree.

On 4 December I made the point sharper. The goal is a robot that detects the board and avoids it, rather than a convincing simulation of pushing it.

## The lip held the simulated Rover where the real one crossed

The third probe was the 12 mm lip. At ordinary grip, MuJoCo held the Rover back at every speed from 0.05 to 0.3 m/s and let it over only at 0.5, at every motor setting we tried. The real Rover crossed a mat lip 7 times out of 7 at 0.3 m/s.

Something in the simulated lip held the Rover too hard. The rewritten test says what the real Rover does. At ordinary grip it should cross at 0.3 m/s or slower, and stay held when creeping at 0.03. MuJoCo did not meet it.

Finding out why became a task of its own. The later model built from the maker's design drawings gave one lead. At a hard edge the simulated Rover balanced on its free middle wheels, like a seesaw, while its driven wheels spun.

## Three tests stand, three tighten

The rest held up better:

* **Kept:** speed (at least five times faster than real time, when the real need is two with every sensor running in a full house; MuJoCo ran at 32 times); exact repeatability, needed to replay any failure; and a lidar scan in under 2 ms (MuJoCo took 0.14 ms).
* **Tightened:** how far hard surfaces may sink into each other. The contest allowed 2 mm, but some planned lips are only 3 mm high, and a 2 mm sink would shrink one to about 1 mm. The proposal is 0.5 mm at rest and when rolling slowly. Braking, as above. And slip on shag keeps its direction, softer carpet more slip, but adds a progress check: the Rover must still move forward through deep pile.

One caution applies to all of this. The probes were run after the contest's numbers had been seen, so they count as descriptions rather than tests. They show which verdicts hang on a placeholder. They cannot overturn the choice of engine. MuJoCo still stands, and Drake and Chrono, 9 and 17 times too slow, stay out on speed.

## What it led to

The first job became clear. Measure the motor on the real Rover before fitting anything else, since turning, braking and the board all hinge on it.

The placeholders also disagreed with each other. One model used a 3.2 kg Rover with 25 mm under the belly, and another 4.0 kg with 40 mm. By 4 December the maker's design drawings had put them at 3.92 kg and 23.4 mm under the centre, though the real Rover later weighed about 2.9 kg on a scale.

Every pass mark, kept, tightened or rewritten, went into the fairer re-run of all four engines on the Rover's real shape and the household hurdles. It was proposed on 4 December and waited on my yes.

Update, December 2026: the re-run's pass marks were frozen that day. It started on 5 December and was stopped early on 6 December, with MuJoCo the provisional pick and Drake now the runner-up. On 7 December fixes to how its scenes are judged were re-run on MuJoCo alone. The next entry, "Which physics engine should the Rover practise in?", tells how the contest ended and how practice in the simulator will reach the real robot.

<details class="notes">
<summary>Full technical notes, as recorded</summary>

*The simulator, a follow-up to "Choosing a Physics Engine". Probes run 4 December 2026.*

The bars judged whether each engine's physics responded the right way, using guessed parameters. Against the Rover's own logs, three of them reward behaviour the Rover has not shown, and one unmeasured motor number decided two verdicts.

| Verdict | Bars |
|---|---|
| Keep as they are | K1, K3, K6 |
| Tighten | K2, K4a, K4d |
| Rewrite | K4b, K4c, K5 |

Status: proposed; the 3.329 plan is not edited. Folded into 3.332 (2026-12-04): proposed, waiting on the owner.

Every engine result on this page comes from the simulator. The Rover evidence comes from short bring-up drives; the real Rover has not finished a search.

## Summary

- **Update, 2026-12-04:** this check led to 3.332, a re-evaluation of all four engines on the CAD Rover and the household hurdles. Every K bar now has a 3.332 successor, listed in [the section below](#where-each-k-bar-went-in-3332) with 3.332's proposed bars and its departures from the drafts. The proposals on this page that 3.332 replaced are marked "superseded by 3.332 (2026-12-04)".
- **MuJoCo still stands.** In the probes below it can produce each real behaviour once its placeholders move. Drake and Chrono were 9 and 17 times too slow, and nothing here changes that.
- **The pivot verdict came from the motor's gain, not from physics.** With the placeholder gain (`kv` 1), MuJoCo pivots 10–23° of 90. With a stiff servo, as a geared motor under a PID is, it pivots 89–96° at friction 0.3–0.7. The Rover's one logged turn did 6.7° of 10°.
- **The board bar rewards the opposite of what the Rover did.** Round 2 passed because the board slid 41–50 cm ahead of the Rover. On 2026-12-01 the real Rover stalled against a board on shag carpet, its wheels spinning (0.46 m of wheel travel, 1 cm of real motion). With carpet-like friction MuJoCo shows the stall too, which K5 would score as a failure.
- **The lip never crosses below 0.5 m/s, whatever the motor.** The Rover crossed a doormat lip 7 times out of 7 at a 0.3 m/s setpoint (3.230). Something in the lip model holds the Rover too hard.
- **Next:** measure the motor on the Rover before anything else (a new D0). The placeholder files also disagree with each other on mass and clearance; reconcile them.

## What the Rover has actually shown

The evidence is thin, but it is real, and it is all the realism check can stand on. Every item comes from the repository's logs.

| Observation | Number | Source |
|---|---|---|
| A balance board on thick shag: the Rover stalled, wheels turning, and did not move | 0.458 m wheels, 0.01 m pose | `evaluations/rover-2026-12-01/felt-obstacle-excerpt.log`, 3.263 |
| The same event: the nose rode up the board's sloped edge | rear dipped 0.8 cm (about 2.7°) | the same log, 3.247's tilt guard |
| A commanded 10° turn on shag | turned 6.66° | the same log (`turned_deg`) |
| A doormat lip (height not measured, 1–2 cm): forwards at a 0.3 m/s setpoint | crossed 7 of 7 | 3.230.A2, `3.230-mat-edge-stuck.md` |
| The same lip: creeps at 0.03 m/s | held 5 of 6 | 3.230.A2 (could also be a setpoint too small to start the wheels) |
| A turn with a front wheel on the mat's lip | turned 96° | 3.230 (closed loop) |
| The D500 lidar | 450 points, 10 Hz | `sim/fake_lidar.py`, `robot/lidar_ld19.py` |
| Speeds the Rover drives at | nav2 0.20 m/s, cap 0.6 | `nav2.yaml`, `controllers.yaml` |

Not yet measured on the Rover: mass, braking distance, motor response, the board's size and mass, any lip height. The bake-off's `params.json` marks all of them `[PLACEHOLDER]`.

## The re-check, bar by bar

*(Superseded by 3.332, 2026-12-04: the "Proposed" column fed 3.332; [where each went](#where-each-k-bar-went-in-3332).)*

For each bar: what it assumed, what the evidence says, and a bar proposed for C, D and E. These can still be written before measuring: the attended Rover session (D) has not happened.

| Bar | Verdict | The bar assumed | The evidence | Proposed |
|---|---|---|---|---|
| K1 | keep | Speed ≥ 5× real time, bare physics in small scenes. | The real need is B6: 2× with every sensor running in a full house. MuJoCo ran 32×; a scan costs 0.14 ms. | Keep 5×. Measure B6's condition in A (scaled_house, the D500 at 10 Hz with per-point timing, depth grid, IMU) rather than waiting for B. |
| K2 | tighten | Rigid contact sinks ≤ 2 mm while driving. | C plans lips as low as 3 mm; a 2 mm sink makes that lip about 1 mm. MuJoCo sank 0.33 mm on flat floor, 1.53 mm on the lip and 1.98 mm on the board. | ≤ 0.5 mm at rest and rolling slowly, ≤ 2 mm in impacts, and record the two apart. Or drop C's 3 mm lip. |
| K3 | keep | Identical to the bit, 10 of 10. | Needed to replay any failure; MuJoCo does it on one machine. | Keep. |
| K4a | tighten | Braking: longer when faster, shorter on grippier floors. | That direction holds only while the wheels skid. Distances moved up to 4× with the motor's gain. The safety code assumes 250 mm from 0.5 m/s; MuJoCo gives 17–276 mm depending on the motor. | Never shorter than the friction floor v²/2μg; record whether friction or the motor limits the stop. Judge accuracy at E1 only after D0 fits the motor. |
| K4b | rewrite | A speed below which a 12 mm lip holds the Rover, for some friction. | The Rover crossed a 1–2 cm mat lip 7 of 7 at a 0.3 m/s setpoint. MuJoCo holds 12 mm at 0.3 at every friction and every motor setting, and friction never changes the answer. | At friction 0.7, a 12 mm lip is crossed at 0.3 m/s or slower and holds a 0.03 m/s creep. Currently not met: find the cause in A. |
| K4c | rewrite | A pivot falls short of kinematics, more so on grippier floors. | The Rover turned 6.66° of 10° on shag (67%) and 96° with a wheel on a mat lip. MuJoCo: 10–23% of 90 with kv 1, 89–96% with kv 50. "More short with friction" may be a layout effect, not physics (Genesis's builder). | An open-loop pivot reaches 50–100% of command at friction 0.7; a closed-loop 90° completes at every friction. Drop the friction direction as a requirement; record it. |
| K4d | tighten | Slip on shag grows as the pile gets softer. | Plausible and seen in MuJoCo (0.02 to 0.18). The Rover drives surveys across shag. | Keep the direction, and add progress: at 15 mm sinkage the Rover still advances at 0.1 m/s. |
| K5 | rewrite | Pushed at 0.2 m/s the board rocks or slides and its deck rises ≥ 5 mm; never a wall. | The real board on shag held: wheels 0.458 m, body 0.01 m, nose up about 2.7°. MuJoCo passed by sliding the board 41–50 cm on a 0.6-friction floor. At friction 1.5, or with a 3 kg board, it holds, and K5 would fail it. | Two-sided: on low friction the board may rock or slide; on carpet-like friction the Rover stalls with ≥ 80% slip and its nose pitches up ≥ 1°. D6 decides which happens on each floor. Needs the real edge shape. |
| K6 | keep | A 450-ray scan in ≤ 2 ms. | The D500 is 450 points at 10 Hz from 12 cm up; at 2× real time 2 ms is 4% of each second. MuJoCo: 0.14 ms, exact. | Keep; add the D500's per-point timing while moving. |

## Where each K bar went in 3.332

3.332 (the owner, 2026-12-04) re-runs the bake-off on the Rover's CAD model and ten hurdle scenes. Each of A1's bars was kept, tightened or rewritten, mostly as this page proposed.

> **Proposed, waiting on the owner.** 3.332's bars were written 2026-12-04, before any engine ran on them. Once accepted they are frozen: a change is an amendment written before the run it affects, and a failed bar is recorded as failed.

| Bar | Outcome | In 3.332 | The bar |
|---|---|---|---|
| K1 | kept | Kept as a score: real-time factor with no sensors, in A1's small scenes. | The gate is now E4: at least 2× real time in a cluttered house with every sensor on (B6's real need). |
| K2 | tightened | Tightened into H12's contact depth. | Under a quarter of the scene's smallest feature at rest and rolling slowly, and **never over 1 mm on the edge scenes** (H1, H3's board edge, H8's spoke); under half in impacts; wheel on floor under 3 mm. |
| K3 | kept | Kept, in H12. | H1 and H5 identical to the bit over 10 fresh processes; parked 60 s, drift ≤ 1 mm. |
| K4a | tightened | Braking becomes a **score**, recorded on H0 from 0.2, 0.3 and 0.5 m/s. | Kept as a gate only as H12's floor: a stop never shorter than v²/2μg. The Rover has no braking number; the probe moved braking 4× with the motor alone. |
| K4b | rewritten | Rewritten as H1's judged bar and **the actual hold speed**. | At friction 0.7 the 12 mm edge is crossed at 0.3 m/s or slower in 4 of 5 seeds and holds a 0.03 m/s creep in 4 of 5. Hold speed swept 0.03–0.50 m/s in 0.05 steps, then **0.01 m/s steps** within 0.05 of the change. |
| K4c | rewritten | Rewritten as **P's pivot pruning**: a parameter point counts only if it pivots like the Rover. | Open-loop pivot 50–100 % of command at friction 0.7; closed-loop 90° completes at every friction. Once 3.140's L1.3 measures the Rover's pivots: **within 15 points** of the Rover's percentage. |
| K4d | tightened | Its slip direction becomes a **score**; the gate is H2's judged bar. | On shag, one parameter point must both advance ≥ 0.5 m in 10 s at 0.1 m/s and slip ≥ 80 % pushing a held 4 cm block (3.263). |
| K5 | rewritten | Rewritten as **H3's board bar**: the owner's correction, detect and avoid, not a convincing slide. | On carpet friction the Rover stalls (body under 2 cm in 5 s) with slip ≥ 80 % and nose up ≥ 1°, board moving under 5 cm; plus the overhang: the top plate goes under the board's raised edge. |
| K6 | kept | Kept, inside E1's sensors. | The D500 at 450 rays and 10 Hz with per-point timing and the mast's rear occlusion; ≥ 99 % of rays within 1 cm of an analytic cast. |

## 3.332's proposed engine bars

A gate eliminates; a score ranks the survivors. Evidence is what the real Rover showed, or judgement. The scene-by-scene judged bars (H0–H10, G) are in the notebook entry Fifty Household Hurdles.

*Proposed, waiting on the owner.*

| Bar | Kind | Threshold | Evidence |
|---|---|---|---|
| **E1 Sensors** | gate | Each hurdle appears in exactly the sensors the fusion map names (scan, OAK-D floor band, camera stand-in) and no others; ≥ 99 % of rays and depth pixels within 1 cm of an analytic cast. | 3.222, 3.231, 3.239, 3.42 (9.90 Hz) |
| **E1b Camera at any pan** | gate; score | At pan ±90°, tilt −30 to +90°, the chassis's mask matches an analytic cast, IoU ≥ 0.95. Floor area visible behind the bumper recorded. | judgement |
| **E2 Bump signals** | gate | Encoders, body pose, IMU and each wheel's torque and speed at 20 Hz, in every scene and phase, carrying the scenes' judged outcomes. | the J citations |
| **E3 Recovery** | gate | With nothing behind, a 0.3 m reverse moves the body ≥ 0.25 m in 10 of 10; wedged under H8's overhang, it frees or reports why; never a blow-up. | judgement; 3.248's retrace |
| **E4 Speed, all sensors** | gate* | Real-time factor ≥ 2 in H11 with scan 10 Hz, depth 15 fps, camera stand-in and IMU 20 Hz. *If all fail, the fastest goes on. | rates measured; 2× is a design need |
| **E5 Sensor faults** | gate | Dropouts, glossy-floor blindness, detector recall 0.8 and false positives 0.05, sensor age (median 61 ms, p90 110 ms), near blind zone; all seeded and bit-identical. | 3.33, 3.222; rates placeholders |
| **E6 Future sensors** | score | Worker-hours to add a rear ToF ray, rear camera, wider lens, bumper switch, tilted camera, wheel current; target under 1 h each. | judgement |
| **E7 Glare** | gate | The engine gives ray casts, material tags and light positions; our glare model in G gives ten bands within 0.2 of the Rover's, the ring 0 of 30, a phantom 50–60 cm out. | 3.222, 2026-11-29 |
| **E8 Battery** | gate | Each wheel's torque and speed every step; our pack model sags 0.5–0.6 V cruising, dips 0.5–2.5 V for 20–200 ms at start, bit-repeatable. | 3.225, 3.137 |
| **H12 Stable, repeatable** | gate | No blow-up in any seed; H1 and H5 bit-identical in 10 processes; drift ≤ 1 mm; contact depth per feature, ≤ 1 mm on edges; stop ≥ v²/2μg. | judgement |
| **Scores** | score | H0 braking; K4d slip direction; A1's K1; hours to build each scene; a phone-playable MP4 of H1, H3, H8 and G. | – |

## Departures from the drafts

3.332's fair setup, parameter box and scenes are v1 of the hurdle criteria, verbatim; its sensor, bump, recovery, glare and battery bars are v4's. Every change to either is marked **Departure** in the section file:

1. **Names:** v1's fair setup S1–S4 becomes F1–F4, since v4's Part S uses S; v4's glare room is G, so v1's H numbers stand.
2. **Chrono** runs with NSC and SMC contact, on the same terms as Drake's point and hydroelastic contact.
3. **The Rover's geometry is the CAD's**, not A1's box: six 80 mm wheels, track 174.5 mm, belly 23.4/37.6 mm, deck 120 mm, lidar at 120 mm.
4. **v4's three phases** applied to v1's scenes: approach and avoid; forced contact, where the judged bars sit; recovery, 0.3 m of reverse at 0.1 m/s.
5. **Mass 3.9–4.4 kg** (v1: 3.2–4.0 kg); swept at both ends as a grid axis.
6. **Belly clearance fixed** at the CAD's 23.4/37.6 mm (v1 swept 25–40 mm); H8 uses 23.4 mm where v1 said 25.
7. **Edge and tyre compliance added** to P (rigid, or the engine's softest documented contact), after the CAD seesaw finding.
8. **H0, flat hardwood, added**, because the pivot narrowing needs a flat scene. A1's braking order becomes a record, not a gate.
9. **H1's carpet edge added** from v4's E2: a 6 mm edge pitches the nose up 3–7° (the Rover: 4.81°, 3.315).
10. **H3's board overhang added** from v4's E2: the top plate goes under the board's raised edge (3.290).
11. **E7 gates the engine's primitives**, not v4's glare bands: the glare model is ours and engine-independent, so the bands are judged once and recorded per engine.
12. **Braking and K4d's slip direction become scores**, not gates, a departure from 3.329.

> **Not yet in the section file** but stated by the owner on 2026-12-04: after each round, every failed bar and every suspected harness artefact gets a named follow-up step or a written reason for no action, in that round's results; a round is not done until each has one.

## Three probes on the chosen settings

MuJoCo 4.1, round 2's settings (elliptic cone, impratio 10, 1 ms), the bake-off's own procedures, run in this session on a scratch copy of the harness. Each probe changes one placeholder. All probe numbers are from the simulator.

> **These are descriptions, not tests.** They were run after the bake-off's numbers were seen, so they can show which verdicts depend on a placeholder. They cannot overturn the choice of engine.

### Pivot: degrees turned of a commanded 90, against the motor's gain

`kv` is the motor's stiffness (N·m per rad/s). The torque limit (0.5 to 4 N·m) changed nothing until `kv` rose.

| Motor gain | Friction 0.3 | Friction 0.7 | Friction 1.0 |
|---|---:|---:|---:|
| `kv` 1 (bake-off) | 23° | 15° | 10° |
| `kv` 10 | 89° | 34° | 15° |
| `kv` 50 | 89° | 96° | 43° |

The Rover (shag, closed loop): asked for 10°, turned 67% of it.

### The board: what happens as the floor grips harder

K5's procedure, 3 seeds each, 0.2 m/s for 8 s. The last row is the real event on shag. MuJoCo's chassis pitch stayed at 0.1–0.5°: the bake-off board's edge is square, so the Rover cannot ride up it as the real Rover did.

| Board–floor friction | Board mass | Board moved | Deck rose | K5 as written |
|---|---|---:|---:|---|
| 0.6 (bake-off) | 1.8 kg | 41–50 cm | 17 mm | pass |
| 1.0 | 1.8 kg | 19–23 cm | 7–8 mm | pass |
| 1.5 | 1.8 kg | 6–8 mm | 0.5–1.2 mm | fail |
| 1.0 | 3.0 kg | 18–20 mm | 0.8–1.0 mm | fail |
| 1.5 | 3.0 kg | 3–5 mm | 0.3–0.5 mm | fail |
| **Rover on thick shag (12-01)** | unmeasured | held | nose up about 2.7° | would fail |

### The 12 mm lip at friction 0.7: crossed?

The same answer at every motor setting tried (torque limit 0.5, 1, 2 N·m; `kv` 1, 10, 50): held at 0.05–0.3 m/s, over at 0.5. The Rover crosses a mat lip at 0.3.

| Speed (m/s) | 0.05 | 0.1 | 0.2 | 0.3 | 0.5 |
|---|---|---|---|---|---|
| MuJoCo, every motor setting | held | held | held | held | over |
| Rover, a 1–2 cm mat lip | held (creep 0.03) | – | – | over, 7 of 7 | – |

### Braking moves with the motor too

Stopping distance from 0.5 m/s (mm). The physical floor is v²/2μg. The robot server's safety code assumes 0.5 m/s² of braking (`DECEL_M_S2`, a placeholder), which is 250 mm.

| Motor gain | Friction 0.3 | Friction 1.0 |
|---|---:|---:|
| Friction floor | 42 | 13 |
| `kv` 1 (bake-off) | 67 | 21 |
| `kv` 10 | 140 | 17 |
| `kv` 50 | 276 | 60 |

## What to change before the Rover session

- **Add D0, the motor:** wheel-speed step responses (wheels off the floor, then on hardwood) and a stall torque, both logged by the 0.1 mm encoders. Fit `kv` and the torque limit to them before anything else is fitted: the pivot, braking and board results all hinge on them.
- **Add to D7:** which wheels are driven. With the middle pair driven as well, the probe's pivot rose from 15° to 24° at friction 0.7.
- **Reconcile the placeholders:** the bake-off uses a 3.2 kg chassis and 25 mm clearance; 3.247 uses 4.0 kg and the xacro's 40 mm. Clearance decides whether the board's deck can reach the top plate.
- **Give the board's edge its real shape** (D6 and the 12-02 photo). A square edge cannot reproduce the nose-up ride the Rover showed.
- **Find the cause of the lip hold in A** (wheel–edge contact, edge shape) before C's edge tables are written, since E judges those tables.

> *Superseded by 3.332 (2026-12-04):*
>
> - **D0, the motor:** still unmeasured. 3.332 sweeps `kv` 1, 10 and 50 and the torque limit 0.5, 1 and 2 N·m, with the motor inside each engine's solver.
> - **Driven wheels:** 3.332's P sweeps the outer four and all six; D7 confirms.
> - **The placeholders:** reconciled by the CAD: 3.92 kg (the model 4.02 kg), belly 23.4 mm under the centre and 37.6 mm at the nose and tail.
> - **The board's edge:** H3 gives it a 30° ramp to the deck, a placeholder until D6 and the 12-02 photo.
> - **The lip hold:** H1's judged bar, and the CAD seesaw finding: both engines balance on the free middle wheels at a rigid 6 mm edge. D7's per-axle loads decide it.

> **Not edited:** `3.329-mujoco-contact-body.md`. Section 3.329 is held by another session (claimed 2026-12-04 13:36). The proposals above are for that session, or for the owner, to adopt as an amendment written before D.

## Sources

Probes run 2026-12-04 in a cloud container on a scratch copy of `evaluations/mujoco-3329/engines/bakeoff/`; nothing in the repository was changed.

- Bake-off bars and results: `docs/plans/ros-alignment/3.329-mujoco-contact-body.md` (A1, amendments 4–6)
- Round 2's raw numbers: `evaluations/mujoco-3329/engines/results/round2/mujoco/`
- Rover evidence: 3.263, 3.230, 3.247; `evaluations/rover-2026-12-01/`
- The re-evaluation: `docs/plans/ros-alignment/3.332-engine-reeval.md` (branch `plan/3.332-engine-reeval`, 2026-12-04)
- Companions: Choosing a Physics Engine · Fifty Household Hurdles

</details>

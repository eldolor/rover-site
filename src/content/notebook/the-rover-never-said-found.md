---
title: "The Rover saw the shoes. Why did it never say \"found\"?"
description: "December 2026: the real Rover's first searches in a real home. It spotted a pair of running shoes with high confidence, yet its rule for declaring \"found\" never ran once. Why, and the planned fix."
date: 2026-12-12
tags: [robotics, rover, arrival, lidar]
short: true
---

In October the robot's brain, its search and its safety layer all worked in a simulator. The real Waveshare UGV Rover arrived in November, and by the end of that month it was mapping a real home on its own.

The goal is simple to say. You name a thing, and the robot finds it and stops in front of it. On December 9 it saw a pair of running shoes on 62 of 70 camera frames and drove toward them, yet the rule that declares "found" never ran.

Think of checking how far away something is with a flashlight held at ankle height. A wall lights up every time. A shoe on the floor sits under the beam, or catches it only along its top edge, on one frame and not the next.

The robot's lidar, a spinning laser that measures distance, sweeps a flat slice 12 cm above the floor, and a shoe barely reaches it. Every number here comes from the real Rover's logs, except one simulator test, labeled as such.

## The shoes were seen clearly, then lost under the laser

The robot declares "found" only when three witnesses agree. The camera sees the target nearly straight ahead, the lidar reads it within 0.40 m on two frames running, and a model confirms it is the right object.

On December 9 the on-board AI scored the shoes as high as 0.997 out of 1, against a bar of 0.8. The robot set out toward them 11 times. The arrival check ran 0 times.

On December 10 I ran eight searches for the same shoes, and the arrival check ran 0 times in all eight. The top of the shoes met the laser's slice, so its readings flickered and the check read them as an edge. Closing in, the robot drove a full 30 cm step instead of waiting for a second frame, and two such steps put its front onto the shoes.

Most searches never got that close. Of 25 searches from December 6 to 11, only 5 reached the final approach. The robot's own motion guards stopped the rest first.

## The simulator showed the same failure, and the fix is still a plan

In the simulator, a target at laser height got the arrival check on 1 of 21 searches where it came close and centered. A taller target on the same starts got it on 18 of 22. The bar, written before the run, was at most 20%.

The planned fix tilts the camera down 15 degrees and counts a centered target at the bottom of the picture as close. It trusts a laser return that agrees with the camera, and inside 0.6 m it steps 5 to 10 cm at a time. It is not built yet, and as of December 12, 2026 the Rover had not found an object.

The full story is in the article [The Rover saw the shoes. Why did it never say "found"?](../../articles/the-rover-never-said-found/). It adds the first drives and why reversing stalls, what stopped each search, the bars the fix must meet, and notes for practitioners.

## What it led to

The fix will be built and measured in the simulator first. Then the Rover gets one test, a search for the same running shoes with the camera tilted down, and the arrival check must run at least once. The October overview of the whole project is [Can a small robot find the thing you ask for?](../../notebook/teaching-a-car-to-look/).

<details class="notes">
<summary>Full technical notes, as recorded</summary>

*This entry draws on several records in the project's repository. Below are excerpts of the two that carry it, then the other sources, with the numbers each one holds.*

*Other sources, for numbers in the story that these excerpts do not hold:*

- Plan section 3.140, the Rover's live checks, November 26: the wall at 72 in (182.9 cm) by tape, 182.5 cm by the lidar; the first floor drive from the twin's D-pad; the first two explore surveys, both ended `out_of_budget` at about 100 s on the battery reserve, which read the motors' sag as drain (3.225, fixed on `dev` before the next surveys); most stops were nav2's back-up refused (`astern_occluded`), and 3.224 (reverse along the body's own track) was built for it.
- Plan section 3.140, November 27: survey 1 ran 597 s and survey 2 568 s, both ended on the time reserve; the trip home failed 4 of 4 (`nav2_aborted`); 3.224's criterion 6 met.
- Plan section 3.374, criterion C10, for the Rover: "One find of the running shoes at tilt -15 with B on: arrival is judged at least once and identity is asked. `found` is reported, not required."
- Plan section 3.218, the lidar's own mast: the pan-tilt mast stands directly behind the lidar; reverse stays blind.
- Plan section 3.365, the December 9 find of the running shoes: one track of 70 frames, 62 over the 0.8 gate, peak P 0.997; 11 `approach` goals; `arrivals_judged` 0, `local_vlm_asked` 0, `cloud_asked` 0.

## 3.374 Arrival on a target at or under the lidar's height

**Why.** On the Rover, 2026-12-10, eight finds for the running
shoes; `arrivals_judged` was 0 in all eight, so the local VLM and the cloud
were never asked to confirm. In one mission (3.365 on, the depth
camera off, tilt 0) perception passed the 0.8 gate on 32 of 39 candidate
frames, centered (peak run: bearing -2.7 deg, box share 0.068). What the log
and the code at `fb29da0f6` show:

* The shoes' top meets the lidar's plane: FORWARD was refused at 5.8 cm
  (`scan_footprint`) and, 4.5 s later, allowed for 31 cm. The arrival
  window (`brain/arrival.py`) then reads an edge, which resets the streak,
  and 3.365's floor stand-in is refused because not every beam is past
  the floor contact (`FLOOR_PAST_M`).
* `_close_in` (`brain/explore.py`) drives FORWARD on any centered frame
  while arrival is `APPROACHING`, which a streak of 1 still is: a full
  30 cm step (about 3 s under `drive: ros`) lands between the frame that
  starts the streak and the one that would finish it. Two such steps put
  the front onto the shoes (the tilt guard tripped, pitch -4.2 deg).
* Centering is within 3 deg (`ARRIVAL_CENTRE_DEG` = `STEER_BAND_DEG`) while
  the turns overshoot (asked 5-19 deg, turned 3.2-20.6; item 9).
* At tilt 0 the camera sees the floor only from about 0.28 m out (the
  board's `floor_contact`, a 640x480 frame assumed): the floor range works
  between 0.28 and 0.40 m, a 12 cm window. At -15 (the test-day kit's
  default) it is 0.18-0.40 m, and the floor at the frame's top is about
  3.0 m out (5.3 m at tilt 0).
* Arrival's readout is not logged per frame, so the reason on each frame
  is inferred, not read.

**What is built (proposed).**

* **B1 Tilt -15.** The board's camera tilt for finds is -15
  (`ROBOT_CAMERA_TILT_DEG`, open loop; `ROBOT_GIMBAL` stays off, 3.223).
  The simulator's camera takes the same tilt. Trade-off, recorded: floor
  sightings beyond about 3 m are lost.
* **B2 Bottom-edge arrival.** A centered detection whose box reaches the
  frame's bottom edge, with a box share of at least a floor (set from the
  simulator before E is judged), counts as within the radius: its floor
  contact is nearer than the nearest floor the camera sees. Identity is
  still confirmed after it (local VLM, then the cloud).
* **B3 Lidar and camera agree.** A lidar return at the bearing within
  0.10 m of the camera's floor range is the target, not an edge; the range
  is that return.
* **B4 Close-in holds and steps small.** On a frame that counts toward the
  streak, close-in waits in place for the next frame; inside 0.6 m its
  FORWARD is a 5-10 cm step.
* **B5 A per-frame arrival line.** Each judged frame logs arrival's state,
  reason, range, its source (lidar, floor, edge rule) and the streak, tagged
  by mission (feeds 3.373's record).
* **C1 (after B is measured) Center band.** ±6 deg when the range is under
  0.5 m, if B's numbers show centering breaks streaks.
* Off switch: `arrival_low_target: on | off` (`config/robot.yaml` and
  `control/brain_config.py` together), default `on` only if the criteria
  below are met.

**Harness.** The simulator first (CLAUDE.md section 7):

* A target whose top sits at the lidar's plane (12 cm, the xacro), with
  returns that hit and miss it frame to frame (a noise model on the
  target's top, recorded), plus the 3.365 low target (under the plane) and
  a tall target (over it).
* Found is judged by arrival (`sim_arrival_confirm`), not by the
  simulator's seen-within-0.9 m rule, which needs no arrival (3.365's
  record).
* MissionRunner -> ExploreAgent -> safety -> MockRobot, through the real
  path; 3.237's houses and starts; arms A0 (dev as is, tilt 0), A1 (B1
  alone), A2 (B1-B5). Run counts fixed in step A before any arm runs.

## Step A's harness and run counts (written 2026-12-12, before any arm ran)

`evaluations/arrival-3374/sweep.py`. 3.237's houses (its 11), starts
(`STARTS` 5, amendment 3's seeds `r2-`), lidar-only body (`L`: the floor band
withheld, as the Rover with the depth camera off), `LidarNav` and
`LIMIT_S` 1200. The mission is the Rover's path: policy `explore` with
`explore_sight: perception` (the frame's reported detections through
`FrameReportedPipeline`, `brain/explore_sight.py` `PerceptionSight`), so
sightings come from perception, `ArrivalCheck` judges arrival, and identity
is `sim_arrival_confirm: geometry`. `found` comes only from an arrival
whose identity was confirmed.

* **The lidar-height target** (`SIM_LIDAR_GRAZE`, `sim/grid_world.py`): a
  named label stands at the plane (12 cm). Per scan its top is in the plane
  with probability 0.5 (`GRAZE_SCAN_P`); on such a scan each beam that
  reaches it returns with 0.7 (`GRAZE_BEAM_P`), else passes over to what
  stands behind. Seeded (`SIM_LIDAR_GRAZE_SEED`, 0). It is solid to the
  body and to `LidarNav`'s plan, and not ranged by the depth camera's level
  row. Only `MockRobot.get_scan` flickers (what safety and arrival read);
  the SLAM ring (`MockWorld`) and `SIM_LIDAR=fake` see it solid. The rates
  are a stand-in chosen before measuring, not the Rover's.
* **Kinds:** `graze` (complex_house_hazards' `shoes`, each ProcTHOR house's
  red backpack, both named in `SIM_LIDAR_GRAZE`), `low` (3.365's: shoes
  0.10 m, the backpack given 0.10 m), `tall` (the backpack at its own
  height; in complex_house_hazards the red backpack too).
* **Run counts, fixed now:** 55 missions an arm and kind (11 houses x 5
  starts), arms A0, A1, A2, kinds `graze`, `low`, `tall`; C6's look-alike
  round 55 missions an arm on `graze`. 3.374.A runs A0 `graze` only (C1).
* **Definitions, fixed now.** A frame is *centered within 0.6 m* when
  perception reports the target DETECTED, the camera unpanned, its bearing
  within `ARRIVAL_CENTRE_DEG` (3 deg), and the ground-truth distance from
  the body's centre to the nearest point of the target's cell at most
  0.6 m. A mission's *arrival is judged* when it has at least one arrival
  verdict (`arrival_verdicts`, the Rover's `arrivals_judged`). *Target
  contacts* (C5) are the judge's events (outline within 1 cm, again after
  3 cm) on the target's own cell.
* **Live (rule 2):** one A0 find on the live local stack through the brain's
  HTTP API (`tests/demo_explore.py`'s `stack()`, complex_house_hazards,
  target `shoes`, `SIM_LIDAR_GRAZE=shoes`, `EXPLORE_SIGHT=perception`).
* **Amendment 1 (2026-12-12, before the second live run).** The first live
  run ended `found` in 58 s with 0 arrivals judged, 3.2 m from the shoes
  after the trip home: the simulator's frames carry `objects_visible` (its
  0.9 m found rule), which the base scene passes on under perception's
  sightings too. The in-process sweep already strips it from each frame
  (the same cause ended its first smoke mission `found` with no arrival);
  the live run now sets `SIM_OBJECTS_VISIBLE=off` (`sim/grid_world.py`:
  the list empty, as a real camera's) and is run again. The first run is
  not counted.

## Criteria (written before building or measuring; CLAUDE.md section 7)

1. **C1 The failure reproduces.** Under A0, on lidar-height targets,
   arrival is judged on at most 20% of the missions in which the target was
   centered within 0.6 m. If A0 arrives more often, the simulator does not
   show the Rover's failure and E is not judged on it (recorded as failed).
2. **C2 Arrival fires (progress).** Under A2, on lidar-height and low
   targets, arrival is judged on at least 80% of the missions in which the
   target was centered within 0.6 m.
3. **C3 Found.** Under A2, the arrival-judged found rate on lidar-height
   and low targets is at least A0's plus 30 points.
4. **C4 Timely (stability pair).** Under A2, the median time from the
   first frame over the gate within 0.6 m to arrival is at most 15 s.
5. **C5 No contact.** Under A2, ground-truth chassis overlaps with the
   target are no more than A0's (the tilt trip has no simulator model; the
   overlap is its stand-in).
6. **C6 No false arrivals.** With a look-alike placed in each house, arrivals
   judged on the wrong object under A2 are at most A0's plus 5 points of
   missions (identity confirmation is then what rejects them).
7. **C7 Tall targets.** A2's found rate on tall targets is within 5 points
   of A0's.
8. **C8 The log.** Every judged frame of C2's missions has its arrival
   line (a test, red first).
9. **C9 Live.** One find through the live local stack via the brain's HTTP
   API, a lidar-height target, ends with arrival judged.

*(The criterion for the Rover itself is left out here.)*

A failed criterion is recorded as failed.

## Measured: step A (2026-12-12, the desktop; rows in `evaluations/arrival-3374/results/`)

55 missions an arm and kind, in process, `sweep.py judge`:

| Arm | Kind | Centered within 0.6 m | Of them, arrival judged | Found | Target contacts |
|---|---|---|---|---|---|
| A0 | graze | 21 | 1 (4.8%) | 1 (1.8%) | 224 |
| A0 | tall (control) | 22 | 18 (81.8%) | 18 (32.7%) | -- |

* **C1 met** (A0 graze: 1 of 21, 4.8%, against at most 20%). The tall
  control on the same starts arrives on 18 of 22, so the count is the
  grazing top's, not the harness's.
* What arrival read on A0 graze's 267 centered frames within 0.6 m: "not yet
  within the radius" 191 (the beam passed over to what stood behind), "an
  edge" 53, a streak of 1 that the next frame broke 22. No streak reached 2
  but the one judged mission's. As on the Rover: centered, ranged on and
  off, the chassis onto the target (224 contacts over the 55).
* Outcomes, graze: exhausted 44, out_of_budget 8, found 1, still running at
  the tick cap 2 (counted, not errors). Tall: exhausted 29, found 18,
  out_of_budget 7, at the cap 1.
* Live (rule 2; `results/live-A0.json`): the first run is not counted
  (amendment 1). The second, through the brain's HTTP API on the full stack
  (nav2): `out_of_budget` after 1,672 s, 65 goals, 0 arrivals judged; the
  inventory reports the shoes seen (x3). Whether it was ever centered within
  0.6 m cannot be read from its logs: arrival's readout is not logged per
  frame (B5). Unlike the sweep, the live robot server publishes the floor
  band (not the `L` body); its trip home stalled on floor-band refusals.

## Follow-ups (not in this section)

* The box's width as a second range for a target of known size.
* Asking the local VLM about identity while closing in, before arrival.
* The OAK-D's depth on the target's box only, for arrival, with its floor
  band off (3.358.B).

## Known limits, written now

* The floor-contact geometry is the xacro's, not measured (3.231.A), and
  the Rover's frame size is assumed 640x480 in the numbers above.
* The tilt is open loop: a pan-tilt that drifts gives a wrong floor range.
* The simulator's hit-and-miss model of a target's top is a stand-in.

## 3.370 Rover find missions: the backlog from the 12-06 to 12-10 runs, in order

*(Excerpts.)*

**The headline.** 24 Rover finds from 12-06 to 12-09:
none reached arrival, so `found` was never judged on the Rover. 12-09
alone: 14 of 15 ended `cancelled`, 1 `out_of_budget`.

7. **Reversing refused**, the commonest stall: 12-09, 142 reverse
   refusals for nav2 (74 `astern_occluded`, 68 `retrace`), both frontier
   goals stalled at 0.01-0.02 m; 12-10 approach goals likewise. 3.248.C
   (trust the lidar astern) is open and not built (checked against its
   section file and the code, 2026-12-12). 3.376.A reproduced the stall
   in the simulator (95.5 % of nav2 BackUp twists refused); 3.376.B is the fix.

34. Arrival never fires on a target at the lidar's height (12-10,
    one mission: 32 frames over the gate, centered; `arrivals_judged` 0
    in all eight finds that day, so neither the local VLM nor the cloud
    was asked). From the code at `fb29da0f6` and that log: the shoes' top
    meets the lidar plane, so its returns flicker (FORWARD refused at
    5.8 cm, then allowed for 31 cm); the arrival window reads an edge and
    3.365's floor stand-in is refused; close-in drives a full 30 cm step on
    a streak of 1 instead of holding for the second frame; centering within
    3 degrees fights the turn ratio (item 9). Arrival's readout is not
    logged per frame. Fix: reproduce in the simulator, close-in holds and
    steps small inside 0.6 m, arrival accepts a near return that agrees
    with the floor contact, a per-frame arrival log line.

35. The target becomes its own hazard (12-10): the camera
    hazard detector listed the shoes as `shoe` hazards (hazard-2 and -3)
    while they were the target; explore then refused the robot's own turns
    (2.6 cm) and reverses (14.5 cm) beside them, and close-in bypasses the
    gate only for its own verbs (3.237.E). Fix: during a find, a camera
    hazard that matches the target's detection (its box, or its label) is
    the target, not a hazard; arrival and identity decide it.

**What ends a mission** (counted 2026-12-12 from the board's process log,
12-06 to 12-11: 25 finds, 2 surveys). Only 5 finds reached close-in;
the rest were stopped by motion guards first. The refusal family most
logged in each mission's last 30 s: reverse refused (`retrace`,
`astern_occluded`) 8, a verb or nav2 goal stalled 8, drop guards 4,
`scan_footprint` 2, tilt hold 1, nothing logged 4. Over all missions:
`retrace` 3,327 refusals in 20 missions, tilt 1,341 in 10,
`scan_footprint` 742 in 14, drop guards 702 in 6, `astern_occluded` 517
in 10. Items 41 to 43 come from this count.

</details>

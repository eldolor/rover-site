---
title: "Edge AI: I am building a robot that searches the house for whatever you name. Its brain is one 8 GB board."
description: "Rover searches a home for an object you name. Its detector, language model, map and safety checks all run on one 8 GB NVIDIA Jetson. This is how they share it."
date: 2026-12-09
tags: [robotics, rover, jetson, overview]
short: true
---

In December 2026 Rover had been surveying a real home on its own since November 26. It is an open-source robot and a personal project. You name an object in plain words, like your keys or a shoe, and it searches the house for it.

Think of looking for your keys. You check the usual places first, then glance into each room, and you stop when you see them. The robot has to do all of that with one small computer on its back.

That computer is one NVIDIA Jetson Orin Nano Super with 8 GB of memory, at 15 W. The detector, the language model, the map and the safety checks all run on it. The numbers below come from the Jetson, the simulator (a software copy of a house) or the real Rover, and each says which.

## Seeing and checking fit on one board

On the Jetson, a detector and a second model that matches each object to your words take 61 ms a frame at the median. When the robot thinks it has the target, a small vision-language model (an AI that answers a question about a picture) makes the call. On 299 labeled frames from recorded walks it answered in 0.95 s at the median, and when it said yes it was right 97.2% of the time.

A small network learned where to look next in the simulator, on 570 floor plans, and was tested on 1,000 others.

The wheels keep time while all of this runs. On the real Rover, 1 of 12,632 wheel-loop ticks was late.

## The limits are still real

On the Rover camera's full 1280x720 picture, the slowest tenth of the language model's answers take about 3 s. A smaller copy of each frame is the fix in progress.

On my bench, off the Rover and with everything loaded, the board peaked at 68.8 °C against its 70 °C limit. An hour-long heat test is still open.

In one survey the Rover mapped up to 138 m². It has not completed a real find yet.

The full story is in the article [Edge AI: I am building a robot that searches the house for whatever you name. Its brain is one 8 GB board.](../../articles/edge-ai-one-8-gb-board/). It adds the ROS 2 map and the safety stop outside it, the memory budget, the heat runs and how the robot remembers where it saw things.

## What it led to

I posted this on LinkedIn on December 9. The next question is the one it ends on: a real find on the Rover. Why the Rover saw a pair of shoes and still never said "found" is in [Lidar: The Rover saw the shoes. Why did it never say "found"?](../lidar-the-rover-never-said-found/).

<details class="notes">
<summary>Full technical notes, as recorded</summary>

*This entry draws on the source lists written for the article before it went out on December 9: the table of where each number comes from (with its "If asked" note), then the sources for the heat and memory sections. Both are copied as written, with one clock time and one time in a folder name removed.*

## Where each number comes from (physical-ai-rover plans)

| Claim | Source | Measured on |
|---|---|---|
| 61 ms median, 110 ms p90 per frame (YOLOE + CLIP) | P22-P24, 3.33 | Jetson, 15 W |
| VLM median 0.945 s, p90 1.169 s; about 4 GB (4,050 MB steady) | 3.80.B (`evaluations/tiered-380/B/`) | Jetson, 15 W |
| 97.2% precision when the VLM says yes | 3.78 (299 labelled frames) | labelled real frames |
| 570 training plans, 1,000 test plans | 3.96 | simulator |
| 0 of 14,289 wheel ticks late | 3.33-3.37 | Jetson |
| 1 of 12,632 wheel ticks late | 3.140's log | real Rover |
| 138 m² in one survey; autonomous since 2026-11-26 | 3.140's log | real Rover |
| VLM killed first, 0.5 GB floor | 3.78, 3.80 (MERGED-STATE) | design |

**If asked:** the VLM latencies are on the 299 labelled frames. At the
Rover camera's full 1280x720 the p90 is about 3 s (3.308.A); a 640x480 copy
for the VLM is in progress (3.308.B). Never claim sub-second on the Rover's
camera. No find has ended `found` on the Rover: never say or imply one.

## Sources for the heat and memory sections (added 2026-12-09)

Read from `physical-ai-rover` `origin/dev` `9d2f6109c`. Labels: "bench" is
the Jetson on its own wall supply, the Rover off, in sim mode (fake motor
board and lidar); "sim" is the simulator. No number here is from the real
Rover.

Heat (all bench, 15 W):
- Full stack defined (robot server in sim mode, brain on tiered explore
  missions, ROS container with nav2, YOLOE + CLIP, the local VLM resident):
  `docs/plans/ros-alignment/3.136-jetson-perf.md` lines 37-39. Temperature
  recorded every run, sampled at 1 Hz from sysfs with clocks:
  same file lines 33-35 and 823-824.
- Hottest reading 68.8 °C, 2026-12-04 (3.308.A A1 run 2, full 1280x720
  frames to the VLM): `docs/evaluations/BOARD-BENCH.md` line 177; every
  full-stack run 2026-11-02 to 12-05 is 59.2-68.8 °C, lines 167-179,
  193-198, 214-217.
- Nearly three hours at 65.1 °C (3.136.C run 4, 2026-12-01, 29
  stacks): `3.136-jetson-perf.md` lines 591-600.
- 70 °C passive trip; October headroom peaks 53 / 52.0 °C, no VLM on the
  board then: `docs/plans/ros-alignment/3.33-the-jetson-before-the-rover-bring.md`
  lines 229-262; NVMe table 52.0 / 54.4 °C, line 288.
- Perception p90 148 ms under the full stack, 2026-11-25 (3.136.B run 6):
  `3.136-jetson-perf.md` lines 1026-1038, `evaluations/jetson-perf-3136/board/` (run 6's `summary.json`,
  (`max_temp_c` 66.812). 110 ms quiet: the article's own perception
  section (3.33 line 240: 109.9 ms alone).
- Not scored on clocks; the hour-long heat test (P10) and the Rover's 15 W
  stress with motors (L0.12) are open: `3.136-jetson-perf.md` lines 54 and
  441; `docs/plans/ros-alignment/3.140-rover-live-checks.md` lines 118, 227.
- Room temperature: no record found in 3.33, 3.136 or BOARD-BENCH (only
  P10's plan asks for it, line 54).

Memory (all sim; nothing on the real Rover):
- Placed by the lidar's range, fused per object, score as log-odds; one hit
  0.70, a new look needs 0.5 m or 30 degrees, ten frames from one pose are
  one look: `brain/inventory.py` lines 35-50, 131, 144-145.
- A sighting more than 0.5 m away starts a new landmark: `brain/inventory.py`
  lines 81-87, 146.
- Reported and recalled at 0.8 or more; carried across missions on the same
  saved map: `brain/inventory.py` lines 135, 140; recall at most 3, one try
  each: `brain/explore.py` line 273, `docs/plans/ros-alignment/3.172-autonomy-rehearsal-fixes.md`
  lines 208-215.
- Newest sighting first, then score; one empty look holds it at 0.70, still
  carried: `brain/inventory.py` lines 62-70, 143; `brain/last_seen.py` lines
  16-21; `docs/plans/ros-alignment/3.175-memory-when-things-move.md` lines
  192-210; `docs/guides/MERGED-STATE.md` line 221.
- 41 -> 23 of 75 trials returning to a stale place; the 23 never looked at
  the old place: `3.175-memory-when-things-move.md` lines 170-190 (B-dev
  41), 212-245 (B-fix 23 and why). Other bars (A1, A2, A4, A5) still FAILED
  there; the article does not claim them.
- Eight remembered objects, 8 of 8 found, median 502 s -> 134 s, on the live
  software stack in the simulator: `3.172-autonomy-rehearsal-fixes.md`
  lines 219-242; `MERGED-STATE.md` line 195.
- Real Rover: the memory learns only the searched-for target on real
  frames (3.46.C closed): `3.175-memory-when-things-move.md` lines 30-31
  and 627-628. Older: `3.46-object-inventory.md` lines 1201-1208 (10 Oct,
  "records nothing"); `control/mission_runner.py` lines 1234-1245. Reviewer
  could not confirm from code that real tiered frames reach the inventory. A real moved
  object (3.175.D) is open: `3.175-memory-when-things-move.md` line 927.


</details>

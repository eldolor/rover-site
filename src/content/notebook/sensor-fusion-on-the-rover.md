---
title: "Sensor fusion: How the Rover does it, one question at a time"
description: "How the Rover combines its wheels, lidar, cameras and motion sensor. It has no single fusion filter. Each question gets its own small mix, and several of them still have gaps."
date: 2026-12-22
tags: [architecture, safety, simulator, hardware]
short: true
---

In December 2026 I asked how our robot does sensor fusion, which means combining several sensors into one answer. The robot is a Waveshare UGV Rover. It has wheel encoders, a lidar (a spinning laser that measures distance), two cameras and a motion sensor.

Think of crossing a dark room. You count your steps and touch the wall. Your feet tell you when the floor tilts. You trust a different sense for each question.

The Rover works the same way. It has no single fusion filter, only a small mix for each of seven questions. The numbers here come from the simulator unless a line says otherwise.

## The map bent, and a silent lidar passed for a clear path

The Rover guesses its position from its wheels and corrects it with the lidar. In a furnished simulated house the map bent while the wheel readings were exact.

Changing one setting fixed it. Each laser point was blurred by 10 cm before scans were compared. At 3 cm, the worst error in the open rooms fell from between 0.45 and 0.86 m to 0.042 m or less.

For safety, the nearest reading wins. We also froze the lidar in the middle of a move, with the real Jetson driving a simulated robot, and it drove 101 to 105 cm blind. Now it refuses to drive forward or back without a fresh scan, and the same test gave 0.0 cm in 5 of 5 runs.

## What is still missing

The gyro does not help with heading yet. Low objects sit under the laser's slice, so their distance is often wrong. On December 9 the real Rover set 11 different goals for one pair of shoes, and barely moved during 9 of them.

The fix for that, distance from where the object touches the floor, missed its goal in the simulator and stays off. Drift over long sessions on the real Rover is unmeasured.

The full story is in the article [Sensor fusion: How the Rover does it, one question at a time](../../articles/sensor-fusion-on-the-rover/). It adds the table of all seven mixes, the four wrong suspects behind the bent map, and how two sensors that disagree show the robot is stuck.

## What it led to

Next we will turn the real Rover on each type of floor and compare the gyro and the wheels against the true angle. That decides whether the gyro joins the mix. How the map fits around our own safety check is in [the ROS 2 story](../../articles/ros2-for-rover/).

<details class="notes">
<summary>Sources, as recorded</summary>

*This entry draws on several records in the project's repository, so this block lists them, with the numbers each one holds, in place of a single record.*

- The code as read on December 22, 2026: slam_toolbox with wheel odometry and no `robot_localization`; a complementary filter with a 0.5 s time constant, gravity accepted from 0.6 to 1.4 g; the forward safety check takes the least of the depth cone, the lidar corridor, the floor band, the drop reading and the stairs reading, with the distance driven since the reading taken off all but the stairs reading; object memory at +0.85 a hit and -0.4 a miss; arrival at 0.40 m for two frames; nav2's obstacle layers on the lidar scan only; `explore_hazards` and `explore_floor_range` off by default, `explore_felt` on.
- Plan section 3.38, October 2 to 5, simulator: a 3.16 m and 26 degree jump between two 10 s samples with odometry error under 1 mm; jumps in 3 of 3 runs before and 0 of 9 after `loop_search_space_dimension` went from 8 to 2 m, which lets a closure move the robot at most 1 m; criterion 1 failed, 4 of 6 runs, final errors of 0.43 and 0.19 m in the two failures against a 0.10 m bar.
- Plan section 3.40, October 6, simulator: a longer scan buffer, 0.52 m; a much stronger pull toward the odometry heading, 1.05 m; closures off, heading drifting from -1.7 to -3.5 degrees; effective scan skew 21.4 ms, then 7.1 ms with capture stamps, at least one turning scan in ten filed 50 ms behind, 2.90 degrees at 1 rad/s; scan matching off, 0.046 m, and 17.7 m with the right encoder 3% long; smear deviation 0.10 to 0.03 m, 0.042 and 0.028 m in the east rooms against 0.45 to 0.86 m before; with drift 0.06 m, odometry alone 12.9 m.
- Plan section 3.74, October 12, simulator: a 5 cm object, 600 runs (300 placements at 0.1 and 0.2 m/s), 0 contacts and a closest stop of 19.76 cm with the floor band, 437 contacts without it; 196 of 1,920 noisy runs (10.2%) stopped more than 3 cm early against a 1% bar, failed; the same test read 1.8% with 32 zones and 10.2% with 96, which the record puts down to the noise model.
- Plan section 3.144, November 3 and 4, on the Jetson with a simulated body: 101.2, 101.3, 101.6, 104.3 and 104.6 cm driven on a frozen lidar; 0.0 cm in 5 of 5 after the fix.
- Plan section 3.46, October 8, simulator, third sweep: recall 84 of 87 (96.6%), placement median 0.000 m and p90 0.033 m; an injected 10% detector drop, and the true pose. The first sweep failed on recall (42 of 47) and on duplicates.
- Plan section 3.365, December, the real Rover on December 9: one track of 70 frames, 62 over the 0.8 gate, 11 approach goals, 9 of them while the robot stood within about 0.3 m of one spot; no arrival judged. Simulator: median approach error 1.352 m, then 0.785 m with the floor contact, bar 0.50 m, failed; the switch stays off.
- Plan section 3.263, December 1: on the real Rover, 0.4584 m by the wheels against 1 cm of pose. Simulator, 24 paired surveys: total push time 3,306.5 s, then 227.0 s; rooms visited 5.54, then 6.58; one criterion failed on the first of three runs, with 2 goals sent back across a fresh mark, and was met on runs two and three. Slip rule as amended and in the code: 4 s window, 0.20 m of wheel path, a net move under 0.30 of it and under 0.12 m, two samples in a row. On the real Rover it fired once at a carpet edge on December 2; the balance board test has not been run fairly.
- Plan section 3.247, the tilt guard. Simulator: at 0.1 m/s, 8 of 32 straight edges fell on the nominal body, 8 of 8 corners at every speed, a stop at every 2 cm threshold crossing. The real Rover, December 9, tilted by hand: correlations of 0.92 for pitch rate and 0.90 for roll rate.
- Plan section 3.358, December 12, simulator, 10 starts: dumbbells within 15 cm in 3 of 21 meetings, then 27 of 30, bar all, failed; finds 1 of 10, then 5 of 10, bar 9, failed.
- Plan sections 3.140 and 3.360: 5 pivots each of 45, 90 and 180 degrees per floor type, planned; drift over long sessions on the real Rover, not yet measured.

</details>

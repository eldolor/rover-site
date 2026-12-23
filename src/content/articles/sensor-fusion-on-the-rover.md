---
title: "Sensor fusion: How the Rover does it, one question at a time"
description: "How the Rover combines its wheels, lidar, cameras and motion sensor. It has no single fusion filter. Each question gets its own small mix, and several of them still have gaps."
date: 2026-12-22
tldr:
  - "The Rover has no single sensor fusion filter. Each of seven questions, such as where am I and may I move, gets its own small mix of sensors."
  - "The hardest one was the map. In the simulator it bent while the wheel readings were exact. Changing one setting took the worst error in the open rooms from 0.45 to 0.86 m down to 0.042 m or less."
  - "For safety, the nearest reading wins, and no lidar scan means no driving forward or back. We added the second rule after a frozen lidar let a simulated robot, run by the real Jetson, drive about a meter blind."
  - "Gaps remain. The gyro does not help with heading yet, and low objects are still placed badly. Drift over long sessions on the real Rover is unmeasured."
---

In December 2026 I asked how our own code does sensor fusion.

Sensor fusion means combining several sensors into one answer. Our robot, a Waveshare UGV Rover, has wheel encoders that count how far each wheel turns and a lidar (a spinning laser that measures distance). It also has two cameras, one of which measures depth, and a motion sensor with a gyro that feels turning.

It matters because the Rover's job is to find things in a home. To do that it must know where it is, what is in the way, and where the thing it saw is. No one sensor answers all three.

Think of crossing a dark room. You count your steps and touch the wall. Your feet tell you when the floor tilts.

The Rover also trusts a different sense for each question. It has no single fusion filter, only a small mix for each question.

Most of the numbers here come from the simulator, our software copy of a robot and a house. The ones from the Jetson, the robot's on-board computer, and from the real Rover are labeled.

## Each question gets its own mix

Many robots feed everything into one filter that keeps a running best guess (an extended Kalman filter, or EKF). We have not built one. This is what the code does today.

| Question | Sensors | The mix |
|---|---|---|
| Where am I? | Wheels, lidar | Wheels guess, lidar corrects |
| Am I tilting? | Gyro, gravity, wheels | Gyro now, gravity over time |
| May I move? | Lidar, depth camera | Nearest reading wins |
| Where is that thing? | Camera, lidar, map | Camera aims, lidar measures |
| Have I arrived? | Camera, lidar | Both agree, then a model checks |
| What is on the floor? | Cameras, map | Repeat looks merge |
| Am I stuck? | Wheels, map | They disagree |

## The map bent while the wheels were right

To know where it is, the Rover starts from its wheels. It then slides each new laser scan until the walls line up with the map so far (scan matching). When it returns to a known place, it corrects the whole loop (loop closure).

In October, in a furnished test house in the simulator, the robot's position on the map jumped 3.16 m between two samples taken 10 seconds apart. The wheel readings were off by less than 1 mm.

The jumps were false loop closures. Rows of chair and table legs probably looked like a place it already knew. We limited how far one closure may move the robot to 1 m, and the jumps stopped in 9 of 9 runs.

However, two of the six runs that counted still missed our error goal. The map also bent by a few degrees in the open rooms, and we blamed the wrong thing four times.

- More laser history for the matcher. The map still bent.
- A much stronger pull toward the wheels' heading. It got worse.
- Loop closures switched off. The heading still drifted.
- Scan timing. At least one scan in ten taken in a turn was filed 50 ms late, which is 2.9 degrees at the speed we tested. We cut the timing error from 21 ms to 7 ms, and the map still bent.

Then we switched scan matching off, and the map came out straight. The matcher itself was bending it.

We could not leave it off. With one simulated wheel reading 3 percent long, as a real one might, the robot's idea of its position ended up 17.7 m off.

The fix was one setting. The matcher blurred every laser point by 10 cm before comparing scans. At 6 m away, a whole degree of rotation moves a point only about 10 cm, so the blur may have hidden it.

Cutting the blur to 3 cm removed the bend. We have not proved why.

| Matcher setup, simulator | Worst error |
|---|---|
| 10 cm blur, exact wheels | 0.45 to 0.86 m |
| Off, exact wheels | 0.046 m |
| Off, one wheel 3% long | 17.7 m |
| 3 cm blur, exact wheels | 0.042 m |
| 3 cm blur, one wheel 3% long | 0.06 m |

The exact-wheel rows are for the open rooms, where the bend was. The rows after the first also have the scan timing fix. In the last row, the wheels alone would have been 12.9 m off.

## A silent lidar must never look like a clear path

The safety check cannot average. If the lidar sees nothing and the depth camera sees a shoe, an average of the two drives over the shoe.

So the nearest reading wins. The depth camera covers what the lidar misses, because the laser sweeps one flat slice about 12 cm above the floor.

We put a 5 cm object in the simulated robot's path 600 times. Without the camera's view of the floor, the robot hit it 437 times. With it, there were no hits, and the closest stop was 19.76 cm away.

With sensor noise added and nothing low in the way, 10.2 percent of runs stopped more than 3 cm early. Our goal was 1 percent, and we missed it.

Much of that came from how we faked the noise. The real Rover's rate is still to be measured.

The harder lesson came in November, when we froze the lidar in the middle of a move. The software was on the real Jetson, driving a simulated robot. It kept going for 101 to 105 cm.

The camera was still looking ahead and saw nothing in the way. The check refused a move only when both sensors were blind, so it let this one run.

Now the robot will not drive forward or backward without a fresh scan. The same test on the Jetson then gave 0.0 cm in 5 of 5 runs. The check also subtracts the distance driven since each reading was taken, because a scan can be a tenth of a second old.

A patch the depth camera cannot read is skipped, and the lidar still decides. So a blind camera costs us the low objects.

## The camera aims and the lidar measures, until the thing is low

A camera is good at saying what something is and in which direction. It is poor at saying how far. The lidar measures distance well and cannot name anything, so we take the direction from one and the distance from the other.

Repeat sightings then merge into one remembered object. A second look counts only from a new viewpoint, because a camera wrong from one spot is wrong there again.

In the last of three simulator tests, 84 of 87 objects were remembered, and nine in ten were placed within 3.3 cm (the p90). That test used a stand-in for the camera and an exact map position, so it checks the merging and says nothing about the robot's eyes.

The real Rover showed the weak spot. On December 9 it searched for running shoes, and 62 of 70 frames passed our 0.8 confidence bar. It then set 11 different goals, and for 9 of them it had barely moved from one spot.

Shoes sit under the laser's slice. The lidar was measuring whatever stood behind them, and that changed from frame to frame.

Arrival failed the same way. It needs the target centered and the lidar under 0.40 m, two frames in a row, and shoes sit below the lidar. The full story is in [Lidar: The Rover saw the shoes. Why did it never say "found"?](../../articles/lidar-the-rover-never-said-found/)

The camera can also work out distance from where an object touches the floor. In the simulator that cut the typical (median) goal error from 1.352 m to 0.785 m. Our goal was 0.50 m, so it stays switched off.

## Sometimes the useful signal is that two sensors disagree

At the start of December the real Rover drove into a balance board on shag carpet. The board was under the laser's slice. The wheels turned 0.46 m and the robot moved 1 cm.

So the Rover now checks its wheels against the map. If the wheels claim travel that the map position does not show, it marks an obstacle just ahead and plans around it.

In 24 pairs of simulated mapping runs, that cut the time spent pushing against low things from 3,306.5 to 227.0 seconds. The robot visited 6.58 rooms on average, up from 5.54.

This mark steers the search and the route planner. It is inferred from two estimates, so it stays out of the safety check.

## A good tilt reading did not make a good cliff sensor

Beside the gyro sits an accelerometer, which feels gravity. The gyro is good for a fraction of a second and then drifts. Gravity is right over time and is upset by every bump.

We blend the two (a complementary filter). We also subtract the wheels' own acceleration, so braking does not look like the nose dipping.

On the real Rover the two agree. When I tilted it by hand, their rates matched with a correlation of 0.92 for pitch and 0.90 for roll, where 1 is perfect.

What we built on it is weaker. A guard stops the robot when its nose dips over an edge.

In the simulator, at 0.1 m/s, 8 of 32 straight edges still tipped it over. A corner met on the diagonal did every time, because nothing tilts until the robot is already going over.

It also stopped at every 2 cm door threshold, because a wheel stepping down looks like the start of an edge. So the guard is a last line for slow, attended runs.

## What is still missing

- Heading. The gyro does not help the robot know which way it faces. That comes from the wheels and the lidar, and this chassis turns by slipping its wheels sideways.
- Low objects on the route. The route planner's own obstacle layers read only the lidar. Things the cameras see on the floor can be added as no-go zones, and that is off by default.
- Merging floor objects. Each camera sighting now carries its own uncertainty. In the simulator, dumbbells placed within 15 cm went from 3 of 21 to 27 of 30. The goal was every one.
- The stuck check at a real balance board. It has fired on the real Rover at a carpet edge. The tilt guard has stopped every test at the board first.
- Glossy floors. The depth camera sees reflections in them, which can read as a drop.
- Long sessions. We have not measured on the real Rover how far its position drifts over hours, or after the furniture moves.
- The comparison. We have never run these small mixes against one big filter, so I cannot say which is better.

## What it led to

The gyro comes next. We will turn the real Rover 45, 90 and 180 degrees on each type of floor and compare the gyro and the wheels against the true angle.

If the wheels fall short, the plan leans toward adding the gyro to our own move loop first. A full filter in ROS 2, the robotics software that builds the map, would come after.

How the map fits around our own safety check is in [the ROS 2 story](../../articles/ros2-for-rover/).

<aside class="under-hood" aria-label="Under the hood">

<p class="uh-title">Under the hood</p>

For readers who build these systems.

- Localization: slam_toolbox on 2D lidar with wheel odometry from `diff_drive_controller`. No `robot_localization`. The closure fix cut `loop_search_space_dimension` from 8 to 2 m. The bend fix cut the scan matcher's smear deviation from 0.10 to 0.03 m.
- Tilt: a complementary filter with a 0.5 s time constant, on the motor board's raw accelerometer and gyro. A sample outside 0.6 to 1.4 g is not used as gravity.
- Object memory: log-odds, +0.85 for a hit and -0.4 for a miss, counted once per new viewpoint. Floor hazards: a 2D covariance update (Kalman form) on each object's position, with a gate on distance.
- Stuck check: over 4 s, the wheels claim at least 0.20 m and the map position's net move is under 30 percent of that and under 0.12 m, on two samples in a row.
- Tests: the map runs explored for 900 s and then toured nine goals in a furnished simulated house, scored against the simulator's true position. The floor-object test was 300 placements at 0.1 and 0.2 m/s.
- Code on GitHub: the [map settings](https://github.com/eldolor/physical-ai-rover/blob/main/service/slam/src/picar_bringup/config/slam.yaml), the [tilt filter](https://github.com/eldolor/physical-ai-rover/blob/main/robot/attitude.py), the [safety check](https://github.com/eldolor/physical-ai-rover/blob/main/robot/safety.py), the [object memory](https://github.com/eldolor/physical-ai-rover/blob/main/brain/inventory.py), the [floor hazards](https://github.com/eldolor/physical-ai-rover/blob/main/brain/hazards.py) and the [stuck check](https://github.com/eldolor/physical-ai-rover/blob/main/brain/felt.py).

</aside>

The records behind these numbers are in the notebook entry, [Sensor fusion: How the Rover does it, one question at a time](../../notebook/sensor-fusion-on-the-rover/).

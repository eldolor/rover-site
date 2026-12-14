---
title: "Letting ROS 2 drive the simulator before buying any hardware"
description: "ROS 2 has a standard socket for a robot's motors. Plug the simulator in today and the real motor board later, and everything above the socket is written once."
date: 2026-09-25
tags: [ros2, simulator, build-plan]
sourceArtifact: "84171205-caed-458f-a509-aa1b0a72ac67"
---

The day before, we had fenced ROS 2 into one box and found that the fence cut through the loop that drives the wheels. ROS 2 is the robotics industry's standard toolkit. Its free parts for drawing maps and planning routes were the reason to use it at all. So on September 25, 2026 the question became simple. Could we adopt those parts properly and keep the twin?

The twin is the page on a phone that shows the simulated robot. It has the map, the camera view and a D-pad to drive by hand. Everything in this project is built and proven in the simulator first. Anything that only worked on real hardware would have to wait for parts I had yet to order.

The answer was yes. ROS 2 already has a standard socket where a robot's motors plug in. Plug the simulator into that socket today and the real motor board in on hardware day. Everything above the socket stays the same.

## ROS 2 already has a socket for the body

ROS 2's motor framework, ros2_control, talks to a robot's body through a small plug-in with two jobs. It reads the state (how far each wheel has turned) and writes the commands (how fast each wheel should spin). The socket works the same whether the hardware is real or simulated. It was the same idea as the contract our own code already used to talk to the robot's body, under another name.

So the plan was to write two plug-ins. One talks to the simulator over the network. The other talks to the real motor board down a serial cable. Everything above them, the map, the route planner, the collision check, the ranking of who is allowed to drive, is written once.

```text
     phone (the twin)
            │
   ┌─ ROS 2 container ───┐
   │ route planning      │
   │ mapping             │
   │ who drives          │
   │ collision check     │
   │ wheel math          │
   └══ plug-in socket ═══┘
       │             │
   simulator    motor board
   (today)      (hardware day)
```

I decided against Gazebo, the usual robot simulator for ROS. The simulator we already had would become the robot ROS 2 drives. A second simulator would be a second thing to disagree with the first.

## The simulator knows the answer, and a real house keeps it hidden

This part made the plan better than the alternative. On real hardware you can watch the robot draw a map and judge whether it looks like your house. You cannot measure how wrong it is, because nothing in the room knows where the robot really is.

The simulator does. So the twin can draw the robot's estimated position next to its true position, plot the error, and show it collapsing at the moment the mapper recognizes a place it has seen before and corrects itself. Add a deliberate error to the simulated wheel counts, and the mapper has real drift to fix. Every setting in the route planner can then be tuned against a number instead of an impression.

| Question | On hardware | In the twin |
|---|---|---|
| Is the map right? | Looks about right | Error in meters, every frame |
| Did the loop close? | The map stopped looking doubled | The position jumped and the error fell |
| Does the lidar survive glass? | Only here | Unanswerable: the simulated laser is perfect |

The last row is there on purpose. The simulator gives exact answers to logic questions. Physics questions wait for the hardware.

## Ten phases, and the first eight need no purchase

The plan was a ladder, and every rung had to ship something a person could see working on the phone.

First, make the simulator move like a real robot. It was a grid where the robot turned only in steps of 90 degrees, and nav2, ROS 2's route planner and driver, cannot drive that. The simulator needed a smooth position, and it had to take a speed for the left wheels and a speed for the right, the way the real board would. That one change was what everything else waited for.

Then measure the old way of steering before replacing it. The brain (the program that picks each move) had its own steering, and it flickered left and right around a target. Measuring that first gave a baseline, so the later comparison with nav2 would be a number.

Then give ROS 2 something to read. The robot server gets three new routes. They carry the wheels, the simulated laser's 360 readings, and the true position, sim-only and named so. On real hardware the true position must come back as "unavailable", never a plausible guess.

Then add the ROS 2 pieces one at a time, all inside one container on a laptop.

- a description of the robot's body, with where the wheels, laser and camera sit and the camera on a joint that pans;
- the simulator plug-in, plus twist_mux, a standard part that ranks drivers, set to our existing order (stop beats a person on the D-pad, who beats the brain);
- slam_toolbox, which draws the map and corrects drift, graded live against the true position;
- nav2 and collision_monitor, which slows any command that would hit something. Our own safety code stayed. It kept guarding a person's driving and the vision-led moves.

Last before buying anything, build a fake motor board. It is a program that pretends to be the board on a virtual serial port, speaking its real message format. That lets us write and test the real plug-in before the board exists. It also lets us check a belief nobody had verified, that the board's own heartbeat stops the motors when the computer goes silent.

Only the last two phases needed hardware. Order and assemble the robot, then swap the simulator plug-in for the real one and test the laser in real rooms. On hardware day you test physics (laser returns, wheel slip, the computer's load, the serial cable). The logic, the parameters and the behavior were all settled at a desk.

## What only the hardware can tell you

The plan listed five physical questions no simulator here could answer.

- how the laser behaves on glass, mirrors and dark matte surfaces;
- vibration from the mounting;
- how busy the robot's own computer gets compared with a laptop;
- how much the real wheels slip;
- the electrical behavior of the serial cable, beyond its message format.

Each one went on the hardware-day list.

One practical bonus came with it. The usual way to see inside a ROS 2 robot is a desktop viewer called RViz, which is awkward to run from a container on a Mac. The plan did without it. The twin does that job, on a phone.

## What it led to

This plan became the route the project followed. The simulator plug-in, the driver ranking, the mapper and nav2 all came to run against the simulated house. Our own safety code still holds the last check, outside the container. By November there was enough of it to need explaining from the ground up, for someone who has never heard of ROS 2. That explainer is the next entry, What is ROS 2, and why does this robot keep it in a box?

<details class="notes">
<summary>Full technical notes, as recorded</summary>

*Build plan, revised September 25, 2026. It supersedes the four-track plan of September 24. Nothing was ordered when this was written.*

Adopting ROS 2 without giving up the digital twin. The whole stack (nav2, slam_toolbox, ros2_control, TF) runs against the grid world on a laptop, and hardware day becomes a plugin swap.

## The mechanism

### One contract, two plugins

`hardware_interface::SystemInterface` is `RobotInterface` by another name: `read()` pulls state, `write()` pushes commands, and **nothing requires the hardware to be real**. Write two implementations of it and everything above the line is identical in both cases.

No Gazebo. The simulator you already have (`GridWorld`, `MockRobot`, `MockWorld`'s 360-ray ring) becomes the robot ROS drives. A second simulator would be a second thing to disagree with the first.

```text
                 the twin, on a phone
         (map · pose · goal · D-pad · error)
                          │ HTTP
┌─ one container: the only place rclpy exists ───────────────────────────────┐
│ bridge node                                                                │
│   GET /world/pose · /world/map · /world/truth                              │
│   POST /nav/goal · /cmd · GET /nav/status                                  │
│                                                                            │
│ nav2 ──> twist_mux ──────────> collision_monitor ───> ros2_control         │
│ (plan ·   (M4's order,          (M3's veto,            (diff_drive)        │
│  control · as config)            standard)                                 │
│  recover)                                                                  │
│                                                                            │
│ slam_toolbox            robot_state_publisher       robot_localization     │
│ (/map · map→odom TF)    (URDF · base_link ·         (EKF: wheel            │
│                          laser · pan)                odometry + IMU)       │
│                                                                            │
│ ══ hardware_interface::SystemInterface: read() / write(): THE SEAM ══════  │
│ picar_sim_hardware                    │ picar_hardware                     │
└──────────│────────────────────────────┴──────────│─────────────────────────┘
           │ HTTP                                  │ USB JSON
           ▼                                       ▼
robot/server.py, mode: sim                the real robot
  GET /wheels · POST /wheels:               ESP32: velocity PID, encoders,
    rad/s, encoder counts                     IMU, deadman
  GET /world/scan: MockWorld's              RPLidar C1: sllidar_ros2
    360-ray ring                              publishes /scan
  GET /world/truth: the pose SLAM           no ground truth exists here
    is graded against
TODAY: laptop only, no purchase           HARDWARE DAY: swap one plugin
```

**Everything above the seam is written once and never changes.** The left column is what you build now, on a laptop; the right is what replaces it when the boards arrive. The asymmetry at the bottom is the point: the simulator can publish the true pose, so `slam_toolbox` can be *graded*. A real living room cannot do that.

## Why this is better, not merely equal

### The sim knows the answer

On hardware you can watch SLAM produce a map and judge whether it looks like your house. You cannot measure its error, because nothing in the room knows where the robot actually is.

`GridWorld` does. So the twin can draw **the estimated pose against the true pose**, plot the error, and show it collapsing at the moment a loop closes. Feed the odometry an opt-in drift model (exactly the pattern `sim/sensors.py` already uses for the distance sensor) and loop closure has something to close.

That turns the map view from a picture into an instrument, and it makes every nav2 parameter tunable against a number instead of an impression.

| Question | On hardware | In the twin |
|---|---|---|
| Is the map right? | Looks about right | **Error in meters, per frame** |
| Did the loop close? | The map stopped looking doubled | **The pose jumped and error fell to X** |
| Is the TF tree correct? | Things drive oddly | **Estimated and true disagree by a fixed offset** |
| Does the controller flicker? | It looks jittery | **Median command run-length, P25's metric** |
| Does recovery work? | Block it and see | Block it and see, plus a repeatable scenario |
| Does the lidar survive glass? | **Only here** | No. A raycaster is geometrically perfect |

## The plan

### Ten phases, nine of them on a laptop

R0–R7 need no purchase. Each ships something to press, per §7. This supersedes the earlier four-track version, which assumed Track D could only be watched on hardware.

### Make the simulator continuous (no ROS yet)

**R0. Continuous pose and differential-drive kinematics.** This is C2 and 1.14's continuous motion, merged, and it is the one phase everything else waits on. `sim/grid_world.py` currently holds `robot_x: int`, `robot_y: int` and a four-value `Heading` enum. nav2 cannot drive that.

- `GridWorld` gains a float pose: `x`, `y`, `theta` in radians
- `MockRobot` takes **left and right wheel angular velocities** and integrates the diff-drive model over `dt`, using `sim.realtime` (S4, already built)
- Encoder counts fall out of that integration, so `get_odometry()` reports what the real board will
- Continuous collision against wall cells: `renderer.cast_ray()` already does the geometry

Taking *wheel* velocities rather than a twist is deliberate: it puts `diff_drive_controller`'s kinematics under test with the same track-width and wheel-radius parameters that will ship.

> **Watch this:** Drive the D-pad in the Sim tab. The robot rotates through angles that are not multiples of 90°, the FPV and depth strip track smoothly, and a move genuinely occupies its duration.

**R1. P25's A/B, finally runnable.** `brain/goal_pose.py` is built, unit-tested and default OFF because the comparison had nowhere to run: the sim turned in 90° quanta against a 10° center band, so every turn overshot and flipped the error's sign. R0 removes that. Wire it into `brain/tiered.py`, add median-run-length and immediate-reversal metrics to `control/walk_eval.py`, run the A/B.

Do this *before* ROS, so you have a baseline number for the flickering controller. R6 will beat it, and you will be able to say by how much.

> **Watch this:** The run-length metric rises above 1.0 and the log stops alternating LEFT/RIGHT on a stationary target.

**R2. Three routes, so the sim can be a robot to ROS.**

- `GET /wheels` / `POST /wheels`: per-wheel position and velocity, the shape `read()` and `write()` want
- `GET /world/scan`: `MockWorld` already casts **360 rays, one per degree**; this publishes the ranges rather than only the cells they marked
- `GET /world/truth`: the true pose, **sim-only and named so**. The hardware backend must return "unavailable", never a plausible guess

> **Watch this:** A new "ground truth" ghost on the twin's map beside the robot. Identical today, which is exactly what makes it useful once SLAM is the one drawing the robot.

### ROS, against the simulator (Docker on the laptop, still no purchase)

**R3. The URDF and the TF tree.** `base_link`, two wheel joints, `laser`, and `camera_link` as the child of a **revolute pan joint**: the ST3215. Track width and wheel radius as parameters; the chassis measurement gets a placeholder and a TODO that bring-up resolves.

Two things this buys immediately. §900's 11–14 cm sensor-to-bumper offset (a term the collar has never had) becomes a transform rather than a constant. And every bearing computation composes through the pan joint automatically, which is the general form of what `goal_pose.py` does by hand.

> **Watch this:** The frames drawn on the twin's map view (where the laser is, where the camera is pointing) swinging as you pan the servo.

**R4. `picar_sim_hardware`: ros2_control drives the grid world.** The plugin, plus `diff_drive_controller`, `joint_state_broadcaster`, `twist_mux` configured with `AGENT-HARNESS.md` §4.1's order (`stop > manual D-pad > remote mission > local brain`), and a `sim_scan_node` republishing `GET /world/scan` as `sensor_msgs/LaserScan`.

From here there is **exactly one writer to the wheels**, and M4's decision survives as priorities rather than as branching in `robot/server.py`.

> **Watch this:** The twin's D-pad drives the robot through the entire ROS chain: same picture, different plumbing. Then start a mission and grab the pad: it still ends `preempted`, the log still names `twin-dpad`, and authority still lapses on silence.

**R5. `slam_toolbox`, and the error readout that grades it.** SLAM in mapping mode over the simulated scans. The bridge serves `GET /world/pose` and `GET /world/map` from `slam_toolbox` instead of `MockWorld`: the routes the twin already consumes, which is N1's wall doing its job.

Then add the opt-in odometry drift model (`sim.odom_drift`, following `sim/sensors.py`'s pattern: per-wheel scale and slip error, default off). Without drift there is nothing for loop closure to correct.

> **Watch this:** The map view's new **"map source: sim / slam"** toggle, the ground-truth ghost beside the estimated robot, and a live error number. Drive a lap: watch the error grow, then **watch the pose jump and the error collapse** when the loop closes. This is the observation hardware cannot give you.

**R6. nav2 and `collision_monitor`.** Costmaps, global planner, local controller, recovery behaviors, and `nav2_collision_monitor` between the mux and the base, reading `/scan` directly, with the footprint term the hand-written collar never had. `robot/safety.py` is **not deleted**: it keeps the teleop and vision-policy paths.

Then run R1's metric against nav2's controller. A DWB or MPPI planner scores trajectories with continuity in the cost function; it should not flicker. **That comparison is a number, and R1 is its baseline.**

> **Watch this:** Tap a goal on the twin's map; the planned path draws; the robot follows it. Drop a wall in front of it and watch recovery fire. Then read the run-length metric against R1's.

**R7. The fake ESP32, and the real plugin against it.** A simulated serial peer on a pty speaking `HARDWARE-BOM.md` §4.2's real protocol: `T=1/11/13/126/130/131/136` and the `1001`/`1002` feedback frames. `PLAN-onboard-perception.md` C3 names this as the reason the ESP32 deadman cannot be drilled: *"nothing in this repo simulates a serial peer."*

`picar_hardware` is then written and tested against it, before the board exists. It also falsifies the belief §4.2 marks unverified, that the heartbeat stops the motors.

> **Watch this:** A drill in the twin's picker that severs the serial link mid-mission. The fake board's heartbeat expires and reports motors stopped, with the watchdog readout staying quiet, which is the point.

### Hardware

**R8. Order and bring up.** `JETSON-BOM.md` as priced, plus the **latching emergency stop in the motor rail** that 1.16 #19 flags as absent from every bill, and a decision on pack capacity. `HARDWARE-BOM.md` §5 order, unchanged: firmware check on the 19 V adapter never the battery, JetPack, Wi-Fi, camera, motor pin order, encoder sign, then the three firmware constants that are wrong for this chassis and the track width the URDF is waiting for.

> **Watch this:** The twin's D-pad moving real wheels, and the e-stop killing them mid-move with the software none the wiser.

**R9. Swap the plugin; validate the lidar; re-run everything.** `picar_sim_hardware` → `picar_hardware`, and `sim_scan_node` → `sllidar_ros2`. **Nothing above the seam changes.** Then N5's real work, which no simulator can do: sanity-check scans in the actual house against glass, mirrors, dark matte and mounting vibration, and re-read P7e here.

What you are testing on hardware day is *physics*: lidar returns, wheel slip, CPU contention, the serial link. The logic, the frames, the parameters and the behavior were all settled at a desk.

> **Watch this:** The same map view, the same goal-tap, the same recovery, now in a real room. Drive at glass and watch what the ring does; that readout *is* the validation.

## Honest residue

### What the twin still cannot tell you

Five things, and they are all physical. Each one is a hardware-day item rather than a gap in this plan.

| Unknown | Why the sim can't | Where it lands |
|---|---|---|
| Lidar on glass, mirrors, dark matte | A raycaster always returns the geometric answer | R9 / N5 |
| Mounting vibration | No mechanical model | R9 / N5 |
| CPU contention | A laptop is not 6 A78AE cores at 25 W | R9, plus P7b's preprocessing work |
| Wheel slip magnitude | You can model slip; the real coefficient is unknown | R8 calibration |
| Serial electrical reality | R7's pty tests the protocol, not the wire | R8 |

> **One setup cost worth knowing up front**
>
> You are on macOS, so ROS 2 means Docker. Every node lives in one Linux container, which keeps DDS entirely container-internal: no multicast-across-Docker problems. The container reaches `robot/server.py` on the host through Docker's name for the host machine, and publishes the bridge's port back out to the twin.
>
> A useful consequence: **you never need RViz.** Getting X11 out of Docker on a Mac is the usual misery, and the twin is doing RViz's job, on a phone, which RViz cannot.

*R0–R7: no purchase. R8–R9: hardware. Supersedes the four-track plan of 2026-09-24. Nothing ordered.*

</details>

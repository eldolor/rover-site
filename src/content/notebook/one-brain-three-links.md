---
title: "Three cables and a fence: how the robot's parts were meant to talk"
description: "Before anything was bought, every sensor was drawn reaching the computer over three cables, and ROS 2 was fenced into one box. The fence cut through the loop that drives the wheels."
date: 2026-09-24
tags: [architecture, ros2, hardware]
sourceArtifact: "00d4ef5f-39d0-4498-9e18-6f6266d144e1"
---

A robot that finds things in a house needs its parts to talk to each other. The camera has to show the brain what is in front of it. The laser that measures distance has to report walls and chair legs. The wheels have to say how far they turned. Before a single part was ordered, on 24 September 2026, we drew how all of that would reach the robot's computer, and how the software on it would be divided up.

Two questions shaped the drawing. How many cables does the computer need? And where does ROS 2 fit? ROS 2 is the robotics industry's standard toolkit: free, well-tested programs for drawing maps and planning routes, which we did not want to write ourselves.

The answer on paper: three cables carry everything, and ROS 2 is fenced into one sealed box that the rest of the robot can only ask three simple questions. The drawing also showed the fence cutting through the loop that steers the wheels, and it flagged that as the decision most worth re-opening.

## Every sensor reaches the computer over three cables

The computer is an NVIDIA Jetson, a credit-card-sized board with a graphics chip for running AI models. In this first drawing it had three connections. A ribbon cable went straight to the camera. A USB hub carried the other two: one to the lidar (a spinning laser that measures the distance to everything around it), and one to the motor board.

The motor board is the quiet hero. It carries an ESP32, a small, cheap microcontroller that does all the low-level work: it runs the motors, counts wheel turns, reads a motion sensor and the battery, and moves the servo that pans the camera. Everything it knows comes back to the Jetson as a single stream of short text messages.

In short, from the Jetson:

* **Ribbon cable:** the camera.
* **USB hub, first link:** the lidar.
* **USB hub, second link:** the motor board, which looks after the motors, wheel counters, motion sensor, battery and the camera's pan servo.

So there was no tangle of sensors to manage. Three device drivers, nothing to referee between them. The specific lidar and camera in this drawing were the plan at the time; later entries in this chapter describe the robot with a different lidar and a depth camera, but the shape stayed the same.

## ROS 2 is fenced into one box, and a test guards the fence

The usual instinct is to make ROS 2 the backbone of the whole robot, so that every program speaks it. We did the opposite. ROS 2 runs as one service in a container (a sealed software package that can be started, stopped or replaced as a unit). The rest of the robot reaches it with three plain web requests: where am I, what does the map look like, and go to this spot.

Nothing outside that box is allowed to use ROS 2 directly. Only plain numbers, angles in degrees and a simple grid of free, occupied and unknown squares cross the fence. None of ROS 2's own formats leak out.

The reason is written as a warning about how fences fail. They are not knocked down; they wear away, one reasonable shortcut at a time. A ROS lookup here because converting was awkward, a ROS message there because it already had the right shape. Each step looks sensible, and by the end the wall is gone. So the rule became an automated test that scans the source code and fails on the line someone writes, before any ROS code existed at all.

Why protect the rest so carefully? Because the rest is the valuable part: the brain that decides where to search, and the two simple contracts it uses to talk to the robot's body and to the world. A fence keeps them independent of whatever sits behind it.

## Reading a map over the fence is cheap; driving through it is not

Two of the three requests were clearly fine. A map of a house is roughly a hundred thousand squares and changes slowly, so the rest of the robot can ask for it now and then. The robot's position is small enough to ask for freely.

The third, "go to this spot", is different. It is not a question; it starts a control loop. ROS 2's route-planner, nav2, wants laser scans and wheel counts coming in, and speed commands going out, ten to twenty times a second. With the fence in place, every one of those commands has to cross a web request and then a serial cable before it reaches a motor.

The drawing set out the options plainly. Give the fence a fast lane for driving, which is exactly the first crack it warned about. Let the route-planner run in a weakened form. Or move the motor board's cable inside the box, which just moves the fence. The cleanest idea was a read-only fence: the rest of the robot reads the map and position from ROS 2, but planning stays on our side, next to the safety code. The note's advice was to argue the choice on who owns the control loop, not on speed.

## Faster messaging would not have helped

The obvious objection: ROS 2's own messaging, called DDS, is much faster than a web request. True, and it does not matter here. The note lined up every hop a command takes against the time a scan takes.

| Hop | Rough time |
|---|---:|
| ROS 2 messaging, same computer | ≈0.3 ms |
| One web request across the fence | 1–3 ms |
| Serial cable to the motor board | 5–15 ms |
| One full lidar sweep | 100 ms |

The fence adds a few milliseconds. The cable that cannot be removed costs more, and the lidar sweep costs far more. Against a reaction budget of 250–300 ms, a 1–3 ms web request is well under one percent. The two figures for messaging and web requests were rough estimates, not measurements on this hardware; the serial and lidar figures were the project's own.

So speed was not the problem. Three real ones were. ROS 2 pushes messages out as they happen, while a web request has to ask, so a twenty-times-a-second controller over the web means asking constantly, mostly for nothing. The fence had no route for speed commands at all, only for destinations. And nothing beyond it spoke ROS 2 anyway: delete the fence and the command still leaves as a text message down a serial cable.

## Everyone builds a fence; ours sat one step lower

Commercial delivery and warehouse robots share two habits. They split the work between a Linux computer for maps and planning and a separate microcontroller for motor loops and the safety interlocks that must fire even when Linux is busy. And they never trust a safety function to ROS 2, which is not certified for it: the emergency stop is separate hardware in every commercial machine.

Where they differ from us is the fence. A typical company lets ROS 2 own everything from the route down to the motor controller, and puts its fence at the cloud, where nobody exposes ROS 2 to the internet. Our fence guarded the brain instead, one step lower, which left the route-planner's speed commands with nowhere to go.

Those companies do not have our problem, because their code is the ROS 2 stack. Ours is not. That pointed to a middle path rather than a reversal: let ROS 2 own the map and route layer completely, all the way down to wheel speeds, and keep the fence read-only for the brain above it.

The note ended with open items, all honest about what was unknown. The motor board needed its own dead-man's switch, so the wheels stop if the link to the Jetson dies. There was no physical emergency stop button on the parts list. Whether a silent computer really stops the motors was marked unverified. And some low-level setup of the motor board was still to do. Update, December 2026: the board now stops the wheels within 200 milliseconds of silence from the computer (it was 1.5 seconds until late November 2026), beside a watchdog in the robot's server software that stops the motors when commands stop arriving. The 200 ms stop has been checked in the simulator, whose copy of the board runs the board's own program, but not yet confirmed on the real board, so that question is only half answered.

## What it led to

The middle path was taken seriously the very next day. A revised plan moved the speed commands, the driver-ranking and a ROS 2 collision check inside the box, while our own safety code stayed outside it, and it found a way to build all of it before buying anything: let ROS 2 drive the simulator. That plan is the next entry, Letting ROS 2 drive the simulator before buying any hardware.

<details class="notes">
<summary>Full technical notes, as recorded</summary>

*Hardware architecture, 24 September 2026. Nothing was ordered when this was written.*

Every sensor on the car reaches the Jetson over exactly three cables. ROS 2 is in the design for one job only, and it sits behind a wall a test enforces.

| Camera | Driver board | Lidar | Wheel count | Per count | Collar speed |
|---|---|---|---|---|---|
| CSI CAM0 | 115200 8N1 | 460800 8N1 | 1760 /rev | 0.116 mm | 0.40 m/s |

## Layer one: copper

### The physical topology is genuinely one-to-one

There is no sensor bus fanning into the Jetson. Three device drivers, no middleware, nothing to arbitrate. The ESP32 is the aggregator for everything low-level, and all of it returns as a single newline-delimited JSON stream.

```text
Jetson Orin Nano Super   (central brain · Ubuntu 22.04 · 8 GB shared
                          · perception · planning · SLAM)
 │
 ├── CSI CAM0 · 22-pin ──> IMX219 camera (62.2° × 48.8° · fixed focus)
 │
 └── USB ──> USB hub (4-port, powered)
              │
              ├── USB-UART ──> RPLidar C1 (460800 · 10 Hz ring)
              │
              └── 115200 JSON ──> General Driver (ESP32-WROOM-32)
                                   velocity PID, 20–50 Hz
                                   quadrature counting
                                   IMU + Kalman filter
                                   pack volts and amps
                                   servo bus master
                                   firmware: Arduino/GPL
                                   │
                                   ├── PWM ──> 2 × 520 motors (65 mm · 1760 cts/rev)
                                   ├── I²C ──> IMU · INA219 (9-axis · pack V/I)
                                   └── TTL ──> ST3215 pan servo (1 Mbps · 4096 steps)
```

**Three cables, then a fan-out one processor down.** The camera is the only direct sensor; the lidar and the ESP32 share a hub. Everything in the right-hand column is invisible to the Jetson except as fields in an ESP32 reply frame, which is why the fan-in never needed a bus.

## Layer two: software

### ROS 2 is a library, not the bus

The usual instinct is to make ROS the middleware for the whole robot. `PLAN-mapping.md` §0 does the opposite: ROS runs as **one containerised service** exposing three routes, and nothing outside it may import `rclpy`.

The reason is stated as a failure mode rather than a preference: containment is not self-enforcing. It degrades one reasonable shortcut at a time: a TF lookup here because the conversion was awkward, a message type there because it was already the right shape. Each step looks locally sensible and the wall is gone by the end. So the rule is a source scan, written before any ROS exists.

```text
brain/   reasoning, hardware-agnostic
         vision · tiered perception · memory · planner (unbuilt)

control/ the mission loop
         RemoteRobot                       RemoteWorld
            │ /action · /distance             │ GET /pose · GET /map · POST /goto
            │ /depth · /world/pose            │
- - - - - - - - - - - - process boundary · HTTP - - - - - - - - - - - - -
            ▼                                 ▼
robot/server.py                    service/slam/
  RobotInterface implementation      the ONLY place rclpy may be imported
  safety.py holds the veto           sllidar_ros2 driver · slam_toolbox · nav2
  1.0 s watchdog (B3.1)              TF frames · URDF · encoder odometry fused
  owns the serial link                 with scan matching
            │ USB serial             swap what is behind the wall; change no consumer
            ▼                                 │ /scan
ESP32 driver board                 RPLidar C1
  115200 · newline-delimited JSON    460800 · its own USB-UART adapter
```

No ROS types cross the HTTP line: no TF frames, no quaternions, no covariance, no message types. `tests/test_ros_containment.py` is a source scan: it fails on the line someone writes, not on the machine that happens to have ROS.

**The wall is three routes wide.** `world/interface.py` carries plain floats, degrees and a tri-state occupancy grid. A quaternion appearing there means the wall has become decorative. Everything ROS-native lives inside `service/slam/` and converts on its own side.

## The seam

### Reading a map is cheap. Driving is not.

Two of the three routes are fine over HTTP. A house is roughly 10⁵ cells and changes slowly, so `map_version` makes the map pollable and the pose is small enough to fetch freely.

`POST /goto` is the one that should be re-examined before N6 is built, because it is not a read: it opens a control loop that has to close through two process boundaries and a JSON encode on every cycle.

```text
RPLidar C1 ──10 Hz──> nav2 local planner ══POST /goto══> robot/server.py ══JSON══> ESP32
(360° ring)           (inside service/slam/)  ┆           (safety.py            (velocity PID)
     ▲                                  process boundary    arbitrates here)          │
     │                                                                               ▼
     └──────────── the world moves; the next scan differs ──────────────── wheels turn

one control cycle: two boundaries and a serialisation, every pass
(══ marks the hops that only exist because of the wall)
```

**The marked hops are the ones that only exist because of the wall.** nav2 wants scan and odometry in, and velocity out, at roughly 10–20 Hz. Under this design those commands cross an HTTP boundary and a USB serial boundary before reaching a motor.

> **The decision worth re-opening**
>
> Either the wall grows a fast path for `/goto` (which is the first crack, and exactly how containment erodes), or nav2's local planner runs degraded, or the ESP32 link moves inside the container and the wall simply relocates.
>
> The cleaner alternative is a **read-only wall**: keep `GET /pose` and `GET /map`, drop `POST /goto`, and leave planning on the project's own side where `safety.py` and the arbitration order already live. The plan half-knows this: N6 is marked hardware-gated and describes itself as changing nothing visible on purpose.
>
> Argue it on **who owns the control loop**, not on transport throughput. The next section is why that distinction matters.

## Layer three: transport

### DDS is faster. It does not matter here.

ROS 2 defines no wire protocol of its own. It specifies an abstraction, `rmw`, and ships DDS implementations underneath it: **Fast DDS** is the default on Humble, **Cyclone DDS** the common swap. Both speak RTPS over UDP between hosts, drop to shared memory between processes on one host, and skip the transport entirely for nodes inside a single process, where a publish is a `shared_ptr` handed across.

So yes, DDS is faster than HTTP, by a margin this robot cannot spend. Put the hop the wall adds against the hops it cannot remove.

| Hop | What it is | Latency | Kind |
|---|---|---:|---|
| Intra-process | `shared_ptr`, no transport | ≈0.01 ms | carried by DDS |
| DDS shared memory | Fast DDS SHM · Iceoryx | ≈0.05 ms | carried by DDS |
| DDS over UDP loopback | RTPS, same host | ≈0.3 ms | carried by DDS |
| HTTP + JSON loopback | one `/goto` round trip | 1–3 ms | added by the wall |
| Jetson → ESP32 serial | 115200 baud, §900 | 5–15 ms | physical, cannot be removed |
| RPLidar scan period | 10 Hz, §900 | 100 ms | physical, cannot be removed |

**The hop the wall adds sits two decades below the hop it cannot remove, which sits another decade below the sensor.** The two lower figures are the project's own (§900's reaction-path table); the DDS and HTTP figures are order-of-magnitude approximations, not measurements on this hardware. Against a 250–300 ms reaction budget dominated by the 100 ms scan period, a 1–3 ms round trip is well under one percent.

Which means **"DDS is faster" is not a good reason to move the wall.** Three things are real, and none of them is throughput.

- **Push versus pull.** DDS is publish/subscribe; HTTP is request/response. A 20 Hz controller over HTTP means polling at 20 Hz, mostly for empty responses, or long-polling, or SSE. You end up rebuilding pub/sub, badly. The cost is code you have to get right, not nanoseconds.
- **The route shape is wrong.** `POST /goto` is goal-shaped: send a destination, rarely, and HTTP is a fine fit. But nav2's local planner emits `/cmd_vel` continuously at ~20 Hz, and the wall has no velocity route. Either that output never leaves the container, or the wall stops being three routes.
- **Nothing downstream speaks DDS.** Delete the wall entirely and the command still lands in `robot/server.py`, then leaves as newline-delimited JSON at 115200 baud. That serial hop is an order of magnitude more than the HTTP one you just removed.

## Layer four: the field

### Everyone puts the wall somewhere. Almost nobody puts it here.

Two patterns are close to universal in production delivery and AMR stacks. The first is the split this project already made: a Linux board for perception, planning and logging, and a separate microcontroller for motor loops, encoder timestamping and **interlocks that must fire even when Linux is busy**. The second is that **no safety-rated function rides on ROS 2**: it is quality-managed, not certified to ISO 13849 PL-d or ISO 3691-4, so the emergency stop is separate hardware in every commercial machine.

The difference is where the software boundary falls. The conventional stack lets ROS own everything from the global plan down to the hardware interface: `nav2` into `ros2_control`, and increasingly the MCU itself joining the graph through **micro-ROS**, which runs XRCE-DDS on the microcontroller and bridges to full DDS through an agent on the Linux side. HTTP appears only at the cloud edge, where nobody exposes DDS to the internet.

```text
Conventional delivery-bot stack          vision-picar as designed
───────────────────────────────          ────────────────────────
Fleet · cloud · teleop                   brain/ — semantic planning
  gRPC · MQTT · WebRTC                     which room, what to search
- - - HTTP boundary - - -
Semantic planning                        control/ — the mission loop
  mission, rooms, targets                  RemoteRobot · RemoteWorld
                                         - - - HTTP boundary - - -
Global + local planning   ┐ ROS 2        Global + local planning   ] ROS 2
  nav2 · costmaps · recovery│ graph        nav2, inside service/slam/
Velocity control            │            Velocity control
  cmd_vel · ros2_control    │              cmd_vel has no route across the wall
Real-time loop, on the MCU  ┘            Real-time loop, on the ESP32
  micro-ROS · XRCE-DDS over UART           newline-delimited JSON, 115200
Motors                                   Motors

Safety-rated stop: a separate hardware path in both — e-stop, safety relay,
MCU watchdog. Never ROS.
```

**Same six rungs; the boundary sits one rung lower here.** In the conventional stack ROS spans planning through the hardware interface and the wall guards the cloud edge. Here the wall guards `brain/` instead, which leaves nav2's velocity output with nowhere to go: the gap the previous section describes, drawn against what it is usually compared to.

**The field does not have this project's problem.** For a company whose codebase *is* the ROS stack, there is nothing to contain. Here there is: `brain/`, `RobotInterface` and `WorldInterface` are the asset, and the containment rule genuinely defends them.

Which points at a hybrid rather than a reversal: let ROS own the metric layer completely, including `cmd_vel` through `ros2_control`, and keep the wall **read-only** for the semantic layer above it. The containment test stays meaningful where it matters, and stops bisecting a control loop.

## Before the boards arrive

### What is still unresolved

Nothing is ordered. These are the items that touch the interaction between the Jetson, the ESP32 and the sensors specifically. The rest of the pre-flight list is in `HARDWARE-BOM.md` §5.

| Source | Item | Status |
|---|---|---|
| 1.16 #6 | The ESP32 needs its own deadman, a fourth failsafe. B3.1/2/3 cover the watchdog, the vision budget and a hung tick; none covers the link dying while the ESP32 holds a velocity. It is the only guard that survives the Jetson locking up. | Open |
| 1.16 #19 | No physical emergency stop. A latching button in the motor rail is about $3 and is absent from the bill entirely. | Open |
| §4.2 | No explicit e-stop command exists in the firmware. Zero speed plus the heartbeat is the fallback, and the belief that silence stops the motors is marked unverified. | Verify |
| §4.2 | The motor board's firmware settings need changing for this chassis. | Replace |
| §8 | Where the VL53L1X pair and bumper switches connect: ESP32 I²C expansion (shares the bus, needs GPL firmware changes) or the Jetson 40-pin header. | Undecided |
| C3 | The deadman cannot be drilled pre-hardware: the board was not yet ordered and nothing in the repo simulates a serial peer. Either that half moves to hardware day, or C3 grows a simulated peer first. | Open |

*Sources: `HARDWARE-BOM.md` §2, §4.2; `PLAN-mapping.md` §0, N5–N6; `PLAN-onboard-perception.md` §3.3, 1.16. Nothing ordered.*

</details>

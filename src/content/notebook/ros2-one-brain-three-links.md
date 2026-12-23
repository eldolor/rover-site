---
title: "ROS 2: Three cables and a fence, how the robot's parts were meant to talk"
description: "Before anything was bought, every sensor was drawn reaching the computer over three cables, and ROS 2 was fenced into one box. The fence cut through the loop that drives the wheels."
date: 2026-09-24
tags: [architecture, ros2, hardware]
sourceArtifact: "00d4ef5f-39d0-4498-9e18-6f6266d144e1"
short: true
---

On September 24, 2026, before I had ordered a single part, I drew how the robot's parts would reach its computer. I also drew where ROS 2 would fit. ROS 2 is the robotics industry's standard toolkit, with free programs for drawing maps and planning routes.

Think of a restaurant kitchen with a pass. Waiters hand orders across the counter and never walk in. That works for orders, and badly for a job that needs a quick back-and-forth many times a second.

On paper, three cables carry everything, and ROS 2 sits in one sealed box that the rest of the robot can only ask three simple questions. The box's fence, the rule that only those three requests may cross, cut through the loop that steers the wheels.

## Three cables, and a fence guarded by a test

The computer, an NVIDIA Jetson, had a ribbon cable to the camera and a USB hub to the lidar and the motor board. The motor board's ESP32 runs the motors and reports everything back as one stream of short text messages.

ROS 2 runs in one container, reached by three web requests. An automated test fails on any line that reaches past the fence, and we wrote it before any ROS code existed.

## Driving through the fence was the weak spot

Reading the map was cheap. However, nav2, ROS 2's route-planner, sends speed commands ten to twenty times a second, and the fence had no route for them.

The design note estimated 1–3 ms for a web request against a reaction budget of 250–300 ms, about one percent or less. Both are design estimates, with nothing measured on hardware, and the note argued the choice on who owns the control loop.

That pointed to a middle path. Let ROS 2 own the map and route layer down to wheel speeds, and keep the fence read-only for the brain above it.

The full story is in the article [ROS 2: Three cables and a fence, how the robot's parts were meant to talk](../../articles/ros2-one-brain-three-links/). It adds the table of every hop's cost, how commercial robots place their fence, and the open items, one of them half answered since in the simulator.

## What it led to

I took the middle path seriously the very next day, in [Path planning: Letting ROS 2 drive the simulator before buying any hardware](../../articles/path-planning-the-twin-drives-the-nav-stack/). The next entry, [Watchdogs and failsafes: What stops the robot when its own software fails?](../../articles/watchdogs-two-processes-three-failsafes/), looks at the guards on our side of the fence.

<details class="notes">
<summary>Full technical notes, as recorded</summary>

*Hardware architecture, September 24, 2026. Nothing was ordered when this was written.*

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

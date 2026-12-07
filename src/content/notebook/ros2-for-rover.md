---
title: "What is ROS 2, and why does this robot keep it in a box?"
description: "ROS 2 explained from nothing: the plumbing between robot programs, maps, drift and route planning. And why this robot fences it into one container and keeps judgement and safety outside."
date: 2026-11-05
tags: [ros2, explainer, architecture, simulator]
sourceArtifact: "8b0fac3b-89fa-4c7c-b2dc-22697a29a53e"
---

A robot is not one program. It is a dozen small programs that pass information to each other many times a second: one reads the laser, one turns the wheels, one draws a map, one plans a route, one checks that nothing is about to be hit. Something has to carry all those messages, in formats every program agrees on.

For most robots that something is ROS 2, the Robot Operating System. Despite the name it is not an operating system. It is the plumbing between robot programs, plus a large library of free, well-tested parts that already plug into it. For a robot that searches a house, two of those parts matter most: one that draws a map of the house as the robot drives, and one that plans and drives routes across that map. Writing either from scratch would take a small team years.

So we use ROS 2. But we keep it in one sealed box, reached through one small door, and we keep the robot's judgement and its safety outside the box. This entry, written in November 2026, explains what ROS 2 is from nothing, and why it was fenced in. The search and mapping results in it come from the simulator; the real Rover had not yet run a search when it was written.

## ROS 2 is a group chat for robot programs

Picture the robot as a small company where each employee has one job. ROS 2 works like the company's chat app:

- Each program is a **node**: an employee.
- Nodes post to named **topics**: channels. The laser posts its readings to a channel called /scan ten times a second, and anyone who needs them subscribes. The poster never knows who is listening.
- Every channel has a fixed **message** format, so a laser reading looks the same whoever wrote the program.

That shared format is why ROS 2 was adopted. The free mapper (slam_toolbox) and the free route planner (nav2) plug together because they speak it. Without it, we would invent every format and write all the glue by hand.

We use Humble, the long-term ROS 2 release that matches the Linux NVIDIA ships for the robot's Jetson computer.

## A robot never knows exactly where it is

The cheapest answer is to count wheel turns. Both sides turned ten times, each wheel is 25 cm round, so the robot moved 2.5 m. This is **odometry**. It is instant and smooth, but small errors add up and never go away. In the simulator we made one wheel counter over-read by 3%. After a single lap of the house, odometry was up to 99 cm and 54 degrees off.

The fix is **SLAM**, which stands for simultaneous localisation and mapping: drawing a map and working out where you are on it, both at once, from the laser. It is like walking a dark house with a torch and recognising a corner you passed earlier. Each new laser scan is slid and turned until its walls line up with the map so far. When the robot comes back to a place it has been, the mapper notices, and spreads the built-up error around the whole loop so the map snaps straight. On the same lap where odometry ended 99 cm off, SLAM stayed within 5 cm.

The project's shorthand for the two answers: odometry is what the body says about itself; position on the map is what the world says about the body.

With a map and a position, nav2 can plan. It first grows every wall and chair by half the robot's width, so it can treat the robot as a dot. That is also why narrow doors matter: grow both sides of a doorway that is too tight, and it closes on the planner's map, which then reports no route.

## The fence: ROS 2 lives in one box with one small door

All the ROS 2 programs run together in one container, a sealed software package that can be started, stopped or replaced as a unit. Its only door is a small web server we call the bridge. The phone, the brain and the robot server send it ordinary web requests. An automated test fails the build if any code outside the box tries to use ROS 2 directly.

```text
 Phone         Brain
   │             │
   └──────┬──────┘
          ▼  plain web requests
   Robot server ◄───────────┐
   safety, who drives,      │
   watchdog                 │ wheel
     │      │               │ speeds
     │      └──► ROS 2 container
     ▼           maps, routes,
   Body          wheel maths
 (simulator
  or motors)
```

The main reason is change. The ROS 2 side is where this robot will change most: new packages, newer releases, NVIDIA's GPU-accelerated parts if they earn a place. Behind a fence it can be upgraded, replaced or switched off without touching anything else, because the rest only sees the bridge's fixed routes. The simulator also runs without it, so the phone app works on a laptop with no container at all, and the rest of the code is tested in minutes without ROS 2 installed.

The fence has costs, and they are paid on purpose. Some facts must exist on both sides, such as the wheel size, the robot's outline and the driver rankings, so a test checks every such pair agrees. The bridge has a fixed list of routes and no "send anything anywhere" back door, so it cannot grow into a second copy of ROS 2. Speed is not one of the costs: a web request across the fence takes a few milliseconds, far inside the 50 ms a twenty-times-a-second control loop allows.

## Plumbing goes in; judgement and safety stay out

The rule for what goes in the box is short. Solved problems, where ROS 2's parts beat anything a small team would write, go in. Decisions and safety stay out.

| Piece | Inside ROS 2? |
|---|---|
| Wheel maths, mapping, route planning | Yes |
| Object recognition | No, for now |
| Deciding where to search, asking an AI model | No |
| Safety checks, watchdog, who is driving | No, never |

**Safety stays out** because a safety check is only useful if it works when everything else has failed. If ROS 2 hangs, a check inside it hangs too. The robot server is a small, separate program with nothing else to do.

**The motor board's cable stays out too.** The usual ROS 2 arrangement hands it to a ROS plug-in. Here it belongs to the robot server, and ROS 2 sends its wheel speeds there like any other driver. Think of the motor board as a bank vault and the safety check as the teller: ROS 2 is a customer like any other, and queues at the counter instead of holding its own key. If ROS 2 fails, a person can still drive the robot by hand.

**The brain stays out** because ROS 2 offers it nothing. There is no standard ROS 2 part for "decide where to search next and ask an AI model". The brain makes a few decisions a second and often waits seconds for the cloud, so ROS 2's fast messaging is no help. ROS 2 even ships a ready-made explorer, but it maps a house as completely as it can, rather than searching for a target, and it would stop only when it ran out of places, not when the backpack was found.

So in a search the brain decides where to go, and ROS 2 works out how to get there. The brain reads the map through the bridge, picks the next unexplored edge, and sends it to nav2 as a goal. nav2 drives that leg. On arrival the robot looks around, and the loop repeats.

## Two safety checks in a row, and silence means stop

Every speed ROS 2 sends to the wheels passes two separate checks. First, ROS 2's own collision monitor slides the robot's outline along the commanded motion and slows anything that would touch something within one second. Then the robot server refuses to move forward or back with anything inside 20 cm. Each check can only slow or stop a command, so the stricter one always wins.

One lesson from testing applies to both: a safety check must leave the way out open. An early version blocked every motion near a wall, including turning away from it, and the robot froze beside a door frame.

Silence is treated as danger at every layer, so a crashed program can never leave the motors running:

| Layer | Stops the wheels after |
|---|---:|
| ROS 2's driver ranking and wheel control, when commands stop | 0.5 s |
| Robot server, when the motor board stops reporting | 0.25 s |
| Robot server's watchdog, when no command arrives | 1 s |
| Motor board's own heartbeat | 1.5 s |

If ROS 2 stops answering altogether, only a person may drive until it returns.

## What the simulator proved, and what it cannot

The simulator knows exactly where the robot is, so every estimate can be graded. That is how the hardest problem so far was found. In a furnished test house in the simulator, the map bent 2.5 to 6 degrees in the open rooms, where chair legs show up as rows of dots and few long walls give the mapper something to match. The cause was one setting: the mapper blurred every scan point by 10 cm before matching. Cutting it to 3 cm made two tours of the house agree within 4.2 cm.

Four hand-drawn houses were not enough, either. A search can pass in all four and fail in a fifth. So 1,000 generated floor plans from a public research set were converted into the simulator. On the first 100, the search found the target in 84 against a bar of 90: a failure. All 16 misses were situations the four houses never set up. After a fix, it found 99 of 100, and did as well on two more sets of 100 it was never tuned on.

What the simulator cannot judge is physics and optics: the laser on glass, mirrors and dark surfaces; tyres scrubbing sideways on real floors; camera-based mapping, since the simulated walls have no texture. Those wait for the real car.

## What it led to

With ROS 2 in its box, the robot could map a house and drive a route to any spot the brain chose. That left the brain's own question: when the camera sees something, which way should the robot turn, and when it sees nothing, where should it look? The next entry, Can a vision model tell the robot which way to turn?, put that question to the vision models.

<details class="notes">
<summary>Full technical notes, as recorded</summary>

*Explainer, 5 November 2026. The search, mapping and motion results below come from the simulator; the recognition timing was measured on the Jetson. The real Rover has not finished a search.*

vision-picar is a small indoor robot that searches a house for an object it is asked to find. It uses ROS 2, the robotics industry's standard toolkit, for two jobs: drawing a map of the house as it drives, and planning routes across that map. This document explains those ideas for a reader with no robotics background, then shows how this robot applies them and why it is built the way it is.

How to read it: sections 1 and 2 teach the concepts, one at a time. Sections 3–7 show how the system fits together and the reasoning behind each design choice. Section 8 covers what a simulator can and cannot prove.

## The project in brief

Tell the robot "find the red backpack" from a phone, and it drives through the house, room by room, until it sees the backpack and parks beside it. It has never been shown a floor plan: it maps the house for itself as it goes.

The robot is built from off-the-shelf parts:

| Part | What it is | Its job |
|---|---|---|
| Chassis | Waveshare UGV Rover: six wheels, four of them driven, no steering | Moves; reports how far each side's wheels turned |
| Computer | NVIDIA Jetson Orin Nano Super, a credit-card-sized board with a GPU | Runs everything on the robot, including image recognition |
| Lidar | A spinning laser rangefinder, 360° around, about 12 m range | Sees walls and furniture for mapping and collision checks |
| Camera | Luxonis OAK-D Lite, a depth camera on a pan servo | Looks for the object being searched for |
| Phone app | A web page called the twin | Shows the map and camera, starts searches, and has a D-pad for driving by hand |

The software has three roles. A **brain** decides what to do next: which way to look, where to search, whether that red shape is the backpack. It recognises objects on the robot's GPU, can ask a small vision-language model running on the robot to check what it found (on by default on the car's own computer), and asks a cloud AI model (Claude) only when those cannot decide. A **robot server** owns the body: it enforces safety and decides who is allowed to drive. **ROS 2** supplies the standard robotics machinery between them: mapping, route-planning and wheel control.

**Built in simulation first.** Every behaviour is built and proven against a simulated house before it runs on the real car. The simulator stands in for the body only: it plays the part of the motors, wheels, lidar and camera, and the rest of the software cannot tell the difference. Moving to the real car is therefore a configuration change, not a rewrite. The simulator also offers something a real house never can: it knows exactly where the robot is, so every estimate the robot makes can be graded against the truth (section 8).

## 1. What ROS 2 is

A robot is not one program. It is a dozen small programs that share information many times a second, and ROS is the plumbing that connects them. Picture the robot as a small company where each employee has one job:

- one reads the laser and reports what it sees
- one turns the wheels
- one draws a map of the house
- one plans a route to the kitchen
- one checks nothing is about to be hit

Each needs the others' output constantly. The laser reading alone is wanted by the map-drawer, the route-planner and the safety check, ten times a second. ROS works like a company Slack for these programs:

- Each program is a **node**: an employee.
- Nodes post to named **topics**: channels. The laser posts to /scan ten times a second, and anyone who needs it subscribes. The poster never knows who is listening.
- Every channel has a fixed **message** format, so a laser reading looks the same whoever wrote the program.
- Nodes find each other on their own (DDS discovery), with no central server to configure.

That shared format is the reason this project adopted ROS. Free, well-tested programs already exist for map-drawing (slam_toolbox) and route-planning (nav2), and they plug together because they speak ROS. Without it we would invent every format and write all the glue by hand.

For a software engineer, ROS 2 is not an operating system. It is a typed publish/subscribe middleware plus a large library of robot components that already agree on message types, units and frame names. The table maps its vocabulary onto terms you already know.

| ROS 2 term | Closest software analogy | In this project |
|---|---|---|
| Node | A microservice; several can share a process | twist_mux, slam_toolbox, picar_bridge: 13 processes in the container |
| Topic | A named, typed pub/sub channel, like a Kafka topic with a schema. Many publishers, many subscribers, no replies | /scan, /tf, /cmd_vel/teleop, /map |
| Message | A typed struct defined in an IDL, like protobuf | geometry_msgs/Twist, sensor_msgs/LaserScan, nav_msgs/OccupancyGrid |
| QoS | Per-channel delivery settings: reliable or best-effort, keep the last N, and whether a late joiner gets the last value (transient local, a "latched" topic). A publisher and subscriber whose QoS do not match silently exchange nothing | The map is latched, so nav2 gets it even when it starts late; /tf is reliable |
| DDS / RMW | The wire protocol underneath (DDS), and the plug-in that picks its implementation (RMW) | Cyclone DDS, nav2's recommendation for Humble, replacing the default Fast DDS |
| Service | A synchronous request/reply RPC | Rarely used here |
| Action | A long-running RPC with progress feedback and cancel, like an async job API | nav2's NavigateToPose, cancelled when a person grabs the D-pad |
| Parameter | Per-node config, set at launch from YAML | controllers.yaml, nav2.yaml, slam.yaml, twist_mux.yaml |
| Launch file | A Python-described docker-compose for nodes: what to start, with which parameters and topic renames | picar_bringup/launch/picar.launch.py |
| Lifecycle node | A node with explicit configure/activate states, managed by a supervisor, so a stack starts in order | nav2's servers and collision_monitor, under lifecycle_manager |
| TF2 | A shared, time-indexed cache of where every frame is, fed by /tf (section 2.2) | Everything spatial depends on it |
| URDF / xacro | The robot's physical description as XML with macros: links (rigid parts) and joints (how they move) | picar_description/urdf/picar.urdf.xacro |
| ros2_control | An adapter framework: controllers (the maths) over a hardware plug-in with read() for state and write() for commands, loaded at runtime | diff_drive_controller over our C++ picar_sim_hardware |
| colcon / package | The build tool and the unit of code (C++ via CMake, Python via setuptools), like a monorepo of packages | Four packages under service/slam/src/ |
| Humble | A long-term-support release (a "distribution") pinned to Ubuntu 22.04 | Chosen because the Jetson's JetPack 6 is Ubuntu 22.04 |

## 2. The robot ideas, one at a time

A robot never knows exactly where it is. It keeps several estimates, each measured from a different starting point, and converts between them constantly. Each idea below builds on the one before it and ends with where it lives in this project.

### 2.1 Frames: "where" is always relative to something

A laser that reports "wall, 1 m ahead" means 1 m ahead of the laser. Not of the robot's centre, and certainly not a spot on the house map. Each point of view is a **frame**: an origin, plus directions for forward, left and up.

This robot has these frames:

- **map**: fixed to the house. Its origin is where the robot stood when mapping began.
- **odom**: where the robot thinks it started, going by its wheels. Section 2.3 explains why this differs from map.
- **base_footprint** and **base_link**: the robot's own body, on the floor and at the axle.
- **laser**, **pan_link**, **camera_link**: each sensor where it is mounted; pan_link turns with the camera servo.

ROS's convention (REP 103) is x forward, y left, z up, angles counter-clockwise, in metres and radians. The rest of this project uses x east, y south and clockwise compass angles. The conversion happens in one place only, at the boundary with ROS (section 4.1), so no other code ever has to think about which convention it is in.

### 2.2 The transform tree (TF): converting between frames

A **transform** says where one frame sits relative to another: "the laser is 4 cm ahead of the body's centre and 12 cm up." Chain transforms and you can answer any "where is X relative to Y" question. ROS keeps all of them in one live family tree called **TF**, and any node can ask it. This robot's tree:

```text
map
└── odom                  moved by SLAM (2.4)
    └── base_footprint    moved by the wheels (2.3)
        └── base_link     fixed
            ├── left_wheel, right_wheel
            ├── laser     4 cm ahead, 12 cm up (Waveshare CAD)
            └── pan_link  turns with the camera servo
                └── camera_link
```

Each link has exactly one owner. The URDF (the robot's description file) owns the fixed parts. diff_drive_controller publishes odom → base_footprint. SLAM publishes map → odom. The gap between map and odom is exactly the drift SLAM has corrected.

Every transform carries a timestamp, because the robot moves. "Where was the laser relative to the map at 12:00:03.250?" is a normal question, and TF answers it by interpolating between stored transforms. Keep this in mind: timing is behind many of the hardest robot bugs (section 2.11).

### 2.3 Odometry: counting wheel turns, and why it drifts

The cheapest way to know where you are is to count wheel rotations. Both wheels turned ten times, each wheel is 25 cm round, so the robot moved 2.5 m forward. This is **odometry**. It is instant and smooth, but small errors add up and never go away. If one wheel is 3% bigger than the robot believes, it thinks it is driving straight while it curves.

The counting is done by an **encoder**, a sensor on each motor shaft that pulses as it turns. A quadrature encoder has two channels a quarter-cycle apart: the pulse count gives distance, and which channel leads gives direction. The number that matters is pulses per wheel turn:

```text
pulses per wheel turn = encoder lines × edges counted × gear ratio
UGV Rover:            = 11 × 2 × 30 = 660
metres per pulse      = π × 0.080 m wheel / 660 ≈ 0.38 mm
```

Odometry comes in two kinds, and the difference decided which robot base was chosen (section 7):

- **Measured**: add up what the wheels actually did. It sees slip, a stall against a chair leg, a push.
- **Commanded** (dead reckoning): add up what you asked for. "0.2 m/s for 1 s, so 0.2 m." It is blind to all three.

In this project diff_drive_controller computes measured odometry from the encoders. To show how fast drift grows, the simulator can make one encoder over-read by 3%: after a single lap of the house, odometry was up to 99 cm and 54° off.

### 2.4 SLAM and pose: fixing drift by recognising places

**SLAM** (Simultaneous Localisation And Mapping) draws a map and works out where the robot is on it, both at once, from the lidar. It is like walking a dark house with a torch and recognising a corner you passed earlier. Three mechanisms do the work:

1. **Scan matching.** Each new scan is slid and rotated until its walls line up with the map so far: "these walls fit best if I'm 4 cm left of where my wheels say." Odometry gives the starting guess; the match refines it.
2. **The pose graph.** slam_toolbox keeps a graph. Each node is a pose where a scan was taken; each edge is a constraint between two poses, from odometry or from a scan match. The map is drawn by placing every stored scan at its node.
3. **Loop closure.** When the robot returns somewhere it has been, matching the new scan to an old one adds an edge across the loop. An optimiser then spreads the accumulated error around the whole loop, and the map snaps straight. A **false** loop closure, matching to the wrong place, bends the map instead (section 8).

SLAM does not replace odometry; it corrects it. The correction is the map → odom link in the TF tree. That gives two answers to "where am I?":

|  | Odometry | Pose |
|---|---|---|
| Comes from | The wheel encoders | SLAM's map |
| Smooth? | Always | Can jump when SLAM corrects itself |
| Over time | Drifts without limit | Stays close to the truth |
| In the code | RobotInterface.get_odometry() | WorldInterface.get_pose() |

The project's shorthand: odometry is what the body says about itself; pose is what the world says about the body. On the same lap where odometry ended 99 cm off, SLAM's estimate stayed within 5 cm.

### 2.5 Localisation on a known map, and fusing an IMU

SLAM builds a new map every session. **Localisation** is the cheaper half on its own: load a saved map and only work out where the robot is on it. ROS's standard tool for that is nav2's AMCL, a particle filter: it scatters hundreds of guesses of the pose, scores each against the live scan, and keeps the ones that fit. slam_toolbox also has a localisation mode. This project uses slam_toolbox for both. On a first visit it maps and localises at once, and it saves the map at the end of every mission (the last three saves are kept). On the next start it reloads the saved map in localisation mode: it finds itself on the map but does not change it. The robot must start on its dock. If the live scans do not match the saved map there, it falls back to mapping from scratch, so a known house need not be mapped again, and a wrong reload costs only a fresh map. A saved map grows by re-mapping: when the robot drives into space the map never saw, or a person asks from the phone, slam_toolbox maps again on top of the saved map and saves the result as the next version. A third trigger, re-mapping when the scans contradict the map, is built but switched off: in testing it caught every moved object, but also fired on a wall that had not moved. AMCL is not used, because slam_toolbox's localisation mode loads the same saved map its mapper wrote, so one package covers both. A map is a floor plan of someone's home, so it is stored privately.

An **IMU** (inertial measurement unit) measures rotation rate (gyro) and acceleration. A gyro sees a turn directly, so it does not care that skid-steer tyres scrub. The package robot_localization can fuse wheel odometry and the IMU in an extended Kalman filter (EKF): each sensor's estimate is weighted by how much it is trusted, and the blend would be published as odom → base_footprint in place of the wheels' own. This robot does not run it yet; today the wheels alone publish that link. Its value shows on real floors, where skid-steer tyres slip; a simulator with perfect wheels cannot judge it (section 8).

### 2.6 Differential and skid-steer drive: two sides, no steering

Nothing on the Rover steers. It turns by driving its left and right sides at different speeds, and ROS models each side as one wheel. Both sides forward at the same speed: straight. One side faster: a curve. Opposite directions: a spin in place. Converting "go this fast, turn this fast" into two wheel speeds needs just two numbers, the wheel radius r and the track width (the distance between the two sides):

```text
left side speed   = v − ω × track / 2        (m/s)
right side speed  = v + ω × track / 2
wheel spin        = side speed / r            (rad/s)

v = 0.3 m/s, ω = 0      → both wheels 0.3 / 0.040 = 7.5 rad/s
v = 0,       ω = 1 rad/s → sides ∓ 0.086 m/s → wheels ∓ 2.15 rad/s (spin in place)
```

diff_drive_controller does this maths in both directions: a velocity in, two wheel speeds out; two wheel angles in, odometry out. Here r = 0.040 m and track = 0.172 m, the Rover firmware's own values. The same two numbers appear in the robot's description, the wheel controller's settings and the simulator, and a test fails if they ever disagree.

A body like this is **skid steer**: its tyres scrub sideways on every turn, so it turns as if its track were wider than the measured one. That factor (track_scrub here, ROS's wheel_separation_multiplier) can only be measured on the car. Drive type also rules kits in or out: the pivot guard, the 45° search turns and nav2's fit checks all assume a robot that can spin in place, which car-style (Ackermann) steering cannot.

### 2.7 Twist: robots are driven by speed, not distance

You don't tell a ROS robot "go forward 30 cm." You send "forward at 0.2 m/s, turning at 0 rad/s" about 20 times a second, like holding down a gas pedal. That speed message is a **twist**: velocity, meaning speed and direction together. Its type, geometry_msgs/Twist, is two 3D vectors:

```text
geometry_msgs/Twist
  linear:  x, y, z   (m/s)    x = forward, y = sideways, z = up
  angular: x, y, z   (rad/s)  z = turning (yaw), counter-clockwise positive
```

A ground robot that cannot slide sideways uses only two of the six numbers: linear.x (forward speed) and angular.z (turn rate). The other four stay zero. A drone or a mecanum-wheeled robot would use more.

Twists travel on topics named **cmd_vel** (command velocity). If the messages stop, the robot stops, so a crashed program cannot leave the motors running. When several drivers want the wheels, **twist_mux** picks one by priority: each driver gets its own input topic (here /cmd_vel/teleop for a person, others for the brain and nav2), a person ranks 100 and the brain and nav2 50, and an input that goes silent is dropped after a timeout.

In this project the phone and the brain speak in verbs instead: "FORWARD" is one 30 cm move, "LEFT 45" a 45° turn. The robot server turns each verb into a stream of twists and stops when the encoders say the move is done.

### 2.8 Closed loop, PID and latency: measure, correct, repeat

"Drive at 0.3 m/s for one second" is **open loop**: you hope you went 30 cm. The same motor power is a different speed on carpet, uphill or on a low battery. **Closed loop** keeps measuring and correcting until the measurement says you have arrived. The usual corrector is a PID controller: push in proportion to the error (P), add more if the error persists (I), and ease off as it shrinks fast (D). The Rover's motor board runs a PID loop on each wheel's speed; the robot server closes a second loop on distance.

Every hop a message takes adds delay (**latency**), and a controller that ignores it overshoots, like braking only once you reach the stop line. An example from this robot: commanding 30 cm by time alone landed anywhere from 26.7 to 31.6 cm. Stopping on the encoders fixed the distance, but the 40–150 ms delay in the command chain then made 45° turns overshoot to as much as 74°. The cure is to slow down earlier as the target nears, sized for the worst delay rather than the average. Moves now land within 5 mm and turns within 1°.

### 2.9 Lidar, occupancy grid and costmap: seeing, then planning

A **lidar** is a spinning laser that measures the distance to the nearest thing in every direction: here 360 readings per turn, one per degree. One full turn is a **scan** (sensor_msgs/LaserScan).

SLAM turns scans into an **occupancy grid**: the floor plan as 5 cm squares, each marked free, occupied or unknown. Unknown is not free; it means the robot has not looked there yet.

For route-planning, nav2 builds a **costmap** from that grid, in layers:

- **Static layer**: the occupancy grid from SLAM.
- **Obstacle layer**: the live scan, so a chair moved since mapping still counts.
- **Inflation layer**: grows every obstacle outward by the robot's own size, so the planner can treat the robot as a dot, and makes squares near walls more expensive, so routes keep a margin.

nav2 keeps two: a **global costmap** over the whole map for planning, and a small **local costmap** around the robot for steering. Inflation is why narrow doorways matter: grow both door frames by half the robot's width, and a doorway too narrow for the robot closes on the costmap, so the planner reports no route.

The two are independent; neither is built from the other:

- **Local costmap:** a rolling window centred on the robot that slides along as it moves. It refreshes several times a second from the live scan. When a scan sees through a spot marked occupied, it clears that spot, so a chair that moves away disappears.
- **Global costmap:** covers the whole map and updates more slowly. Its static layer comes from slam_toolbox's map, and its own obstacle layer reads the scan separately.
- **No hand-off:** the local costmap never writes into the global one. Each reads the scan for itself.

The only lasting record is SLAM's map. The local costmap is short-term working memory for steering; the global costmap is the planner's view of the whole house.

```text
Only the SLAM map outlives a mission; the costmaps are rebuilt every run

                        Lidar scan (/scan)
            ┌──────────────────┼──────────────────┐
            ▼                  ▼                  ▼
SLAM map                 Global costmap     ──>  Local costmap
  occupancy grid,          static layer:           scan only, no static layer
    5 cm squares             the SLAM map          a window around the robot
  the whole house          + its own read of       several updates a second
  grows as the robot         the scan              used by: the controller
    explores               whole map,
  feeds: global costmap,     updates slowly
    brain                  used by: the planner
(SLAM map ──> global costmap)

Across one mission
1. Start                  ──> 2. Driving               ──> 3. End
   SLAM map: reloaded, or     SLAM map grows, fixes        SLAM map saved, privately
     empty on a first visit     drift                      both costmaps thrown away
   costmaps: built fresh      global follows the map
                              local follows the robot
        ▲                                                       │
        └────────── the next mission reloads the saved map ─────┘
```

The top row shows what each map is and what reads it: all three take the live scan, but only the global costmap also builds on the SLAM map. The bottom row shows a mission's lifecycle: the SLAM map is reloaded, grows and is saved, while both costmaps start fresh and are thrown away.

**Putting it together: where each sensor goes.** Two streams come in today: the lidar scan (/scan, published by picar_bridge) and the wheel encoders. An IMU may join later (section 2.5). Each part of the stack takes what it needs:

1. **diff_drive_controller** (section 2.3) turns the encoder readings into an estimate of how the robot has moved: odom → base_footprint. It drifts slowly. An EKF may later blend in an IMU to slow that drift (section 2.5).
2. **slam_toolbox** (section 2.4) takes each scan plus that motion estimate. It matches the scan against the map so far, and outputs two things: the map itself, and map → odom, the correction that cancels the drift.
3. **The global costmap** stacks the SLAM map, the live scan and inflation. The planner routes across it.
4. **The local costmap** is a small window around the robot, rebuilt from the live scan many times a second. The controller steers on it, using the robot's position from steps 1 and 2 (section 2.10).
5. **collision_monitor** reads the scan directly, as an independent check on whatever nav2 commands (section 5).

The camera feeds none of these; only the brain uses it. The rule to remember: nav2's planner and controller never read a raw sensor. They see the world only through costmaps and TF, and SLAM is the only part that keeps a lasting map.

```text
Sensor data enters through the robot server; ROS turns it into map and pose

Lidar                   Motor board                    Depth camera
(360° scan, ~12 m)      (wheel encoders, ~20 Hz)       (OAK-D Lite)
   │ scan                 │ encoders, over serial         │ frames
   ▼                      ▼                               ▼
Robot server                                           Brain
  owns the motor board's serial port                     recognition on the GPU
  reads the lidar itself, so the safety check            chooses the next goal
    keeps working if ROS stops                              ▲
   │ encoders down,          │ scan                         │ map, pose
   │ wheel speeds up         ▼                              │
┌─ ROS 2 container ──────────────────────────────────────────────────────────┐
│ picar_sim_hardware         picar_bridge ───────────────────────────────────┘
│ (wheel data in and out)    (HTTP in, ROS topics out) ──> collision_monitor
│    │                          │ scan down, map up         (checks speeds on
│    ▼                          ▼                            raw scan)
│ diff_drive_controller ─odom─> slam_toolbox
│ (encoders to odometry)       (scan + odometry: map, pose)
│                               │ map, map to odom
│                               ▼
│                             nav2
│                             (costmaps: map + live scan; planner and controller)
└────────────────────────────────────────────────────────────────────────────

No IMU is fused yet: wheel odometry alone gives odom (section 2.5).
The camera feeds only the brain.
```

Read it top to bottom. The lidar and motor board report to the robot server, which passes the scan and wheel data into ROS. Inside ROS, odometry and the scan become a map and a pose, nav2 plans on them, and the map and pose flow back out to the brain.

### 2.10 Navigation (nav2): plan a route, then follow it

nav2 is ROS's route-planner and driver, like a maps app plus the person steering. A goal arrives as the **NavigateToPose action** (section 1), and four servers handle it:

- **Navigator** (bt_navigator): runs the others from a behaviour tree, reports progress, and can be cancelled at any moment.
- **Planner** (here NavFn): a shortest-path search across the global costmap, from here to the goal.
- **Controller** (here Regulated Pure Pursuit): steers along the route at 20 Hz by chasing a point about 30 cm ahead, slowing on tight curves and near obstacles. Its output is a twist.
- **Recovery behaviours**: when stuck, spin, back up or wait, then try again.

**How the sensors reach the controller.** The controller never reads the lidar or the IMU directly. They reach it through two inputs:

- **Where the robot is:** its pose, read from TF. The wheel odometry gives odom → base_footprint (an IMU may be fused in later, section 2.5), and slam_toolbox uses the lidar to correct drift through map → odom.
- **What is around it:** the local costmap. Each new lidar scan marks obstacles on it, padded by the robot's size (section 2.9).

Each cycle, 20 times a second, the controller reads the pose, finds the point about 30 cm ahead on the route, and slows on tight curves or when the costmap shows obstacles close by. It will not send a command that drives into an occupied cell. Its twist then passes two more checks: collision_monitor, against the raw scan, and the robot server (section 5).

Recovery behaviours start when the controller reports it is stuck or the planner finds no route. The navigator then runs spin, back-up or wait, each checked against the same local costmap, and tries the goal again.

nav2 also needs a moment to start. Its servers come up in order after the container starts, and SLAM must first find the robot on a reloaded map. Until both are ready, the bridge refuses goals and says which one it is waiting for. The brain treats that as "try again shortly", not as a failed leg.

In this project a person touching the phone's D-pad cancels any nav2 goal at once and ends the search: a human always outranks the robot's own plan. Pressing Stop also locks the brain out until a person starts a new search.

### 2.11 Timestamps matter as much as data

Every ROS message carries the time it describes, and programs use it to line readings up: "where was the robot when this scan was taken?" If the times do not line up, a program waits or refuses, often without an error. Timing faults are also easy to misdiagnose. A freeze that looks like mismatched timestamps can be something else entirely, such as a deadlock inside the transform library itself; looking at the frozen program's threads beats guessing at its inputs.

### 2.12 The robot's map is not the simulator's house

There are two maps in play, and the robot only ever has one of them.

|  | The simulator's house | The robot's map |
|---|---|---|
| What it is | A floor plan: walls, doors, furniture | An occupancy grid SLAM builds from scans |
| Who uses it | Only the simulator, to decide what the lidar hits and where the robot bumps | The robot: nav2 plans on it, the phone draws it |
| Where it comes from | Written by hand | Discovered by driving; empty on a first visit, then saved and reloaded |
| On the real car | Does not exist; the real rooms play this part | Exactly the same as in the simulator |

The floor plan stands in for the physical house, so it is never handed to the robot. If it were, the simulated robot would pass tests the car would fail, because the car arrives with sensors and nothing else.

### 2.13 Frontier exploration: searching a house it has not mapped

The robot's map has three kinds of cell: seen floor, seen obstacles, and unknown. A **frontier** is where seen floor meets unknown: a doorway into an unseen room, the end of a hallway, the far side of the sofa.

```text
Explore until the target is seen, or nothing reachable is left

1. Pick a frontier ──> 2. nav2 drives there ──> 3. The lidar sweeps
   (seen floor next       (round the               (SLAM adds to the map)
    to unknown)            furniture)                    │
     ▲      │                                            ▼
     │      │ none reachable                       4. Target seen?  ──yes──> Go to it: found
     │      ▼                                         (the camera            (the arrival rule
     │   No frontier left                              runs throughout)        ends it)
     │   (searched all it can reach)                     │
     └──────────────── no: next frontier ────────────────┘
```

Frontiers lie on the seen side of that boundary, so nav2 can always plan to one. Each arrival sweeps new ground, SLAM grows the map, and new frontiers appear further in. The loop ends when the target is found or no reachable frontier is left; section 4.7 lists every way a mission can end. Which frontier next matters: nearest first wastes little driving, a whole unseen room is worth more than a sliver behind a chair, and one that nav2 cannot reach is set aside rather than retried. In this project the brain runs this loop and uses nav2 for each leg; section 4 explains why it is not left to a ROS package.

## 3. How the system fits together

Five programs cooperate, and the robot server sits at the centre: it is the only one that touches the body, so every command to the wheels passes through it.

```text
Every wheel command ends at the robot server's safety check

OUTSIDE ROS: PLAIN HTTP                  ROS 2 CONTAINER (service/slam/)

Phone              Brain
(decides nothing)  (perception, LLM)
   │ verbs            │ verbs, goals
   ▼                  ▼
Robot server ─────────────────────────>  picar_bridge ───────────────┐
  who is driving, the watchdog             HTTP :8090, the only door  │ person and
  robot/safety.py: the last collar         through the wall           │ brain commands,
  owns the motor board's serial port            ▲ │                    │ skipping nav2
  the only process touching the body            │ ▼                    │
   │ wheel   ▲ scan,                       slam_toolbox + nav2         │
   │ speeds  │ encoders                      builds the map; plans    │
   ▼         │                               and drives to goals      │
The body                                        ▼                    │
  simulator today,                         twist_mux  <───────────────┘
  motor board on the car                     ranks drivers: person 100,
                                             brain and nav2 50
                                                ▼
                                           collision_monitor
                                             first collar: slows within
                                             1 s of contact
                                                ▼
                                           diff_drive_controller
                                             twist to wheel speeds,
                                             encoders to odometry
                                                ▼
                                           picar_sim_hardware
                                             posts wheel speeds back to
                                             the robot server, which
                                             vets them, then moves the body
```

- **Phone (the twin)**: a web page that draws what the servers report. It decides nothing.
- **Brain**: decides what to do next. It reaches the robot only over the network, so it can run on a laptop or on the robot's own computer unchanged.
- **Robot server**: owns safety, the decision of who is driving, and a watchdog that stops the wheels if commands go quiet.
- **ROS 2 container**: the standard robotics parts: choosing between drivers, collision braking, wheel maths, mapping and route-planning. It never touches the body directly.
- **The body**: anything that behaves like the robot. Today that is the simulator; on the car it is the motor board at the end of a serial cable.

**Where slam_toolbox and nav2 fit in a search.** The brain decides *where* to go; slam_toolbox and nav2 work out *how to get there*. One search mission runs as a loop:

1. **slam_toolbox keeps the map.** It reads every lidar scan plus the wheel odometry, grows the map of the house, and corrects the robot's position on it (section 2.4).
2. **The brain reads that map** through picar_bridge and picks the next frontier or room to look in (sections 2.13 and 4.5).
3. **The brain sends that spot to nav2 as a goal**, again through the bridge.
4. **nav2 plans a route on slam_toolbox's map and drives it** (section 2.10), publishing speeds that go through twist_mux and collision_monitor down to the robot server like any other driver. In the picture, slam_toolbox + nav2 sits just under the bridge and feeds twist_mux; the arrow down the right edge is the person and brain commands, which skip nav2.
5. **On arrival the robot looks around.** If the camera sees the target, the mission ends; if not, the map has grown and the loop goes back to step 2.

So nav2 drives every leg of the search, but never decides what the next leg is, and slam_toolbox never moves the robot at all: it only tells everyone else where things are.

**People and the brain speak in verbs; ROS speaks in speeds.** A person taps "forward" and means one step of 30 cm; the brain says "turn left 45°". ROS expects a stream of velocities (section 2.7). The robot server translates each verb into velocities for ROS, and ROS's commands come back to it as wheel speeds, which it checks once more before anything moves. Keeping verbs at the edge means the phone and the brain stay simple, and the translation lives in exactly one place.

### Inside the ROS container

All the ROS programs run together in one Docker container, a self-contained software package that can be started, stopped or replaced as a unit. Its only door to the outside is a small web server, the bridge.

```text
Commands flow down the middle; transforms collect on the right
(every box is a ROS 2 node)

picar_bridge (Python)   ──/cmd_vel/teleop, /cmd_vel/brain──> twist_mux
  HTTP :8090 in, topics out                                    highest live priority wins:
  republishes the robot's /scan                                teleop 100, brain and nav 50
                                                                 │ /cmd_vel_mux
nav2 ──────────────────────/cmd_vel/nav──────────────────────>   ▼
  planner: a path on the map                                 collision_monitor
  controller: follow it (20 Hz)                                projects the footprint along
  behaviours: spin, back up, wait                              the command; slows or stops it
                                                                 ▼
slam_toolbox                                                 diff_drive_controller
  scans in, /map out                                           twist to wheel speeds;
  corrects drift: map to odom                                  wheel angles to /odom
                                                                 │ in memory
                                                                 ▼
                                                             picar_sim_hardware (C++)
                                                               read(): GET /wheels
                                                               write(): POST /wheels
                                                                 │ HTTP
                                                                 ▼
                                                             robot/server.py
                                                               outside the container,
                                                               vets, then moves the body

Transforms (TF):
  robot_state_publisher (URDF to the fixed frames: laser, camera, bumpers) ──> the TF tree
  diff_drive_controller ── odom to base ──> the TF tree
  slam_toolbox ── map to odom: SLAM's correction of the drift ──> the TF tree

The TF tree:  map
                odom
                  base_footprint, base_link
                    laser, pan_link, camera
```

- **picar_bridge** turns incoming web requests into ROS messages and back, and publishes the lidar scan for the other nodes. It also starts slam_toolbox itself, so it can save the map when a mission ends and reload it at the next start.
- **twist_mux** chooses between drivers. A person's D-pad outranks the brain and nav2, and a driver that goes silent is dropped after a quarter of a second.
- **collision_monitor** slides the robot's outline along the commanded motion and slows anything that would hit something within a second (section 5).
- **diff_drive_controller** does the two-wheel maths of section 2.6 in both directions, and publishes odometry.
- **picar_sim_hardware** is the plug-in at the bottom of the chain. ROS's motor framework (ros2_control) expects to drive hardware directly; this plug-in instead hands the wheel speeds to the robot server, which keeps the final say.
- **slam_toolbox** builds the map and corrects drift; **nav2** plans and follows routes on it.

## 4. Design decisions, and why

Each choice below trades something away. The reasoning is given so a reader can judge whether it would hold for their own robot.

### 4.1 ROS lives behind a wall, reached only over HTTP

Nothing outside the ROS container may use ROS directly; an automated test fails the build if any other code imports it. The phone, the brain and the robot server send ordinary web requests to the bridge.

**Why.** ROS is a component this project uses, not a framework it lives inside, and the main reason for the wall is evolution. The ROS side is where this robot will change most: new ROS 2 packages, a newer ROS distribution, and NVIDIA's GPU-accelerated Isaac ROS packages as they earn a place (section 4.6). Behind a wall it can be upgraded, and, as a side benefit, replaced or switched off, without touching the rest: everything outside sees only the bridge's fixed routes, never which packages answer them. The simulator runs without it, so the phone app works on a laptop with no Docker at all. And the rest of the code is tested in a plain Python environment in minutes, without ROS installed.

**What it costs.** Some facts must exist on both sides: the wheel radius, the robot's outline, the driver priorities, the timeouts. Each such pair is checked by a test, so the two copies cannot quietly drift apart. The bridge is also kept deliberately small, with a fixed list of routes and no "publish to any topic" back door, so it cannot grow into a second copy of ROS. Speed is not a cost: a web request across the container boundary takes a few milliseconds, far inside the 50 ms that a 20-times-a-second control loop allows. The map, by far the largest reply, crosses only when it has changed; otherwise the bridge answers "same as before" in under a millisecond.

### 4.2 Plumbing goes inside ROS; judgement and safety stay out

"Plumbing" means solved problems where ROS's packages beat anything a small team would write: wheel maths, mapping, route-planning.

| Piece | Inside ROS? | Why |
|---|---|---|
| Wheel maths and odometry (diff_drive_controller) | Yes | Standard, well tested, shared by thousands of robots |
| Mapping (slam_toolbox) and route-planning (nav2) | Yes | The reason ROS was adopted |
| Object recognition | No, for now | Runs well on the GPU without ROS; would move only if ROS's GPU packages proved better (4.6) |
| Mission logic and the cloud AI calls (the brain) | No | ROS offers it nothing; see below |
| Safety checks, watchdog, who is driving | No, never | Must keep working when ROS stops |
| Sensors that feed a safety check | No, never | For the same reason |

**Why safety stays out.** A safety check is only useful if it works when everything else has failed. If ROS hangs, a check inside ROS hangs with it. The robot server is a small, separate program with nothing else to do, so it is the right home for the last word on whether the wheels may turn.

**Why the brain stays out, even though ROS could host it.** ROS's value is shared message formats and packages for mapping, planning and control; there is no standard, maintained ROS package for "decide where to search next and ask an AI model". Research projects come close, such as NASA JPL's ROSA (an AI agent that operates a ROS robot) and NVIDIA's ReMEmbR (a robot memory you can query with a vision-language model), but they are ideas to borrow, not parts to build on. The brain makes a few decisions a second and often waits seconds for the cloud, so it gains nothing from ROS's fast transport. Outside ROS, the same brain also drives the simulator and recorded test runs that have no ROS at all. ROS's own tools can still see what it is doing: the bridge reads the brain's status and republishes it inside ROS, so recordings and visualisers show the mission beside the sensor data.

### 4.3 The robot server, not ROS, owns the motor board

The robot has one cable to its motor board, and only one program can hold it. The usual ROS arrangement gives it to a ROS plug-in. Here it belongs to the robot server, and ROS sends its wheel speeds there like any other driver.

**Why.** Every command, from ROS or from a person, then passes one safety check on its way to one owner. And if ROS fails, a person can still drive the robot by hand, because the cable is not trapped inside the failed component. An analogy: the motor board is a bank vault and the safety check is the teller. ROS is a customer like any other; it queues at the counter instead of holding its own key.

### 4.4 The robot always builds its own map

The simulator holds a floor plan of the house, but the robot is never given it (section 2.12). A robot that received the plan would pass every test in simulation and then fail in a real house, where no plan exists. So every map the robot uses is one it drew with its own sensors: a first visit starts from nothing, and later missions reload that self-built map (section 2.5). That keeps the simulated robot honest.

### 4.5 Searching an unmapped house is the brain's job

ROS has a ready-made frontier explorer (explore_lite). This project writes its own loop in the brain instead, and uses nav2 only to drive each leg.

**Why.** Choosing where to look next is judgement, not plumbing. It depends on what the camera has seen, on the map (how large and how near each frontier is, which rooms are not yet entered), and on the rule for deciding the target has been reached. An AI model's hunch does not help here: on recorded camera frames with the target out of view, no vision model, on the robot or in the cloud, picked the right direction more than 41% of the time. So where to look next is chosen from the map, and a room prior ("a backpack is likelier in a bedroom than the laundry") is one of its inputs, though it helps only where rooms have been named, which a search does not do by default. Keeping all of that in one program makes it easier to reason about and to test.

**Why not explore_lite.** It answers a different question: it maps a house as completely as it can, rather than searching one for a target.

- It ranks frontiers only by size and distance, so it cannot use what the camera saw or what the brain knows about rooms.
- It has no idea of a target, so it stops only when the frontiers run out, not when the backpack is found.
- It sends goals to nav2 itself. The brain would have to pause, override and restart it, leaving two programs steering one search.
- The loop it would replace is small: pick a frontier, send nav2 a goal, look, repeat. Writing it costs less than working around explore_lite.

For a survey with no target (section 4.7), explore_lite would do the job. One loop for both surveys and missions is still simpler.

**The brain's own decisions are behaviour trees.** Since October 2026 the brain's choices for each camera frame are written as behaviour trees, the same structure nav2's navigator uses (section 2.10), using the py_trees library. There are three trees: what to do with this frame, when to ask a model, and which model to ask (the GPU's object recognition first, then the small model on the robot, then the cloud). Their order and thresholds are configuration, not code, which makes them something that can later be tuned or learned in simulation. Hard rules stay outside the trees: safety, a person's Stop, and the arrival check. The switch changed no behaviour: replayed over 41,585 simulated frames, the trees made every decision the old code did.

**Learning where to look next.** The choice of next goal has also been learned in simulation, using the generated houses of section 8 (details in A Thousand Houses). Reinforcement learning was tried against the hand-written rule. A 10-weight policy tuned by an evolutionary method cut trips by 18%, short of the 20% goal. A small neural network trained with PPO cut them by 27% on 200 test houses, but by only 11% on 613 fresh ones, so neither replaced the rule. What did was a network that also reads the map's rooms: rooms not yet entered, doorways, and a prior for which kind of room holds the target. It has been the default since 31 October 2026: against the rule it needs 14–22% fewer trips (median) and finds the target as often. Richer facts, other network shapes and other training methods all landed in the same place, well short of a chooser that knows where the target is. So that line of work waits for data from the real car.

### 4.6 ROS 2 Humble, Cyclone DDS, and GPU packages only when they earn it

- **Humble** is ROS 2's long-term-support release for Ubuntu 22.04, the operating system NVIDIA ships for this Jetson. Matching them avoids building ROS from source.
- **Cyclone DDS** is the message transport nav2's maintainers recommend for Humble; it replaced the default.
- **NVIDIA Isaac ROS** is a set of GPU-accelerated packages that run on top of ROS 2: faster image handling, visual mapping from cameras (cuVSLAM), and 3D obstacle maps from depth (nvblox). The rule is to adopt one only if it measures better than what already runs. The GPU image pipeline was tested for object recognition and not adopted: it saved too little time, and its reduced-precision models changed some answers. The camera-based packages need a real camera in a real house to judge, so they wait for the car.

### 4.7 Survey mode, missions, and when a search ends

The brain runs two kinds of job, both built on the same frontier loop (section 2.13):

- **Survey**: the loop with no target. Started from the phone for a new house, or after big changes to one, it ends when no reachable frontier is left. On the way it names rooms (one cloud call every couple of metres and at each doorway, at most 60 a survey) and notes the objects it recognises. So far the survey runs only in the simulator, and its room names miss the bar set for them (95% of rooms named right).
- **Mission**: "find the red backpack". Today it explores frontiers from the start, on the reloaded map when one is saved. The plan is for it to check first where the target was last seen or is likeliest to be. Every mission already records what it saw and where, and on a reloaded map the next mission starts from that record, but the search does not yet use it to choose where to go.

**A mission ends in one of five ways**, each decided by the brain and reported to the phone:

1. **Found**: the target is seen and confirmed, and the robot parks beside it.
2. **Exhausted**: no reachable frontier or unvisited room is left.
3. **Out of budget**: a time limit or battery floor set for the mission is reached. The robot stops and reports where it has looked.
4. **Cancelled**: a person stops it from the phone, with Stop or by driving with the D-pad.
5. **Arrived, unconfirmed**: the robot reached what looks like the target, but the cloud could not be reached to confirm it is the right object. It is never reported as found. When the cloud comes back, the brain asks once more using the saved arrival photo.

**The map outlives the mission.** Mapping is a side effect of any driving, not a phase with an end. Every survey or mission saves the map when it finishes, and the next one reloads it (section 2.5). So even a mission cut short leaves a map behind for the next one.

**Why the survey is optional.** A mission in a house that was never surveyed still works, only more slowly, because it explores as it goes. And missions keep exploring after a survey, because doors close and furniture moves. When the saved map no longer matches the house, a person can ask for a re-map from the phone (section 2.5); doing it on its own when the scans disagree is built but off. The survey makes missions faster; it is not something they need first.

## 5. Safety: two independent checks in series

Every command ROS sends to the wheels passes two separate checks: ROS's own collision_monitor first, then the robot server's safety check. Each can only slow or stop a command, never speed it up. Placed one after the other, the stricter of the two always wins, so they never need to agree; the lower speed is simply the one that reaches the wheels.

They are deliberately different, like an anti-lock braking system and a seatbelt:

|  | collision_monitor (inside ROS) | Safety check (robot server) |
|---|---|---|
| Rule | **Time to contact.** Slides the robot's exact outline along the commanded motion and slows anything that would touch something within 1 s; halves speed in a closer zone ahead | **Distance.** Refuses to move forward or back with anything inside 20 cm, along the heading and across the full width the body will sweep |
| Style | Brakes early and smoothly, scaled to speed | A hard floor, the same on every path |
| Covers | Only commands that pass through ROS | Every path to the wheels, including a person driving while ROS is down |
| Turns | Rotates the outline too, so a swinging corner slows the turn | Slows a spin that would swing a corner into something; never blocks turning away |
| If ROS hangs | Gone with it | Still running |

One rule applies to both: **a safety check must leave the way out open.** A check that blocks every motion near a wall, including turning away from it, traps the robot beside the first door frame it meets.

**When anything goes quiet, something stops the wheels.** Silence is treated as danger at every layer, so a crashed or frozen program can never leave the motors running:

| Layer | Stops the wheels after |
|---|---|
| twist_mux and the wheel controller, when commands stop | 0.5 s |
| Robot server, when the motor board stops reporting | 0.25 s |
| Robot server's watchdog, when no command arrives | 1 s |
| Motor board's own heartbeat, when the computer goes silent | 1.5 s |

If ROS stops answering altogether, the robot falls back to driving without it, and only a person may drive until ROS returns.

A falling battery is handled in three steps, decided by the robot server from the motor board's voltage reading:

| Level | Pack voltage | What happens |
|---|---|---|
| Low | 10.5 V | No new mission starts |
| Reserve | 10.2 V | The brain and nav2 are refused; a person can still drive, at reduced speed |
| Power-off | 10.0 V, or 2 minutes at Reserve | Everything is refused, then the computer shuts down cleanly |

Each level needs two separate readings, and a reading taken while driving is checked again at rest, because a pack sags under load. The voltages are placeholders until they are measured on the real pack.

## 6. One button press, end to end

A tap on "forward" in the phone app moves the robot 30 cm in about 1.5 s, and crosses between programs four times on the way. Steps 4–9 repeat 20 times a second until the wheels report the move is done.

1. **Phone** asks the robot server to move forward, and says it is a person driving.
2. **Robot server, who is driving.** A person outranks the brain, so a running search ends (reported as cancelled) and any nav2 goal is cancelled. The person keeps control until they stop touching the D-pad for a second.
3. **Robot server, safety.** If anything is within 20 cm ahead, the move is refused with a reason, before anything starts.
4. **Robot server, the verb.** It reads the wheel encoders, works out how far is left, and sends ROS a forward speed, easing off as the target nears.
5. **picar_bridge** publishes that speed as a Twist message.
6. **twist_mux** passes it, since a person has top priority; **collision_monitor** checks it against the robot's outline and the latest scan.
7. **diff_drive_controller** turns 0.3 m/s into 7.5 rad/s for each wheel (0.3 m/s ÷ 0.04 m wheel radius).
8. **picar_sim_hardware** sends those wheel speeds back to the robot server.
9. **Robot server, the last check.** It vets the wheel speeds against the scan once more, then the body moves: the simulator, or the motor board on the car.
10. **Done.** At 30 cm the robot server sends a zero speed, waits for the wheels to settle, corrects any overshoot, and tells the phone.

## 7. The hardware, and why it was chosen

The deciding question for each part was what it lets the software know, not its headline specification.

### 7.1 The computer: a Jetson Orin Nano Super

Object recognition has to run on the robot, several times a second, without a network round trip. The Jetson's GPU runs it in about 60 ms per camera frame, well inside the 250 ms the brain allows for four decisions a second, even in its 15 W power mode. NVIDIA ships it with Ubuntu 22.04, which fixes the ROS 2 release to Humble (4.6).

**Everything stays on the Jetson, including the brain.** The likeliest strain is CPU: one Orin Nano runs object recognition, slam_toolbox, nav2 and about 13 ROS processes, and slam_toolbox in large furnished rooms (section 8) is the heaviest. **To evaluate if performance runs short:** move the brain's slow, deliberative work (frontier choice, room priors, cloud model calls) to the public cloud, where waiting seconds is already normal, and keep the per-frame decisions, recognition, SLAM, nav2 and safety on the robot. Moving the whole brain would put its 250 ms per-frame loop on home Wi-Fi plus the internet, where jitter hurts more than average delay, and would free little, since recognition is the GPU's main job. Either split needs an outbound, authenticated tunnel to the robot server (never an open inbound port), and means camera frames or the floor plan may leave the house. It fails safe: if the link drops, the watchdog stops the wheels within 1 s.

### 7.2 From wheel to ROS message: the four layers

Every robot base has the same four layers between a wheel and your software. Most confusion about "ROS 2 compatible" comes from not knowing which layer a claim is about.

```text
 Wheel motor + encoder      counts wheel rotation
        │ electrical pulses
 Motor-board firmware       a small microcontroller on the chassis
        │ serial cable, in the VENDOR'S OWN protocol   ← not ROS
 Driver on the computer     translates that protocol into ROS 2 messages
        │ ROS 2 topics such as /odom, /imu, over DDS
 Other ROS 2 nodes          SLAM, nav2, … never see the board
```

| Layer | What it is | Who writes it |
|---|---|---|
| 1. Motor + encoder | A geared motor, and a shaft sensor that pulses as it turns (section 2.3) | The motor maker |
| 2. Firmware | The microcontroller program: drives the motors, runs each wheel's speed loop, reads encoders and battery | The board vendor |
| 3. Driver | A program on the computer that speaks the board's protocol | The vendor, or the robot builder |
| 4. ROS 2 nodes | Consume standard messages and never see the board | Open source |

ROS 2 standardises layers 3 and 4. It does not standardise the cable between layers 2 and 3: each vendor invents its own protocol, from JSON text lines to binary frames. So "ships with a ROS 2 driver" only means the vendor wrote a layer-3 translator, and a driver can only publish what the board sends up the cable.

### 7.3 The chassis: Waveshare UGV Rover

The chassis was chosen on one question: does its motor board report what the wheels actually did? The Rover's board holds each wheel's speed on its encoders and reports measured speeds and distances about 20 times a second. A rival kit was rejected because its board used encoders internally but never reported them, which would have left the robot with only commanded odometry (section 2.3) and every slip invisible.

Three further reasons:

- **Open firmware.** The board's program is published source code, so missing data can be added rather than worked around.
- **It spins in place.** Skid steer can pivot on the spot, which the search behaviour and route-planner assume. Car-style steering cannot.
- **Its vendor's ROS nodes are not used.** They would own the serial cable and send commands to the motors unchecked. The robot server does their job instead, behind its safety check (4.3).

The board is sold as a "ROS Driver", but that is a product name: it speaks JSON over a serial line, not ROS. The translation happens on the computer, which is the normal arrangement.

### 7.4 The sensors

- **Lidar** (D500 class: 360°, about 12 m): the main sensor for mapping, and for the distance-based safety check. Because it feeds a safety check, it is read by the robot server, not by ROS (4.2).
- **Depth camera** (Luxonis OAK-D Lite) on a pan servo: finds the target object, and can see low obstacles a flat lidar beam passes over.

All physical measurements of the robot, such as where the lidar sits and how high the camera is, live in one robot-description file (the URDF, section 1), so every program agrees on them.

## 8. What a simulator can and cannot prove

A simulator is the only place a robot can be graded against the truth, and the one place it cannot meet the real world's surprises. Both halves shape how this project is tested.

**What it can prove.** The simulator knows exactly where the robot is, so every estimate can be scored: how far odometry has drifted, how close SLAM's map lies to the real walls, how near the robot came to an obstacle. Faults can be injected on purpose: an encoder that over-reads, a person walking across the robot's path, a program that freezes. And a test can be run thousands of times overnight, which is how rare failures are found.

**What it cannot.** Anything that depends on physics or optics the simulator does not model:

- Lidar against glass, mirrors and dark surfaces, which absorb or reflect the beam.
- Tyre scrub and slip on real floors (section 2.6), which only a measurement on the car can size.
- Camera-based mapping: the simulator's walls are flat colour with no texture, so a visual SLAM has nothing to track.

### The hard case: large furnished rooms

A low, flat lidar beam struggles in big furnished rooms; nearly every indoor robot meets this. Chair and table legs show up as rows of dots, many places look alike, and open-plan rooms have few long walls to match against. Two failures follow:

- **False loop closures** (section 2.4): SLAM decides it is somewhere it has been before, wrongly, and jumps metres. Limiting how far away a match may be accepted prevents this.
- **A bent map**: a small heading error creeps in at one spot, and everything mapped after it is built slightly rotated.

The standard remedies, and what each needs:

| Remedy | What it does | Can a simulator judge it? |
|---|---|---|
| Tune the mapper for the room | Adjusts how scans are matched and when a loop closure is trusted | Yes |
| Slow down where matching struggles | Gives each scan more overlap with the last | Yes |
| Fuse an IMU (section 2.5) | A gyro measures turning directly, independent of the wheels | Only if it models a gyro and wheel slip |
| Localise on a saved map | Map carefully once, then only localise | Yes, though a bent map saved stays bent |
| Visual or depth SLAM | Matches camera features, not just the lidar outline | No: needs real textures |

**What fixed it here.** In this project's furnished test house in the simulator, the map bent 2.5–6° in the open rooms. The cause was a single mapper setting: slam_toolbox blurred each scan point by 10 cm before scoring a match. Cutting that to 3 cm (correlation_search_space_smear_deviation) made two tours of the house agree within 4.2 cm, with every room's walls on the true walls. Stamping each scan with the moment it was captured, not when it arrived, also cut its timing error from 21 to 7 ms. Tuning the mapper was enough, so the IMU waits for the real car.

### More houses, not a second simulator

In October 2026 the simulator went from four test houses to 1,004, by borrowing floor plans rather than a whole simulator. Four hand-drawn houses can be learned by heart: a search policy can pass in all four and still fail in a fifth.

Products like Gazebo were turned down. A second simulator could disagree with this one, and every failure would then be either the robot's code or the gap between the two. Instead, the 1,000 generated houses of AI2's ProcTHOR were converted into this simulator's own grid: rooms, walls, doors and the furniture on the floor, nothing else. Each one is checked against its source: which rooms connect, the floor area, the furniture count.

| What was checked | Bar | Result |
|---|---|---|
| Rooms connected as in the source | 95% of houses | 1,000 of 1,000 |
| Floor furniture placed | 98% | 99.85% |
| Search finds the target, 100 houses | 90 | 84 at first (failed); 99 after the fix |

All 16 misses were the search policy's, in situations the four houses never set up: the target seen only while the camera was turned aside, or at the edge of the frame with a wall behind it. The fix taught the search to turn the body toward a target seen while the camera was panned, and to take a target's range from the lidar at the frame's edge. That raised the score to 99 of 100, and to 99 and 100 on two more sets of 100 houses it was never tuned on. ProcTHOR's training and test sets were later imported the same way, so search policies that learn from data are trained on one set of houses and judged on another. The write-up, with four of the houses drawn: A Thousand Houses.

### Lessons that apply to any robot

| What happened | Why | Lesson |
|---|---|---|
| A 45° turn came out at up to 74° | A variable 40–150 ms delay; the robot started slowing too late | Tune for the worst delay, not the average |
| ROS reported "active" but nothing moved | A plug-in hit an error and its framework disabled it for good, silently | A part that gives up quietly is worse than one that fails loudly |
| Mapping error read 0.0 cm | The map's reference point was set when first asked, not at the start | Check where a baseline comes from before trusting a zero |
| The route-planner failed most goals in a test house | Its narrow doors, grown by the robot's size, sealed shut | A simulator's scale is a claim about the world |
| The robot froze beside a door frame | A stop zone blocked turning away as well as driving in | A safety rule must leave the way out open |
| Every goal "succeeded" instantly without moving | A deadlock inside ROS's transform library, not the timestamps it resembled | When a freeze is intermittent, inspect the frozen threads before changing inputs |
| The forward stop fired late in some runs | A camera left turned sideways aimed the safety check sideways | A stop check must look where the body is going |
| A timing test failed on the robot's computer | The simulator shared a process with the program under test and starved it | Measure the thing under test, not its test rig |
| Imported furniture first read 87.5% placed | The source's walls have no thickness; ours are 30 cm thick and covered pieces standing against them | When moving data between two models, check what each assumes about size |
| Door positions could be read from either end of a wall | The file format didn't say; one reading put furniture in 17 doorways, the other in 465 | Settle an ambiguous format with a test only the right reading passes |
| 16 searches failed in generated houses | The four hand-drawn houses never set up those situations | A test set you designed yourself rarely surprises you |
| The map bent a few degrees in open furnished rooms | The mapper blurred every scan point by 10 cm before matching | Check a tool's defaults against your own sensor before adding hardware |

</details>

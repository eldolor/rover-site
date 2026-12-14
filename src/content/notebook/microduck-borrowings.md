---
title: "Borrowing six ideas from another open-source robot"
description: "What we took from the design notes of Microduck, a small walking robot: ask the camera only what it can answer, let a person take over, and check health honestly."
date: 2026-09-02
tags: [design, safety, open-source]
sourceArtifact: "47f3f836-e207-4b46-9b67-69d2f91bcb59"
---

A good way to avoid a mistake is to read the notes of someone who already made it. In early September 2026 we read the design notes of Microduck, an open-source robot from Pollen Robotics, and took six ideas from them.

That matters for a robot that searches a house. Seeing and steering are hard, and so are the quiet questions of running a machine. Who is in charge when two drivers disagree? What happens when a camera hangs? How do you know the robot is healthy? How do you undo a bad software update? Microduck's authors had worked through several of these questions, in writing, while they were still open here.

We borrowed six of Microduck's decisions and none of its code. Four of them could be built and tested before we had any hardware.

## A walking duck with lessons for a rover

Microduck is a 25 cm robot that walks on two legs. It runs on a small computer board, uses seven separate programs written in the Rust language, and drives fifteen servo motors fifty times a second. Its walking is learned by trial and error in a physics simulator.

That is a long way from our robot, which at the time was planned as a small wheeled car kit on a Raspberry Pi. Its code stays where it is. What carries over is the design record. Its pages explain what was decided, and why, often after something went wrong. Each borrowed idea below names the gap it filled.

| What Microduck does | What I had on September 2, 2026 |
|---|---|
| The camera gives direction; a depth sensor gives distance | One prompt asked the vision model for both, and the photo tests showed it could not answer the second |
| Perception runs in its own program, so a stuck camera never stalls the motors | Camera capture would live inside the motor program |
| A decided order of who may drive | One brain at a time, and nothing governing the arrow pad during a search |
| A health check that gives a verdict, then a description | Two health pages with no verdict, and nothing a deploy could check |
| Updates swapped in safely, checked, and rolled back if unhealthy | A plan to restart the program if it crashed, and no answer for a bad update |

## Ask the camera only what a camera can answer

This was the most important borrowing, and it came from our own failure. The photo tests had shown that every vision model recognized the backpack. What failed was obstacles and distance. For the same photos, one model said there was an obstacle ahead in every frame, and another said there never was. After five wordings of the question, the notes concluded that the next attempt had to change the shape of the question. New words would not do it.

Microduck's rule supplied that shape. The camera gives direction and a depth sensor gives distance. Its detector even reduces a box around an object to one number, a bearing from left to right, because "turn towards it" needs a direction, and a box adds nothing. So I decided to ask the vision model only for the direction and the room, and to let a sensor answer "is the way clear?" The plan also called for a small depth sensor, a grid of 8 by 8 distance readings, so that clearance came from hardware instead of a question to an AI.

## Say why a move was refused, and let a person take over

Microduck's notes make a point that sounds small. When the robot refuses a move, it must say so, with a reason. A remote control screen that shows the stick pushed forward while the robot sits still is useless if nobody can see why. Here, a refused move showed up only as a line in a log file.

The same notes treat one question as a decision to make on purpose. Who outranks whom, among the physical controls, the app and the autonomous brain? Here, the phone's arrow pad could talk straight to the robot during a search, and the robot had no idea there were two drivers. I wrote the order down. Stop comes first, then a person on the arrow pad, then a remote search, then a brain running in the page. A person always beats automation. Every command would name its driver, every refusal would carry a reason such as the watchdog (a timer that stops the motors when commands stop arriving) or the safety distance, and a search interrupted by a person would end as "preempted", with the robot stopped.

## One honest health check, and a start that never moves the robot

You only know whether "What is wrong with this robot?" is a hardware or a software question after you answer it. So Microduck answers it with one command that fails when the robot is unhealthy or unreachable. The subtle part is what may count. Only conditions a new software release could be blamed for decide the verdict. In their example, a robot updated on a low battery must keep the update, instead of rolling it back and judging the replacement on the same low battery. A low battery goes in the description. The verdict ignores it.

I copied that split. A process that cannot be reached is unhealthy. So is a control loop running at 60% of its target speed. It is alive and answers every request, yet it is broken, and only its rate shows it. A distance reading of 0 cm with everything else fine goes in the description.

Two more of Microduck's rules came across. Starting a program must never move the robot. A restart in the middle of a search leaves a standing robot standing. That rule could be pinned by a test long before any motors existed. The camera must also be unable to block "stop". Bringing a camera up can take seconds and fail, and that retry loop belongs away from the motors. A stuck camera returns an error and leaves the caller free.

## Take the shape of safe updates and leave the machinery

Microduck's update notes record three failures. An update was killed before its health check ran. A board quietly came back on a release nobody asked for. A log kept only in memory was empty after a power cut. A plain "pull the new code and restart" on a small board invites all three.

I took the shape and left the machinery. Each install goes into its own folder behind a pointer to the current one. After an install, the health check runs, and if it fails the pointer flips back to the previous release. Logs are kept on disk. A check runs a minute after boot and records its answer. Signing releases, release channels and the rest were left out, because they were built for many robots in strangers' homes, and this is one robot on one home network.

I also turned down several things on purpose. They were rewriting the brain in Rust, a different way for programs to talk to each other, live video streaming, and Microduck's trained walking models, which walk a biped. One idea I deferred instead, a target detector running on the robot itself.

## What it led to

Several of these ideas outlived the plan they were written for. By early October a laser gave the distance to obstacles, and the robot's vision no longer had to. A stop beat a person, who beat any automated driver. The deferred detector on the robot itself became its fast first layer of looking. That handed the next chapter, A brain small enough to carry, its question. Which computer, and which AI models, can see well enough and fast enough on the robot itself?

<details class="notes">
<summary>Full technical notes, as recorded</summary>

*vision-picar, plan, September 2, 2026.*

Six design decisions from Pollen Robotics' Microduck firmware, applied to vision-picar in the order they pay off. Four need no hardware. Two go on the hardware-day list.

Source: `github.com/pollen-robotics/microduck`, read 2026-09-02. Section numbers below refer to its `docs/design/` pages. Phase IDs here are `M1–M6`; `S*` and `B*` keep their meaning from the existing plans.

## What Microduck is, and what it is not

A 25 cm biped on a Rockchip board: seven Rust daemons, a 50 Hz control loop over fifteen servos, reinforcement-learning policies exported from MuJoCo. None of its code runs on a PiCar-X and none should be ported. What transfers is the design record, because it has already worked through several problems that are still open here. Every phase below names the page and section it comes from.

| Microduck | vision-picar today | Gap |
|---|---|---|
| `robotd` owns motors, safety, a 500 ms deadman | `robot/server.py`, `robot/safety.py`, the 1.0 s watchdog (B3.1) | Same shape. Refusals carry no reason on the wire. |
| Camera gives direction, ToF gives distance (ideas doc, fusion note) | The prompt is asked for both. Stage 0 shows it cannot answer the second. | The Stage 0 gate failure, restated as a sensor split. |
| Perception in its own process; a stall degrades perception, never motor control (architecture §1) | Camera capture will live inside the motor process on the Pi | A wedged capture on hardware has no defined behavior. |
| Authority arbitration: a decided order, not last-writer-wins (architecture §6) | One brain at a time via the 409. Nothing governs the D-pad during a mission. | Open here too, and undecided in writing. |
| Health is a verdict plus a description; only what a release can be blamed for reaches the verdict (robotd §3.4) | Two `/health` routes, no verdict, nothing exits non-zero | Nothing for B5 to gate a deploy on. |
| Releases swapped under a symlink, health-gated, rolled back (updater §8) | B5 plans `Restart=on-failure` | No answer for a bad deploy. |

## Order of work

| # | Phase | When | Press this to prove it |
|---|---|---|---|
| M1 | Split the question: the model answers bearing and room, the sensor answers clearance | pre-hardware | Remote brain, `policy: vision`, variant `bearing-only`. The safety collar vetoes, the model stops turning on the spot. |
| M4a | Contract test: a process start never moves the robot | pre-hardware | Restart the robot server mid-mission. The map does not twitch. |
| M2 | Refusals are state, and manual preempts autonomous | pre-hardware | Start a remote mission, tap the D-pad. Mission ends `preempted` and the car obeys the pad. |
| M3 | One health command: a verdict, then a description | pre-hardware | Kill the brain. The Settings health line flips and the command exits non-zero. |
| M4b | The camera cannot wedge `stop` | hardware day | Cover the lens and yank the ribbon mid-mission. `/frame` errors, `/stop` still answers. |
| M5 | B5 addendum: the small updater | hardware day | Install a broken build. The Pi comes back on the previous one and says so. |
| M6 | Clearance from a sensor, not a prompt | buy list | D-pad toward a chair leg the ultrasonic beam misses. The collar flashes. |

M1 comes first because it is the cheapest test of the Stage 0 hypothesis and it *is* Stage 1's outstanding closed-loop run. M3 sits before M5 because M5 gates on it. M4 is split because its test can be written today and its implementation cannot.

## The phases

### M1: Split the question (pre-hardware)

> Stage 0 established that every model recognizes the backpack and the failure is obstacle routing: `obstacle_ahead` reads 100% on Opus and 0% on Qwen for the same pixels, and the ordinal distance variant put `within_one_step` at 60% on frames from someone crossing a house. Five prompt wordings later, the gate notes say the next attempt must change the shape of the question.
>
> Microduck's fusion rule is the shape: camera gives direction, depth sensor gives distance. Its detector reduces a box to one `bearing()` in -1 to 1, because "turn towards it" needs a bearing, not a box. Ask the model only what it answers well.

**Build**

- A `/navigate` variant `bearing-only`: the obstacle question is removed, every other question stays byte-identical to `default` (string surgery, pinned by a test, the way `center-third-path` is). `obstacle_ahead` is absent from the reply.
- `brain/vision_agent.py` tolerates an absent `obstacle_ahead`. The only obstacle logic on the path is `SafetyController`'s `get_distance()` re-check, which in the sim is `MockRobot`'s distance model with `sim.sensor_noise.enabled: true`.
- Run the Stage 1 "done when": a Python agent, `policy: vision`, the grid-world sim, the real `/navigate`, cost and wall-clock recorded. This is the first closed-loop measurement the project has had.
- Replay the 22 frames of `red-backpack-20260829-195904` under the variant so the FORWARD-rate table gains a column. Read `coverage` first.

**Files:** `service/vision_analyze/vision_core.py`, its tests, `brain/vision_agent.py`, `tests/demo_replay_mission.py`, the Stage 0 notes in `CLAUDE.md`.

**Test:** The variant differs from `default` only by the removed question. The agent accepts a reply with no `obstacle_ahead`. `walk_eval`'s collision check will flag the replay, because `ReplayRobot` has no sensor; record that column as "what the sensor must catch", not as a defect.

**Press this:** Remote brain, policy vision, variant bearing-only, sensor noise on. The safety collar vetoes a FORWARD at the wall; the model no longer turns on the spot with the target centered.

**Done when:** The sim backpack hunt completes under `/navigate` with cost and wall-clock in the notes, and the 3×3 table has a fourth column.

### M2: Refusals are state, and manual preempts autonomous (pre-hardware)

> Microduck's state stream must report what was *refused*, with a reason, because a teleop UI showing the stick forward and the robot still is unusable (robotd §3.2). Separately it lists authority priority between the physical controller, the app and the autonomous layer as a thing to decide rather than let emerge (architecture §6, open question 3).
>
> vision-picar has the same two gaps. A vetoed move surfaces as a log line. The D-pad talks straight to the robot server during a remote mission and nothing on the server knows two drivers exist.

**Decide:** The order, in writing, in `AGENT-HARNESS.md`: **stop > manual D-pad > remote mission > local brain**. Physical and manual always preempt autonomous.

**Build**

- Every command carries a driver name (a header: `twin-dpad`, `brain`, `teleop`). `robot/server.py` records the last driver and returns it on each `/action` and in `/health`.
- Every refusal carries a reason on the wire: `watchdog`, `safety_distance`, `mission_ended`, `preempted`. `/health` reports the last refusal and its reason.
- `RemoteRobot` raises when a different driver has moved the robot since its own last command; `MissionRunner` ends the mission `preempted`, robot stopped, log line naming the driver.
- The twin sends its driver name and shows the last refusal next to the watchdog readout.

**Files:** `robot/server.py`, `control/remote_robot.py`, `control/mission_runner.py`, `web-twin/index.html`, `tests/test_failsafes.py`, `tests/test_ui.py`, `AGENT-HARNESS.md`.

**Test:** A foreign driver's command between two ticks ends the mission `preempted` with the robot stopped. A veto's reason round-trips to the twin. Re-introduce the silent last-writer-wins and watch the test go red first.

**Press this:** Start a remote mission, tap the D-pad. The mission ends "preempted by twin-dpad", the car does what the pad said, and the readout shows why the brain's last move was refused.

### M3: One health command (pre-hardware)

> "What is wrong with this robot" does not divide into hardware and software until after it is answered, so Microduck answers it with one command that exits non-zero when the robot is unhealthy or unreachable (architecture §8.4). And only conditions a release can be blamed for reach the verdict: a robot updated on a low battery must not roll its release back, then judge the replacement on the same battery (robotd §3.4).

**Build**

- `python -m control.health`: asks the robot's `/health` and the brain's `/status`, prints one answer, exits non-zero if either is unhealthy or unreachable. `--json` for the same content.
- Verdict inputs, and nothing else: each process reachable, the watchdog loop's last poll fresh, the brain's tick rate against its target. A loop at 60% of target is alive, answers every request, and is broken; the rate is what shows it.
- Description, never verdict: distance reading, watchdog age, last driver, last refusal, and later battery and motor temperature. Written as a rule next to the code.
- Both servers log an identity line first, at warning level: service, git revision, executable path, config path. The executable path is what separates "the symlink moved" from "the update worked".

**Files:** `control/health.py` (new), `robot/server.py`, `control/brain_server.py`, a health line in the twin's Settings, `tests/test_health.py`.

**Test:** Unreachable brain: non-zero. Stale watchdog poll: non-zero. A 0 cm distance reading with everything else fine: zero, reported as description.

**Press this:** Kill the brain server. The Settings health line flips to unhealthy and names the half that failed; the command's exit code follows.

### M4: A process start never moves the robot, and the camera cannot wedge stop (M4a pre-hardware, M4b hardware day)

> Two of robotd's five invariants (§1.5). An update restart leaves a standing robot standing: on start it reads the pose it is already in and holds it. And perception lives outside the motor process because bringing a sensor up takes seconds, shares a bus, and may not be fitted at all; a retry loop for that does not belong next to the motors (`tofd`'s own docstring).
>
> On the Pi, `Restart=on-failure` will restart the robot process mid-mission, and `picamera2` initialization and capture will run in the same process as `/stop`.

**Build M4a:** A contract test across all four backends: constructing one and calling nothing issues no motion and no camera pan. Pose unchanged on `MockRobot`; no HTTP call from `RemoteRobot`. The rule `HardwareRobot` inherits before it exists.

**Build M4b**

- `HardwareRobot.__init__` does not center the camera or pulse the wheels.
- `get_camera_frame()` runs capture under a timeout and returns an error dict, never hangs the caller. The brain's B3.2 budget already knows what to do with that.
- Whether the camera becomes its own small process, read by `robot/server.py` over localhost, is decided on hardware day by measuring init time and stall behavior, not in advance.

**Files:** `tests/test_robot_contract.py` now; `robot/hardware_robot.py` later; a new 5.5 item in `HARDWARE-READINESS.md`.

**Press this:** Restart the robot server during a mission: the map does not twitch. On hardware, cover the lens and pull the ribbon mid-mission: `/frame` errors, `/stop` still answers, the mission ends on the vision budget.

### M5: B5 addendum: the small updater (hardware day)

> Three of Microduck's documented failures are what `git pull && systemctl restart` on a Pi produces in miniature: an update killed before its health check ran, a board that silently came back on a release nobody asked for, and a journal that lived in RAM and was empty after a power cut (updater §8, deploy README). Raspberry Pi OS also defaults to a volatile journal.
>
> Take the shape, not the machinery. No signing, no release channel, no boot counter.

**Build**

- `deploy/`: the two units B5 already plans, plus `APP_SHARED_SECRET` set in the environment, because `require_secret()` is a no-op without it and a server on the LAN is Microduck's "wrong interface" bug class.
- Installs land in `releases/<git-rev>/` under a `current` symlink. `deploy/install.sh`: unpack, flip, restart, run `control.health`, and on failure flip back and restart. Keep one previous release.
- `robot-boot-check.timer`: run the health command a minute after boot and write the answer to the journal.
- A journald drop-in for persistent storage with a size cap.
- Config stays outside the release directory, so it survives both an install and a rollback.

**Files:** `deploy/` (new), `PLAN-brain-relocation.md`'s B5 entry, `CLAUDE.md` repo map.

**Press this:** B5's own proof stands: reboot the Pi, open the twin on a phone, start a mission with no laptop anywhere. Then install a build that fails health on purpose: the Pi comes back on the previous release and the boot check says so.

### M6: Clearance from a sensor, not a prompt (buy list)

> Microduck's `tofd` publishes an 8×8 depth matrix from a VL53L5CX at 15 Hz over I²C, and its avoidance ideas key on it. The `center-third-path` prompt asks what is in the bottom half of the center third of the frame. That is a description of a depth matrix's center columns and lower rows, answered in hardware for about $20.
>
> This also settles `HARDWARE-READINESS.md` 5.3 by construction: mount it on the pan/tilt with the camera, and the peek is metric as well as visual.

**Build**

- Add the sensor to the buy list next to the kit.
- `HardwareRobot.get_distance()` returns the nearest reading across the path cells when the sensor is fitted, the ultrasonic otherwise. No change to `RobotInterface`; `SafetyController` already re-reads it before every FORWARD.
- Write the fusion rule into `HARDWARE-READINESS.md` 5.4: camera for bearing and room, sensor for clearance, the prompt is never asked for distance.

**Press this:** D-pad toward a chair leg that a single ultrasonic beam misses. The safety collar flashes before contact.

## Not taking, on purpose

- **Rust.** The brain is four HTTP calls in a loop; Python is the right size.
- **JSON-RPC over unix sockets.** It would break the base-URL trick that lets the brain run on the Mac, the Pi or Fargate unchanged. Microduck itself concedes HTTP for the LLM path (architecture §5.3).
- **WebRTC and `mediad`.** A JPEG on demand at 1 to 2 fps is what their design says an agent wants, and it is what `/frame` already is. Telepresence is not a goal.
- **Signed releases, channels, a boot counter, BLE provisioning.** Built for a fleet in strangers' homes. One robot on one LAN gets M5's subset.
- **The ONNX policies.** They walk a biped.
- **A local target detector.** Deferred, not rejected. If it is ever wanted, the recorded walks on EFS are already robot-height footage with operator labels, which is the dataset Microduck says is the real project.

## Pages worth reading directly

In the Microduck repository:

- `docs/design/architecture.md` §2.4 (features, not frames), §5.3 (the LLM path), §6 (safety and authority), §8 (observability).
- `docs/design/robotd-design.md` §1.5 (the five invariants), §2.4 (safety), §3.2 (state must report refusals), §3.4 (what may reach the health verdict).
- `docs/design/updater-design.md` §8 (health gate and rollback).
- `docs/project/npu-bringup.md` and `duck-detect/src/lib.rs` (the bearing, and "data is the project").

</details>

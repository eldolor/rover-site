---
title: "Which body should carry the robot's brain?"
description: "We checked eight complete rover kits against five hard rules. None beat the Waveshare UGV Rover, and only two others even report their wheel counts."
date: 2026-12-05
tags: [hardware, chassis, jetson, kits]
sourceArtifact: "85325ced-b6cf-4351-a34f-4a7de7b1a7ab"
short: true
---

In December 2026 the robot's brain was a Jetson Orin Nano Super, a palm-sized computer from NVIDIA that runs the AI models on board. Its body is the Waveshare UGV Rover, a kit designed to carry that computer. The body holds the wheels, the battery and the sensors every search leans on.

A body is like the foundation of a house. Choosing it takes an afternoon, but once the walls are up, changing it means starting again.

So in December 2026 we asked again, from scratch, which complete kit we would put the Jetson on. We checked eight others against five hard rules. The Waveshare kit still wins, and I would pick it again.

The figures come from makers' and stores' pages read on December 5, 2026, plus one maker's answer of September 30. They are paper figures, untested on a robot.

## The wheel counts sank most kits

I wrote the rules down before any shopping. The first did most of the work. The wheel encoder counts, the ticks that tell the robot how far each wheel has turned, must reach the computer raw.

The other four ask for tank-style steering, a Jetson powered from the robot's own 3S battery, and a motor board on USB or a plain serial line with a written message format. They also ask for room on top for the Jetson and a clear view for the lidar.

Hiwonder's boards report no encoder data, by Hiwonder's answer of September 30. The Wheeltec R550 sends only the robot's speed, and two more kits left it unstated. Of the eight, only the AgileX LIMO Pro and the Yahboom ROSMASTER X3 send per-wheel encoder data to the host.

Both have a catch. The LIMO Pro is sold only with its own Orin Nano, and its battery voltage is unpublished. The ROSMASTER X3 drives on mecanum wheels, which slide sideways, and that breaks the steering rule.

## The Waveshare kit passes on paper

The Waveshare kit meets every rule by its specifications, with 660 encoder pulses per wheel turn. It is also the only one of the three with a pan-tilt for its camera. Meeting the rules on the real robot is a separate test.

Since November 26, 2026 the Rover has run supervised autonomous surveys of a real home. No search on it has yet ended in a find. Its bring-up checks will say whether it meets each rule in practice.

The full story is in the article [Which body should carry the robot's brain?](../../articles/jetson-rover-kits-compared/). It adds each rule explained, the table of all nine kits, what the store pages left open, and notes for practitioners.

## What it led to

The choice stood, and the Waveshare UGV Rover stays as the body. However, a comparison of complete kits only tests the choice against other kits.

Two stronger alternatives remained. One is the robot most ROS 2 courses use, and the other is a body we could build ourselves. The next entry, [Would TurtleBot3, the classroom favorite, have been the better body?](../../notebook/ugv-rover-vs-turtlebot3/), takes the first.

<details class="notes">
<summary>Full technical notes, as recorded</summary>

*Hardware comparison. Prices and stock as read December 5, 2026. Where a store showed only euros or Canadian dollars, that's the figure given.*

## The short answer

No complete kit beats the Waveshare kit on the project's rules. Only two other kits send per-wheel encoder data to the host: AgileX LIMO Pro and Yahboom ROSMASTER X3. LIMO Pro is sold only with its own Orin Nano. ROSMASTER X3 drives on mecanum wheels.

- **Pick: the same Waveshare kit again.** It meets every hard rule on paper.
- **Runner-up: AgileX LIMO Pro (about $3,200 US, €2,729 at OpenELAB).** It's the only other complete kit that drives as a 4WD differential and reports per-wheel odometry. You'd be paying for a second Orin Nano.
- **If you'll accept mecanum wheels: Yahboom ROSMASTER X3.** Its control board reports four raw encoder counts, and you can buy it without a Jetson.

## The hard rules

1. Encoder counts reported raw to the host.
2. Differential drive or 4WD skid steer.
3. Jetson Orin Nano Super runs from the pack (3S, 9 to 20 V).
4. USB or UART controller with a documented protocol, no Pi HAT.
5. Deck room for the devkit and a clear 360° view for the RPLidar C1.

## Kit by kit

| Kit | Price | Drive | Raw encoder counts | Jetson | Rules it breaks |
|---|---|---|---|---|---|
| **Waveshare UGV Rover PT Jetson Kit Acce** (the current kit) | No Jetson; stock not shown | 6 wheels, 4 driven, skid steer | Yes on paper: 660 pulses per wheel turn, 2 channels | Orin Nano mount, 3S UPS | None on paper |
| **Waveshare UGV Beast PT Jetson kit** | €1,299 at OpenELAB; sold out | Tracks | Not stated; same ESP32 board family | Orin Nano, 3S UPS | Tracks |
| **AgileX LIMO Pro** | About $3,200 (RobotLAB), €2,729 (OpenELAB); ships from China in 5 to 10 working days | 4WD differential, plus mecanum and track modes | Yes: base sends left and right cumulative wheel odometry (stock ROS 2 driver reads but doesn't use it) | Orin Nano included, not optional | Sold only with its own Jetson; pack voltage not published |
| **Yahboom ROSMASTER X3** | From $659 on Yahboom's store; Orin Nano Super kit without board C$1,093.75 at RobotShop Canada | Mecanum | Yes: Yahboom board reports four 32-bit counts | Orin Nano Super kit, with or without board | Drive type |
| **Hiwonder JetRover, tank chassis** | From $779.99, in stock at Hiwonder | Tracks | No: Hiwonder's board doesn't report encoder data (Hiwonder, Sep 30, about the same board family) | Orin Nano Super option | Encoders; tracks; arm and screen take the deck |
| **Hiwonder ROSOrin, differential mode** | From $299.99 at Hiwonder; €718 Advanced at OpenELAB, sold out | Differential | No (Hiwonder, Sep 30) | Orin Nano Super version, but can't power it at 25 W | Encoders; Jetson power |
| **Wheeltec R550 4WD** | $1,479.88 at OpenELAB (Pi 5 version); swing-suspension Orin Nano version €2,199, sold out | 4WD differential | No: board sends robot speeds only | Orin Nano only in the sold-out version | Encoders; Pi 5 in the version you can buy |
| **Roboworks Trackbot Orin Nano** | $3,171 at RobotShop, 50 in stock | Tracks | Not stated; STM32 board | Orin Nano included | Tracks; encoder reporting unknown |
| **TurtleBot 4 Lite** | €1,699 at Elektor, pre-order | Differential (iRobot Create 3) | Yes: Create 3 publishes wheel ticks | No: ships with a Raspberry Pi 4, Jetson only as a swap | Jetson; low speed (0.46 m/s max) |

## Feature by feature against the Waveshare kit

| Feature | Waveshare kit | LIMO Pro | ROSMASTER X3 |
|---|---|---|---|
| Drive | 4WD skid steer, 6 wheels | 4WD differential (switchable) | Mecanum |
| Encoder data to host | Per wheel side | Left and right cumulative odometry | Four raw counts |
| Lidar | D500 | EAI T-mini Pro | SLAMTEC A1 or S2L (by kit) |
| Depth camera | OAK-D Lite | Orbbec Dabai | Orbbec Astra |
| Pan-tilt | 2x ST3215 | None | None |
| IMU | 9-axis | Yes | MPU9250 9-axis |
| Battery | 3S UPS, 3x 18650 (not included) | 10,000 mAh, voltage not published | 12 V pack |
| Payload | Not checked | 4 kg | Not checked |

## What I couldn't check

- Waveshare's own pages for the UGV Beast and RobotShop's Yahboom pages stopped at a Cloudflare check in the browser, so their figures come from OpenELAB and older store copies.
- Yahboom's per-variant prices: the store shows one price ($659) for all kits.
- Whether LIMO Pro's wheel odometry is in millimeters or encoder ticks; the driver code doesn't say.
- Lead times to the US for Yahboom and Hiwonder; neither store states one.

</details>

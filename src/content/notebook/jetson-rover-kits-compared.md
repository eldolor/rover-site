---
title: "Which body should carry the robot's brain?"
description: "We checked eight complete rover kits against five hard rules. None beat the Waveshare UGV Rover, and only two others even report their wheel counts."
date: 2026-12-05
tags: [hardware, chassis, jetson, kits]
sourceArtifact: "85325ced-b6cf-4351-a34f-4a7de7b1a7ab"
---

The robot's brain is a Jetson Orin Nano Super, a palm-sized computer from NVIDIA that runs the AI models on board. A brain needs a body: wheels, motors, a battery, and the sensors that let it see a room. The body we picked is the Waveshare UGV Rover, a kit designed to carry that computer.

A body is easy to buy and hard to change later. Every part of a robot that searches a house leans on it. The robot has to know how far its wheels have turned, carry its sensors where they can see, and keep the computer powered for a whole search. A body that gets any of that wrong undermines everything built on top.

So in December 2026 we asked the question again, from scratch: if we were choosing today, which complete kit should carry the Jetson? We checked eight others against the same rules. The answer: none beats the Waveshare kit on our rules at anything near its price, and we would pick the same kit again.

## Five rules decided the question before any shopping

It is tempting to compare robot kits by their spec sheets: more sensors, a bigger battery, a nicer frame. We did the opposite. We wrote down five hard rules first, and a kit that broke one was out, however good it looked otherwise.

1. **The wheel counts must reach the computer raw.** An encoder is a small sensor on a motor that ticks as the wheel turns. Counting the ticks tells the robot how far it has moved, a measure called odometry. The rule asks for the counts themselves, not a speed the motor board has already worked out from them.
2. **It must steer like a tank.** That means differential drive (two sides of wheels driven at different speeds) or skid steer (the same idea with four or more driven wheels that slide a little as the robot turns).
3. **The Jetson must run from the robot's own battery.** The battery is a 3S pack, three lithium cells in a row, which gives the 9 to 20 volts the Jetson accepts.
4. **The motor board must talk over an ordinary cable,** USB or a plain serial line, with its message format written down. No board that only plugs onto a Raspberry Pi's pins.
5. **There must be room on top** for the Jetson's board and a clear, all-round view for the lidar (a spinning laser that measures the distance to everything around it).

## Most kits failed on one quiet detail: the wheel counts

The first rule did most of the work. It is the kind of thing a product page rarely states, and it decides whether a robot can keep track of where it has been.

Some kits failed it plainly. Hiwonder's boards do not report encoder data at all, according to Hiwonder. The Wheeltec R550's board sends only the robot's overall speed, not the counts behind it. For two more kits, the Roboworks Trackbot and Waveshare's own tracked UGV Beast, the reporting was simply not stated, which under these rules is not a pass.

Other kits failed elsewhere. Several drive on tracks rather than wheels. Hiwonder's ROSOrin offers a Jetson version but cannot power the computer at the 25 watts it can draw. The TurtleBot 4 Lite does publish its wheel ticks, but it ships with a Raspberry Pi 4 as its computer, takes a Jetson only as a swap, and tops out at 0.46 metres a second.

| Kit | How it drives | Raw wheel counts to the computer | Rules it breaks |
|---|---|---|---|
| Waveshare UGV Rover (our kit) | 6 wheels, 4 driven, skid steer | Yes on paper: 660 pulses per wheel turn | None on paper |
| Waveshare UGV Beast | Tracks | Not stated | Tracks |
| AgileX LIMO Pro | 4WD differential | Yes: left and right wheel odometry | Price; pack voltage not published |
| Yahboom ROSMASTER X3 | Mecanum | Yes: four counts | Drive type |
| Hiwonder JetRover (tank) | Tracks | No | Encoders; tracks; deck space |
| Hiwonder ROSOrin | Differential | No | Encoders; Jetson power |
| Wheeltec R550 4WD | 4WD differential | No: speeds only | Encoders; Pi 5 in the version on sale |
| Roboworks Trackbot | Tracks | Not stated | Price; tracks; encoders unknown |
| TurtleBot 4 Lite | Differential | Yes | Jetson; low speed |

Of the eight, only two others send per-wheel encoder data to the host computer: the AgileX LIMO Pro and the Yahboom ROSMASTER X3.

## Two kits passed the hard part, each with a catch

**The AgileX LIMO Pro** is the only other complete kit that drives as a four-wheel differential robot and reports odometry for each side. Its catch is cost and duplication. It costs about four times as much as the Waveshare kit, and it is not sold without its own Orin Nano, so we would be paying for a second Jetson we do not need. It also does not publish its battery voltage, which matters for rule three.

**The Yahboom ROSMASTER X3** has the most open wheel sensing of the lot: its control board reports four raw encoder counts, one per wheel, and it can be bought without a Jetson. Its catch is the wheels themselves. It drives on mecanum wheels, which have small angled rollers around the rim so the robot can slide sideways. That breaks rule two, so it stays a fallback for anyone willing to accept that kind of drive.

Side by side, the Waveshare kit carries more of what a searching robot uses. It is the only one of the three with a pan-tilt (a two-motor mount that lets the camera look left, right, up and down). It has a lidar, an OAK-D Lite depth camera (a camera that also measures how far away each thing is) and a nine-axis IMU, a motion sensor that feels turns and tilts. The other two have their own lidars, depth cameras and IMUs, but no pan-tilt.

## What the comparison could not settle

A comparison built from store pages has gaps, and these are the ones we left open rather than guess at.

* Waveshare's own page for the UGV Beast, and one store's Yahboom pages, stopped at a bot check in the browser, so those figures came from another store and older copies.
* Yahboom's store shows one price for every version of its kit.
* The LIMO Pro's driver code does not say whether its wheel odometry is in millimetres or encoder ticks.
* Neither Yahboom nor Hiwonder states how long delivery to the US takes.

The Waveshare kit's own pass is marked "on paper" in the table on purpose. It meets every rule by its specifications. Meeting them on the real robot is a separate test.

## What it led to

The choice stood: the Waveshare UGV Rover stays as the body. But a comparison of complete kits only tests the choice against other kits. Two stronger alternatives remained: the robot most ROS 2 courses use, and a body we could build ourselves. The next entry, "Would TurtleBot3, the classroom favourite, have been the better body?", takes the first.

<details class="notes">
<summary>Full technical notes, as recorded</summary>

*Hardware comparison. Prices and stock as read 5 December 2026. Where a store showed only euros or Canadian dollars, that's the figure given.*

## The short answer

No complete kit beats the Waveshare kit on the project's rules at anything near its price. Only two other kits send per-wheel encoder data to the host: AgileX LIMO Pro and Yahboom ROSMASTER X3. LIMO Pro costs about four times as much and comes with its own Orin Nano. ROSMASTER X3 drives on mecanum wheels.

- **Pick: the same Waveshare kit again ($744.99).** It meets every hard rule on paper.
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
| **Waveshare UGV Rover PT Jetson Kit Acce** (the current kit) | $744.99, no Jetson; stock not shown | 6 wheels, 4 driven, skid steer | Yes on paper: 660 pulses per wheel turn, 2 channels | Orin Nano mount, 3S UPS | None on paper |
| **Waveshare UGV Beast PT Jetson kit** | €1,299 at OpenELAB; sold out | Tracks | Not stated; same ESP32 board family | Orin Nano, 3S UPS | Tracks |
| **AgileX LIMO Pro** | About $3,200 (RobotLAB), €2,729 (OpenELAB); ships from China in 5 to 10 working days | 4WD differential, plus mecanum and track modes | Yes: base sends left and right cumulative wheel odometry (stock ROS 2 driver reads but doesn't use it) | Orin Nano included, not optional | Price; pack voltage not published |
| **Yahboom ROSMASTER X3** | From $659 on Yahboom's store; Orin Nano Super kit without board C$1,093.75 at RobotShop Canada | Mecanum | Yes: Yahboom board reports four 32-bit counts | Orin Nano Super kit, with or without board | Drive type |
| **Hiwonder JetRover, tank chassis** | From $779.99, in stock at Hiwonder | Tracks | No: Hiwonder's board doesn't report encoder data (Hiwonder, Sep 30, about the same board family) | Orin Nano Super option | Encoders; tracks; arm and screen take the deck |
| **Hiwonder ROSOrin, differential mode** | From $299.99 at Hiwonder; €718 Advanced at OpenELAB, sold out | Differential | No (Hiwonder, Sep 30) | Orin Nano Super version, but can't power it at 25 W | Encoders; Jetson power |
| **Wheeltec R550 4WD** | $1,479.88 at OpenELAB (Pi 5 version); swing-suspension Orin Nano version €2,199, sold out | 4WD differential | No: board sends robot speeds only | Orin Nano only in the sold-out version | Encoders; Pi 5 in the version you can buy |
| **Roboworks Trackbot Orin Nano** | $3,171 at RobotShop, 50 in stock | Tracks | Not stated; STM32 board | Orin Nano included | Price; tracks; encoder reporting unknown |
| **TurtleBot 4 Lite** | €1,699 at Elektor, pre-order | Differential (iRobot Create 3) | Yes: Create 3 publishes wheel ticks | No: ships with a Raspberry Pi 4, Jetson only as a swap | Jetson; low speed (0.46 m/s max) |

## Feature by feature against the Waveshare kit

| Feature | Waveshare kit | LIMO Pro | ROSMASTER X3 |
|---|---|---|---|
| Price without Jetson | $744.99 | Not sold without | From $659 |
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
- Whether LIMO Pro's wheel odometry is in millimetres or encoder ticks; the driver code doesn't say.
- Lead times to the US for Yahboom and Hiwonder; neither store states one.

</details>

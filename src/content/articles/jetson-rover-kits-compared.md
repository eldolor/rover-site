---
title: "Which body should carry the robot's brain?"
description: "We checked eight complete rover kits against five hard rules. None beat the Waveshare UGV Rover, and only two others even report their wheel counts."
date: 2026-12-05
tldr:
  - "In December 2026 we checked eight complete rover kits against five hard rules, to see whether the Waveshare UGV Rover was still the right body for the robot's Jetson."
  - "The rule that sank most kits asks for the raw wheel encoder counts to reach the computer, and only two others, the AgileX LIMO Pro and the Yahboom ROSMASTER X3, send them."
  - "The LIMO Pro is sold only with its own Jetson and the ROSMASTER X3 drives on mecanum wheels, so the Waveshare kit still wins on our rules."
  - "Every figure comes from makers' and stores' pages read on December 5, 2026, plus one maker's answer of September 30, so the Waveshare kit passes on paper and the real Rover's checks have yet to confirm it."
---

In December 2026 the robot's brain was a Jetson Orin Nano Super, a palm-sized computer from NVIDIA that runs the AI models on board. A brain needs a body, with wheels, motors, a battery and the sensors that let it see a room. The body we picked is the Waveshare UGV Rover, a kit designed to carry that computer.

A body is easy to buy and hard to change later. It is like the foundation of a house. Choosing it takes an afternoon, but once the walls are up, changing it means starting again.

Every part of a robot that searches a house leans on it. The robot has to know how far its wheels have turned. It has to carry its sensors where they can see, and keep the computer powered for a whole search.

So in December 2026 we asked the question again, from scratch. If we were choosing then, which complete kit would we put the Jetson on? We checked eight others against the same rules.

The Waveshare kit still wins on our rules, and I would pick it again. The figures come from makers' and stores' pages read on December 5, 2026, plus one maker's answer of September 30. They are paper figures, untested on a robot.

## Five rules decided the question before any shopping

It is tempting to compare robot kits by their spec sheets. I did the opposite and wrote down five hard rules first. A kit that broke one was out, however good it looked otherwise.

1. The wheel counts must reach the computer raw. An encoder is a small sensor on a motor that ticks as the wheel turns. Counting the ticks tells the robot how far it has moved, a measure called odometry. The rule asks for the counts themselves. A speed the motor board has already worked out from them fails.
2. It must steer like a tank. That means differential drive (two sides of wheels driven at different speeds) or skid steer (the same idea with four or more driven wheels that slide a little as the robot turns).
3. The Jetson must run from the robot's own battery. The battery is a 3S pack, three lithium cells in a row, which gives the 9 to 20 volts the Jetson accepts by NVIDIA's specification.
4. The motor board must talk over an ordinary cable, USB or a plain serial line (UART), with its message format written down. A board that only plugs onto a Raspberry Pi's pins (a Pi HAT) fails.
5. There must be room on top for the Jetson's board and a clear, all-round view for the lidar (a spinning laser that measures the distance to everything around it).

## Most kits failed on one quiet detail, the wheel counts

The first rule did most of the work. A product page rarely states it. However, it decides whether a robot can keep track of where it has been.

Some kits failed it plainly. Hiwonder's boards report no encoder data at all, according to Hiwonder's answer of September 30. The Wheeltec R550's board sends only the robot's overall speed and keeps the counts behind it.

Two more kits, the Roboworks Trackbot and Waveshare's own tracked UGV Beast, left the reporting unstated. Under these rules that fails.

Other kits failed elsewhere. Several drive on tracks instead of wheels. Hiwonder's ROSOrin offers a Jetson version, but it cannot power the computer at the 25 watts it can draw.

The TurtleBot 4 Lite does publish its wheel ticks. However, it ships with a Raspberry Pi 4 as its computer, takes a Jetson only as a swap, and tops out at 0.46 meters a second on its maker's figures.

The table sums up each kit as its pages described it. "Raw counts" means the per-wheel encoder counts reach the computer. The last column lists the rules a kit breaks.

| Kit | Raw counts | Breaks |
|---|---|---|
| Waveshare UGV Rover (ours) | Yes on paper, 660 per wheel turn | None on paper |
| Waveshare UGV Beast | Not stated | Tracks |
| AgileX LIMO Pro | Yes, left and right | Own Jetson only; voltage unpublished |
| Yahboom ROSMASTER X3 | Yes, four counts | Mecanum wheels |
| Hiwonder JetRover (tank) | No | Counts; tracks; deck space |
| Hiwonder ROSOrin | No | Counts; Jetson power |
| Wheeltec R550 4WD | No, speeds only | Counts; Pi 5 on sale |
| Roboworks Trackbot | Not stated | Tracks; counts unknown |
| TurtleBot 4 Lite | Yes | Jetson; low speed |

Of the eight, only two others send per-wheel encoder data to the host computer. They are the AgileX LIMO Pro and the Yahboom ROSMASTER X3.

## Two kits passed the hard part, each with a catch

The AgileX LIMO Pro is the only other complete kit that drives as a four-wheel differential robot and reports odometry for each side (cumulative wheel odometry, left and right). However, it is sold only with its own Orin Nano, so we would pay for a second Jetson we have no use for. Its battery voltage is also unpublished, and that matters for rule three.

The Yahboom ROSMASTER X3 has the most open wheel sensing of the lot. Its control board reports four raw encoder counts, one per wheel, and it can be bought without a Jetson.

The wheels are the trouble. It drives on mecanum wheels, which have small angled rollers around the rim so the robot can slide sideways. That breaks rule two, so it stays a fallback for anyone willing to accept that kind of drive.

Side by side, the Waveshare kit carries more of what a searching robot uses. It is the only one of the three with a pan-tilt (a two-motor mount that lets the camera look left, right, up and down).

It has a lidar, an OAK-D Lite depth camera (a camera that also measures how far away each thing is) and a nine-axis IMU, a motion sensor that feels turns and tilts. The other two have their own lidars, depth cameras and IMUs, and lack the pan-tilt.

## What the comparison left open

A comparison built from store pages has gaps. I left these open instead of guessing.

* Waveshare's own page for the UGV Beast, and one store's Yahboom pages, stopped at a bot check in the browser (a Cloudflare check), so those figures came from another store and older copies.
* Yahboom's store showed one price for all versions of its kit, so per-version prices could not be checked.
* The LIMO Pro's driver code leaves open whether its wheel odometry is in millimeters or encoder ticks.
* Yahboom and Hiwonder both leave delivery times to the US unstated.

The Waveshare kit's own pass is marked "on paper" in the table on purpose. It meets every rule by its specifications. Meeting them on the real robot is a separate test.

Update, December 2026. The Rover's bring-up checks have begun. Since November 26, 2026 it has run supervised autonomous surveys of a real home.

No search on it has yet ended in a find. Those checks will say whether it meets each rule in practice. This table only says it does on paper.

## What it led to

The choice stood. The Waveshare UGV Rover stays as the body. However, a comparison of complete kits only tests the choice against other kits.

Two stronger alternatives remained. One is the robot most ROS 2 courses use. The other is a body we could build ourselves.

The next entry, [Would TurtleBot3, the classroom favorite, have been the better body?](../../notebook/ugv-rover-vs-turtlebot3/), takes the first.

<aside class="under-hood" aria-label="Under the hood">

<p class="uh-title">Under the hood</p>

For readers who build these systems.

- Waveshare UGV Rover PT Jetson Kit Acce: six wheels, four driven, skid steer. Encoders on paper at 660 pulses per wheel turn, on 2 channels. D500 lidar, OAK-D Lite, a pan-tilt on two ST3215 servos, a 9-axis IMU, and a 3S UPS on three 18650 cells (not included).
- AgileX LIMO Pro: 4WD differential, with mecanum and track modes. The base sends left and right cumulative wheel odometry, which the stock ROS 2 driver reads but does not use. EAI T-mini Pro lidar, Orbbec Dabai depth camera, a 10,000 mAh pack of unpublished voltage, a 4 kg payload.
- Yahboom ROSMASTER X3: Yahboom's board reports four 32-bit encoder counts. SLAMTEC A1 or S2L lidar by kit, Orbbec Astra depth camera, MPU9250 9-axis IMU, a 12 V pack.
- The others: the UGV Beast uses the same ESP32 board family as the Rover, the Roboworks Trackbot an STM32 board, and the TurtleBot 4 Lite an iRobot Create 3 base, which publishes wheel ticks.
- Method: a desk study of makers' and stores' pages read on December 5, 2026, plus Hiwonder's answer of September 30 about the same board family. Every figure is on paper.

</aside>

The records behind these numbers are in the notebook entry, [Which body should carry the robot's brain?](../../notebook/jetson-rover-kits-compared/).

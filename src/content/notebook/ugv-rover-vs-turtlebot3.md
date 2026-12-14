---
title: "Would TurtleBot3, the classroom favorite, have been the better body?"
description: "TurtleBot3 has the best ROS 2 support and the finest wheel sensing we found, but fewer sensors and a fifth of the speed of the Waveshare UGV Rover."
date: 2026-12-04
tags: [hardware, chassis, turtlebot3, ros2]
sourceArtifact: "7943dcf4-e684-414f-86d9-15a08f2b7767"
---

Ask anyone who teaches robotics which small robot to start with, and many will say TurtleBot3. It is made by ROBOTIS and is the most widely used ROS 2 teaching robot. ROS 2 is the common software framework that most research robots use for mapping and navigation, and TurtleBot3 is the robot most often used to teach it.

That makes it the strongest challenger to our choice of body, the Waveshare UGV Rover. It is a bit like choosing between the car every driving school uses and a van fitted out for the job you actually have. The school car is well understood and easy to get help with. However, it might lack room for what you carry. If a robot is going to search a home, it needs good wheel sensing to know where it has been, and good software support so that mapping works the first time. TurtleBot3 is strong on both.

So in December 2026 I put the two side by side, using makers' and sellers' pages read on December 4. Every figure here is from those pages, untested on a robot. TurtleBot3 has the best software support and the finest wheel sensing of any option I looked at. However, it arrives with fewer of the sensors a search needs. It is several times slower. It would also need a bigger battery and extra parts to carry this project's computer and sensors.

## TurtleBot3 wins on software and wheel sensing

Start with what TurtleBot3 does better. Those advantages are real.

Its software is official. ROBOTIS publishes and maintains the ROS 2 packages, and many courses and labs use them. The Waveshare kit comes with Waveshare's own packages instead.

Its wheel sensing is finer. Each wheel is driven directly by a DYNAMIXEL servo, a motor with its own position sensor built in. That sensor divides one turn of the wheel into 4,096 steps. The Waveshare kit's encoders (sensors on the motor that tick as it turns) count 660 pulses per wheel turn, and only two of its four motors are read, one on each side. TurtleBot3 also drives with two wheels and one or two ball casters, true differential drive. That slips less than the Waveshare kit's skid steer, where four driven wheels have to scrape a little sideways every time it turns.

Its motor board, the OpenCR, plugs in by USB and runs open-source firmware with a documented protocol. Both models, the small Burger and the larger Waffle Pi, were in stock when I looked on December 4, 2026.

## It arrives without the eyes a search needs

A robot that finds things has to see them. This is where TurtleBot3 falls behind.

Both TurtleBot3 models lack a depth camera, a camera that also measures how far away each thing is. Both lack a pan-tilt, the two-motor mount that lets the Waveshare kit's camera look around without turning the whole robot. The Burger has no camera at all. The Waffle Pi has a Raspberry Pi camera on a fixed bracket.

Both ship with a lidar (a spinning laser that measures distance all around), the LDS-02. By ROBOTIS's figures it reaches 8 meters and sweeps about 5 times a second, which is weaker than the D500 lidar in the Waveshare kit, and weaker than the RPLidar C1 the project already had. So the lidar it comes with would be taken off and the C1 mounted instead.

I also looked for any sensor TurtleBot3 has that the Waveshare kit lacks. I found none. TurtleBot3 has an IMU, a motion sensor that feels turns and tilts, on its OpenCR board, though ROBOTIS's own pages disagree on whether it is six-axis or nine-axis. The Waveshare kit has a nine-axis IMU, plus a wide-angle camera, a small status screen, a light and a gamepad.

## It is slow, and its battery is sized for a smaller computer

The table holds the numbers that matter most for a searching robot. They are top speed, how finely the wheels are measured, the sensors and the battery. They come from the makers' published specifications, read on December 4, 2026.

| | Waveshare Rover | Burger | Waffle Pi |
|---|---|---|---|
| Top speed | 1.3 m/s | 0.22 m/s | 0.26 m/s |
| Wheel sensing | 660 per turn, 2 of 4 motors | 4,096 per turn | 4,096 per turn |
| Depth camera | OAK-D Lite, included | None | None |
| Pan-tilt | 2-axis | None | None |
| Lidar | D500 | LDS-02, 8 m, about 5 Hz | Same |
| Battery | 3S, 3 x 18650, charges while running | 1,800 mAh (20 Wh) | Same |
| Weight | about 2.6 kg | 1 kg | 1.8 kg |

Speed first. On paper, TurtleBot3 tops out at about a fifth of the Waveshare kit's speed. That is fine for slowly mapping a room, but slow for anything else.

Then power. The robot's brain, a Jetson Orin Nano Super, can draw 25 watts. TurtleBot3's battery holds 20 watt-hours, which by our own estimate would last well under an hour at that draw. Its battery type suits the Jetson. However, the board's 12-volt output gives only one amp, so we would wire the computer to the battery ourselves and add a bigger pack. The Waveshare kit already feeds the Jetson from its battery through a built-in UPS, a power module that keeps it running while it charges.

Then room. The Burger's deck is 138 by 178 millimeters, so the Jetson would take a whole layer, with the lidar and a camera stacked on top. The Waffle Pi has plenty of room, at about twice the Burger's price as listed on December 4, 2026. Both are built from stacked plastic plates. The Waveshare kit has an aluminum shell.

## Matching the kit means adding parts and leaving others unused

TurtleBot3 is sold with a Raspberry Pi 4 as its computer and the LDS-02 lidar. This project would use neither, so both would sit in a drawer or be resold.

To match the Waveshare kit, each TurtleBot3 would need servos for a pan or pan-tilt, a bigger battery for the Jetson, mounts and leads, and, for the full match, an OAK-D Lite depth camera. We worked out four such builds, from a Burger with one pan servo and no depth camera to a Waffle Pi with a pan-tilt and a depth camera. Every one still needed a servo adapter and a bracket on top, and the wiring from battery to computer would be ours to do.

TurtleBot3 fails none of the project's hard rules outright. The one difference is that its wheel sensors are servo encoders instead of the usual kind, and they are better for odometry (tracking how far the robot has moved from its wheel turns). It loses on what it carries and how fast it moves. Update, December 2026: the Rover is in hand, its bring-up checks have begun, and since November 26, 2026 it has run supervised autonomous surveys of a real home. No search on it has yet ended in a find. The figures above are still the makers' figures.

## What it led to

TurtleBot3 showed what we were giving up, which is the best ROS 2 support and finer wheel sensing. It gave me no reason to switch, because it loses on the sensors a search uses and on speed. That left the last alternative, with no kit at all. We could build a matching body from parts. The next entry, [Could we build an equal body ourselves?](../ugv-rover-vs-roboclaw/), looks at what that would take.

<details class="notes">
<summary>Full technical notes, as recorded</summary>

*Hardware comparison. Prices and stock from seller pages read on December 4, 2026. Lines marked estimate are the author's, not a seller's price.*

## Summary

TurtleBot3 has the best ROS 2 support and the best wheel odometry of the options so far, and both models are in stock at ROBOTIS US. But it comes with fewer sensors than the Waveshare kit: no depth camera, no pan-tilt, and a weaker lidar. It is much slower. You'd also be paying for a Raspberry Pi 4 and an LDS-02 lidar that this project won't use.

## Four questions

- **Depth camera:** neither model has one. Adding an OAK-D Lite costs $269.
- **Pan-tilt:** neither model has one. The Waffle Pi has a fixed Raspberry Pi Camera v2.1, which uses the same IMX219 sensor as the owner's camera. You'd add ST3215 servos as in the other builds.
- **Lidar:** both ship with the LDS-02, which reaches 8 m and scans at about 5 Hz. That's weaker than the kit's D500 and the owner's RPLidar C1, so the C1 would be mounted instead.
- **Sensors the Waveshare kit lacked:** none. TurtleBot3 has an IMU on its OpenCR board; ROBOTIS's table says 6-axis while its text says 9-axis. The Waffle Pi adds a Bluetooth remote; the Waveshare kit had a gamepad. The Waveshare kit has more sensors overall.

## Feature by feature

| Feature | Waveshare UGV Rover PT Acce (SKU 29227) | TurtleBot3 Burger | TurtleBot3 Waffle Pi |
|---|---|---|---|
| Price | — | $783.50 with Raspberry Pi 4 4GB, available at ROBOTIS US | $1,642.80 on sale with Pi 4 2GB ($1,933.61 with 4GB), available at ROBOTIS US |
| Chassis | 6 wheels, 4 driven, aluminum shell, 253 x 231 x 289 mm, about 2.6 kg | Stacked plastic waffle plates, 138 x 178 x 192 mm, 1 kg | Stacked plastic waffle plates, 281 x 306 x 141 mm, 1.8 kg |
| Drive | 4WD skid steer, 1.3 m/s max | 2 wheels and a ball caster, differential, 0.22 m/s max | 2 wheels and 2 ball casters, differential, 0.26 m/s max |
| Payload | Not stated | 15 kg | 30 kg |
| Wheel encoders | Only 2 of the 4 motors read, 660 pulses per wheel turn | DYNAMIXEL XL430 servos with built-in absolute encoders, 4096 steps per wheel turn (direct drive). Not quadrature, but finer | DYNAMIXEL XM430 servos, same encoder resolution |
| Motor controller | ESP32 ROS Driver board, JSON over serial | OpenCR 1.0 on USB, open-source firmware, documented DYNAMIXEL protocol | Same |
| ROS 2 driver | Waveshare's own packages | Official ROBOTIS turtlebot3 packages, the most widely used ROS 2 teaching robot | Same |
| IMU | 9-axis on the driver board | On OpenCR (ROBOTIS lists 6-axis in its table, 9-axis in its text) | Same |
| Battery | 3S UPS for 3 x 18650 (not included), charges while running | 11.1 V 3S LiPo, 1800 mAh (20 Wh), LiPo charger included; 2.5 h with a Pi 4 | Same; 2 h with a Pi 4 |
| Can the Jetson run from the pack? | Yes, through the UPS's DC5525 lead | Yes, 3S suits the Jetson's 9 to 20 V barrel jack, but you'd wire it to the battery yourself, since OpenCR's 12 V output gives only 1 A. 20 Wh would last well under an hour at 25 W, so you'd want a bigger 3S pack (estimate) | Same |
| Lidar | D500, 360 degrees, included | LDS-02: 0.16 to 8 m, about 5 Hz, 2.3k samples/s. Swap in the C1 | Same |
| Depth camera | OAK-D Lite, included | None | None |
| Main camera | 5 MP, 160-degree USB camera | None | Raspberry Pi Camera v2.1 (IMX219), fixed bracket |
| Pan-tilt | 2-axis, 2 x ST3215 servos | None | None |
| Extras | OLED, LED light, gamepad, rails, fan | Buttons, buzzer, user LEDs, Arduino-style expansion pins, spare DYNAMIXEL ports | Same, plus RC-100B Bluetooth remote |
| Room for the Jetson devkit (about 103 x 90 mm, 35 mm tall) | Expansion plate; fit was an open question | Tight: the deck is 138 x 178 mm, so the Jetson takes a full layer. Plate supports of 35 and 45 mm are included | Plenty of room |

## What would be added, and the cost on top of parts already owned

| Item | Burger, pan only, no depth camera | Burger, pan-tilt and OAK-D Lite | Waffle Pi, pan only, no depth camera | Waffle Pi, pan-tilt and OAK-D Lite |
|---|---|---|---|---|
| Robot | $783.50 | $783.50 | $1,642.80 | $1,642.80 |
| ST3215 servos at $21.99 each | $21.99 | $43.98 | $21.99 | $43.98 |
| Bigger 3S pack for the Jetson (estimate) | about $50 | about $50 | about $50 | about $50 |
| Jetson power lead, standoffs and lidar mount (estimate) | about $20 | about $20 | about $20 | about $20 |
| OAK-D Lite (Luxonis) | None | $269 | None | $269 |
| **Total** | about $875 | about $1,165 | about $1,735 | about $2,025 |

All totals also need a USB bus servo adapter (Waveshare Bus Servo Adapter A, price not shown on its page) and a servo bracket.

## Strengths

- **Best ROS 2 support:** official packages, used by many courses and labs.
- **Odometry:** finer wheel encoders than either the kit or the RoboClaw build, and true two-wheel differential drive, which slips less than skid steer.
- **Open stack:** OpenCR firmware is open source, and ROBOTIS is an established vendor.
- **Stock:** both models are available now.

## Weaknesses

- **Speed:** 0.22 to 0.26 m/s against the kit's 1.3 m/s. Fine for indoor mapping, but slow for anything else.
- **Paying for unused parts:** you get a Raspberry Pi 4 and an LDS-02 lidar the project won't use (they could be resold).
- **Battery:** 1800 mAh is too small for a 25 W Jetson, so you'd add a pack and wire it yourself.
- **Burger is cramped:** the Jetson, the C1 on top and a pan camera need careful stacking. The Waffle Pi has room but costs about twice as much.
- **Frame:** plastic waffle plates, where the kit has an aluminum shell.
- **No hard constraint fails outright,** except that the encoders are servo encoders rather than quadrature. They are better for odometry.

## Sources

- TurtleBot3 specifications: <https://emanual.robotis.com/docs/en/platform/turtlebot3/features/>
- LDS-02 specifications: <https://emanual.robotis.com/docs/en/platform/turtlebot3/appendix_lds_02/>
- ROBOTIS US prices and stock: <https://robotis.us/turtlebot>
- Waveshare kit contents: <https://www.waveshare.com/ugv-rover-pt-jetson-orin-ros2-kit.htm>
- ST3215 servo: <https://www.waveshare.com/st3215-servo.htm>
- OAK-D Lite pricing: <https://shop.luxonis.com/pages/pricing-change-oak-lite-oak-1>

</details>

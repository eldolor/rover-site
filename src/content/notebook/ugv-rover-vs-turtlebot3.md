---
title: "Waveshare UGV Rover kit vs TurtleBot3"
description: "TurtleBot3 has the best ROS 2 support and wheel odometry, but fewer sensors, far less speed and a higher price than the Waveshare UGV Rover kit."
date: 2026-12-04
tags: [hardware, chassis, turtlebot3, ros2]
sourceArtifact: "7943dcf4-e684-414f-86d9-15a08f2b7767"
---

*Hardware comparison. Prices and stock from seller pages read on 4 December 2026. Lines marked estimate are the author's, not a seller's price.*

## Summary

TurtleBot3 has the best ROS 2 support and the best wheel odometry of the options so far, and both models are in stock at ROBOTIS US. But it comes with fewer sensors than the Waveshare kit: no depth camera, no pan-tilt, and a weaker lidar. It is much slower, and it costs more. You'd also be paying for a Raspberry Pi 4 and an LDS-02 lidar that this project won't use.

## Four questions

- **Depth camera:** neither model has one. Adding an OAK-D Lite costs $269.
- **Pan-tilt:** neither model has one. The Waffle Pi has a fixed Raspberry Pi Camera v2.1, which uses the same IMX219 sensor as the owner's camera. You'd add ST3215 servos as in the other builds.
- **Lidar:** both ship with the LDS-02, which reaches 8 m and scans at about 5 Hz. That's weaker than the kit's D500 and the owner's RPLidar C1, so the C1 would be mounted instead.
- **Sensors the Waveshare kit lacked:** none. TurtleBot3 has an IMU on its OpenCR board; ROBOTIS's table says 6-axis while its text says 9-axis. The Waffle Pi adds a Bluetooth remote; the Waveshare kit had a gamepad. The Waveshare kit has more sensors overall.

## Feature by feature

| Feature | Waveshare UGV Rover PT Acce (SKU 29227) | TurtleBot3 Burger | TurtleBot3 Waffle Pi |
|---|---|---|---|
| Price | $744.99 on Waveshare's site for SKU 29227, read Dec 4, 2026 (it was $539.99 earlier); 18650 cells extra | $783.50 with Raspberry Pi 4 4GB, available at ROBOTIS US | $1,642.80 on sale with Pi 4 2GB ($1,933.61 with 4GB), available at ROBOTIS US |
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

All totals also need a USB bus servo adapter (Waveshare Bus Servo Adapter A, price not shown on its page) and a servo bracket. Compare with the Waveshare kit at $744.99, or the RoboClaw build at about $350 to $640.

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
- **Frame:** plastic waffle plates, not the aluminum deck the owner prefers.
- **No hard constraint fails outright,** except that the encoders are servo encoders rather than quadrature. They are better for odometry.

## Sources

- TurtleBot3 specifications: <https://emanual.robotis.com/docs/en/platform/turtlebot3/features/>
- LDS-02 specifications: <https://emanual.robotis.com/docs/en/platform/turtlebot3/appendix_lds_02/>
- ROBOTIS US prices and stock: <https://robotis.us/turtlebot>
- Waveshare kit contents: <https://www.waveshare.com/ugv-rover-pt-jetson-orin-ros2-kit.htm>
- ST3215 servo: <https://www.waveshare.com/st3215-servo.htm>
- OAK-D Lite pricing: <https://shop.luxonis.com/pages/pricing-change-oak-lite-oak-1>

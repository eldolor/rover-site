---
title: "What stops the robot when its own software fails?"
description: "The robot's brain and body run as two programs, with three guards that each catch a failure the others cannot see. Breaking them on purpose showed where they still left gaps."
date: 2026-12-08
tags: [safety, architecture, design-decisions, testing]
---

In late August 2026 the robot's search ran inside a web page on a phone. The page took a picture, asked an AI model in the cloud what to do, and sent the move to the robot. It was fragile. Switch to another app and the search stopped. If the cloud failed to answer, the page noted the error and tried again on the next step. We were moving the search off the phone and onto the robot's own computer, and had to decide how it would sit beside the software that drives the motors.

Think of a lawnmower whose blade turns only while you hold the handle. Let go, and it stops. That stops the mower when you trip. It keeps cutting when you grip the handle, stare at your phone and walk into the flowerbed. For that you need a second person watching what you are doing. Each guard catches one failure and is blind to the other. On the robot, the hold-to-run handle is the watchdog, and the second person is the brain's own guards.

So we made a rule that still holds. The robot's brain and its body run as two separate programs, even on one computer, and three separate guards each stop the robot for a failure the other two cannot see. We have kept them separate. The results here come from the simulator, and from the Jetson, the robot's on-board computer, running the real software with a simulated body. The real Rover gave none of them.

## One program would have been less code, and would have blinded the watchdog

The body is the robot server, the program that drives the motors and checks every move against the lidar (a spinning laser that measures distance) and the camera. The brain runs the search. It looks at pictures, asks the AI models, and picks the next move. Each runs as its own process, a program with its own memory that the computer runs separately, so if one crashes or freezes, the other carries on. They talk in short network messages, the way a browser asks a website for a page, even on one board.

Putting the search inside the robot server would have been less code. We turned it down for three reasons. The robot server does many small jobs on one shared worker, called an event loop. It is a single to-do list it works through one item at a time. Answering requests and the watchdog (a timer that stops the motors when nobody has given a command for a second) take turns on it. A search step waiting on the cloud would hold the whole list, and the watchdog would never get its turn. With two programs, a stuck brain stops talking, and the watchdog notices the silence.

There were two other reasons. The project had kept running the body and deciding what to do apart since its first phase. And a brain that reaches the robot only by its address can move between computers by changing one address. The price is a round trip of roughly a millisecond per message, against a loop that spends one to three seconds waiting for the cloud.

## Three guards, because there are three ways to fail

We built the guards in August 2026, each for one failure:

- The motors were left running. A move switches the motors on, then the program that sent it dies before it can say stop. The robot server's watchdog catches this: no movement command or stop for one second, and it stops the motors. Only commands count. A phone watching the camera counts for nothing.
- The robot goes blind. The cloud model errors, or never answers. The brain gives every question a time limit, 20 seconds today, and counts failures in a row. Every failed step stops the robot, nothing is retried, and three in a row end the mission. This replaced the phone page's habit of trying again while the robot kept going. The budget now also covers a camera picture that never arrives.
- The brain is alive but stuck. One turn of the mission loop, a look, a decision and a move, never comes back. The brain times each turn, and one that runs past 30 seconds stops the robot and ends the mission as failed.

None can stand in for another. The watchdog only knows that nobody has spoken for a second. It stops the wheels, but it cannot end a mission, and it cannot stop a frozen brain from waking up and carrying on. The brain's guards live inside the brain. If the brain dies with the motors running, its guards die with it, and only the watchdog in the other program is left.

The last two guards cannot be triggered by pressing anything, short of cutting the internet at just the right moment. So the brain accepts a drill (a deliberate fault). In a drill every cloud question fails, or hangs, or the loop stops returning. Each drill breaks exactly one thing and can only ever end with the robot stopped.

## Breaking the software on the robot's computer found two gaps

Drills test one guard at a time. In November 2026 we broke the software from outside. We ran everything on the Jetson with a simulated body (a copy of the motor board's software and a simulated lidar). We judged every stop by where the simulated robot really was, and ignored the sensors the guards use. The faults were blunt. We killed the brain's program outright, or froze it for 30 seconds and then let it go. The goals were written before the runs. The wheels had to be at zero within 1.1 seconds, with no more than 15 cm of travel in the 6 seconds after the fault.

The watchdog did its plain job. When a person driving from the phone lost the link, the wheels stopped in 0.95 seconds (one trial run on the Jetson). With the watchdog switched off, on a desktop simulator, they never stopped and the robot drove 119.6 cm.

Two cases failed, each at a guard's blind spot:

- The brain died in the middle of a forward step (5 of 5 runs failed). The wheels stopped in 0.82-0.85 seconds, inside the goal, but the robot had traveled 23.8-24.8 cm. A forward step is a fixed move of about 30 cm lasting about a second, and the watchdog deliberately ignores a step in progress, because a busy brain is still talking. Nothing checked that the brain that asked for the step was still alive.
- The brain died or froze while the navigation software drove (5 of 5 runs failed, each). Here the brain picks a point, and the robot's navigation software, built on ROS 2 (a common toolkit for robot programs), plans a route and drives it. It kept sending wheel commands after the brain had gone, and those commands fed the watchdog. The watchdog guards a silent driver, and the navigation software kept talking.

## Each fix aimed at one blind spot

For the navigation case the brain now sends an "I am alive" signal four times a second, kept separate so a long cloud call cannot hold it up. If the signal stops for one second, the robot server ends the brain's route and refuses autonomous driving until a new mission starts, so a brain that thaws cannot drive on. Each fault ran five times on the Jetson. The table gives the time until the wheels stopped and the distance traveled.

| Fault | Before | After |
|---|---|---|
| Brain killed, nav driving | 2.80-3.33 s, 16.9-18.5 cm | 0.88-1.08 s, 6.47-7.83 cm |
| Brain frozen, nav driving | 2.79-3.15 s, 17.1-18.3 cm | 0.84-1.07 s, 6.32-8.02 cm |
| Goal | 1.1 s, 15 cm | 1.1 s, 15 cm |

The margin is thin. Two of ten runs stopped within 0.04 seconds of the goal, because the signal's one-second limit is the same as the watchdog's. In every frozen run, the brain stayed still once it was let go. Its own stuck-turn guard ended the mission as failed.

For the forward step, we could shorten the step, relax the 15 cm goal, or tie the step to the brain being alive. We chose the third. A killed program's network connections close at once, so the robot server notices the brain has gone and ends the step. A busy brain keeps its connection open and is never cut. In the simulator, travel after the brain died fell from about 25 cm to 0.3-2.5 cm. Two caveats remain. A frozen brain keeps its connection open too, so its step still runs out before the watchdog stops it, as before. And the repeat on the Jetson is still owed.

## Under all three, the motor board keeps its own timer

The three guards assume the robot server is alive. If it dies, the last line is a timer in the motor board, the small controller that turns the wheels. A long stress test in the simulator in November found that timer too slow. Killed 0.3 seconds into a forward move, 34.7 cm from a wall, the robot server left the motor board still driving on its last command. The robot hit the wall at 1.06 seconds, and the wheels stopped at 1.54. The timer had been set to 1.5 seconds, chosen to sit above the watchdog's one second.

We cut it to 200 milliseconds and made the robot keep more room at speed to cover that blind time. In a sweep of such kills in the simulator, the closest the robot then came to an obstacle was 18.23 cm, against 1.48 cm before and a goal of at least 3 cm. It cost some distance. Across the straight moves we tested, total distance covered was 96.6% of the old figure, against a goal of 97%. The fastest moves took all of the loss, covering about 92% of their old distance. That goal stays missed. I accepted the trade. The simulator's motor board stops instantly and a real one takes time, so real braking is still to be measured on the robot.

## What it led to

Each blind spot got its own new check. We kept them separate instead of building one bigger guard. The watchdog still waits one second for silence, and the board's timer watches the link below it. The same thinking keeps ROS 2 apart: [What is ROS 2, and why does this robot keep it in a box?](../ros2-for-rover/) The question these tests hand on is one only the real robot can answer. How far does it travel on a real floor in the moment before a guard fires?

<details class="notes">
<summary>Sources, as recorded</summary>

*This entry draws on several records in the project's repository, so this block lists them, with the numbers each one holds, in place of a single record.*

- Plan section 3.135, the Jetson failure-mode review: 119.6 cm, 0.95 s and 18.4 cm.
- Plan section 3.147, a verb that outlives a dead brain: 0.82 to 0.85 s, 23.8 to 24.8 cm.
- Plan section 3.145, a nav2 goal that outlives the brain: 2.80 to 3.33 s, and 16.9 to 18.5 cm moved after the kill, down to 6.47 to 7.83 cm, against bars of 1.1 s and 15 cm.
- Plan section 3.216, a stop when the brain is killed mid-move: 34.7 cm, 1.06 s, 1.54 s, 1.48 to 18.23 cm, and 96.6% against a 97% bar.
- The brain relocation plan: why the brain runs as its own process.
- The project's orientation notes, section 6: the three failsafes and what each covers.
- Plan section 3.145 and the board bench record: the frozen-brain rows, 0.84 to 1.07 s with 6.32 to 8.02 cm, and 2.79 to 3.15 s with 17.1 to 18.3 cm.
- Plan section 3.216: about 92% for the fastest moves (352.8 of 383.9). Plan section 3.147: 0.3 to 2.5 cm in the simulator.
- The robot's configuration: the 20 s vision time limit and the 30 s tick limit.

</details>

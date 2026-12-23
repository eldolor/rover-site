---
title: "Learning from demonstration: The first version ran on a phone, with a person as the wheels"
description: "Before there was a robot, a phone app drove a simulated robot and let a person stand in for the real one, to test whether an AI could read real rooms."
date: 2026-09-18
tldr:
  - "In September 2026 there was no robot yet, so a phone app, the digital twin, tested the robot's software in a simulator and its vision model on real photos from a phone."
  - "In one mode a person walked where the robot would drive, while the real search program read the phone's photos, chose each move and ended the search as failed after 15 seconds without a fresh photo."
  - "Two reads in a row confirmed a bug that could stall a search step for those 15 seconds with a healthy phone streaming, and it was fixed the same day."
  - "The phone walks showed that vision models recognize a target and fail to judge distance from a photo, a finding that later gave the robot a laser."
---

In September 2026 there was no robot yet, only a phone app. I built it first to test things the simulator could not.

The plan was always to test everything before buying hardware. However, a simulator can only prove so much. Its camera draws flat, shaded walls instead of real rooms.

So it cannot say whether an AI vision model (an AI that looks at a picture and answers a question about it in words) can read a real kitchen. Nobody wants to break a real robot on purpose to check that its failsafes work, either.

By mid-September the answer was a "digital twin". It was one web page on a phone that could drive a simulated robot. It could also turn the phone itself into the robot's eyes, with a person walking where the robot would have driven.

Think of trying out a car's navigation app by walking the route with the phone in your hand, before you own the car. The app still reads the street and calls the turns. You are the car.

The twin tested the robot's software in a simulator and its vision model on real photos, before the robot existed. It had four tabs and talked to three programs behind it. They were the robot server, the brain and a vision service in the cloud.

The numbers come from the app and from tests with a phone. None comes from a robot.

## Three ways to test a robot I did not have yet

The twin's three main modes can look like three copies of the same thing. In fact each answers "does this work?" for a different part of the system.

- The Sim tab tests the control logic, such as the search's memory, the safety layer and the failsafes. It runs against a free, predictable make-believe house drawn on a grid (a deterministic grid world). It is also the only place where it is safe to break things on purpose.
- Guide me leaves the robot out entirely. It turns the phone into a sensor and the person into the motor. It answers the one thing the simulator cannot, whether the vision model can read a real room.
- Robot view uses the same real photos, but asks "what would the robot do here?" instead of "where should the person go?" It was the cheapest go-or-no-go test for the navigation idea before spending money on a robot.

The simulator tests the software that will run the robot. The two phone modes test the vision model that software depends on, on real pixels the simulator can never produce.

## Guide me: the phone looks, and you do the walking

Type a target, say your keys, and point the phone at a room. On a 500 ms timer the app sends a photo to the cloud (in practice about one call every 1.7 seconds). It asks where the target is relative to you and how to get closer.

An arrow swings toward the target, the edge of the screen glows on the side to turn to, and the arrow pulses faster as you get near. Left and right tones play through the speaker, because sound works on every phone and vibration is patchy.

Each call costs money, so the app is careful with them. It shrinks every photo before sending it. It skips a call entirely if the phone's motion sensor says nothing has moved since the last one.

It pauses itself after 120 calls in a session. It also stops polling as soon as the target is found, because paying for an answer that has stopped changing is waste.

The rule for "found" changed after testing on a real phone. At first it needed the model to say the object was "near". In practice an object sitting dead center in the frame was sometimes rated only "medium", and the search never finished.

So "found" now also accepts "medium" when the target is in the center.

## Robot view: what would the robot do here?

Robot view splits the frame into thirds, left, center and right. It asks the cloud model which move a robot standing here would make, forward, left, right, reverse or stop.

Nothing moves. It is a read-only check that the vision model can steer in a real room.

One design choice here carries through the whole project. Arriving is reported in its own field, never as the "stop" move. A robot that stops because something is in the way must always look different from one that stops because it found the target.

That matters most when a reply cannot be read. The fallback answer is "stop", and a garbled reply must never look like success.

Robot view could also record a walk. Every photo and the model's reply were saved. The same walk could later be replayed for free, as many times as needed, while the question to the model was reworded.

Robot view was the first step of the plan, and the cheapest, fastest signal of whether a vision model could navigate real rooms at all.

## Drive via brain: a person becomes the motor, and the real search runs

The phone modes so far proved something about the vision model. They left out the brain, the program that actually runs a search. "Drive via brain" closed that gap.

The phone streams its photos to the robot server. The brain reads them exactly as it will read the robot's camera, decides a move, and the screen shows it.

The robot's "drive" commands move nothing. The next photo is simply wherever you are standing after you read the instruction and walk.

For the first time, a live camera was feeding the real search loop. Each move changed the next photo, which a replayed walk cannot do (a replay is open loop).

That made the failsafes real. Stand still, or point the phone at the ceiling, and after 15 seconds without a fresh photo the search ends as failed. That is a genuine stall, with no staged fault.

Point the phone at something the model cannot make sense of, and the search uses up its three chances and stops. Leave the page, and the search keeps running, because it lives in the brain.

This mode also shipped a real bug. At first, asking for a photo waited for one newer than the last photo handed out. However, "the last photo handed out" was shared by everyone who asked.

So the settings page's own quick connection check could take the current photo. The next search step would then wait the full 15 seconds and fail, with a healthy phone streaming the whole time.

Two reads in a row confirmed it. The second took 15.2 seconds. It was fixed the same day.

The server now just checks how old the latest photo is (a staleness check). It returns the photo at once if it is fresh, and reports a stall at once if it is stale. It never waits.

## Guards behind every move, and what changed within weeks

The Sim tab drives a robot in a simulated house. Its arrow pad sends moves through the same safety layer the AI's moves go through, so a person driving over Wi-Fi gets the same collision protection.

A drill picker breaks exactly one thing on purpose (fault injection), such as making the vision service fail or hang. You can then watch the right guard catch it, always ending with the robot stopped.

A simple rule-based brain, written in the page itself, explores with no AI calls at all. That makes it a free way to exercise the safety layer.

Behind all of this sat five guards. Every one ends the same way, with the robot told to stop.

| Guard | What it catches |
|---|---|
| Safety veto | A move that would collide, whoever or whatever asked for it |
| Watchdog | Motors left running because the program driving them went quiet |
| Vision guard | A vision call that times out or keeps failing |
| Dead-man timer | A search step that starts and never returns, from a brain that is alive but stuck |
| Stall check (phone mode) | No fresh photo from the phone within the time limit |

Within weeks, four things in this picture had changed.

- The cloud setup it describes, with its load balancers and always-on servers, was deleted on September 5, 2026. A serverless setup replaced it, made of cloud services that run only when called.
- The brain stopped living in the cloud. Its home became the robot itself.
- The model that picks the robot's moves became Claude Opus 4.5, chosen by replaying one recorded walk's photos through every model available.
- Holding the phone low by hand was retired. The phone now rides on a wheeled cart at 10-13 cm, because a tiring arm was the single largest source of bad data in the first set of walks.

## What it led to

The phone walks did their job. They showed that vision models recognize a target and fail to judge distance from a photo. That finding later gave the robot a laser.

Some of the rules behind them, such as a person on the controls always beating the brain, came from elsewhere. The next entry shows where, in [Safety veto: Borrowing six ideas from another open-source robot](../../articles/safety-veto-microduck-borrowings/).

<aside class="under-hood" aria-label="Under the hood">

<p class="uh-title">Under the hood</p>

For readers who build these systems.

- Cloud models, as recorded on September 18, 2026: Guide me (`/guidance`) and Robot view (`/navigate`) called Amazon Nova Lite (`amazon.nova-lite-v1:0`) through Amazon Bedrock. `/navigate` later moved to Claude Opus 4.5.
- The capture loop: a 500 ms cadence, each frame downscaled to a 960 px long edge, exponential backoff on errors capped at 30 s, a capture skipped when the orientation sensor reports no motion, and a cap of 120 calls a session.
- Robot view's reply keeps `action` (`FORWARD`, `LEFT`, `RIGHT`, `REVERSE`, `STOP`) apart from a `target_reached` flag, and the fallback schema defaults `action` to `STOP`. It pauses after two consecutive `target_reached` ticks.
- Drive via brain: the phone posts each JPEG to the robot server running a teleop backend, and the brain's real mission loop reads it through the same frame route it uses for the simulator. The stall timeout is 15 s; the vision-failure budget is 3.
- The fix: the teleop backend records when a frame was last pushed, returns it at once within the stall timeout, and raises a stall at once otherwise.
- Code on GitHub: the [phone as a robot body](https://github.com/eldolor/physical-ai-rover/blob/main/sim/teleop_robot.py) and the [mission loop](https://github.com/eldolor/physical-ai-rover/blob/main/control/mission_runner.py).

</aside>

The records behind these numbers are in the notebook entry, [Learning from demonstration: The first version ran on a phone, with a person as the wheels](../../notebook/learning-from-demonstration-early-features/).

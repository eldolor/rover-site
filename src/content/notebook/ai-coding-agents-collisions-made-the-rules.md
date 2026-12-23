---
title: "AI coding agents: What happens when several sessions share one robot?"
description: "Several Claude Code sessions built Rover at once. They collided over a plan file, a desktop, a Jetson board and each other's work, and each collision left a rule behind."
date: 2026-12-09
tags: [claude-code, ai-agents, process]
short: true
draft: false
---

By October 2026 Rover's code was being written by Claude Code sessions, several at the same time. A session is one AI coding agent with its own copy of the code and its own task from a shared written plan. On November 21 I ran ten sessions in one day.

Think of a shared house. Nobody means to get in anyone's way. However, the chore chart and the lock on the bathroom door go up later, each after a particular bad morning.

Rover's rules came the same way. Almost every rule the sessions follow today answers one collision, with a date. The dates and numbers come from the project's own records.

## Each collision left a rule behind

The plan was one long document, about 5,000 lines at the end, and every pair of sessions working at once had a merge conflict over it. It was split into one file per piece of work. Two copies of ROS (robot mapping and planning software) on one network channel heard each other's messages, and 8 of 13 tests failed, so each piece of work now gets its own ports, channel and container.

On November 1 two sessions worked the same step, because a claim, a session's mark that it owns a step, was a file only its own machine could see. A claim is now a branch on the shared server that can only be created, so if two sessions race, the server takes exactly one. That create-only rule alone held on November 14, when every cloud container reported the same machine name.

On October 31 one session's test suite ran during another's timed simulator run on my 12-core desktop. The load, a count of jobs waiting for the processor, read 3.7 to 5.8, over its bar of about 4 for about three minutes. Timed runs now get the desktop alone, and other heavy work shares it.

The Jetson, the small computer on the robot, got its own lock, which ends a hold after 90 seconds of silence from its session.

## The rules still get things wrong

On December 2 four test runs held 13.5 GB together, on a desktop with 15 GB of memory and 4 GB of swap, and the operating system killed the Claude desktop app. Now at most two test runs go at once.

On December 6 the rule book was 13 rules over 448 lines. However, a new session has to read a lot of it before its first commit.

The full story is in the article [AI coding agents: What happens when several sessions share one robot?](../../articles/ai-coding-agents-collisions-made-the-rules/). It tells each collision in order.

## What it led to

The sessions mostly stopped running into each other. When they do, I write down the date and add a rule. What each session gets wrong inside its own work is in [AI coding agents: Why does a risky change get two bug reviews?](../ai-coding-agents-two-reviewers-more-bugs/), and the full set of rules is in [AI coding agents: The rules that keep parallel Claude Code sessions apart](../ai-coding-agents-built-by-parallel-claude-code-sessions/).

<details class="notes">
<summary>Sources</summary>

From the main repository (eldolor/physical-ai-rover), branch `dev`, read 2026-12-09:

- `docs/guides/PARALLEL-SESSIONS.md`: rule 1, the 5,000-line plan (:57-59); rule 2, the duplicate number on 2026-10-06/07 (:64); rule 4, two ROS containers on one domain, 8 of 13 tests failed (:86-89); rule 5, the safety file on two branches (:91-93); rule 7, the desktop and Jetson locks and the 2026-12-02 memory kill (:164-218); rule 8, the 2026-10-12 incident (:302-305); rule 12, the 2026-11-01 incident (:429-433) and unclaimed Touches as warnings since 2026-11-29 (:400-405); 13 rules, 448 lines.
- `docs/plans/ros-alignment/3.75-session-claims.md`:5-20 (the claim steps, 2026-10-12).
- `docs/plans/ros-alignment/3.139-claim-on-dev.md`:5-15 (claims on origin; four other sessions' claims released), :19-28 (create-only push).
- `docs/plans/ros-alignment/3.179-claim-host-cloud.md`:5-20 (one host name in every cloud container; four claimed steps listed free, 2026-11-14).
- `docs/plans/ros-alignment/3.128-desktop-lock.md`:5-19 (2026-10-31: load 3.7-5.8, about 3 minutes above the ~4 bar, 2.8-3.2 GHz instead of ~4.0, 12 cores, 6 workers), :21-35 (the design).
- `docs/plans/ros-alignment/3.93-board-lock.md`:5-20 (2026-10-22, the hand-made lock), :27-33 (20 s heartbeat, 90 s, 4 h).
- `docs/plans/ros-alignment/3.326-suite-memory-cap.md`:5-15 (2026-12-02: 13.5 GB, 15 GB RAM, 4 GB swap), :24 (the 2026-12-03 decision).
- `.claude/skills/orchestrate/REFERENCE.md`:96 (ten workers on 2026-11-21).

</details>

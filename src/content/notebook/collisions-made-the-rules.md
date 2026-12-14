---
title: "What happens when several AI coding sessions share one robot?"
description: "Several Claude Code sessions built Rover at once. They collided over a plan file, a desktop, a Jetson board and each other's work, and each collision left a rule behind."
date: 2026-12-09
tags: [claude-code, ai-agents, process]
draft: false
---

By October 2026 Rover's code was being written by Claude Code sessions, several at the same time. A session is one AI coding agent with its own copy of the code and its own task from a shared written plan. It learns about the other sessions only when something tells it. I set the goals and kept the hardware. On November 21 I ran ten sessions in one day.

Think of a shared house. Nobody means to get in anyone's way. However, there is one bathroom and one washing machine. The chore chart on the fridge and the lock on the bathroom door go up later, each after a particular bad morning.

Rover's rules came the same way. Almost every rule the sessions follow today answers one collision, with a date, and a tool or a test enforces most of them, so no session has to remember them. Everything here comes from the project's own records, the rule book the sessions read and the plan entries for each fix. None of it is a robot result.

## The first collisions were over files

The plan was one long document, about 5,000 lines at the end, and every session added its new piece of work at the same spot at the end. So every pair of sessions working at once had a merge conflict (two edits to the same lines that git, the version-control tool, cannot combine on its own). The plan was split into one file per piece of work.

The next few came quickly.

- Two sessions gave their new pieces of work the same number on October 6 and 7. Now a number is reserved by creating a branch for it at once, and git refuses a second branch with the same name.
- The same two days, the safety code, the part that can refuse any move, was changed on two branches at the same time. A merge of the text can succeed and still be wrong. Now a session checks which of its files another branch is also changing before it edits one.
- Two copies of ROS (the robotics framework that does mapping and path planning) ran on one network channel and heard each other's messages. 8 of 13 tests failed. Now each piece of work gets its own ports, channel and container.

The later collisions were over things git cannot see, like who was working on what.

## Who was working on what was a guess

On October 12 I asked a session what it could pick up next. It had to guess who was busy from the times of recent commits. When the claim tool built in answer first ran, it found two sessions that had been editing in the last few minutes. Neither showed on the shared branch, and one was changing a file the tool's own work also changed. From then on a step had to be claimed before anyone worked on it.

The first claims were files inside the repository's own .git folder, so only sessions on that one machine could see them. Sessions anywhere else, including cloud sessions, were blind to them. On November 1 two sessions worked the same step. One held a claim only its own machine could see, and the other was working from an old copy of the plan. The same day, one session giving back its claims also dropped four other sessions' claims, because the tool knew a claim's owner only by the Claude program running it, and several sessions shared one.

That day I asked for every claim to go to the shared remote copy at once. A claim is now a branch there, pushed so that it can only be created, never overwritten. If two sessions race, the server takes exactly one. The other is refused, and it stops and reports.

Two weeks later it broke in a new way. On November 14 every cloud session's container turned out to report the same machine name. Each cloud session read another's claim as one made on its own machine by a program that had ended. The board listed four claimed steps as free. The only thing that held was the server's create-only rule. Claims from the cloud now carry each session's own ID.

A claim is advisory. It keeps honest sessions apart. It proves nothing about who made it.

## Some work needs the machine to itself

Many of Rover's pass marks are timing numbers, such as how many ticks of the 20-times-a-second wheel loop run late. Those numbers mean something only on a machine doing nothing else.

On October 31 one session's test suite, on six parallel workers, ran during another session's live simulator run on my 12-core desktop. During that run the load, a count of the jobs waiting for the processor, read 3.7 to 5.8. The project's bar is about 4, so the run was over it for about three minutes, with the processor clock at 2.8 to 3.2 GHz instead of about 4.0. The run had to be redone.

I asked that jobs whose results depend on timing get the machine alone, and that other heavy work share it. The answer was one lock with two ways to hold it. A timed run holds it alone. Test suites, training and builds hold it together. A timed run waiting in line goes before any new shared job, so a stream of test runs cannot keep it waiting forever.

The Jetson, the small computer that rides on the robot, got its own lock earlier. On October 22 I told the sessions that others might be using the board and to find a way to have it to themselves when they needed to. The session that built the lock found another session already holding one it had made up by hand, a lock file and a one-line note of who held it and why. The new tool kept that same file and note, so a lock taken by hand and one taken by the tool still keep each other out. A hold ends by itself when its session dies, after 90 seconds without a heartbeat, or after four hours by default.

## The rules still get things wrong

On December 2 the operating system ran out of memory and killed the Claude desktop app. Four test runs had started that day and together held 13.5 GB. The desktop has 15 GB of memory and 4 GB of swap, and both were full. The shared lock let any number of shared jobs run at once. I could not reach the desktop from my phone until the next day. Then I chose at most two test runs at a time, plus a free-memory check, and test runs are now the first thing killed when memory runs out.

The fences can also be too wide. Before November 29 the busiest shared files sat inside so many open steps that sessions claimed steps they had no part in, just to be allowed to push. Now a file inside a step nobody holds only gets a warning.

The rule book is now 13 numbered rules over 448 lines. Most clauses answer something that really happened. However, a new session has to read a lot of it before its first commit.

## What it led to

The sessions mostly stopped running into each other. When they do, I write down the date and add a rule. The full set of rules, with the orchestrator that now starts and paces the sessions, is in [The rules that keep parallel Claude Code sessions apart](../built-by-parallel-claude-code-sessions/). What each session gets wrong inside its own work is in [Why does a risky change get two bug reviews?](../two-reviewers-more-bugs/). How the sessions are held to pass marks written before a test runs is in [Why we write the pass mark down before the test](../the-bar-before-the-test/).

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

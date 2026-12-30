---
title: "AI coding agents: How one STOP bug moved through our software factory"
description: "In the simulator, Rover kept turning after STOP. Here is how AI coding sessions found, fixed and judged that bug, and how close our process is to a software factory."
date: 2026-12-30
tldr:
  - "In simulator trials, eight taps on the turn button and then STOP left the robot turning for about 5.3 seconds more."
  - "The fix ended every older command within 1.1 ms of the server's answer to the STOP in all 270 counted runs with a STOP, but two of its eight pass marks, the safety mark among them, failed by one run each."
  - "Against a published list of six records that a software factory keeps, we rate ourselves strong on three, partial on one and weak on two, which are logging requests and following up on accepted work."
  - "The fix has run only in the simulator so far, and the checks around it depend on each session being honest."
---

By December 2026 Claude Code sessions (runs of Anthropic's coding agent) had been building Rover for four months. Rover is a robot that searches a house for an object.

At the end of the month I read about "software factories" and asked how close we were to one.

The answer matters for a robot. The code these sessions write turns its wheels.

Think of a car repair shop with a job ticket. The ticket travels with the car from the front desk to the test drive. Each mechanic reads what the last one found and signs for their own work.

A software factory does that for code. We have most of one, and it is weakest at the two ends, where a job comes in and after it leaves.

One bug from the last days of December shows how it works. The robot results here come from the simulator. The counts come from the project's own repository on December 30, 2026.

## The robot kept turning after STOP

On December 29 a session was measuring something else. It wanted to know if a hung connection could use up the robot server's threads (the lanes that handle requests). Part of the test was a tap on the phone page's turn button, then a tap on STOP.

The threads held up. With taps coming in, at most 10 of the 40 were busy.

The robot kept moving. With one tap and then STOP on the hung connection, it moved for about a second after the STOP's tap (a median of 1.06 s), in 20 of 20 runs.

A second session then tried eight taps and a STOP with a healthy connection. The robot turned for about 5.3 seconds after the server had answered the STOP, roughly a full circle, in six of six early trials.

The STOP had ended only the turn that was running. The other taps were waiting in line behind it. When their turn came, nothing checked that a STOP had arrived since.

The STOP itself had also waited about 2 seconds in the browser, behind the eight taps. That half became a separate job for the page. This story follows the server's half.

## The job ticket came before the fix

In our plan a ticket is called a step. It says what was seen, which files the work may touch and what has to be true at the end. One session claims it on the shared server, so no other session picks it up.

The session that took this step wrote eight pass marks and sent them for approval before it wrote the fix. The main one covered safety. Once the server has answered a STOP, no older command may still move the robot 100 ms later, or turn it by more than 8 degrees.

Its tests came next. On the old code 33 of the 42 failed, so they could see the fault. The other nine guard behavior that had to stay the same.

The fix gives every request a number as it arrives. A STOP drops each of a person's drive commands with a lower number, wherever it is waiting.

Two reviews and a second opinion then read the code. One review found a bug that the fix itself had added, where an automatic drive could outlive the button press that should have ended it. The session fixed that too.

It also took out the 17 guards in the fix one at a time. Each time at least one test failed.

## Two pass marks failed, and they stay failed

The count was 480 runs, the old code and the new taking turns on one machine. The old code showed the fault in 10 of 10 runs of all 12 fault cases. Its robot moved on for a median of 0.4 to 5.3 seconds, depending on the case.

With the fix, 270 runs had a STOP. The slowest older command ended 1.1 ms after the STOP's answer.

Two of the eight marks still failed, by one run each.

- In one run the robot turned 8.5 degrees in the old direction after the STOP, against a limit of 8. The old turn had already ended. A new turn the other way had overshot and corrected itself, and the record cannot say how much of the 8.5 degrees that was.
- In another, a single tap with no STOP should have turned it 90 degrees, give or take 5. It turned 95.1.

Nobody moved the limits. The failures left open whether the fix made the robot turn worse.

That got a test of its own, with its marks written first. In 900 runs the new code was no worse on any of six measures of a turn, and no older command ran after a STOP.

The fix joined the shared code on December 30, about seven and a half hours after its session started. Its record says that two marks failed.

The page's half joined the same day. In the runs that passed its count, a STOP left the page within 59 ms of the press. It missed one of its own marks, in 2 of 3,970 runs, and that stays recorded too.

The server's fix has yet to run on the Jetson, the computer the robot carries, or on the real Rover.

## Three of six records are strong

On September 14, 2026 Vercel published [What is an AI software factory?](https://vercel.com/i/what-is-an-ai-software-factory) It describes "a repeatable development system in which agents perform defined work and pass their results through checks and review."

It lists six things such a system should keep track of. The table sets them beside what we do, and the last column is our own judgment.

| Record | In Rover | Fit |
|---|---|---|
| The request | Chat and notes, no log | Weak |
| What done means | Pass marks, written first | Strong |
| What an agent may do | Claims and blocking scripts, no hard wall | Partial |
| The evidence | Runs tied to one saved version, failures kept | Strong |
| Who accepted it | A numbered message and the saved version | Strong |
| What came after | New steps, never counted | Weak |

The STOP bug got a good ticket because a session ran into it and wrote it down. A request from me arrives as a chat message, and we keep no list of those.

One difference is a choice. In an example the Vercel article gives, people keep the authority to merge. Our sessions add finished work to the shared code themselves, once it passes the checks.

## I approve less than I used to

On December 24 I handed most approvals to one overseeing session. It said yes to the STOP step's pass marks, and later to adding the fix with two failures on record.

Below it the work is split into ten areas, each with its own queue. In an active area an orchestrator session briefs the workers and checks what they built. It writes no feature code.

I still decide on spending and on anything public. The Rover drives only with me there.

These are the counts on December 30.

- The plan had 449 sections, one file each, and 211 of them record a mark that failed or was not met.
- The plan held 933 steps, with 687 done, 197 open and 35 dropped. The other 14 carry a note where the state should be, so our own tool cannot sort them.
- The shared branch had 8,653 commits after 127 days.
- The full test run on December 28 had 12,813 tests.

## One lesson took three tries

The rules change when something breaks. One of them needed three tries.

On December 2 four test runs filled my desktop's memory, and the system killed the Claude app. We set a limit of two runs at a time.

On December 16 two runs together filled it again, and the system shut down my whole desktop session. The limit became one.

On December 19 a single run did it. The swap (disk used as spare memory) was already 92% full when it started.

Now the quick test run before a push waits until there is room, swap included. If it grows past 8 GB, the system stops that run alone.

Some repairs still wait for me to ask. On December 28 the full test run failed on one test, and I asked why it kept failing.

The test wanted the simulated robot to drive 10 cm in 0.4 seconds, which left about 8 mm to spare. All five earlier failures whose text was kept came from that line. We could not yet read which line failed on December 28.

A session made the test wait for the 10 cm and left its safety limits alone. After 80 runs with no failure, the change landed the same day.

## Where it falls short

- The checks before a push run on the machine that sends the code. GitHub repeats none of them, so a copy of the project without our hooks (the scripts that start them) can skip them.
- A session records its own review. The tool takes its word for it.
- I found no record that shows if a new feature costs less than the last one. Of the 449 plan sections, 76 are tooling, which is work on the factory itself.
- It runs on a weekly quota. On December 30 no area had a worker running, and the active ones were waiting for the reset on January 2.

## What it led to

The comparison showed two gaps, a log of requests and a count of how often accepted work needs a repair. We have built neither. Until the second one exists, I cannot say how good the factory's output is over time.

How the sessions came to need claims, locks and queues is in [AI coding agents: What happens when several sessions share one robot?](../../articles/ai-coding-agents-collisions-made-the-rules/) Why a failed mark stays failed is in [Acceptance criteria: Why we write the pass mark down before the test](../../articles/acceptance-criteria-the-bar-before-the-test/).

<aside class="under-hood" aria-label="Under the hood">

<p class="uh-title">Under the hood</p>

For readers who build these systems.

- The fault: a turn button's request waited on a motion lock or on a call to the ROS bridge, and read the stop count only after the wait. The fix is an outermost ASGI class that numbers every HTTP request in arrival order, with no clock and no lock.
- The count: 480 runs on a fake motor board, with real pointer taps in Chromium for the page cases, in a cloud container with 4 cores. The turn check: 900 runs, 150 per case and arm, judged by a permutation test with 99,999 shuffles and a limit of p below 0.01 on each of six numbers.
- Before landing, the gate passed 11,578 tests, 1,454 browser tests and 244 timing tests.
- Recovery: a claim is a branch on the remote. A pass is stored under an id of the change itself, so a clean rebase keeps it and an edited patch loses it.
- Guards: a hook on the agent's shell refuses the variables and flags that skip the gate. Its own notes call it "a seatbelt for honest mistakes, not a sandbox."
- Code on GitHub: the [plan tool and gate](https://github.com/eldolor/physical-ai-rover/blob/main/tools/plan_section.py), the [shell guard](https://github.com/eldolor/physical-ai-rover/blob/main/tools/bash_guard.py), the [nightly run](https://github.com/eldolor/physical-ai-rover/blob/main/tools/nightly_suite.sh) and the [orchestrator skill](https://github.com/eldolor/physical-ai-rover/blob/main/.claude/skills/orchestrate/SKILL.md).

</aside>

The records behind these numbers are in the notebook entry, [AI coding agents: How one STOP bug moved through our software factory](../../notebook/ai-coding-agents-one-bug-through-the-software-factory/).

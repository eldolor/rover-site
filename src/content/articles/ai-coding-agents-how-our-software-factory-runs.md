---
title: "AI coding agents: How our software factory turns a request into finished code"
description: "Rover's code is written by AI coding sessions. A written plan, an orchestrator for each area and one overseeing session move each feature from my request to finished code."
date: 2026-12-30
tldr:
  - "We build Rover's code in a software factory, where a request becomes steps in a written plan, AI coding sessions build the steps, and other sessions check the work."
  - "A step can start only when a worker holds its claim, so two sessions do not build the same thing or change the same files at once."
  - "An orchestrator runs each area of the plan, one overseeing session runs the orchestrators, and I keep the decisions on spending, on anything public and on moving the real robot."
  - "Pass marks are written before the test. When mission recording failed one, the plan gained a step to fix the cause, and the mark stayed on record as failed."
---

Rover is a robot that searches a house for an object. Claude Code sessions (runs of Anthropic's coding agent) write its code, and I decide what they should build.

The way they work is a software factory. A request goes in at one end and finished code comes out at the other.

Think of a restaurant kitchen. Orders hang on a rail, each cook takes one, and somebody at the counter checks every plate before it goes out.

Our rail is a written plan. The cooks are worker sessions, and the counter is an orchestrator, a session that hands out the work and checks it.

I explain each part here with one feature as the example, mission recording. The counts come from the project's repository. The test results come from the simulator, or from the robot's computer driving a simulated body.

## The plan holds all the work

A coding session knows only what it is given. So the work lives in a written plan that every session can read, and no session has to remember it.

The plan is made of sections, one file each. A section says why the work matters, what already exists and which pass marks it must meet. A pass mark is what a test must show, written before the test runs.

Each section breaks into steps, and each step is one row in a table. The row names the steps it needs first, whether it waits on me or on the robot, which files it may touch and its state. A small tool reads the rows and lists what can start.

Mission recording began as a question. I asked if every detail of a mission was logged, down to each move and each decision. It was not. The pictures the robot decided on, most of its choices and the settings it ran with were missing from the record.

I wanted every mission recorded, scored and replayed, so we could compare one way of searching with another. That request became a section with nine pass marks and eight steps, all written before any code. The first step was the design itself, and it put eight questions to me.

The whole plan holds 933 steps in 449 sections. 687 of the steps are done.

## A claim gives each step one owner

Several sessions work side by side on the same code. A worker therefore claims its step on the shared server before it does anything else.

The claim is a branch (a named copy of the code) that can be created only once. If it already exists, the second session is refused and stops. The tool also refuses a step whose needs are not done, or whose files overlap another live claim.

The claim, the branch, the pass marks and the results all carry the step's number. Anyone who picks up the step can find the rest from it.

## Each layer decides one kind of question

| Who | What they decide |
|---|---|
| Me | What to build, spending, anything public and moving the robot |
| The overseeing session | Pass marks, the order of work and how much runs at once |
| An orchestrator, one per area | Which step is next, and if the finished work is good enough |
| A worker, one per step | How to build and test its step |

The open work is split into ten areas, such as missions, the depth camera and the phone page. Each area has a file with its queue, in order. The file also says who runs the area, how many workers it may have and whether it is paused.

An orchestrator runs one area and writes no feature code. It takes the next free step and starts a fresh worker session with a brief. The brief names the step, the branch, a time estimate and what done means.

The worker's questions go to the orchestrator, never to me. When the worker reports, the orchestrator reads the branch itself and checks the change, the review records and the numbers. If something is missing it sends the work back, at most twice, and then stops the step.

One overseeing session runs the orchestrators. We call it session management. It writes numbered messages in one file, and every orchestrator reads that file when it wakes.

All the sessions share one usage quota, so session management also sets the pace. When the quota ran low, it let two areas finish their steps and told the others to rest.

## Checks can add work to the plan

Every code change should get a review, and a risky one gets a second kind. A script runs the quick tests before work joins the shared code, the one copy that every session starts from. The full set of tests runs on its own schedule.

Pass marks are the harder check. One mark for mission recording was about replay. Feed a recorded mission back through the same search program, and at least 95% of its decisions had to come out the same.

Only 73.5% did, 9,325 of 12,685. One of the two search programs matched almost every time. The other never matched, because the recording lacked some of what that program had seen.

We kept the mark at 95% and recorded the failure. A new step went into the section to save the missing inputs.

With those saved, new missions matched on all 15,424 decisions in their 20 searches. A stand-in played the robot's small vision model in those runs, so they say nothing yet about a real camera.

The mark is still recorded as failed. The same test run held five surveys, where the robot maps a house with no object to find, and one of them was cut short. The plan asked for whole recordings and allowed no second try.

Six steps joined the section after it opened. 11 of its 14 are done, and the last one waits for the real robot.

## The work outlives the session

A session can stop in the middle of a step. That cut survey was one case. An orchestrator's session restarted and took the test run down with it.

If a worker dies, its orchestrator frees the claim. A fresh worker then starts from the last work that was saved to the server.

Orchestrators fill up too, because a session can hold only so much text. Before that happens, an orchestrator writes a short handoff note and a successor takes over the area. The repository holds 242 of these notes.

## What it costs

Coordination spends the same quota that the features need. Every orchestrator, handoff and review takes a share of it.

The controls also depend on honest sessions. A worker records its own review, and a claim keeps cooperating sessions apart and stops nothing else.

## What it led to

The last stretch of the factory runs from the shared code to the robot. I have approved a rule for it. Finished work will reach the robot as a numbered release, with my yes for a trial and another after it. No release has gone through it yet.

The collisions behind the claims and locks are in [AI coding agents: What happens when several sessions share one robot?](../../articles/ai-coding-agents-collisions-made-the-rules/) Why a failed mark stays failed is in [Acceptance criteria: Why we write the pass mark down before the test](../../articles/acceptance-criteria-the-bar-before-the-test/).

<aside class="under-hood" aria-label="Under the hood">

<p class="uh-title">Under the hood</p>

For readers who build these systems.

- A step is a row in a Markdown table with six cells: step, title, needs, waits, touches and state. The tool refuses a claim if the needs are not done, if the step waits on a person or the robot, or if its files overlap another live claim.
- An area is a Markdown file with a header (session, handoff, slots, running, paused) and a queue. A command builds the table of all areas from those headers, and a test fails if the table is stale. Another test refuses an open step with no owner.
- A claim is a branch on the remote that can only be created, never overwritten. A worker's claim also carries its orchestrator's id, so the orchestrator can free it.
- A test pass is stored under an id made from the change itself. A clean rebase keeps it, and an edited change has to pass again.
- An orchestrator wakes on a report, on a message, or on a timer for the next batch. Past about 200,000 tokens (the word pieces a model counts) it starts nothing new and hands over.
- An orchestrator can start its own successor, but a chain of sessions can be only eight deep. Past that I start the next one by hand.
- Code on GitHub: the [plan tool](https://github.com/eldolor/physical-ai-rover/blob/dev/tools/plan_section.py), the [orchestrator skill](https://github.com/eldolor/physical-ai-rover/blob/dev/.claude/skills/orchestrate/SKILL.md), the [guard](https://github.com/eldolor/physical-ai-rover/blob/dev/tools/bash_guard.py) that refuses commands that skip the checks, and the [script for the full test run](https://github.com/eldolor/physical-ai-rover/blob/dev/tools/nightly_suite.sh).

</aside>

The records behind these numbers, with their dates, are in the notebook entry, [AI coding agents: How our software factory turns a request into finished code](../../notebook/ai-coding-agents-how-our-software-factory-runs/).

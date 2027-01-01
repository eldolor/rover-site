---
title: "AI coding agents: How our software factory turns a request into finished code"
description: "Rover's code is written by AI coding sessions. A written plan, an orchestrator for each area and one overseeing session move each feature from my request to finished code."
date: 2026-12-30
tldr:
  - "We build Rover's code in a software factory, where a request becomes steps in a written plan, AI coding sessions build the steps, and other sessions check the work."
  - "A step can start only when a worker holds its claim, so two sessions do not build the same thing or change the same files at once."
  - "An orchestrator runs each area of the plan, one overseeing session runs the orchestrators, and I keep the decisions on spending, on anything public and on moving the real robot."
  - "Pass marks are written before the test. A failed mark stays on record as failed, and the plan can gain a step to fix the cause."
  - "Ten of 13 common ways to organize AI agents are in the factory, from a list we picked ourselves."
---

Rover is a robot that searches a house for an object. Claude Code sessions (runs of Anthropic's coding agent) write its code, and I decide what they should build.

The way they work is a software factory. A request goes in at one end and finished code comes out at the other.

Think of a restaurant kitchen. Orders hang on a rail, each cook takes one, and somebody at the counter checks every plate before it goes out.

Our rail is a written plan. The cooks are worker sessions, and the counter is an orchestrator, a session that hands out the work and checks it.

<figure class="drawing"><img src="../../media/factory/line.svg" width="720" height="932" loading="lazy" decoding="async" alt="A kitchen drawn as a factory line. My request becomes tickets on a rail, three workers each claim one ticket, an orchestrator checks the finished plate and can send it back, and the work goes to the shared code and then to the robot. An overseeing session sets the pace and the order."><figcaption>The whole line, from my request to the robot. The release at the end is dashed because none has gone through yet.</figcaption></figure>

I explain each part here with one feature as the example, mission recording. The counts come from the project's repository. The test results come from the simulator.

## The plan holds all the work

A coding session knows only what it is given. So the work lives in a written plan that every session can read, and no session has to remember it.

The plan is made of sections, one file each. A section says why the work matters, what already exists and which pass marks it must meet. A pass mark is what a test must show, written before the test runs.

Each section breaks into steps, and each step is one row in a table. The row names the steps it needs first, whether it waits on me or on the robot, which files it may touch and its state. A small tool reads the rows and lists what can start.

The plan is too large to sort by hand. It holds 933 steps in 449 sections, and 687 of the steps are done.

<figure class="drawing"><img src="../../media/factory/plan.svg" width="720" height="676" loading="lazy" decoding="async" alt="A section holds why the work matters, what exists, the pass marks and the steps. One step is enlarged to show what it needs, what it waits on, which files it may touch and its state. Below, steps are sorted into can start, must wait and done."><figcaption>A section is a file and a step is one row in it. The tool reads the rows and sorts them.</figcaption></figure>

Mission recording shows what goes into a section. To compare one way of searching with another, we need every mission recorded, scored and replayed.

The robot's old record had gaps. It lacked the pictures the robot decided on, most of its choices and the settings it ran with.

The section holds that need, nine pass marks and eight steps, all written before any code. Its first step is the design itself, which put eight questions to me.

## A claim gives each step one owner

Several sessions work side by side on the same code. A worker therefore claims its step on the shared server before it does anything else.

The claim is a branch (a named copy of the code) that can be created only once. If it already exists, the second session is refused and stops. The tool also refuses a step whose needs are not done, or whose files overlap another live claim.

The claim, the branch, the pass marks and the results all carry the step's number. Anyone who picks up the step can find the rest from it.

<figure class="drawing"><img src="../../media/factory/claim.svg" width="720" height="456" loading="lazy" decoding="async" alt="Worker A reaches the step first and owns it. Worker B asks second, is refused and stops. The claim, the branch, the pass marks and the results all carry the same step number."><figcaption>The first claim wins. The second worker stops before it changes any code.</figcaption></figure>

## Each layer decides one kind of question

| Who | What they decide |
|---|---|
| Me | What to build, spending, anything public and moving the robot |
| The overseeing session | Pass marks, the order of work and how much runs at once |
| An orchestrator, one per area | Which step is next, and if the finished work is good enough |
| A worker, one per step | How to build and test its step |

<figure class="drawing"><img src="../../media/factory/layers.svg" width="720" height="920" loading="lazy" decoding="async" alt="Four layers. I sit at the top, then the overseeing session with a quota gauge, then an orchestrator for each area with its queue, then the workers. Briefs go down to the workers, and questions and reports come back up. One area is resting with no workers."><figcaption>Work goes down through the layers, and questions and reports come back up. An area can rest.</figcaption></figure>

The open work is split into ten areas, such as missions, the depth camera and the phone page. Each area has a file with its queue, in order. The file also says who runs the area, how many workers it may have and whether it is paused.

An orchestrator runs one area and writes no feature code. It takes the next free step and starts a fresh worker session with a brief. The brief names the step, the branch, a time estimate and what done means.

The worker's questions go to the orchestrator, never to me. When the worker reports, the orchestrator reads the branch itself and checks the change, the review records and the numbers. If something is missing it sends the work back, at most twice, and then stops the step.

One overseeing session runs the orchestrators. We call it session management. It writes numbered messages in one file, and every orchestrator reads that file when it wakes.

All the sessions share one usage quota, so session management also sets the pace. When the quota runs low, it lets a few areas finish their steps and rests the others.

## Checks can add work to the plan

Every code change should get a review, and a risky one gets a second kind. A script runs the quick tests before work joins the shared code, the one copy that every session starts from. The full set of tests runs on its own schedule.

<figure class="drawing"><img src="../../media/factory/checks.svg" width="720" height="624" loading="lazy" decoding="async" alt="Six stations in order: pass marks written first, build, review with a second one if risky, the orchestrator reading the branch, quick tests run by a script, and the shared code. The full set of tests runs on its own schedule."><figcaption>What a step passes on its way to the shared code.</figcaption></figure>

Pass marks are the harder check, because they test what the feature is for. A recording is only useful if it can stand in for the mission.

So one mark for mission recording is about replay. Feed a recorded mission back through the same search program, and at least 95% of its decisions must come out the same.

The first replay scored 73.5%, 9,325 of 12,685 decisions. One of the two search programs matched almost every time. The other never matched, because the recording lacked some of what that program had seen.

A failed mark can send work back into the plan. This one became a step that saves the missing inputs.

With them, all 15,424 decisions in 20 new searches match. A stand-in plays the robot's small vision model in those runs, so they say nothing yet about a real camera.

The mark itself still reads failed. The plan asks for whole recordings and allows no second try. A survey from the same test, where the robot maps a house with no object to find, was cut short.

<figure class="drawing"><img src="../../media/factory/replay.svg" width="720" height="608" loading="lazy" decoding="async" alt="Two bars against a pass mark of 95%. A replay that lacked some inputs matched 73.5% and missed. With those inputs saved by a new step in the plan, all 15,424 decisions match. The mark stays failed because one survey was cut short."><figcaption>Simulator results over 20 searches each time, with a stand-in for the small vision model. A failed mark can send new work back to the plan.</figcaption></figure>

A section grows as the work shows gaps. Mission recording was planned with eight steps and holds 14, one of them for the real robot.

## The work outlives the session

A session can stop in the middle of a step and take what it is running with it. That is what cut the survey short. An orchestrator's session restarted and took the test run down with it.

If a worker dies, its orchestrator frees the claim. A fresh worker then starts from the last work that was saved to the server.

Orchestrators fill up too, because a session can hold only so much text. Before that happens, an orchestrator writes a short handoff note and a successor takes over the area. The repository holds 242 of these notes.

<figure class="drawing"><img src="../../media/factory/handover.svg" width="720" height="600" loading="lazy" decoding="async" alt="Worker A saves work to the server three times and then stops mid-step. The orchestrator frees the claim, and a fresh worker starts from the last save and finishes. Below, an orchestrator that is nearly full writes a handoff note to its successor."><figcaption>Two kinds of handover. A worker is replaced from its last save, and an orchestrator from its note.</figcaption></figure>

## Most of these parts have a common name

None of these ideas is ours alone. People who build with AI agents have names for them, and the names help if you want to read more or build your own.

We compared the factory with 13 such patterns, from [Anthropic's guide to building agents](https://www.anthropic.com/engineering/building-effective-agents), the [Claude Code documentation](https://code.claude.com/docs/en/agents) and a few articles. The list is our own pick, and another list would give another count. These ten are in the factory.

| Common name | In our factory |
|---|---|
| Prompt chaining | A step goes through fixed stages, with checks between them |
| Routing | Reviews and routine steps go to a smaller model |
| Parallel work | Each worker has its own copy of the code |
| Orchestrator and workers | One orchestrator for each area |
| Hierarchy | The overseeing session runs the orchestrators |
| Evaluator loop | Work is sent back, at most twice |
| Review panel | A risky change gets two kinds of review |
| Shared task board | The plan and its claims |
| Fresh context | A new session for each step, and handoff notes |
| Approval gates | My yes for spending, public work and moving the robot |

The other three are missing. Two of them would help with a weakness we have.

- Scripted runs: a program starts every agent in a set order. In our factory a session decides when to start a review, and a worker once recorded a review that it had not run. A script would start the reviewers itself and report a review that did not finish.
- Best of several: a few workers build the same step, and the pass mark picks the winner. It suits a step that has already failed its mark. It also costs several times the quota.
- Agent teams: workers talk to each other. Ours share their work through the plan and the claims, so this one can wait.

The first two are proposals. We have tried neither.

## What it costs

Coordination spends the same quota that the features need. Every orchestrator, handoff and review takes a share of it.

The controls also depend on honest sessions. A worker records its own review, and a claim keeps cooperating sessions apart and stops nothing else.

## What it led to

The last stretch of the factory runs from the shared code to the robot. Finished work reaches the robot as a numbered release, with my yes for a trial and another after it.

That is the rule. No release has gone through it yet.

<figure class="drawing"><img src="../../media/factory/release.svg" width="720" height="252" loading="lazy" decoding="async" alt="Shared code becomes a numbered release. It needs my yes to go to a trial and my yes again to go to the robot."><figcaption>The rule for the last stretch.</figcaption></figure>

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

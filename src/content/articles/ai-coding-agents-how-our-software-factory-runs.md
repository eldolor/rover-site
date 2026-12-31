---
title: "AI coding agents: How our software factory turns a request into finished code"
description: "Rover's code is written by AI coding sessions. A written plan, an orchestrator for each area and one overseeing session move each feature from my request to finished code."
date: 2026-12-30
tldr:
  - "We build Rover's code in a software factory, where a request becomes steps in a written plan, AI coding sessions build the steps, and other sessions check the work."
  - "The plan holds 449 sections and 933 steps. The open work is split into ten areas, each with a queue and room for an orchestrator session that briefs workers and checks what they build."
  - "Since December 24 one overseeing session has run the orchestrators, and I keep the decisions on spending, on anything public and on moving the real robot."
  - "Mission recording shows how it works. I asked on December 10, the design was agreed on December 12, and 11 of its 14 steps were done by December 24."
---

Rover is a robot that searches a house for an object. Claude Code sessions (runs of Anthropic's coding agent) write its code, and I decide what they should build.

By December 2026 that had become a software factory. A request goes in at one end and finished code comes out at the other.

Think of a restaurant kitchen on a busy night. Orders hang on a rail, each cook takes one, and somebody at the counter checks every plate before it goes out.

Our rail is a written plan. The cooks are worker sessions, and the counter is an orchestrator, a session that hands out the work and checks it.

I follow one feature through it here. The counts come from the project's repository on December 30, 2026. The test results come from the simulator, or from the robot's computer driving a simulated body.

## The factory has four layers

In October several sessions wrote Rover's code side by side, and I started each one by hand. Since then I have handed the running of the work over, one layer at a time.

| Who | What they do |
|---|---|
| Me | Choose what to build. Decide on spending, anything public and moving the robot |
| The overseeing session | Runs the orchestrators. Approves pass marks and sets the order of work |
| An orchestrator, one per area | Keeps the area's queue, briefs workers and checks their work |
| A worker, one per step | Builds, tests and reports one step |

On October 7 the plan, until then one long document, became one file for each piece of work. The first orchestrator followed on November 16, and the overseeing session on December 24.

## A request becomes steps in the plan

On December 10 I asked if every detail of a mission was logged, down to each move and each decision. It was not. The pictures the robot decided on, most of its choices and the settings it ran with were missing from the record.

I wanted every mission recorded, scored and replayed, so we could compare one way of searching with another. That request became a section of the plan.

A section is one file. This one gave the reason, what already existed, nine pass marks (what a test must show, written before it runs) and eight steps, all before any code. The first step was the design itself. It put eight questions to me, and we agreed on the answers on December 12.

Each step is one row. It names the steps it needs first, whether it waits on me or on the robot, which files it may touch and its state. A small tool reads the rows and lists what can start.

The whole plan had 933 steps in 449 sections on December 30. 687 were done, 35 were dropped, and 37 were free to start.

## Orchestrators move the steps

The open work is split into ten areas, such as missions, the depth camera and the phone page. Each has a file with its queue, in order. The file also says who runs the area, how many workers it may have and whether it is paused.

An orchestrator runs one area and writes no feature code. It takes the next free step and starts a fresh worker session for it. The brief names the step, the branch (the worker's own copy of the code), a time estimate and what done means.

The worker claims the step on the shared server before anything else, so no other session can take it. Its questions go to the orchestrator, never to me.

Mission recording went to the missions area. Its first building step started on December 21 and was done on December 22, after 25 simulator missions in which every one of 16,217 decisions was saved with its picture. Twenty were searches and five were surveys, where the robot maps a house with no object to find.

When a worker reports, the orchestrator reads the branch itself. It checks the change, the review records and the numbers. If something is missing it sends the work back, at most twice, and then stops the step.

## One session runs the orchestrators

On December 3 I let the orchestrators decide nearly everything but spending. On December 24 I put one overseeing session above them for approvals, which we call session management.

It writes numbered messages to the areas, in one file that every orchestrator reads when it wakes. The count stood at 173 on December 30.

It also decides how much runs at once, because all the sessions share one weekly usage quota. On December 29 I read 53% of the week used. Session management let two areas work, with one worker each, and told the others to rest.

At 64% it let those two finish. Then it set every area to zero workers until the quota resets on January 2.

The larger choices still come to me. When I asked for the depth camera to feed the path planner, the plan came back with ten steps and their pass marks. I approved it on December 28, and nothing is built until session management starts it.

## The plan grows when a check fails

A worker writes its pass marks before it measures. Every code change should get a review, and a risky one gets a second kind. A script runs the quick tests before work joins the shared code (the one copy that every session starts from), and a full run follows each night.

One mark for mission recording was about replay. Feed a recorded mission back through the same search program, and at least 95% of its decisions had to come out the same.

On December 23 only 73.5% did, 9,325 of 12,685. One of the two search programs matched almost every time. The other never matched, because the recording lacked some of what that program had seen.

The mark went down as failed, and a new step was opened to save the missing inputs. That step was done the same day.

New missions were then recorded, and on December 24 all 15,424 decisions in their 20 searches matched. A stand-in played the robot's small vision model in those runs, so they say nothing yet about a real camera.

The mark is still recorded as failed. An orchestrator's session had restarted during one of the surveys and taken the test run down with it. The plan, written before the run, asked for whole recordings and allowed no second try.

Sessions do end like that. When a worker dies, its orchestrator frees the claim and starts a new one from the last work that was saved to the server. An orchestrator hands over to its successor with a short note, and the repository held 242 handoff notes on December 30.

Six steps were added to the section after it opened. One fixed a timing fault that a test had caught. Three measured what recording costs on the robot's computer, and the loop that drives the wheels was never late in any of them.

## Where the feature stands

By December 30 mission recording had 11 of its 14 steps done. The page for browsing the recordings is not finished yet, and neither is replaying a mission under a different search program. The last step waits for the real robot.

Each finished step joined the shared code on a yes from its orchestrator or from session management. Work that goes on a public page needs my own yes each time.

## What it costs

Coordination spends the same weekly quota that the features need. Every orchestrator, handoff and review takes a share of it.

The controls also depend on honest sessions. A worker records its own review, and a claim keeps cooperating sessions apart and stops nothing else.

## What it led to

On December 30 I approved a rule for the last stretch, from the shared code to the robot. Finished work will reach it as a numbered release, with my yes for a trial and another after it. No release has gone through it yet.

The collisions behind the claims and locks are in [AI coding agents: What happens when several sessions share one robot?](../../articles/ai-coding-agents-collisions-made-the-rules/) Why a failed mark stays failed is in [Acceptance criteria: Why we write the pass mark down before the test](../../articles/acceptance-criteria-the-bar-before-the-test/).

<aside class="under-hood" aria-label="Under the hood">

<p class="uh-title">Under the hood</p>

For readers who build these systems.

- A step is a row in a Markdown table with six cells: step, title, needs, waits, touches and state. The tool refuses a claim if the needs are not done, if the step waits on a person or the robot, or if its files overlap another live claim.
- An area is a Markdown file with a header (session, handoff, slots, running, paused) and a queue. A command builds the table of all areas from those headers, and a test fails if the table is stale. Another test refuses an open step with no owner.
- A claim is a branch on the remote that can only be created, never overwritten. A worker's claim also carries its orchestrator's id, so the orchestrator can free it.
- A test pass is stored under an id made from the change itself. A clean rebase keeps it, and an edited change has to pass again.
- An orchestrator wakes on a report or a message, and on one timer a day for the next batch. Past about 200,000 tokens (the word pieces a model counts) it starts nothing new and hands over.
- An orchestrator can start its own successor, but a chain of sessions can be only eight deep. Past that I start the next one by hand.
- Code on GitHub: the [plan tool](https://github.com/eldolor/physical-ai-rover/blob/dev/tools/plan_section.py), the [orchestrator skill](https://github.com/eldolor/physical-ai-rover/blob/dev/.claude/skills/orchestrate/SKILL.md), the [guard](https://github.com/eldolor/physical-ai-rover/blob/dev/tools/bash_guard.py) that refuses commands that skip the checks, and the [script for the nightly full test run](https://github.com/eldolor/physical-ai-rover/blob/dev/tools/nightly_suite.sh).

</aside>

The records behind these numbers are in the notebook entry, [AI coding agents: How our software factory turns a request into finished code](../../notebook/ai-coding-agents-how-our-software-factory-runs/).

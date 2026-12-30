---
title: "AI coding agents: How our software factory runs, from request to accepted change"
description: "A software factory passes agents' work through defined steps, checks and review. Here is how Rover's plan, orchestrators and overseeing session do that, and where they fall short."
date: 2026-12-30
tldr:
  - "A software factory, as Vercel defines it, is a repeatable system in which agents do defined work and pass it through checks and review, while people decide what matters."
  - "Ours runs on a written plan of 449 sections and 933 steps, split into ten areas, each with a queue and room for an orchestrator session that briefs workers and checks what they build."
  - "Since December 24 one overseeing session has run the orchestrators, and I keep the decisions on spending, on anything public and on moving the real robot."
  - "By our own judgment we are strong on two of the six things that a factory should keep track of, partial on two and weak on two, which are logging requests and following up on accepted work."
---

In December 2026 I read an article from Vercel, [What is an AI software factory?](https://vercel.com/i/what-is-an-ai-software-factory) It defines one as "a repeatable development system in which agents perform defined work and pass their results through checks and review."

Its next lines say that a factory "connects incoming requests to evidence that a team can use to accept a change," and that "people decide what work matters and how much authority the system receives."

We had been working toward something close to that since October. Rover is a robot that searches a house for an object, and Claude Code sessions (runs of Anthropic's coding agent) write its code.

Think of a restaurant kitchen on a busy night. Orders hang on a rail, each cook takes one, and somebody at the counter checks every plate before it goes out.

We have the rail and somebody at the counter. We are weak at the door, where an order comes in, and at the table, where we should ask how the meal was.

The counts here come from the project's repository on December 30, 2026. The test results come from the simulator.

## A factory is the process around the agents

Running several agents at once shows how much work is in progress. The article says that it "doesn't tell you how the work gets accepted or what happens when an agent cannot finish."

In October several sessions wrote Rover's code side by side, and I started each one by hand. Since then I have handed the running of the work over, one layer at a time.

These are the four layers today.

| Who | What they do |
|---|---|
| Me | Choose what to build. Decide on spending, anything public and moving the robot |
| The overseeing session | Runs the orchestrators. Approves pass marks and sets the order of work |
| An orchestrator, one per area | Keeps the area's queue, briefs workers and checks their work |
| A worker, one per step | Builds, tests and reports one step |

On October 7 the plan, until then one long document, became one file for each piece of work. The first orchestrator followed on November 16, and the overseeing session on December 24.

## A request becomes steps in a written plan

On December 21 I used Rover's phone page and found it too complicated. A session reviewed every tab the same day, and that review became a section of the plan.

A section is one file. This one opened with the reason, 13 pass marks and nine steps, all written before any of the page changed.

Each step is one row. It names the steps it needs first, whether it waits on me or on the robot, which files it may touch and its state. A small tool reads the rows and lists what can start.

This is what the article calls work definition. Its question is, "What would make this task complete?" A worker can answer that from the file, without asking me.

The plan grows as the work finds faults. By December 30 the phone page had 30 steps, with 22 done and 8 open. Four of the first nine were still open, while many of the faults found along the way were already fixed.

The whole plan had 933 steps in 449 sections. 687 were done, 35 were dropped, and 37 were free to start.

## Orchestrators move the steps

The plan is split into ten areas, such as the phone page, the depth camera and missions. Each has a file with its queue, in order. The file also says who runs the area, how many workers it may have and whether it is paused.

An orchestrator is a session that runs one area. It writes no feature code.

It takes the next step that is free and starts a fresh worker session for it. The brief names the step, the branch, a time estimate and what done means. The worker claims the step on the shared server before anything else, so no other session can take it.

Workers never ask me. A question goes to the orchestrator with the worker's own recommendation.

When the worker reports, the orchestrator reads the branch itself. It checks the change, the review records and the numbers. If something is missing it sends the work back, at most twice, and then stops the step.

Each orchestrator lets one worker at a time add its work to the shared code (the one copy that every session starts from). The checks before that took 25 to 45 minutes in early December, and work that lands in that time can send a worker back to try again. One needed five tries on December 3.

## One session runs the orchestrators

On December 3 I let the orchestrators decide nearly everything but spending. On December 24 I put one overseeing session above them for approvals, which we call session management.

It writes numbered messages to the areas, in one file that every orchestrator reads when it wakes. The count stood at 173 on December 30. One of them, on December 29, let a step be built on condition that it got one more pass mark.

It also decides how much runs at once, because all the sessions share one weekly usage quota. On December 29 I read 53% of the week used. Session management let two areas work, with one worker each, and told the others to rest.

At 64% it let those two finish. Then it set every area to zero workers until the quota resets on January 2.

The larger choices still come to me. On December 25 I asked for the depth camera to feed the path planner. The plan was in the repository the next day, with ten steps and their pass marks, and I approved it on December 28.

None of it is built yet. It waits for the reset and for session management's word.

## Checks pass the work on, and a change can be accepted three times

A worker writes its pass marks before it measures. Every code change should get a review, and a risky one gets a second kind. A script runs the quick tests before work joins the shared code, and a full run follows each night.

A mark that fails stays failed. One phone page step had to say when the robot was stuck, and it sometimes still said so just after the robot had moved again. The step landed with that mark recorded as failed.

The failure became a new step with its own mark. On December 28 it met it, with no false report in 10 simulator searches, twice.

The article says a factory "needs an explicit endpoint for each workflow." We have three.

- The shared code. Its orchestrator or session management says yes to a worker, but a session I work with directly may add finished work on its own judgment.
- The public copy of the phone page, where I say yes each time.
- The robot, where I say yes to a trial and again after it. I approved that rule on December 30, and no release has gone through it yet.

## A stopped run leaves enough to pick up

Sessions end. They run out of quota, or their machine goes away. The article asks for a stable identifier for each task and a record of what is already done.

Ours is the step number. The claim, the branch, the pass marks and the results all carry it. When a worker dies, its orchestrator frees the claim and starts a new worker from the last work that was saved to the server.

Orchestrators hand over too. Past about 200,000 tokens (the word pieces a model counts) an orchestrator starts nothing new, writes a short note and hands over to a successor. The repository held 242 handoff notes on December 30.

The article also warns against attaching an old pass to a newer patch. We store a test pass under an id made from the change itself, so an edited change has to pass again.

## Scored against the definition

The article lists six things a factory should keep track of. The last column is our own judgment.

| Responsibility | In Rover | Fit |
|---|---|---|
| Intake | A section gives its reason, but no list of requests | Weak |
| Work definition | Steps with pass marks, written first | Strong |
| Execution | Claims and blocking scripts, no hard wall | Partial |
| Verification | Results tied to one saved version, failures kept | Strong |
| Acceptance | The accepted version is named, the yes only sometimes | Partial |
| Follow-up | New steps for faults, never counted | Weak |

A request that I make in chat and nobody writes down is lost. A fault in accepted work gets a new step, but nothing counts how often that happens.

Acceptance is partial because only session management's decisions are numbered and kept in one place. An orchestrator's yes is a message between sessions.

The controls also depend on honest sessions. A worker records its own review, and the checks run on the machine that sends the code. A copy of the project without our scripts can skip them.

The process has a cost. Every orchestrator, handoff and review spends the same quota that the features need.

## What it led to

The comparison showed two gaps, a log of requests with what became of each, and a count of accepted changes that needed a repair. We have built neither.

The collisions behind the claims and locks are in [AI coding agents: What happens when several sessions share one robot?](../../articles/ai-coding-agents-collisions-made-the-rules/) Why a failed mark stays failed is in [Acceptance criteria: Why we write the pass mark down before the test](../../articles/acceptance-criteria-the-bar-before-the-test/).

<aside class="under-hood" aria-label="Under the hood">

<p class="uh-title">Under the hood</p>

For readers who build these systems.

- A step is a row in a Markdown table with six cells: step, title, needs, waits, touches and state. The tool refuses a claim if the needs are not done, if the step waits on a person or the robot, or if its files overlap another live claim.
- An area is a Markdown file with a header (session, handoff, slots, running, paused) and a queue. A command builds the table of all areas from those headers, and a test fails if the table is stale. Another test refuses an open step with no owner.
- A claim is a branch on the remote that can only be created, never overwritten. A worker's claim also carries its orchestrator's id, so the orchestrator can free it.
- An orchestrator wakes on a report or a message, and on one timer a day for the next batch. A fresh one holds about 100,000 tokens before its first command, so it reads five short things and hands wide reading to a smaller model.
- An orchestrator can start its own successor, but a chain of sessions can be only eight deep. Past that I start the next one by hand.
- Code on GitHub: the [plan tool](https://github.com/eldolor/physical-ai-rover/blob/dev/tools/plan_section.py), the [orchestrator skill](https://github.com/eldolor/physical-ai-rover/blob/dev/.claude/skills/orchestrate/SKILL.md), the [guard](https://github.com/eldolor/physical-ai-rover/blob/dev/tools/bash_guard.py) that refuses commands that skip the checks, and the [script for the nightly full test run](https://github.com/eldolor/physical-ai-rover/blob/dev/tools/nightly_suite.sh).

</aside>

The records behind these numbers are in the notebook entry, [AI coding agents: How our software factory runs, from request to accepted change](../../notebook/ai-coding-agents-how-our-software-factory-runs/).

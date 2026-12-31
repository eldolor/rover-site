---
title: "AI coding agents: How our software factory turns a request into finished code"
description: "Rover's code moves from a request to finished code through a written plan, orchestrator sessions and one overseeing session. One feature, mission recording, shows how."
date: 2026-12-30
tags: [claude-code, ai-agents, process]
short: true
---

By December 2026 Claude Code sessions (runs of Anthropic's coding agent) had been building Rover, a robot that searches a house for an object, for four months. The way they work had become a software factory. A request goes in at one end and finished code comes out at the other.

Think of a restaurant kitchen. Orders hang on a rail, each cook takes one, and somebody at the counter checks every plate.

Our rail is a written plan, and the counter is an orchestrator session. The counts come from the project's repository on December 30, 2026. The test results come from the simulator, or from the robot's computer driving a simulated body.

## Four layers move a request to finished code

I choose what to build. A request becomes a section of the plan, with pass marks and steps written before the code. On December 30 the plan had 449 sections and 933 steps, 687 of them done.

The open work is split into ten areas, each with its own queue. An orchestrator session runs one area. It briefs a fresh worker for each step, reads the finished work itself and writes no feature code.

Since December 24 one overseeing session has run the orchestrators. It approves pass marks and sets how many workers may run. Its messages are numbered, and the count stood at 173 on December 30.

## One feature shows how it works

On December 10 I asked for every mission to be recorded, scored and replayed. The section opened with nine pass marks and eight steps, and the design was agreed on December 12.

A replay had to repeat at least 95% of a mission's decisions. On December 23 it repeated 73.5%, because the recording lacked some of what one search program had seen. A new step saved those inputs, and on December 24 all 15,424 decisions in 20 simulator searches matched.

That mark is still recorded as failed, because one survey in the set, a mapping run, was cut short. By December 30 the feature had 14 steps, with 11 done. The last one waits for the real robot.

The full story is in the article [AI coding agents: How our software factory turns a request into finished code](../../articles/ai-coding-agents-how-our-software-factory-runs/). It adds what each layer decides, how the plan grew when a check failed, and what the coordination costs.

## What it led to

On December 30 I approved a rule for how finished work reaches the robot, as a numbered release with my yes before and after a trial. No release has gone through it yet. How the sessions came to need claims and queues is in [AI coding agents: What happens when several sessions share one robot?](../../articles/ai-coding-agents-collisions-made-the-rules/)

<details class="notes">
<summary>Sources, as recorded</summary>

*This entry draws on several records in the project's repository, so this block lists them, with the numbers each one holds, in place of a single record. All were read on December 30, 2026, on the branch `dev` at `7e261f6d5`.*

- The repository, counted with git and the project's own step parser: 449 section files; 933 steps, 687 done, 197 open, 35 dropped, 14 with other text in the state cell. The board shows 37 free, 122 waiting on a person or the robot, 31 blocked by another step and 21 it cannot read. Ten area files. 242 handoff notes, 194 of them an orchestrator's.
- First commits: one file per plan section and the plan tool, October 7, 2026; the orchestrator skill, November 16; the areas as files, with an owner on every open step, December 10 (plan section 3.372); the message file and the move of approvals to session management, December 24; the release rule, December 30.
- Plan section 3.373, missions recorded and evaluated like walks: asked for December 10; the plan committed December 12 with nine criteria and eight steps (A to G, and R for the real robot); A's design agreed the same day, eight questions. On December 30 it had 14 rows: 11 done, 3 open (F, G, R).
- 3.373.B, December 22: desktop simulator, 25 missions, 16,217 ticks, each with its row and frame (C1 met).
- 3.373.F, criterion C4, desktop simulator. December 23: 9,325 of 12,685 steps, 73.5% against 95%, FAILED; tiered 9,325 of 9,328, explore 0 of 3,357, because the record lacked explore's inputs. 3.373.L added them, December 23. December 24, new records: C4 FAILED on survey 24, cut at 663 steps when the orchestrator's session restarted and the harness was killed; on the 20 whole finds tiered 11,772 of 11,772 and explore 3,652 of 3,652. That is a pass for each policy on simulator records made against the stand-in local model, never "C4 met". A real camera's record is outside it.
- The steps added after December 12: H (a race in a mission's last tick time, caught by a test, then fixed), I (fields that D found missing), J, K and M (the cost on the Jetson with a simulated body), L (the inputs a replay needs). Mean change of the 90th-percentile tick time: -4.4% (J), +3.7% with perception running (K), -0.1% and -3.3% for the two policies (M), bar +10%, 0 late wheel ticks. I's and L's own desktop timing bars FAILED (18.0% against 10%; 3.58% with an interval to 10.99%).
- The orchestrator skill and its reference: one orchestrator per area since November 25; workers in fresh sessions; the brief; the check of the pushed branch; at most two send-backs; one push at a time; nothing new above 200,000 tokens; a chain limit of eight on December 6; since December 3 only spending and what needs my hands comes to me.
- Session management's messages: M133 (December 28, one worker in all), M135 (December 28, my approval of the depth plan), M143 (December 29, 53% of the week, two areas with one worker each), M166 (December 29, 64%, two landings and then none until January 2, 2027), M173 (December 30, the release rule).
- Plan section 3.435, depth into the path planner: ten steps, A to J, approved December 28, nothing built.
- The parallel-sessions guide, rules 6, 8, 10 and 12: the push gate, the review records that warn and never block, a pass stored by the change's own id, and claims on the remote. A session I work with directly may push finished work on its own judgment.
- `docs/guides/RELEASES.md`, December 30: a trial on the Jetson and the move of `main` each need my own yes, and so does each deploy of the public page. No release has been made under it.

</details>

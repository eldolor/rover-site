---
title: "AI coding agents: How our software factory runs, from request to accepted change"
description: "Rover's code moves through a written plan, orchestrator sessions and one overseeing session. How that compares with a published definition of a software factory."
date: 2026-12-30
tags: [claude-code, ai-agents, process]
short: true
---

By December 2026 Claude Code sessions (runs of Anthropic's coding agent) had been building Rover, a robot that searches a house for an object, for four months. That month I read Vercel's definition of a software factory, "a repeatable development system in which agents perform defined work and pass their results through checks and review."

Think of a restaurant kitchen. Orders hang on a rail, each cook takes one, and somebody at the counter checks every plate.

We have most of that for code. It is weakest where a request comes in and after a change is accepted. The counts come from the project's repository on December 30, 2026.

## Four layers move a request to accepted code

I choose what to build. A request becomes a section of the written plan, with pass marks and steps written before the work. On December 30 the plan had 449 sections and 933 steps, 687 of them done.

The plan is split into ten areas, each with its own queue. An orchestrator session runs one area. It briefs a fresh worker for each step, reads the finished branch itself and writes no feature code.

Since December 24 one overseeing session has run the orchestrators. It approves pass marks, sets how many workers may run and decides what joins the shared code next. Its messages are numbered, and the count stood at 173 on December 30.

My request for a simpler phone page went this way. It opened on December 21 with nine steps. By December 30 it had 30, with 22 done, because the work kept finding faults.

## The two ends are weak

The article lists six things a factory should keep track of. By our own judgment we are strong on work definition and verification, partial on execution and acceptance, and weak on intake and follow-up.

We keep no list of requests, and we never count how often accepted work needs a repair. The controls depend on honest sessions, because each worker records its own review.

The full story is in the article [AI coding agents: How our software factory runs, from request to accepted change](../../articles/ai-coding-agents-how-our-software-factory-runs/). It adds what each layer decides, how a stopped run is picked up, and the six ratings in a table.

## What it led to

The comparison showed two gaps, a log of requests and a count of repairs. We have built neither. How the sessions came to need claims and queues is in [AI coding agents: What happens when several sessions share one robot?](../../articles/ai-coding-agents-collisions-made-the-rules/)

<details class="notes">
<summary>Sources, as recorded</summary>

*This entry draws on several records in the project's repository, so this block lists them, with the numbers each one holds, in place of a single record. All were read on December 30, 2026, on the branch `dev` at `7e261f6d5`.*

- Vercel, [What is an AI software factory?](https://vercel.com/i/what-is-an-ai-software-factory), dated September 14, 2026: the definition and the other lines quoted, the six responsibilities (intake, work definition, execution, verification, acceptance, follow-up), the advice on a stable identifier and on old passes, and the explicit endpoint. The ratings are our own judgment.
- The repository, counted with git and the project's own step parser: 449 section files; 933 steps, 687 done, 197 open, 35 dropped, 14 with other text in the state cell. The board shows 37 free, 122 waiting on a person or the robot, 31 blocked by another step and 21 it cannot read. Ten area files. 242 handoff notes, 194 of them an orchestrator's.
- First commits: one file per plan section and the plan tool, October 7, 2026; the orchestrator skill, November 16; the areas as files, with an owner on every open step, December 10 (plan section 3.372); the message file and the move of approvals to session management, December 24; the release rule, December 30.
- Plan section 3.399, the phone page: opened December 21 from a review of the same day (every tab, two sizes, two local simulators), with 13 criteria and nine steps, A to I, the first of them the plan itself. On December 30 it had 30 rows: 22 done, 8 open (F, G, H, I, W, Y, Z, AE). Step C landed December 23 with criterion 3 FAILED on false reports. Step J, its follow-up, was met December 28: 0 false reports in 10 searches, twice (simulator, cloud container, Chromium).
- The orchestrator skill and its reference: one orchestrator per area since November 25; workers in fresh sessions; the brief; the check of the pushed branch; at most two send-backs; one push at a time, with a gate run of 25 to 45 minutes and five tries on December 3; nothing new above 200,000 tokens; about 100,000 tokens in a fresh session; a chain limit of eight on December 6.
- Session management's messages: M133 (December 28, one worker in all), M135 (December 28, my approval of the depth plan), M144 (December 29, a step may be built with one more bar), M143 (December 29, 53% of the week, two areas with one worker each), M166 (December 29, 64%, two landings and then none until January 2, 2027; my yes for the page's deploy), M173 (December 30, the release rule).
- Plan section 3.435, depth into the path planner: my request of December 25, the plan committed December 26, ten steps, A to J, approved December 28, nothing built.
- The parallel-sessions guide, rules 6, 8 and 12: the push gate, the review records that warn and never block, a pass stored by the change's own id, and claims on the remote.
- `docs/guides/RELEASES.md`, December 30: a trial on the Jetson and the move of `main` each need my own yes, and so does each deploy of the public page. No release has been made under it.
- The project's `CLAUDE.md`: spending, public posts and Rover motion stay with me.

</details>

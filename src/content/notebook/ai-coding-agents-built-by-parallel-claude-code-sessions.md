---
title: "AI coding agents: The rules that keep parallel Claude Code sessions apart"
description: "The mechanics behind How it was built: the plan tool, claims, locks, the review gate and the incident behind each rule, with dates and numbers."
date: 2026-12-06
tags: [claude-code, ai-agents, process]
short: true
---

*The engineering detail behind [How it was built](../../how-it-was-built/). Start there for the short version.*

Rover is an open-source robot that searches a house for an object. From its first commit on August 25, 2026, Claude Code sessions wrote its code, often several at once, from one written plan. By December 6, 103 days later, the shared branch held 5,466 commits and the suite 9,757 tests.

Picture several contractors renovating one house. Each gets a room, and they rarely talk to each other. Without a shared plan, two of them end up rebuilding the same wall.

The plan coordinates the sessions, and almost every rule on top of it answers one collision, enforced by a tool or a test. The counts come from the repository on December 6, 2026. Every search result on this site is from the simulator unless it says otherwise.

## Each rule answers a collision

The plan began as one file. By early October it was about 5,000 lines, and every session appended at the same line, so every pair of sessions had a merge conflict. Now each of its 346 sections is its own file.

On November 1, 2026 two sessions worked the same step, because one held a claim only its own machine could see. Now a claim lives on the shared server, and if two sessions race, the server accepts exactly one.

On October 31 one session's tests ran during another's timed run, and the run had to be redone. Now a lock gives timed work the machine alone.

Review is two passes. On six commits one found 17 of 18 real bugs and the other 15, and together they found all 18.

## The controls are advisory, and they cost quota

A claim identifies sessions and leaves them unauthenticated. The rules keep cooperating sessions apart, and nothing technical stops one that breaks them.

Coordination is paid for in tokens. The orchestrator, a session that starts and paces the workers, estimates a handoff at about 1.3 million tokens of cached reads.

Of the 346 section files, 158 record a criterion that failed or was not met, and they stay recorded as failed. The search all this produced works in the simulator. The real Rover's results are still being gathered.

The full story is in the article [AI coding agents: The rules that keep parallel Claude Code sessions apart](../../articles/ai-coding-agents-built-by-parallel-claude-code-sessions/). It adds each collision and its rule, the review numbers, the locks, the memory file's budget and the weekly quota, with notes for practitioners.

## What it led to

The rule behind every number on this site is the pass mark written before the test. [Acceptance criteria: Why we write the pass mark down before the test](../../articles/acceptance-criteria-the-bar-before-the-test/) shows what those written bars caught.

<details class="notes">
<summary>Sources, as recorded</summary>

*This entry draws on several records in the project's repository, so this block lists them, with the numbers each one holds, in place of a single record.*

- The commit, plan-section, test and line counts were taken from the repository itself when this entry was written, as the story says.
- The bug-pass rubric: 18 real bugs; one review found 17 of them, the other 15.
- The repository README: the line counts for the product, the tests and everything.
- The parallel-sessions guide: its numbered rules, and the incidents behind them.
- The archived orientation notes of October 6, November 4 and December 8, 2026: 283 tests on August 29, and the room-label result of 46 of 90 against a 95% bar.
- Plan sections 3.75, 3.93, 3.128 and 3.139: the board lock, the desktop lock and claims.

</details>

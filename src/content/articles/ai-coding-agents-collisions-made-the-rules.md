---
title: "AI coding agents: What happens when several sessions share one robot?"
description: "Several Claude Code sessions built Rover at once. They collided over a plan file, a desktop, a Jetson board and each other's work, and each collision left a rule behind."
date: 2026-12-09
tldr:
  - "From October 2026 several Claude Code sessions wrote Rover's code at the same time, ten of them on November 21, and they kept running into each other over a plan file, each other's work, my desktop and the Jetson board."
  - "By the project's own records, almost every rule the sessions follow today answers one of those collisions, and a tool or a test enforces most of them."
  - "A claim on a piece of work is now a branch on the shared server that only one session can create, and a run whose results depend on timing gets the desktop to itself."
  - "The rules still get things wrong, as on December 2, when four test runs held 13.5 GB together on a desktop with 15 GB of memory and the Claude desktop app was killed."
---

By October 2026 Rover's code was being written by Claude Code sessions, several at the same time. A session is one AI coding agent with its own copy of the code and its own task from a shared written plan.

A session learns about the other sessions only when something tells it. I set the goals and kept the hardware. On November 21 I ran ten sessions in one day.

Think of a shared house. Nobody means to get in anyone's way. However, there is one bathroom and one washing machine.

The chore chart on the fridge and the lock on the bathroom door go up later, each after a particular bad morning.

Rover's rules came the same way. Almost every rule the sessions follow today answers one collision, with a date. A tool or a test enforces most of them, so no session has to remember them.

Everything here comes from the project's own records, the rule book the sessions read and the plan entries for each fix. None of it is a robot result.

## The first collisions were over files

The plan was one long document, about 5,000 lines at the end. Every session added its new piece of work at the same spot at the end.

So every pair of sessions working at once had a merge conflict (two edits to the same lines that git, the version-control tool, cannot combine on its own). The plan was split into one file per piece of work.

The next few came quickly.

- Two sessions gave their new pieces of work the same number on October 6 and 7. Now a number is reserved by creating a branch for it at once, and git refuses a second branch with the same name.
- The same two days, the safety code, the part that can refuse any move, was changed on two branches at the same time. A merge of the text can succeed and still be wrong. Now a session checks which of its files another branch is also changing before it edits one.
- Two copies of ROS (the robotics framework that does mapping and path planning) ran on one network channel and heard each other's messages. 8 of 13 tests failed. Now each piece of work gets its own ports, channel and container.

The later collisions were over things git cannot see, like who was working on what.

## Who was working on what was a guess

On October 12 I asked a session what it could pick up next. It had to guess who was busy from the times of recent commits.

When the claim tool, built in answer to that, first ran, it found two sessions that had been editing in the last few minutes. Neither showed on the shared branch, and one was changing a file the tool's own work also changed. From then on a step had to be claimed before anyone worked on it.

The first claims were files inside the repository's own .git folder, so only sessions on that one machine could see them. Sessions anywhere else, including cloud sessions, were blind to them.

On November 1 two sessions worked the same step. One held a claim only its own machine could see, and the other was working from an old copy of the plan.

The same day, one session giving back its claims also dropped four other sessions' claims. The tool knew a claim's owner only by the Claude program running it, and several sessions shared one.

That day I asked for every claim to go to the shared remote copy at once. A claim is now a branch there, pushed so that it can only be created, never overwritten.

If two sessions race, the server takes exactly one. The other is refused, and it stops and reports.

## In the cloud, every session looked like one machine

Two weeks later the claims broke in a new way. On November 14 every cloud session's container turned out to report the same machine name.

Each cloud session read another's claim as one made on its own machine by a program that had ended. The board listed four claimed steps as free.

The only thing that held was the server's create-only rule. Claims from the cloud now carry each session's own ID.

A claim is advisory. It keeps honest sessions apart, and it does not prove who made it.

## Some work needs the machine to itself

Many of Rover's bars, the results a test needs to pass, are timing numbers, such as how many ticks of the wheel-control loop, which runs 20 times a second, come late. Those numbers mean something only on a machine doing nothing else.

On October 31 one session's test suite, on six parallel workers, ran during another session's live simulator run on my 12-core desktop. During that run the load, a count of the jobs waiting for the processor, read 3.7 to 5.8.

The project's bar is about 4, so the run was over it for about three minutes, with the processor clock at 2.8 to 3.2 GHz instead of about 4.0. The run had to be redone.

I asked that jobs whose results depend on timing get the machine alone, and that other heavy work share it. The answer was one lock with two ways to hold it (a readers-writer lock).

A timed run holds it alone. Test suites, training and builds hold it together. A timed run waiting in line goes before any new shared job, so a stream of test runs cannot keep it waiting forever.

## The Jetson board's lock kept a lock made by hand

The Jetson, the small computer that rides on the robot, got its own lock earlier. On October 22 I told the sessions that others might be using the board and to find a way to have it to themselves when they needed to.

The session that built the lock found another session already holding one it had made up by hand, a lock file and a one-line note of who held it and why. The new tool kept that same file and note, so a lock taken by hand and one taken by the tool still keep each other out.

A hold ends by itself when its session dies, after 90 seconds without a heartbeat (a regular signal from the session that it is alive), or after four hours by default.

## The rules still get things wrong

On December 2 the operating system ran out of memory and killed the Claude desktop app (the system's out-of-memory killer). Four test runs had started that day and together held 13.5 GB. The desktop has 15 GB of memory and 4 GB of swap (disk used as spare memory), and both were full.

The shared lock let any number of shared jobs run at once. I could not reach the desktop from my phone until the next day.

Then I chose at most two test runs at a time, plus a free-memory check. Test runs are now the first thing killed when memory runs out.

Claims can also cover too much. Before November 29 the busiest shared files sat inside so many open steps that sessions claimed steps they had no part in, just to be allowed to push. Now a file inside a step nobody holds only gets a warning.

On December 6 the rule book was 13 numbered rules over 448 lines. Most clauses answer something that really happened. However, a new session has to read a lot of it before its first commit.

## What it led to

The sessions mostly stopped running into each other. When they do, I write down the date and add a rule.

The full set of rules, with the orchestrator that now starts and paces the sessions, is in [AI coding agents: The rules that keep parallel Claude Code sessions apart](../../articles/ai-coding-agents-built-by-parallel-claude-code-sessions/). How the sessions are held to bars set before a test runs is in [Acceptance criteria: Why we set the bar before the test](../../articles/acceptance-criteria-the-bar-before-the-test/).

What each session gets wrong inside its own work is the next question, in [AI coding agents: Why does a risky change get two bug reviews?](../../articles/ai-coding-agents-two-reviewers-more-bugs/).

<aside class="under-hood" aria-label="Under the hood">

<p class="uh-title">Under the hood</p>

For readers who build these systems.

- Claims: a claim is a branch, `claim/<step>`, holding a small orphan commit whose message names the holder. It is pushed with an empty lease (`--force-with-lease=refs/heads/claim/<step>:`), so the push succeeds only if the branch does not exist yet. Giving a claim back deletes the branch with a lease on the commit it pushed.
- Ownership: a claim belongs to the session's id when both sides carry one, else to the Claude process. The November 14 fault was a machine identity built from the host name and the process namespace, which were the same in every cloud container.
- The desktop lock: `flock` on one file, exclusive for timed runs and shared for test suites, training, evaluations and builds. A second gate file, taken by every acquirer and held by a waiting exclusive one, keeps new shared jobs from jumping it, since Linux `flock` lets readers jump a waiting writer.
- Since December 3: two suite slots, a wait until at least 6,144 MB of memory is free, and every test run started with `oom_score_adj` 1000.
- The Jetson lock: a small Python holder on the board keeps an exclusive `flock`. The local side sends a heartbeat every 20 s, and the hold ends when the connection closes, after 90 s without a heartbeat, or at its declared maximum (4 h by default).
- Code on GitHub: the [desktop lock](https://github.com/eldolor/physical-ai-rover/blob/main/tools/desktop_lock.py) and the [plan tool that reserves numbers and claims steps](https://github.com/eldolor/physical-ai-rover/blob/main/tools/plan_section.py).

</aside>

The records behind these numbers are in the notebook entry, [AI coding agents: What happens when several sessions share one robot?](../../notebook/ai-coding-agents-collisions-made-the-rules/).

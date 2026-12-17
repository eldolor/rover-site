---
name: rover-orchestrate
description: "Act as an Orchestrator for the Rover engineering plan from a session that started in this repo. A pointer: the real skill is `orchestrate` in eldolor/physical-ai-rover. Use it only when the user asks for an orchestrator (/rover-orchestrate or /orchestrate) or a predecessor's handoff names one. Never on your own initiative."
---

# Rover orchestrator (pointer)

The orchestrator skill lives in **eldolor/physical-ai-rover**, at
`.claude/skills/orchestrate/SKILL.md` (with `REFERENCE.md` beside it). It
runs that repo's plan board and tools, so it only works inside a clone of
that repo. This file is a pointer, not a copy: it never holds the rules, so
it cannot drift from them.

1. **Find the main repo.** If `/home/user/physical-ai-rover` (or another
   checkout of eldolor/physical-ai-rover) exists, use it. If not, attach it
   with the `add_repo` tool (owner `eldolor`, repo `physical-ai-rover`,
   access `push`) and clone it as that tool says, then call
   `register_repo_root`.
2. **Get `dev`.** In that clone, `git fetch origin dev` and work from
   `origin/dev`, not the branch the session started on.
3. **Follow the real skill.** If `orchestrate` is in your skill list (it is
   once the main repo is registered), invoke it with the user's arguments.
   Otherwise read `.claude/skills/orchestrate/SKILL.md` in the clone and
   follow it as written, with that repo's `CLAUDE.md`.
4. **Keep this repo out of the plan.** Plan sections, claims, workers and
   pushes all happen in the main repo. Make none from this repo, and do not
   edit this repo as part of orchestrating.

Where this file and the main repo's skill disagree, the main repo governs.

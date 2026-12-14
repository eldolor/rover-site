---
title: "Our robot's on-board model said 'wrong bag' every time. Why did the steering ignore it?"
description: "A replay of recorded phone walks: the on-board model cut paid cloud calls to zero and rejected a look-alike bag 18 of 18 times, yet the steering logic still pointed at it on every frame."
date: 2026-12-09
tags: [perception, cloud-models, replay, decision]
draft: false
---

In October 2026 the robot's search had a new member. Until then, whenever the robot was unsure whether its camera was looking at the thing it had been sent to find, it asked a large AI model in the cloud, and paid for every question. Now a small model running on the robot's own computer could answer the same question for free. We wanted to know whether the free answers would cut the bill, and whether they would be right.

They did both. Then the same test showed something that surprised me. A passenger says, "That's the wrong turn." The driver hears it, agrees, and turns in anyway, because different people listen and steer and nobody passed the message on. Our robot's software did exactly that, in replay.

The on-board model recognized a look-alike bag as the wrong one every time it was asked. However, nothing connected its "no" to the steering. The steering kept pointing at the bag until we wrote a rule that remembers the answer. Every number here comes from replays of four recorded phone walks. The first replay, with the models running on the Jetson (the robot's on-board computer), measured the answers. The later ones re-played those recorded answers through the new rule. The real Rover played no part.

## Three layers decide, and only the cheapest one steered

The robot looks for its target in three layers, each slower and smarter than the one before.

1. Spot. A small detector and a matcher check every camera frame for anything that might be the target, in a median of 124 milliseconds a frame on the Jetson when replayed on its own. The matcher scores how well each object fits the words "red backpack".
2. Ask locally. A small vision-language model (an AI that reads a picture and answers a question about it in words) answers "is this it?" for free, in about 1.1 seconds for a "no" and 2.2 seconds for a "yes".
3. Ask the cloud. A large model in the cloud is asked only when the local model cannot tell, or is down. Each question costs money.

The steering came from the first layer. When the spotter saw a likely target, it pointed the robot at it. The smarter layers could add their opinion. However, they had no way to take the wheel back.

## The replay cut paid calls to zero, and got the answers right

The four walks were filmed by a phone pushed on a small wheeled rig at floor height, where the robot's camera would sit. Two walks approached the real red bag. Two approached a taupe bag that the matcher kept scoring as a red backpack. On the original walks the local model was switched off, so every question went to the cloud.

A replay sends the same recorded frames, in order, through the full decision software, here with the local model switched on. The goals were written down before it ran. The table shows what the replay counted.

| Measure | Result |
|---|---|
| Paid cloud calls | 0 on all four walks (originally 11, 12, 9, 10) |
| Look-alike bag: local "no" | 18 of 18 |
| Real red bag: local "yes" | 16 of 19 |
| Steered at the look-alike after "no" | 54 of 54 frames |

The local model was never unsure, so it never handed a question up to the cloud. On the taupe bag every answer was a firm no, even on frames where the matcher was almost certain it had found a red backpack. Its three "no" answers on the real bag came from two kinds of frame. In some the bag was far away and small. Others were close-ups that showed only fabric.

## Knowing fell short, on 54 of 54 frames

The last row is the surprise. After the local model's first "no" about the taupe bag, the steering pointed the robot toward it on all 54 later frames where the spotter saw it. On the second taupe walk the count was 74 of 74.

The "no" was counted, and it canceled a forward move being held from earlier. However, the spotter's own steering still pointed at any detection. No rule said "stop chasing a thing you have been told is wrong". A setting could never fix that. It needed a rule.

## Remembering the "no", and a blind spot that kept erasing it

So we wrote that rule, with its test first. After the first local "no" about the bag, zero frames should steer at it.

Under the rule, a "no" about an object is remembered, and the robot stops steering at it and goes back to searching. The memory ends when the object has probably changed. On the robot, that means it has moved half a meter or turned 30 degrees. A phone walk has no wheel counts, so there it means the object was out of sight for three frames, or 20 seconds passed.

The first version fell short. The robot still steered at the taupe bag on 14 frames, against a goal of zero. The cause was a blind spot. Very close up, the bag filled the picture and the detector stopped recognizing it, for 32 frames on one walk. Three frames without the bag counted as "out of sight", so the memory was wiped while the bag was still right in front of the phone. When the detector found it again, the steering pointed at it for about two frames before the next "no" arrived. That happened seven times.

The fix was a probation. An object whose "no" was wiped by losing sight of it, or by time, stays off the steering until some layer says "yes". With that, the count fell to zero.

| Version | Steers at the look-alike |
|---|---|
| No memory | 53 |
| Remember the "no" | 14 |
| Plus probation | 0 (goal 0) |

This replay counted the frames slightly differently from the first one, so the starting figure is 53 instead of 54.

## What the replay shows, and what waits for the Rover

A replay tests answers. Driving waits for a live run. The frames were filmed under the old decisions, so the camera's path cannot change with the new ones. This is called open loop. It proves the robot would stop steering at the bag on those frames. It cannot show the robot turning away from the bag and searching somewhere else. Only a live run can, and that check on the real Rover is still to come.

Some goals were missed and stay missed.

- Cloud only (1 goal missed). With the local model off, the cloud was still asked 10 times on one walk, against a goal of 4. Each time the bag's memory was wiped, the question was paid for again.
- The real bag (1 goal missed). On a red-bag walk, one far-away "no" was passed to the test's scripted stand-in for the cloud, which had been written to say "not visible" for the taupe walk, so the real bag was masked for one frame. With the stand-in saying "visible", no frame was masked. The goal stays recorded as failed, as written.
- No arrival (not tested). Phone walks have no lidar (a spinning laser that measures distance), so the rule for declaring "found" never ran.

## What it led to

The memory rule was merged in late October 2026 and is on by default. In the same days, the layers were redrawn as behavior trees (a robot's logic drawn as a tree of small, named steps), with the memory rule kept outside them as a fixed rule. The same replay also started the wider question of which of these rules could be learned instead of written by hand, surveyed in [When should the robot pay to ask a cloud model?](../learning-when-to-ask/). Part of that plan was to train the on-board model by copying a larger one. In November two larger open models were measured as possible teachers. Both missed their goals, so we used neither. The open question is one only the robot can answer. Shown a look-alike in a real room, does it turn away and keep searching?

<details class="notes">
<summary>Full technical notes, as recorded</summary>

*Plan section 3.91, "Tier answers over time", October 2026: the criteria, the first replay, the memory rule and its fixes. Walk ids held the time each walk was recorded; here they keep only the date, or read as walk numbers in time order.*

* **B6c, local answers vs cloud calls per walk** (recorded for each walk:
  local answers by kind, unable answers, cloud calls recorded and "would
  have asked"). Bar: in each walk the replay's cloud calls are **at most
  half** the live walk's dispatched calls (11 / 10 / 9 / 12).
* **B6d, the taupe loop's paid calls drop.** `walk 1` and `walk 4`: **at
  most 4 cloud calls each** (criterion 7's bar; live 11 and 12).
* Recorded, no bar: FORWARD -> REVERSE reversals in the replay's actions
  against the live rows'; the VLM's p90 per question; `MemAvailable`'s
  minimum during the run (the user's floor 0.5 GB).

**B6 results (2026-10-21; `replay_tiers.py` at `ae48aabd`,
`B6-replay-<walk>.json`).** On the Jetson at 15 W, the stack idle in
teleop mode (restarted first to drop the brain's 2 GB of held models),
`picar-local-vlm` (VE) started for the run and stopped after; two passes,
identical answers on every frame. **No Bedrock call was made.**

| Walk | Bag | Frames | Local answers | On DETECTED frames | Cloud calls (live) | VLM p50 / p90 | `MemAvailable` min |
|---|---|---|---|---|---|---|---|
| `walk 1` | taupe | 96 | 50 no | 9 no | **0** (11) | 1.12 / 1.14 s | 756 MB |
| `walk 4` | taupe | 121 | 55 no | 9 no | **0** (12) | 1.10 / 1.12 s | 707 MB |
| `walk 3` | red | 89 | 20 yes, 13 no | 7 yes, 2 no | **0** (9) | 2.16 / 2.19 s | 737 MB |
| `walk 2` | red | 113 | 36 yes, 4 no | 9 yes, 1 no | **0** (10) | 2.19 / 2.26 s | 685 MB |

* **B6a met.** B4's 7 taupe frames: **7 of 7 `no`** (scores 0.0002-0.0008);
  on the two taupe walks' DETECTED frames **18 of 18 `no`**. Every answer
  in both walks is a `no` under 0.002: Qwen rejects the taupe bag on every
  frame where CLIP passes it at P 0.89-1.0.
* **B6b met.** B4's 5 red frames: **1 `no`** (bar at most 1); on the red
  walks' DETECTED frames **3 of 19 `no`, 16%** (bar 20%). By eye the `no`s
  are of two kinds: the far view (seq 19, and seq 3 out of perception's
  sight: the bag small inside the push-up stands, a **wrong** `no`, where the
  cloud said "centered but still distant"), and fabric-only frames at about
  0.3 m (walk 3 #237, #249; walk 2 #256: no bag shape in view, a fair "cannot
  tell"). Yes answers carry a box and take 2.2 s; a `no` takes 1.1 s.
* **B6c met:** 0 cloud calls on every walk (bar at most half of 11 / 10 / 9
  / 12). Qwen was never unable (every score under 0.1 or over 0.5; the one
  in between, 0.549, is a yes), so `tier_local_max_unable` never handed a
  question up. **B6d met:** the taupe walks' paid calls 11 and 12 -> 0.
* **Memory:** lowest `MemAvailable` 685 MB with VE, perception and the idle
  stack (floor 0.5 GB).
* **What the local `no` does not do (C's job).** The answer is counted and
  drops a held FORWARD, but perception's own steer still drives at a
  detection: after Qwen's first `no`, the policy steered toward the taupe
  bag on **54 of 54** and **74 of 74** later DETECTED frames. The replay's
  FORWARD -> REVERSE reversals are 0 (live 8 and 6) only because no cloud
  REVERSE was ever held; the wrong bag is still approached.
* **And the cloud is never asked to check a local `no`.** On these walks a
  decided `no` is final, so the far-view false `no` (seq 3, 19) would never
  reach the cloud; perception's steer carried the approach anyway.
* **Open loop:** the frames were taken under the live (cloud-led)
  decisions and cannot change with the replay's; the actions say what the
  policy would have chosen on those frames, not where the phone would have
  gone. Phone walks have no lidar, so arrival never ran.

**Proposed for C (2026-10-21, from B6; not yet approved by the user).**

1. **A `no` about a candidate is remembered and acted on.** A decided local
   `no` (or a cloud "not visible") on a DETECTED candidate stops
   perception's steer toward it and returns the robot to searching, and the
   candidate is not asked about again, until it changes: on the Rover, the
   body moved 0.5 m or turned 30 degrees; on a phone (no odometry), the
   candidate was lost for 3 frames and found again, or 20 s passed.
   (Criteria 6 and 7.)
2. **A `no` counts only where Qwen can tell.** A `no` when perception's box
   is under 15% of the frame (the far view: B5's 1.0 m hold is 11%; B6's
   false `no` at seq 19) or over 95% (fabric only, about 0.3 m) is "cannot
   tell": not remembered, asked again when the box changes. The taupe
   sightings sit between (box median 85%, p10 56%, B3), so they are
   remembered.
3. **The cloud is the fallback**, as 3.80 orders it: after
   `tier_local_max_unable` (2) unable answers or with the local VLM absent,
   and newly, once per candidate when perception keeps passing it at
   P >= 0.95 after a "cannot tell" `no` -- the far-view case, where Qwen was
   wrong and the cloud right. Its answer is remembered as rule 1 says.
4. **Arrival is unchanged** (the lidar, then the local check, then the
   cloud; 3.80.O). *Amended 2026-10-24 (amendment 5, the user): once the
   cloud has answered about the candidate in view, the identity check is
   the cloud's alone.*
5. **Checked by** criteria 6-9 on the replay, plus: on the red walks' replay
   the approach is kept (no turn away from the red bag on a DETECTED frame
   after a yes), and the cloud calls per walk stay at most 4.

**Discussed with the user after B6 (2026-10-22).** These rules are written
by hand. Ways to learn or tune them are surveyed in
`docs/evaluations/LEARNING-APPROACHES-2026-10-22.md` (none built; each
would be its own section). A photoreal simulator for that was costed and
parked by the user, with no spend.

**Found on the way, open.** Perception took a median **124 ms** a frame
replayed alone and **413 ms** live (p90 440) on the same board and frames:
3.3x slower inside the running stack. 3.80.P measured a p90 of 171 ms at
pace 1. Not 3.91's question; recorded for 3.90's B and C, whose rates rest
on it.

**C's rules, approved by the user (2026-10-23): "Proposal + 3.92".** Rules
1, 2, 4 and 5 as proposed above, with their numbers. Rule 3 as 3.92 reads
it: the cloud is asked once per candidate when the tiers disagree --
perception passing it at P >= 0.95 after a local `no` that could not count
(box out of range) -- beside the existing unable / absent fallback. Built
behind `tier_remember_no` (on) and `tier_disagree_p` (0.95; 0 = never).
"Lost for 3 frames" counts `absent` frames only (a frame with no picture is
not a look away); a candidate run is a run of detections broken by 3 of
them. While a no is remembered a frame showing the candidate asks nothing
and counts toward no question (cold search, staleness); the held goal or the
scan drives, and the spin guard counts it as a frame without the target.

**Amendment 2 (2026-10-23, written before the replay): criteria 6-7 on the
recorded walks, offline, on the laptop (free).** The board is not reachable
from this laptop yet (ssh not set up), so the replay runs on the records B
already made, through the real `TieredVision` built by
`control/brain_server.py`'s `_tiered_vision_fn` from the default config
(`tier_async_cloud` off, as B6), with three stand-ins:

* **Perception** is the B3 / B5 record of the frame (Jetson, YOLOE + CLIP):
  status, best P, bearing and box share, rebuilt as a `Perception`. Every
  decided frame has one (96 / 96, 113 / 113).
* **The local VLM** is B6's recorded answer about that frame (VE on the
  Jetson). A frame B6 did not ask about gets the answer of the nearest asked
  frame in the walk (by robot seq), counted as `borrowed`. On the taupe walk
  every one of B6's 50 answers is a `no` under 0.002, so a borrowed answer
  there is a `no` either way.
* **The cloud** answers as criterion 6 says this walk's cloud did: not
  visible, action REVERSE (`to_scene`), on every call.

Arms, each with C on and C off (`tier_remember_no: false`,
`tier_disagree_p: 0`): **cloud only** (no local tier: criterion 6-7's own
setting) and **local first** (VE, as 3.80 orders it). Walks: `walk 1`
(taupe; criteria 6-7) and `walk 2` (red; rule 5). Open loop, as B6: the
frames do not change with the replay's actions. Bars:

* **C6 (criterion 6):** `walk 1`, both arms, C on: **at most 1 FORWARD ->
  REVERSE reversal** (the walk is one approach; live about 9).
* **C7 (criterion 7):** `walk 1`, both arms, C on: **at most 4 cloud calls**
  (live 11).
* **C5a (rule 5):** `walk 2`, local first, C on: **0 DETECTED frames after a
  local yes on which the policy does not steer at the bag** (no turn away
  from it), and at most 4 cloud calls.
* **C5b (B6's open finding):** `walk 1`, local first, C on: **0 frames
  steered at the taupe bag after the first local `no`** (B6: 54 of 54).
* Recorded, no bar: C off's numbers beside C on's; how each no was released;
  the borrowed answers.

The board replay (B6's harness, real models) and criterion 8's sweeps
follow; criterion 9 is the user's walk.

**C results, amendment 2 (2026-10-23; `replay_fusion.py`,
`C-replay-<walk>.json`; no model, no call).** The harness is faithful where
it can be checked: with C off its local-first arm reproduces B6's replay
exactly (50 / 50 local answers on `walk 1`, 40 / 40 on `walk 2`, 0
reversals, 0 borrowed answers).

| Bar | Walk, arm | C on | C off | |
|---|---|---|---|---|
| C6, at most 1 reversal | `walk 1`, cloud only | 7 | 16 | **FAILED** |
| C6, at most 1 reversal | `walk 1`, local first | 4 | 0 | **FAILED** |
| C7, at most 4 cloud calls | `walk 1`, cloud only | 11 | 16 | **FAILED** |
| C7, at most 4 cloud calls | `walk 1`, local first | 2 | 0 | met |
| C5b, 0 steers at the taupe bag after the first local no | `walk 1`, local first | 14 | 53 | **FAILED** |
| C5a, 0 frames masked after a yes; at most 4 calls | `walk 2`, local first | 0; 0 | 0; 0 | met |

* **Why: "lost for 3 frames and found again" releases the same bag.** Both
  taupe arms released 7 times on it, every one on loss: B3's close-range
  blind spot (32 frames with no box) loses the bag for 3 or more frames
  while it is still in front of the phone. Each re-found bag is steered at
  on about 2 frames (the run's confirmation, then the question in flight)
  before the new no lands; against the cloud's held REVERSE each is a
  reversal. In the local-first arm the REVERSE is the disagreement
  question's answer (2 calls: the 2 cannot-tell nos), so C on reverses
  where C off, which never asks the cloud, does not.
* **C7's cloud-only calls are the re-asks:** `candidate_sighting` 8 (the
  first and 7 after a release), `cold_search` 2, `mission_start` 1.
  Staleness, 5 with C off, is gone.

**Exploratory, after the bars (not verdicts; same harness, the code patched
in the script only):**

| Variant | `walk 1` cloud only: reversals / calls | local first: reversals / calls / C5b | `walk 2` local first: C5a / calls |
|---|---|---|---|
| as built (lost 3) | 7 / 11 | 4 / 2 / 14 | 0 / 0 |
| lost 6 | 3 / 9 | 2 / 1 / 6 | 0 / 0 |
| lost 10 | 2 / 8 | 1 / 1 / 4 | 0 / 0 |
| no loss release (20 s only) | 2 / 8 | 1 / 1 / 4 | 0 / 0 |
| **probation**: a released candidate is not steered at until a yes | **0** / 11 | **1** / 2 / **0** | 0 / 0 |

Probation meets C6 on both arms and C5b, and leaves the red walk as it
was; no variant meets C7 on the cloud-only arm, whose re-asks after each
release are paid. Not committed to `dev`.

**Amendment 3 (the user, 2026-10-23, written before the run): probation.**
The approved rules stay, and one is added: a candidate whose no was
released by **loss or time** (`lost`, `timeout`) is not steered at until a
question about it comes back yes (a local yes, or a cloud claim). The
question itself is asked as before (the candidate edge is armed again at the
release). A release by moving or turning (odometry) or by a yes sets no
probation. With the cloud call cap spent and no local tier no question can
ever clear it, so probation ends there. Measured with amendment 2's harness,
arms and bars unchanged (C6, C7, C5a, C5b), plus the suite and criterion 8.
Expected from the exploratory row: C6 and C5b met, C7 met with the local tier
first and still failed on the cloud-only arm (11), which is recorded, not
re-scoped.

**Review (2026-10-23): `/code-review` and the Thermos bug pass, both on the
whole change; no high-severity bug.** Fixed, each red first in
`tests/test_tier_remember_no.py`: a yes armed the candidate edge again (a
second, paid without a local tier, call about it); a countable no left an
earlier disagreement open; a mission reset kept the disagreement state; the
20 s hold could time a wall stamp against the monotonic clock; on a phone a
no landing late about a run already lost was remembered and released at once
into probation over what was in view (now not remembered); a crop just under
the gate counted as a lost frame (three released the no) and YOLOE + CLIP's
candidate rung still steered at it under a held no (both found by the
Thermos pass only, checked against the code); `tier_remember_no: false` left
the disagreement question on (now off with it, so off is `dev`'s behavior);
in sync mode the frame a no landed on still steered at the candidate; the
yes path duplicated (`_on_yes`); `box_share` read twice. Kept by design and
recorded: a held no does not stop arrival's own rule (rule 4).

**Amendment 4 (the user, 2026-10-23, from the review; narrowed 2026-10-24
after its run).** Probation ends on a yes, or on a local no about a box
**under** 15% of the frame (the far view: rule 2 does not remember it, and a
real target seen far away would otherwise never be steered at). As first
chosen -- any decided answer -- the fabric-only nos (box 98%) also ended it,
and the taupe replay steered at the bag again: local first 2 reversals (bar
1), 2 steers (bar 0). The user chose the far view only. **Not adopted** (the
user, 2026-10-23), recorded as open: the 20 s hold for a body with odometry
(a robot that cannot move while facing a refused candidate asks nothing),
and a limit on disagreement calls across releases (one per candidate run,
not per object).

**C results, before review round 2 (2026-10-24, `replay_fusion.py`,
`C-replay-<walk>.json`).**

| Bar | Walk, arm | C on | C off | |
|---|---|---|---|---|
| C6, at most 1 reversal | `walk 1`, cloud only | **0** | 16 | met |
| C6, at most 1 reversal | `walk 1`, local first | **1** | 0 | met |
| C7, at most 4 cloud calls | `walk 1`, cloud only | 10 | 16 | **FAILED** |
| C7, at most 4 cloud calls | `walk 1`, local first | 2 | 0 | met |
| C5b, 0 steers at the taupe bag after the first local no | `walk 1`, local first | **0** | 53 | met |
| C5a, 0 frames masked after a yes; at most 4 calls | `walk 2`, local first | 0; 0 | 0; 0 | met |

The steer count now includes the uncertain-candidate rung (the Thermos
pass).

**Review round 2 (2026-10-24): `/code-review` and the Thermos pass, both on
the whole change; no high-severity bug.** Fixed, each red first in
`tests/test_tier_remember_no.py` (12 tests, all red on the code before):
* a no landing while its run was being lost (3 absent frames, no new
  detection yet) or, on a body with odometry, after its run ended was still
  remembered, masking whatever was in view next (now refused on both bodies);
* **probation covers the candidate run it began in only (the user,
  2026-10-24, of two options):** lost again with no answer, it ends -- it
  could outlive its object and, with the local VLM killed and the cap spent
  or the cloud failing non-fatally, never end, so the real target was never
  steered at. It also ends when the local tier is absent and the cap spent;
* with odometry a no is measured from where the body was when it LANDED: an
  approach during an async call released it at once and asked again;
* a /navigate reply the service could not parse (its empty schema, "not
  visible" by default) was remembered as the cloud's no (`to_scene` now marks
  it `unparsed`);
* the disagreement question's cloud failures reached B3.2's budget, so an
  offline local-first mission could end `failed` where `dev` searched on (now
  counted as cloud errors, sync and async);
* a no landing at the top of a tick was held from the previous frame's stamp;
* masked frames voted under "Combine frames", so the frame a no was released
  on fired the candidate question alone;
* with `tier_remember_no: false` a far no still counted `cannot_tell`;
* the rejection state is under one lock (the runner's abandoned
  `wait_inflight()` thread can apply an answer during a tick; no test, a race);
* the knobs are now on `/health` and in each mission's metrics row;
* the harness counted probation frames as masked, and began C5b's count at
  the first no landing on a DETECTED frame, not at the first local no as the
  criterion is written. Both counts are recorded below.

**Review round 3 (2026-10-24), both reviewers on round 2's fixes; no
high-severity bug.** Fixed, red first: a `timeout` release while the bag was
already out of view put the run that was ending on probation, so it ended the
moment the bag came back and the robot steered at it (now the next run's,
medium); a disagreement call the runner had already charged at arrival was
counted a second time in `cloud_errors`; the probation readout stayed true
until the next detection after its run was lost (behavior unchanged); the
reset and every probation write under the lock. Recorded, not fixed: a
disagreement call that HANGS into the arrival is charged by B3.2's wait, as
any call in flight is (only on a network that black-holes connections; 3.49's
offline mode refuses them); an answer already past `_apply_local`'s epoch
check when the mission resets can still write the rejection on the closed
policy (each mission builds a new one).

**C results after review rounds 2-3 (2026-10-24; superseded by amendment
5's below).**

| Bar | Walk, arm | C on | C off | |
|---|---|---|---|---|
| C6, at most 1 reversal | `walk 1`, cloud only | **0** | 16 | met |
| C6, at most 1 reversal | `walk 1`, local first | **1** | 0 | met |
| C7, at most 4 cloud calls | `walk 1`, cloud only | 10 | 16 | **FAILED** |
| C7, at most 4 cloud calls | `walk 1`, local first | 2 | 0 | met |
| C5b, 0 steers at the taupe bag after the first local no (as written: any local no) | `walk 1`, local first | 1 | 55 | **FAILED** |
| C5b, the narrower count (after the first no about a DETECTED frame) | `walk 1`, local first | 0 | -- | recorded |
| C5a, 0 frames masked after a yes; at most 4 calls | `walk 2`, local first | 0; 0 | 0; 0 | met |

No decision changed against the round-1 code on these replays: 0 frames
differ in action, cloud or local calls on any of the eight arms, after round
2 and again after round 3. C5b's one steer is the
counting: seq 286, the first frame perception ever detects the bag, before
any question about it; the "first local no" (seq 273) was a cold-search no
about a frame where perception saw nothing. Remembering a no cannot prevent
that steer, since no question about the bag had been asked yet. Recorded as failed as
written; the user's reading (amendment 5) follows.
 C7's cloud-only calls: the first candidate question and one after
each of 6 releases by loss, 2 cold searches, the start. The local-first
arm's 2 calls are the disagreement question (two far nos at P >= 0.95); its
one reversal is a spin-guard FORWARD (seq 400) followed by the first
disagreement answer's REVERSE (seq 424).

**Amendment 5 (the user, 2026-10-24): the tiers' order.** "Each next tier
in the tiered perception has a higher order of intelligence: YOLOE + CLIP <
local VLM < cloud VLM. Use this as the guiding principle", and "only the
local safety can override". Read into 3.91.C:
* **A lower tier never undoes a higher tier's answer about a candidate.**
  Two places did, both checked by direct test before the change: a local
  yes lifted the cloud's no (and its box steered), and a local no masked a
  candidate the cloud had said yes about. Now only a cloud yes lifts the
  cloud's no or its probation; a local yes there is a disagreement and asks
  the cloud; a cloud yes stands against a local no about that run.
* **Option (a), the user's choice of two:** a local no the VLM cannot vouch
  for (box outside `no_box_range`) asks the cloud once a candidate run at
  any P, not only at P >= 0.95 (`tier_disagree_p` removed; perception steers
  until the cloud answers). Option (b) kept perception deciding below 0.95.
* **Kept outside the behavior trees** (the user): a hard rule beside
  safety and "found needs the cloud" (`HARD_RULES`), not a node a tuned tree
  could reorder; the trees' nodes read its state.
* **C5b's reading:** a lower tier acting before any higher tier has spoken
  about the object is no conflict, so "the first local no" is the first no
  about the bag: the narrower count is C5b's bar. Written down here, after
  the as-written count was seen (1); the as-written count stays recorded.

**Review round 4 (2026-10-24), both reviewers on amendment 5.** Fixed, red
first:
* **the arrival (high): the user's choice of two, 2026-10-24.** The arrival
  asked Qwen first whatever the cloud had said, so Qwen's yes ended `found`
  on a candidate the cloud refused, and its no refused one the cloud
  confirmed. Now once the cloud has answered about the candidate in view (a
  yes about this run, a no it holds, or its probation) the identity check is
  the cloud's alone (`cloud_spoke()`, 3.80.O's cloud-only path); offline such
  an arrival ends `arrived_unconfirmed`. Rule 4 amended above;
* **explore (Thermos, medium)** read perception directly, so it sighted and
  closed in on a refused candidate; every scene now says
  `candidate_refused`, and explore treats it as no detection;
* a local yes on the cloud's probation in a run whose disagreement question
  was spent was never asked about (the question is now once per run and
  release);
* an older cloud yes about a run outlived the cloud's later no about it;
* a late local yes escalated the current run, not the one it was about.
Tried and reverted on the replays' data, recorded:
* not asking the cloud when a cannot-tell local no agrees with the cloud's
  probation saved one call, but the renewed cloud no is what is held through
  the bag's next loss: without it the taupe replay steered at the re-found
  bag (2 reversals, C6 failed; C5b 1);
* letting an outranked local yes steer by its box when perception saw
  nothing: the red replay (its stub cloud wrong about the real bag) reversed
  3 times, and nothing says that box is not the refused object.
Recorded, not fixed: option (a) is once per run and release, not per object
(a far object flickering on a phone: 3 cloud calls where `dev` made 0); with
odometry a held cloud no blocks Qwen's box until the body moves 0.5 m or
turns 30 deg.

**C results, final (2026-10-24, the branch head after amendment 5 and
review round 4, `C-replay-<walk>.json`).**

| Bar | Walk, arm | C on | C off | |
|---|---|---|---|---|
| C6, at most 1 reversal | `walk 1`, cloud only | **0** | 16 | met |
| C6, at most 1 reversal | `walk 1`, local first | **1** | 0 | met |
| C7, at most 4 cloud calls | `walk 1`, cloud only | 10 | 16 | **FAILED** |
| C7, at most 4 cloud calls | `walk 1`, local first | 2 | 0 | met |
| C5b, 0 steers after the first local no about the bag (amendment 5) | `walk 1`, local first | **0** | 53 | met |
| C5b as first written (after any local no) | `walk 1`, local first | 1 | 55 | recorded |
| C5a, 0 frames masked after a yes; at most 4 calls | `walk 2`, local first, the stub cloud ("not visible") | 1; 1 | 0; 0 | **FAILED** |
| C5a, recorded: the cloud saying visible | `walk 2`, local first | 0; 1 | -- | recorded |

C5a fails on its own stub: under option (a) Qwen's far no about the real red
bag (seq 256, box under 15%) now goes to the cloud, and the stub cloud --
criterion 6's, written for the taupe walk, when this arm never called the
cloud -- answers "not visible" about the real target, so it is remembered
and frame 258 is masked after the earlier yes. The walk recorded no cloud
answer for those frames; its cloud then (GPT-6 Astra) had 100% recall on
3.80.Q's frames. With the cloud saying visible: 0 masked, 1 call, 0
reversals. Recorded as failed as written; a stub per walk would be an
amendment, for the user. Against the round-1 code, 0 frames differ in
action, cloud or local calls on seven of the eight arms; the eighth is this
one (12 frames, from seq 257: the cloud's answer, then the held REVERSE).

*Other sources, for numbers in the story that this record does not hold:*

- The project's orientation notes of November 4, 2026: the memory rule merged on October 26, 2026, on by default.
- Plan section 3.94: the layers redrawn as behavior trees, October 22, 2026.
- Plan section 3.214, the teacher probe: the November teacher models.

</details>

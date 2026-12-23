---
title: "Path planning: Can a vision model tell the robot which way to turn?"
description: "Small models on the robot and large ones in the cloud, asked the same steering question on the same frames. Turning toward a visible target is solved; knowing where to search is not."
date: 2026-10-20
tldr:
  - "In October 2026 I asked small vision models on the Jetson and large ones in the cloud the same steering question, on 60 recorded phone frames with the target in view and 42 simulator frames without it."
  - "With the target in view, a gate of two small models on the Jetson turned the right way on 53 of 60, against a bar of 48 set beforehand."
  - "The gate did not fit in the Jetson's memory beside the model that checks identity at arrival, and it fell to 48 of 60 on frames shrunk toward the robot camera's size, failing its bar, so we set the gate aside until frames from the Rover's own camera decide it."
  - "With the target out of view, every model scored below always guessing the most common direction, so the map decides where to search, and no model drove the real Rover in this test."
---

In October 2026, with the parts wired together, the robot could map a house and drive to any spot the brain picked. The brain still had to pick. Looking at one camera frame, which way should the robot turn?

There were two versions of that question. If the target is in the frame, turn toward it. If it is out of the frame, which way should the robot go to find it?

Think of looking for your keys in a friend's house. If they are on the table in front of you, you walk to them. If they are out of sight, staring down the hallway tells you nothing, and only knowing the house helps.

Vision models, AI models that read pictures and answer questions about them, looked like the obvious tool. We had small ones that run on the robot's own Jetson computer, for free and without a network. We also had large ones in the cloud that cost money per question and take seconds to reply.

I asked them all the same steering question, on the same frames, and scored the answers against labels written down before any model ran. The in-view frames are photos from walks recorded with a phone, and the out-of-view frames come from the simulator. No model drove the real Rover.

The answer came in two halves. Turning toward a target the camera can see is solved. The best combination on the Jetson was right 53 times out of 60.

Knowing where to search when the target is out of sight is unsolved, by every model on the robot and in the cloud. That answer has to come from the map.

https://youtu.be/8pDU4pznq0Y

## The test: 60 frames with the target, 42 without

The frames with the target in view were 60 real photos, drawn at random from walks recorded with a phone. I labeled each one before any model ran, by which third of the frame held the target. Left third means turn left, center third means go forward, right third means turn right.

The bar, set beforehand, was 80%, or 48 of 60. A model that gave no answer counted as wrong. These were scored on a desk.

The frames without the target were 42 pictures from the simulator, two in each of 21 simulated houses. There, the right answer was the direction of the first meter of the shortest route to the hidden target. Always guessing the most common direction would score 43%, so the bar was 58%.

There was also a mirror test. We asked again with the frame flipped left to right. A model that is really looking swaps left and right, and one that is guessing keeps its answer.

## Asked "left, right or forward?", the small model always said forward

The first local model was Qwen2.5-VL-3B, a small vision-language model running on the Jetson. Asked "left, right or forward?", it said forward on all 142 frames, in two different builds of the engine.

Four more small models were tried later. All four also said forward on every frame. They could tell which side the target was on, faintly, in the odds they gave each word. However, that trace never outweighed "forward".

A different question worked much better. Asked "is the target here, and where?", Qwen drew a box around it, and the box pointed the right way on 90% of the frames where it answered.

The best single local tier was outside the language models. It was YOLOE plus CLIP, a fast object finder whose crops are then matched against the words for the target.

On a laptop CPU, with the same models the board uses, it steered right on 45 of 60, and on 92% of the frames where it answered. On the Jetson it scored 44.

Both fell short of the bar alone, because both sometimes stayed silent. On the frames where the target sat clearly inside one third, every box that answered was right. Their misses were silence.

## The cloud models were better at looking than at deciding

The cloud models had the same test. Opus 4.5, the model the project used in the cloud, read the target's direction right on 46 of 60, and its chosen move on 42.

Opus 5.5 was right every time it named a direction. On 11 frames, though, it said the target was out of view. GPT-6 Astra did best of the cloud models, with 56 of 60, and Opus 5.5's 49 also cleared the bar.

In this design the cloud has a different job from steering. Its job is the final check before the robot reports it found something ("is this really the target?").

On that question Astra said yes too readily. On 299 labeled real frames it was right on 56.1% of its yeses (its precision), against Opus 4.5's 67.9%, with a bar of 77.9%. Fifty-seven of its 58 false yeses were the same mistake, a teal bin taken for a blue bottle, so Opus 4.5 kept the job.

Florence-2, another small model, steered best on the Jetson, and the gate combines it with YOLOE plus CLIP (both explained below). The numbers below count the frames, out of 60 with the target in view, where each model or combination pointed the right way.

| With the target in view | Right of 60 |
|---|---:|
| Qwen, asked "left, right or forward?" | 28 |
| Qwen's box | 42 |
| YOLOE + CLIP (laptop CPU) | 45 |
| Opus 4.5, target direction | 46 |
| Opus 5.5, target direction | 49 |
| Florence-2 alone | 56 |
| GPT-6 Astra, target direction | 56 |
| Gate: YOLOE + CLIP, then Florence-2 | 53 |

Qwen's 28 "right" answers to the direction question are simply the frames where forward happened to be correct. It never once chose a side.

## On the Jetson, a gate of two models reached the bar, and then ran out of memory

One more small model, Florence-2-base, steered better than any other on the Jetson, with 56 of 60 in under a second. However, it drew a box on every frame, including all 40 real frames that had no target in them. I could not trust its boxes alone.

So we built a gate. YOLOE plus CLIP runs on every frame, and if it sees the target, its own box steers. If it saw the target in one of the last three frames but has lost it now, Florence-2 is asked.

On the Jetson, the gate was right on 53 of 60 and gave a steer on only 2 of the 40 real frames without the target (a false alarm). On the frames where Florence-2 was asked, nine answers in ten came within 0.81 s (the p90). All three met the bars set beforehand, for right answers, for false alarms and for speed.

Then came the memory test. Qwen's shrunk build is the model that checks identity at arrival, on the Jetson. With Qwen and Florence-2 both loaded, adding YOLOE plus CLIP left 25 MB free, and the system killed Florence-2 on its first request (it ran out of memory).

The Jetson can hold one or the other. Qwen checks identity but steers less well. Florence-2 behind the gate steers better but sends every identity check to the paid cloud.

A second problem showed up when the photos were shrunk toward the size the robot's own camera produces.

At 640 pixels wide the gate dropped to 48 of 60, five below its score on the full-size photos, where its bar allowed three. YOLOE plus CLIP spotted the target less often, so the gate opened less often. We set the gate aside until frames from the Rover's own camera decide it.

The test also caught a bug. The robot's client for Qwen had assumed the wrong image size, so on large phone frames every box landed at 0.65 of its true position. It was fixed and pinned by a test, and the scores above use the corrected boxes.

## Out of sight, every model guesses

The second half of the test was the one that mattered for a search. With the target hidden, every model scored below simply guessing the most common direction. The numbers below count right answers out of the 42 simulator frames.

| Target out of view | Right of 42 |
|---|---:|
| Always guess the most common side | 43% |
| Opus 4.5 | 16 (38%) |
| GPT-6 Astra | 12 (29%) |
| Opus 5.5 | 9 (21%) |
| Qwen | 7 (17%) |

Under the mirror test, Opus 4.5's answer flipped consistently only 36% of the time. When the target is out of view, a single frame says nothing about where it is, so every model guesses.

With the target in view, the best combination on the Jetson steered well. Where to search has to come from somewhere other than the picture.

## The map decides where to search

So the search drives to frontiers, the edges where the explored part of the map meets the unexplored. That was already the design. In the simulator it had lifted arrivals from 2 to 16 while cutting cloud calls from 765 to 6.

A learned ranker that orders the frontiers (trained by reinforcement learning, which learns from trial and reward) saved 11% of goals, short of its 20% bar. So the simple rule stayed the default.

Update, December 2026. A later learned chooser, given facts about rooms and far more practice houses, cut trips by 43% in the simulator when rooms were named, and by 14 to 22% at the median without names. The version without names became the default on October 31, as [A thousand practice houses](../../articles/reinforcement-learning-a-thousand-houses/) tells.

## What it led to

This test closed the question of whether a vision model could steer the search, and handed it to the map. The next idea in line was a room prior, common sense such as "a charger is likelier in an office or a kitchen", added as one more input to the frontier ranker.

Where to look next in a house the robot has never seen is the subject of the next chapter, Learning to search. It starts with [Learned ranking: How does the robot score the places it could look next?](../../articles/learned-ranking-ten-facts-in-one-score-out/)

<aside class="under-hood" aria-label="Under the hood">

<p class="uh-title">Under the hood</p>

For readers who build these systems.

- Local models: Qwen2.5-VL-3B in two TensorRT builds, the shipped one with its vocabulary cut to 17,920 tokens and its embedding stored in FP8, and the full engine. YOLOE + CLIP is the shipped pipeline, P ≥ 0.8 a detection; in the first comparison it ran on a laptop CPU with the board's models, and on the Jetson Orin Nano Super at 15 W it scored 44. The gate and Florence-2-base ran on the Jetson at 15 W.
- Cloud models: Opus 4.5 through the deployed `/navigate` route on Amazon Bedrock (142 frames, each also mirrored, 284 calls), Opus 5.5 from a laptop with the same code, and GPT-6 Astra.
- In-view truth: 60 frames drawn from the 535 labeled "target visible", at most 8 a walk, seed 380, labeled by the third that holds the target's center (11 left, 28 forward, 21 right). An answer other than left, forward or right counts as wrong.
- Out-of-view truth: the bearing of the first meter of the shortest floor path, forward within 30 degrees (17 left, 7 forward, 18 right). The mirror test also scores the word probabilities, since an always-forward answer passes it trivially.
- The gate: YOLOE + CLIP steers when it detects the target; if it detected the target in any of the 3 frames before but not this one, Florence-2's box steers. Memory was free memory sampled every second, with YOLOE + CLIP loaded beside the second model.
- Code on GitHub: [how the frame sets were drawn](https://github.com/eldolor/physical-ai-rover/blob/main/evaluations/tiered-380/I/make_sets.py) and [the scorer](https://github.com/eldolor/physical-ai-rover/blob/main/evaluations/tiered-380/I/score.py).

</aside>

The records behind these numbers are in the notebook entry, [Path planning: Can a vision model tell the robot which way to turn?](../../notebook/path-planning-rover-steering-comparison/).

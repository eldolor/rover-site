# Launch checklist

Everything to look at before the site goes live (2026-12-06). Tick each,
or say which article to drop or change. Any entry can be held back with
`draft: true` in its front matter.

## 1. Read first (the pages people will land on)

- [ ] **How it was built** (`/how-it-was-built/`), the LinkedIn page:
      rewritten 2026-12-06 as a short story (four ideas, cost, takeaways).
      Its engineering detail is the notebook entry *The rules that keep
      parallel Claude Code sessions apart*, which quotes the weekly-quota
      figures and the app being killed for memory on 2026-12-02. OK to publish?
- [ ] Home, How it works, Try it.

## 2. Privacy and judgement calls

- [ ] *Qwen vs Gemma on the Jetson*: frame captions describe rooms in your
      home (a living room, a home gym; "basement hallway" is already cut to
      "hallway"). No pictures.
- [ ] *Fifty Household Hurdles*: eight hurdles the real Rover met (mat lip,
      shag, board) during its first autonomous surveys and missions.
- [x] **The real Rover's status** (the owner, 2026-12-07): the site says it
      has run autonomous surveys and missions in a real home since late
      November 2026. It claims no result for it: the repo's logs record no
      find on the Rover ending `found` (one find, 2026-11-29, ended on the
      battery floor). Articles written before 2026-11-26 say it "had not yet
      run a search when this was written". Notes blocks are unchanged.
- [ ] *UGV Rover vs TurtleBot3/RoboClaw*: encoder claims credited to
      "Hiwonder, Sep 30", from a private email. Keep the credit, or drop it?
- [ ] *Edge Perception Bench*: an old robot budget ($555-620) was removed
      under the no-price-claim rule. Restore it?
- [ ] *Hailo-10H Pricing Notes* and *Pi 5 vs Jetson* argue for a path that
      was closed on 2026-09-19. They are kept as dated history, with a note.
- [ ] Plan section numbers (3.80.S and so on) and repo paths appear across
      many entries. Fine with the build story's decision?

- [x] **The three Rover photos** (home, How it works, the story's header,
      and the link-preview card `og-rover.jpg`): real photos with an
      AI-made background; no caption (the owner, 2026-12-06).
- [ ] **Simulator media:** the home recording (twin, simulator) and the three
      MuJoCo clips each carry their label in the frame.

- [x] **The home page's Rover video** (`media/rover-reel.mp4`, Meet the
      robot): made with an AI video generator from the owner's footage; shown
      with no label (the owner, 2026-12-06).

## 3. Facts to verify

- [ ] *Learning When to Ask*: the citation arXiv 2603.04445.
- [ ] *Edge Perception Bench*: the InternVL3-2B row reads "17%" in a
      seconds-per-frame column (copied from the source; probably an error there).
- [ ] *Ten Facts In, One Score Out*: the 17- and 42-fact calculator rows,
      and "changes in trips" as the meaning of the house percentages, are
      the converter's own working.
- [ ] *Teaching a Car to Look*: "4 cloud calls over 18 steps" labelled
      simulator. *A Thousand Houses*: "live" runs labelled as the full stack in
      the simulator.
- [ ] *Room-prior models*: interval values read off a chart, marked "about".

## 4. Prices (all as written on the dates the articles carry)

- *Which vision model*: run costs $31.93 total ($5.31, $6.46, $12.40,
  $7.77 a run); Bedrock rates; ER 2 $1/$5 rising to $2/$10 in 2027.
- *Jetson rover kits compared* (read 2026-12-05) and the two UGV Rover
  comparisons (2026-12-04): kit and part prices, many in EUR and CAD.
- *Hailo-10H Pricing Notes* (2026-09-18) and *Pi 5 vs Jetson* (2026-09-30).
- *One Brain, Three Links*: a $3 e-stop button.

The site shows every entry's date, so old prices read as old. Re-check only
the ones you want to stand by today.

## 5. Known out-of-date lines (kept as written; each page shows its date)

The Rover "arriving Oct-Nov" (several entries); Opus 4.5 as "the current
default" (*Which vision model*); a D-pad Stop bug that may be fixed
(*Perception on the Car*); "about 1,700 tests" (*Teaching a Car to Look*).

## 6. Not converted

- *Hailo or Jetson* and *Local Tier Bench*: both are now only "retired" stubs.
- *Edge AI Hardware Primer*: a general guide, not about the Rover.
- Personal artifacts: never.

## 7. Going live (when you say go)

1. Make `eldolor/rover-site` public.
2. Settings -> Pages -> Source: GitHub Actions.
3. Actions -> Deploy -> Run workflow. The site appears at
   https://eldolor.github.io/rover-site/.
4. Add `push: branches: [main]` to the workflow so later edits deploy themselves.

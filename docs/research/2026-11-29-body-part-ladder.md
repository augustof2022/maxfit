# Body-part ladder: 12 groups, 2 + 2 starters, record + sessions unlocks

Author: `exercise-scientist` (effort high), 2026-11-29 (GMT+8; finished 2026-11-30 after a usage-limit pause).
Brief from `maxfit-pm`. Built on main v0.4 (78 ids) and on `docs/research/EXERCISE-LADDER.md`
(rounds 1–2; source codes S1–S34 are defined there). Input: `docs/EXERCISE-LIBRARY.md`
(fitness-coach, 161 moves, written for the old v0.1 model). Status: **proposal**. No code changed.
The PM codes it; `game-designer` runs `npm run balance` (steady, casual, home) on the pacing numbers.

**Network this round.** `pmc.ncbi.nlm.nih.gov` did not resolve in this container (curl and WebFetch
both failed), so every **new** source (S35–S41) is **search only**: the fact comes from a search
summary, not from the paper. Re-open them when the host is allowed. Nothing here is medical advice.
Pain, dizziness or a health condition → stop and see a doctor.

Grades: **A** = position stand, guideline or meta-analysis. **B** = single controlled study,
validated test or standard reference. **C** = coaching convention or muscle-activity data only.
**[My suggestion]** / **[Design choice]** = a number with no science behind it (all record values
and session counts in unlock rules are this, unless a source is named).

---

## 0. The answer in short

- **130 moves** = all **78 main ids kept** (none removed, none renamed, measures/beat/base unchanged)
  + **52 new**. Every move is in exactly one of Boss R's 12 groups and one ladder (bodyweight or
  equipment), ranked 1 = easiest.
- **Every group has 2 bodyweight + 2 equipment starters** (chest has 3 bodyweight: `push_up` stays a
  starter because Boss R already logs it). Day 1 with no equipment: **25 moves** open (main: 4).
  Abs: `knee_raise` and `dead_bug` are now starters (his complaint), plus `band_pallof_press` and
  `suitcase_carry` with a band or a dumbbell.
- **Unlock = a record on the easier move of the same pattern + showing up (sessions).** New edges
  follow this. Push-ups grow into wide → decline → archer (chest), close-grip → diamond (triceps),
  pike → feet-up pike → handstand (shoulders), and into dumbbell floor press → bench (equipment).
- **Nobody loses anything.** Existing ids are either unchanged, promoted to starter, or get
  `any[main rule, new path]`. A randomized check of 400 histories found **0 lost unlocks and 0 gear
  drops** (section 9). New gear rule: promoted starters count toward gear only once main's old rule
  for them is met; new starters never count. Thresholds stay 6/8/11/15/20/27.
- **Review findings fixed:** S2 (every home-kit move reachable through home-kit moves: proved for 5
  kits), N4 (unlock records on weight moves need a loaded set, `weightKg > 0`), safety lines kept and
  one added (handstand push-up health warning; wall sit knee line).

## 1. Goal, assumptions, options

**Real goal (one line):** Boss R can log a sensible, safe move for every body part on day 1, at home
or at the gym, and each harder move opens when his record on the easier move shows he is ready.

**Assumptions (and how checked):**
1. Main's 78 ids and their records must survive → checked: script imports main's `EXERCISES`; every
   id is present, and every changed rule still contains main's rule as a branch (section 9).
2. Unlocks are derived from data (Q16) → any stricter rule would re-lock. Checked by the randomized
   test (0 lost unlocks). Exception: the two N4 edits on main edges (section 6.2).
3. "Home kit" = mat, pull-up bar, dumbbells, band (review S2). Also checked the app's "Home basics"
   preset (has a jump rope, no bar), "Park" and "Full gym".
4. Household items (sturdy chair, table, towel, door frame, bottom stair, wall) count as bodyweight,
   as in rounds 1–2 and the coach's library. Not every home has stairs or a strong door frame → Q-2.

**Options considered:**
- **A. Take the coach's 161 moves as they are.** Most complete, but 123 new ids, many gym-only
  duplicates (cable fly, pec deck, EZ bar, preacher, hack squat...), several with weak or no source,
  and it changed main's rules in ways that would re-lock moves (push-up gated behind knee push-up,
  pull-up via an assisted machine). Rejected.
- **B. Only the 24 + 24 starters, no ladder above them.** Fewest moves, but small groups (calves,
  mobility, grip) would have no "next step", which breaks "slowly building up". Rejected.
- **C (picked). Fill real gaps only.** Keep main's ladder as the spine, add the moves that a group
  needs to have 2 + 2 starters and at least one sourced next step, prefer home-kit moves over
  gym-only ones, and reuse the coach's ids, names and safety notes where the move is the same.
  Result: 52 new moves (calves and mobility account for 17 because they had none). Six of them can be
  cut without breaking any group (section 8) if pacing needs fewer.

## 2. Rules behind the ladder

| # | Rule | Grade and source |
|---|---|---|
| L1 | Make the same pattern harder step by step (progressive overload) | A — S1 ACSM 2009, S2 ACSM 2026 |
| L2 | Push-up steps are measured: hands on a 61 cm box ≈ 41% body mass, knees ≈ 49%, floor ≈ 64%, feet up ≈ 70–74%. Hands higher = lighter (also used for the new hands-up pike and close-hand incline push-ups) | B — S9 Ebben 2011 (secondary) |
| L3 | A bodyweight move can lead to its loaded version (push-up → bench press) | B — S7 Kikuchi 2017 (opened in round 2) |
| L4 | Novices: 8–12 reps; multi-joint moves first, single-joint after (side raise after the press, wrist curl after the carry) | A — S1 |
| L5 | Bands, machines and free weights give similar strength gains, so a band or machine move is a fair starter | A — S36 Lopes 2019 (bands); S2 (machines vs free weights) |
| L6 | Reps target to move up ≈ 10–15 clean reps on the parent (just past 8–12); holds 30–60 s | numbers [My suggestion], based on S1 and round-1 principle 2 |
| L7 | Stretch holds: 10–30 s, 2–4 times, ≥2–3 days a week, to mild tightness, not pain. So a 30 s hold record = "can do the guideline dose" | A — S35 Garber 2011 (search only) |
| L8 | Spine-friendly core first (dead bug, bird dog, curl-up, side plank); sit-ups later | C — S17 McGill (secondary) |
| L9 | Jumps after landings and tendon capacity: pogo hops need 20 single-leg calf raises + jumping jacks | C — S18; B — S40 (healthy adults median 21–24 single-leg heel rises) |
| L10 | Head-down positions raise eye pressure (more than double in a headstand), so handstand moves carry a health line | B — S37 (search only) |
| L11 | Sessions in the rules = "show up" (habit). The counts are game pacing | [Design choice]; habit basis S19, S20 (B) |
| L12 | Never make an existing id harder to unlock: keep main's rule as one branch of `any` | [Design choice], required by Q16 (unlocks derived from data) |
| L13 | Weight-move gates count only loaded sets (`weightKg > 0`) | [My suggestion], section 6.2 |

## 3. Starters per group (2 bodyweight + 2 equipment)

Equipment starters show only where a place has that equipment (main's equipment filter).

| group | bodyweight starters | equipment starters |
|---|---|---|
| Chest | `incline_push_up`, `knee_push_up`, `push_up` | `band_chest_press` (resistance_band), `db_floor_press` (dumbbell) |
| Back | `prone_y_raise`, `door_frame_row` | `band_row` (resistance_band), `db_row` (dumbbell) |
| Shoulders | `high_plank`, `incline_pike_push_up` | `band_pull_apart` (resistance_band), `db_press` (dumbbell) |
| Biceps | `towel_curl_hold`, `door_frame_curl` | `band_curl` (resistance_band), `db_curl` (dumbbell) |
| Triceps | `close_incline_push_up`, `table_triceps_extension` | `band_triceps_extension` (resistance_band), `db_kickback` (dumbbell) |
| Forearms & grip | `towel_squeeze_hold`, `towel_wring` | `dead_hang` (pullup_bar), `farmer_carry` (dumbbell) |
| Abs & core | `knee_raise`, `dead_bug` | `band_pallof_press` (resistance_band), `suitcase_carry` (dumbbell) |
| Legs (quads & hamstrings) | `chair_squat`, `squat` | `goblet_squat` (dumbbell), `leg_press` (leg_press) |
| Glutes | `clamshell`, `glute_bridge` | `band_lateral_walk` (resistance_band), `db_glute_bridge` (dumbbell) |
| Calves | `calf_raise`, `step_calf_raise` | `db_calf_raise` (dumbbell), `machine_calf_raise` (calf_raise_machine) |
| Cardio | `run_in_place`, `run` | `bike` (stationary_bike), `treadmill_run` (treadmill) |
| Stretching & mobility | `cat_cow`, `childs_pose` | `band_pass_through` (resistance_band), `foam_roll_calves` (foam_roller) |

## 4. Every move, by group and ladder (78 main ids + 52 new)

How to read: **rank** counts inside its own ladder (1 = easiest). **tier** = main's 0–6 field
(proposed; "(was n)" = changed). **vs main**: *same as main* = rule unchanged; *promoted to starter*
= main's rule becomes `start` (looser, cannot re-lock); *main rule OR new path* = `any[main, new]`;
*N4* = loaded-set edit (section 6.2); *NEW* = new id (full spec in section 5). A record on a weight
move reads "(loaded set)" = only sets with weight > 0 count. Secrets keep `{type:'secret'}` and their
`requires`.

| group | bodyweight | equipment | total | of which main / new | starters bw + eq |
|---|---|---|---|---|---|
| chest | 6 | 4 | 10 | 7 / 3 | 3 + 2 |
| back | 4 (1 secret) | 9 | 13 | 10 / 3 | 2 + 2 |
| shoulders | 7 | 4 | 11 | 7 / 4 | 2 + 2 |
| biceps | 2 | 4 | 6 | 2 / 4 | 2 + 2 |
| triceps | 5 | 4 | 9 | 3 / 6 | 2 + 2 |
| forearms_grip | 2 | 4 | 6 | 1 / 5 | 2 + 2 |
| core (Abs & core) | 11 (1 secret) | 5 | 16 | 12 / 4 | 2 + 2 |
| legs | 14 (2 secrets) | 4 | 18 | 16 / 2 | 2 + 2 |
| glutes | 5 | 3 | 8 | 4 / 4 | 2 + 2 |
| calves | 4 | 3 | 7 | 0 / 7 | 2 + 2 |
| cardio | 12 (1 secret) | 4 | 16 | 16 / 0 | 2 + 2 |
| mobility (Stretching & mobility) | 7 | 3 | 10 | 0 / 10 | 2 + 2 |
| **total** | **79** | **51** | **130** | **78 / 52** | **25 + 24** |

Honest gaps: the **biceps and grip bodyweight ladders are only their 2 starters**. Without something
to hang from or lift, there is no sourced harder step; the next real steps are equipment moves
(`chin_up`, `dead_hang`, `towel_hang`). Their bodyweight starters (towel curl hold, towel squeeze)
have a self-set effort, so their records are a rough guide only. **[Not checked]** against any trial.

Group choices that are judgment calls (C): `dead_hang` → grip (it is the grip test; it still gates
the pull-up chain across groups); `chin_up` → biceps (S32: more biceps than a pull-up);
`close_grip_push_up`, `diamond_push_up`, `dips` → triceps; `high_plank`, `plank_shoulder_tap` →
shoulders (straight-arm shoulder base; core already has 16); `db_rdl` → legs (hamstrings);
`deadlift` → back; `mountain_climber` → core; secrets go to their nearest group.

### Chest (`chest`)

**Bodyweight ladder** (6)

| rank | id | name | tier | equipment | unlock (proposed) | vs main | source |
|---|---|---|---|---|---|---|---|
| 1 | `incline_push_up` | Incline push-up | 1 | — | **Starter** (day 1) | same as main | S9 (B), S7 (B) |
| 2 | `knee_push_up` | Knee push-up (variation of `push_up`) | 1 | — | **Starter** (day 1) | same as main | S9 (B) |
| 3 | `push_up` | Push-up | 1 | — | **Starter** (day 1) | same as main | S9, S7, S8 (B) |
| 4 | `wide_push_up` | Wide push-up (variation of `push_up`) | 3 | — | Push-up 10 reps + 6 sessions | same as main | S31 (B), C |
| 5 | `decline_push_up` | Decline push-up | 4 | — | Push-up 15 reps | same as main | S9 (B) |
| 6 | `archer_push_up` | Archer push-up | 5 | — | Diamond push-up 20 reps OR Decline push-up 20 reps | same as main | S9 (B), C |

**Equipment ladder** (4)

| rank | id | name | tier | equipment | unlock (proposed) | vs main | source |
|---|---|---|---|---|---|---|---|
| 1 | `band_chest_press` | Band chest press | 1 | resistance_band | **Starter** (day 1) | **NEW** | S36 (A), S2 (A) |
| 2 | `db_floor_press` | Dumbbell floor press | 1 | dumbbell | **Starter** (day 1) | **NEW** | S1 (A), C |
| 3 | `db_bench_press` | Dumbbell bench press | 3 | dumbbell, bench | (Dumbbell floor press 12 reps (loaded set) OR Push-up 15 reps) + 6 sessions | **NEW** | S1 (A), S7 (B); numbers [My suggestion] |
| 4 | `bench_press` | Bench press | 4 | barbell, bench | [15 sessions + Push-up 15 reps] OR [Dumbbell bench press 10 reps (loaded set) + 15 sessions] | **main rule OR new path** | S7 (B), S2 (A) |


### Back (`back`)

**Bodyweight ladder** (4)

| rank | id | name | tier | equipment | unlock (proposed) | vs main | source |
|---|---|---|---|---|---|---|---|
| 1 | `prone_y_raise` | Floor Y raise | 1 | — | **Starter** (day 1) | **NEW** | C |
| 2 | `door_frame_row` | Door frame row | 1 | — | **Starter** (day 1) | **NEW** | C |
| 3 | `reverse_snow_angel` | Reverse snow angel | 2 | — | Floor Y raise 15 reps + 3 sessions | **NEW** | C; numbers [My suggestion] |
| 4 | `superman_hold` | Superman hold | 0 | — | Secret (chest only) | same as main | S17 (C) |

**Equipment ladder** (9)

| rank | id | name | tier | equipment | unlock (proposed) | vs main | source |
|---|---|---|---|---|---|---|---|
| 1 | `band_row` | Band row | 1 (was 3) | resistance_band | **Starter** (day 1) | **promoted to starter** | S36 (A), C |
| 2 | `db_row` | Dumbbell row | 1 (was 3) | dumbbell | **Starter** (day 1) | **promoted to starter** | S1 (A) |
| 3 | `lat_pulldown` | Lat pulldown | 3 | cable_machine | 12 sessions | same as main | S2 (A) |
| 4 | `scapular_pull_up` | Scapular pull-up (variation of `dead_hang`) | 3 | pullup_bar | Dead hang 15s | same as main | C |
| 5 | `inverted_row` | Inverted row | 3 | squat_rack | 10 sessions | same as main | S16 (B) |
| 6 | `negative_pull_up` | Negative pull-up | 4 | pullup_bar | Dead hang 30s | same as main | C |
| 7 | `pull_up` | Pull-up | 4 | pullup_bar | Negative pull-up 5 reps | same as main | C |
| 8 | `deadlift` | Deadlift | 5 | barbell | level 10 + (Dumbbell Romanian deadlift 10 reps (loaded set) OR Single-leg glute bridge 15 reps) | **N4: loaded set** | S2 (A), C |
| 9 | `muscle_up` | Muscle-up | 6 | pullup_bar | Pull-up 12 reps | same as main | C |


### Shoulders (`shoulders`)

**Bodyweight ladder** (7)

| rank | id | name | tier | equipment | unlock (proposed) | vs main | source |
|---|---|---|---|---|---|---|---|
| 1 | `high_plank` | High plank (variation of `plank`) | 1 (was 3) | — | **Starter** (day 1) | **promoted to starter** | S24 (B), C |
| 2 | `incline_pike_push_up` | Hands-up pike push-up (variation of `pike_push_up`) | 1 | — | **Starter** (day 1) | **NEW** | C (same idea as S9: hands higher = lighter) |
| 3 | `plank_shoulder_tap` | Plank shoulder tap (variation of `plank`) | 3 | — | [Plank 40s + Push-up 10 reps] OR [High plank 30s + 3 sessions] | **main rule OR new path** | C; numbers [My suggestion] |
| 4 | `pike_push_up` | Pike push-up | 3 | — | Push-up 12 reps OR [Hands-up pike push-up 12 reps + 4 sessions] | **main rule OR new path** | C; numbers [My suggestion] |
| 5 | `elevated_pike_push_up` | Feet-up pike push-up (variation of `pike_push_up`) | 4 | — | Pike push-up 12 reps + 8 sessions | **NEW** | C; numbers [My suggestion] |
| 6 | `wall_handstand_hold` | Wall handstand hold (variation of `handstand_push_up`) | 5 | — | Feet-up pike push-up 10 reps + 12 sessions | **NEW** | S37 (B) for the warning; C for the order |
| 7 | `handstand_push_up` | Wall handstand push-up | 6 | — | [level 20 + Pike push-up 15 reps] OR [Wall handstand hold 30s + Feet-up pike push-up 12 reps + 20 sessions] | **main rule OR new path** | S37 (B), C |

**Equipment ladder** (4)

| rank | id | name | tier | equipment | unlock (proposed) | vs main | source |
|---|---|---|---|---|---|---|---|
| 1 | `band_pull_apart` | Band pull-apart (variation of `band_row`) | 1 (was 3) | resistance_band | **Starter** (day 1) | **promoted to starter** | S36 (A), C |
| 2 | `db_press` | Dumbbell shoulder press | 1 (was 3) | dumbbell | **Starter** (day 1) | **promoted to starter** | S1 (A) |
| 3 | `db_lateral_raise` | Dumbbell side raise | 2 | dumbbell | Dumbbell shoulder press 10 reps (loaded set) + 4 sessions | **NEW** | S1 (A: multi-joint before single-joint); numbers [My suggestion] |
| 4 | `overhead_press` | Barbell overhead press | 5 | barbell | level 12 + (Dumbbell shoulder press 8 reps (loaded set) OR Pike push-up 10 reps) | **N4: loaded set** | S2 (A), C |


### Biceps (`biceps`)

**Bodyweight ladder** (2)

| rank | id | name | tier | equipment | unlock (proposed) | vs main | source |
|---|---|---|---|---|---|---|---|
| 1 | `towel_curl_hold` | Towel curl hold | 1 | — | **Starter** (day 1) | **NEW** | C |
| 2 | `door_frame_curl` | Door frame curl | 1 | — | **Starter** (day 1) | **NEW** | C |

**Equipment ladder** (4)

| rank | id | name | tier | equipment | unlock (proposed) | vs main | source |
|---|---|---|---|---|---|---|---|
| 1 | `band_curl` | Band curl | 1 | resistance_band | **Starter** (day 1) | **NEW** | S36 (A) |
| 2 | `db_curl` | Dumbbell curl | 1 (was 3) | dumbbell | **Starter** (day 1) | **promoted to starter** | S1 (A) |
| 3 | `hammer_curl` | Hammer curl (variation of `db_curl`) | 2 | dumbbell | Dumbbell curl 12 reps (loaded set) + 4 sessions | **NEW** | C; numbers [My suggestion] |
| 4 | `chin_up` | Chin-up (variation of `negative_pull_up`) | 4 | pullup_bar | Negative pull-up 4 reps | same as main | S32 (B) |


### Triceps (`triceps`)

**Bodyweight ladder** (5)

| rank | id | name | tier | equipment | unlock (proposed) | vs main | source |
|---|---|---|---|---|---|---|---|
| 1 | `close_incline_push_up` | Close-hand incline push-up (variation of `close_grip_push_up`) | 1 | — | **Starter** (day 1) | **NEW** | S9 (B: hands higher = lighter), S31 (B) |
| 2 | `table_triceps_extension` | Table triceps extension | 1 | — | **Starter** (day 1) | **NEW** | C |
| 3 | `close_grip_push_up` | Close-grip push-up (variation of `push_up`) | 3 | — | [Push-up 12 reps + Wide push-up 10 reps] OR [Close-hand incline push-up 15 reps + 4 sessions] | **main rule OR new path** | S31 (B); numbers [My suggestion] |
| 4 | `chair_dip` | Chair dip (knees bent) | 3 | — | (Close-grip push-up 10 reps OR Table triceps extension 15 reps) + 6 sessions | **NEW** | C; numbers [My suggestion] |
| 5 | `diamond_push_up` | Diamond push-up | 4 | — | Push-up 25 reps OR [Close-grip push-up 15 reps + 10 sessions] | **main rule OR new path** | C; numbers [My suggestion] |

**Equipment ladder** (4)

| rank | id | name | tier | equipment | unlock (proposed) | vs main | source |
|---|---|---|---|---|---|---|---|
| 1 | `band_triceps_extension` | Band overhead extension | 1 | resistance_band | **Starter** (day 1) | **NEW** | S36 (A) |
| 2 | `db_kickback` | Dumbbell kickback | 1 | dumbbell | **Starter** (day 1) | **NEW** | C |
| 3 | `db_overhead_extension` | Dumbbell overhead extension | 3 | dumbbell | (Dumbbell kickback 12 reps (loaded set) OR Band overhead extension 15 reps) + 6 sessions | **NEW** | C; numbers [My suggestion] |
| 4 | `dips` | Dips | 4 | dip_bars | Push-up 25 reps OR [Chair dip (knees bent) 15 reps + 12 sessions] | **main rule OR new path** | C; numbers [My suggestion] |


### Forearms & grip (`forearms_grip`)

**Bodyweight ladder** (2)

| rank | id | name | tier | equipment | unlock (proposed) | vs main | source |
|---|---|---|---|---|---|---|---|
| 1 | `towel_squeeze_hold` | Towel squeeze hold | 1 | — | **Starter** (day 1) | **NEW** | C |
| 2 | `towel_wring` | Towel wring | 1 | — | **Starter** (day 1) | **NEW** | C |

**Equipment ladder** (4)

| rank | id | name | tier | equipment | unlock (proposed) | vs main | source |
|---|---|---|---|---|---|---|---|
| 1 | `dead_hang` | Dead hang | 1 (was 3) | pullup_bar | **Starter** (day 1) | **promoted to starter** | C |
| 2 | `farmer_carry` | Farmer carry | 1 | dumbbell | **Starter** (day 1) | **NEW** | C (loaded carries: coaching practice) |
| 3 | `db_wrist_curl` | Dumbbell wrist curl | 2 | dumbbell | Farmer carry 45s (loaded set) + 4 sessions | **NEW** | C; numbers [My suggestion] |
| 4 | `towel_hang` | Towel hang (variation of `dead_hang`) | 4 | pullup_bar | Dead hang 45s + 10 sessions | **NEW** | C; numbers [My suggestion] |


### Abs & core (`core`)

**Bodyweight ladder** (11)

| rank | id | name | tier | equipment | unlock (proposed) | vs main | source |
|---|---|---|---|---|---|---|---|
| 1 | `knee_raise` | Standing knee raise | 1 (was 2) | — | **Starter** (day 1) | **promoted to starter** | S4 (B) |
| 2 | `dead_bug` | Dead bug | 1 (was 2) | — | **Starter** (day 1) | **promoted to starter** | S17 (C), S4 (B) |
| 3 | `curl_up` | Curl-up (variation of `sit_up`) | 2 | — | Dead bug 10 reps + 2 sessions | **NEW** | S17 (C: lower spine load than a sit-up); numbers [My suggestion] |
| 4 | `bird_dog` | Bird dog (variation of `dead_bug`) | 2 | — | Dead bug 10 reps | same as main | S17 (C) |
| 5 | `plank` | Plank | 2 | — | Push-up 12 reps OR Dead bug 12 reps | same as main | S4 (B), S17 (C) |
| 6 | `sit_up` | Sit-up | 2 | — | 4-day streak OR 7 sessions | same as main | S17 (C) |
| 7 | `side_plank` | Side plank | 3 | — | Plank 30s | same as main | S17 (C) |
| 8 | `leg_raise` | Lying leg raise | 3 | — | Dead bug 16 reps | same as main | S17 (C) |
| 9 | `mountain_climber` | Mountain climber | 3 | — | Plank 45s | same as main | S11 (A) |
| 10 | `hollow_hold` | Hollow hold (variation of `dead_bug`) | 3 | — | Dead bug 20 reps + Plank 30s | same as main | C |
| 11 | `bear_crawl` | Bear crawl | 0 | — | Secret (chest only) | same as main | C |

**Equipment ladder** (5)

| rank | id | name | tier | equipment | unlock (proposed) | vs main | source |
|---|---|---|---|---|---|---|---|
| 1 | `band_pallof_press` | Band Pallof press | 1 | resistance_band | **Starter** (day 1) | **NEW** | C (anti-rotation; S17 family) |
| 2 | `suitcase_carry` | Suitcase carry | 1 | dumbbell | **Starter** (day 1) | **NEW** | C (loaded carries) |
| 3 | `hanging_knee_raise` | Hanging knee raise (variation of `hanging_leg_raise`) | 3 | pullup_bar | Dead hang 20s + (Standing knee raise 30 reps OR Lying leg raise 10 reps) + 6 sessions | **NEW** | C; numbers [My suggestion] |
| 4 | `ab_rollout` | Ab wheel rollout (knees) | 5 | ab_wheel | Plank 90s | same as main | C |
| 5 | `hanging_leg_raise` | Hanging leg raise | 5 | pullup_bar | [Lying leg raise 15 reps + Dead hang 30s] OR [Hanging knee raise 12 reps + 12 sessions] | **main rule OR new path** | C; numbers [My suggestion] |


### Legs (quads & hamstrings) (`legs`)

**Bodyweight ladder** (14)

| rank | id | name | tier | equipment | unlock (proposed) | vs main | source |
|---|---|---|---|---|---|---|---|
| 1 | `chair_squat` | Sit-to-stand (variation of `squat`) | 1 | — | **Starter** (day 1) | **NEW** | S38 (B: valid test of leg strength) |
| 2 | `squat` | Bodyweight squat | 1 (was 2) | — | **Starter** (day 1) | **promoted to starter** | S1 (A) |
| 3 | `sumo_squat` | Sumo squat (variation of `squat`) | 3 | — | Bodyweight squat 12 reps + 6 sessions | same as main | C |
| 4 | `split_squat` | Split squat | 3 | — | Bodyweight squat 15 reps | same as main | S22 (C) |
| 5 | `pause_squat` | Pause squat (variation of `squat`) | 3 | — | Bodyweight squat 20 reps + 10 sessions | same as main | C |
| 6 | `reverse_lunge` | Reverse lunge (variation of `split_squat`) | 3 | — | Split squat 8 reps + 8 sessions | same as main | S22 (C) |
| 7 | `towel_leg_curl` | Towel leg curl | 3 | — | Glute bridge 20 reps + 6 sessions | **NEW** | C; numbers [My suggestion] |
| 8 | `lunge` | Lunge | 3 | — | (6-day streak OR 12 sessions) + Split squat 10 reps | same as main | S22 (C) |
| 9 | `lateral_lunge` | Side lunge (variation of `lunge`) | 3 | — | Lunge 12 reps | same as main | C |
| 10 | `jump_squat` | Jump squat | 4 | — | Bodyweight squat 30 reps | same as main | S18 (C) |
| 11 | `bulgarian_split_squat` | Bulgarian split squat | 4 | — | Split squat 16 reps | same as main | S22 (C) |
| 12 | `pistol_squat` | Pistol squat (assisted ok) | 5 | — | Bulgarian split squat 20 reps | same as main | S22 (C) |
| 13 | `wall_sit` | Wall sit | 0 | — | Secret (chest only) | same as main | C |
| 14 | `skater_jump` | Skater jump | 0 | — | Secret (chest only) | same as main | S18 (C) |

**Equipment ladder** (4)

| rank | id | name | tier | equipment | unlock (proposed) | vs main | source |
|---|---|---|---|---|---|---|---|
| 1 | `goblet_squat` | Goblet squat | 1 (was 4) | dumbbell | **Starter** (day 1) | **promoted to starter** | S1 (A) |
| 2 | `leg_press` | Leg press | 1 (was 4) | leg_press | **Starter** (day 1) | **promoted to starter** | S2 (A) |
| 3 | `db_rdl` | Dumbbell Romanian deadlift | 3 | dumbbell | 10 sessions + Glute bridge 15 reps | same as main | S1 (A), C |
| 4 | `barbell_squat` | Barbell back squat | 4 | barbell | [15 sessions + Bodyweight squat 25 reps] OR [Goblet squat 12 reps (loaded set) + 15 sessions] | **main rule OR new path** | S1 (A), S2 (A); numbers [My suggestion] |


### Glutes (`glutes`)

**Bodyweight ladder** (5)

| rank | id | name | tier | equipment | unlock (proposed) | vs main | source |
|---|---|---|---|---|---|---|---|
| 1 | `clamshell` | Clamshell | 1 | — | **Starter** (day 1) | **NEW** | S39 (B) |
| 2 | `glute_bridge` | Glute bridge | 1 (was 3) | — | **Starter** (day 1) | **promoted to starter** | S1 (A) |
| 3 | `marching_glute_bridge` | Marching glute bridge (variation of `glute_bridge`) | 3 | — | Glute bridge 15 reps | same as main | C |
| 4 | `hip_thrust` | Hip thrust (bodyweight) (variation of `glute_bridge`) | 3 | — | Glute bridge 20 reps + 12 sessions | same as main | S33 (B) |
| 5 | `single_leg_glute_bridge` | Single-leg glute bridge | 3 | — | Glute bridge 20 reps | same as main | S39 (B), C |

**Equipment ladder** (3)

| rank | id | name | tier | equipment | unlock (proposed) | vs main | source |
|---|---|---|---|---|---|---|---|
| 1 | `band_lateral_walk` | Band side walk | 1 | resistance_band | **Starter** (day 1) | **NEW** | S39 (B), S36 (A) |
| 2 | `db_glute_bridge` | Dumbbell glute bridge | 1 | dumbbell | **Starter** (day 1) | **NEW** | S1 (A), S33 (B) |
| 3 | `barbell_hip_thrust` | Barbell hip thrust | 4 | barbell, bench | (Dumbbell glute bridge 12 reps (loaded set) OR Hip thrust (bodyweight) 20 reps) + 15 sessions | **NEW** | S33 (B); numbers [My suggestion] |


### Calves (`calves`)

**Bodyweight ladder** (4)

| rank | id | name | tier | equipment | unlock (proposed) | vs main | source |
|---|---|---|---|---|---|---|---|
| 1 | `calf_raise` | Standing calf raise | 1 | — | **Starter** (day 1) | **NEW** | C |
| 2 | `step_calf_raise` | Step calf raise (variation of `calf_raise`) | 1 | — | **Starter** (day 1) | **NEW** | C |
| 3 | `single_leg_calf_raise` | Single-leg calf raise (variation of `calf_raise`) | 2 | — | (Standing calf raise 25 reps OR Step calf raise 20 reps) + 4 sessions | **NEW** | S40 (B) for the 20-rep mark later; parent numbers [My suggestion] |
| 4 | `pogo_hop` | Pogo hops | 3 | — | Single-leg calf raise 20 reps + Jumping jack 60s + 8 sessions | **NEW** | S40 (B), S18 (C) |

**Equipment ladder** (3)

| rank | id | name | tier | equipment | unlock (proposed) | vs main | source |
|---|---|---|---|---|---|---|---|
| 1 | `db_calf_raise` | Dumbbell calf raise | 1 | dumbbell | **Starter** (day 1) | **NEW** | S1 (A) |
| 2 | `machine_calf_raise` | Machine calf raise | 1 | calf_raise_machine | **Starter** (day 1) | **NEW** | S2 (A: machines vs free weights similar) |
| 3 | `db_single_leg_calf_raise` | Dumbbell single-leg calf raise (variation of `db_calf_raise`) | 3 | dumbbell | Single-leg calf raise 20 reps + Dumbbell calf raise 15 reps (loaded set) + 8 sessions | **NEW** | S40 (B); numbers [My suggestion] |


### Cardio (`cardio`)

**Bodyweight ladder** (12)

| rank | id | name | tier | equipment | unlock (proposed) | vs main | source |
|---|---|---|---|---|---|---|---|
| 1 | `run_in_place` | Run in place | 1 | — | **Starter** (day 1) | same as main | S23 (B) |
| 2 | `run` | Run / walk | 1 | — | **Starter** (day 1) | same as main | S3 (A), S11 (A) |
| 3 | `jumping_jack` | Jumping jack | 2 | — | 4 sessions | same as main | S24 (B), S18 (C) |
| 4 | `high_knees` | High knees | 3 | — | Run in place 90s | same as main | S11 (A), S18 (C) |
| 5 | `half_burpee` | Squat thrust (half burpee) (variation of `burpee`) | 3 | — | Bodyweight squat 12 reps + Plank 20s | same as main | S24 (B) |
| 6 | `interval_run` | Interval run (variation of `run`) | 3 | — | (Run / walk 1 km OR Treadmill run 1 km) + 8 sessions | same as main | S25 (A), S10 (A) |
| 7 | `cooper_12min` | 12-minute run (Cooper test) (variation of `run`) | 3 | — | (Run / walk 2 km OR Treadmill run 2 km) | same as main | S28 (B) |
| 8 | `run_1k_time_trial` | 1 km time trial (variation of `run`) | 3 | — | (Run / walk 1.5 km OR Treadmill run 1.5 km) + 6 sessions | same as main | C, S3 (A) |
| 9 | `burpee` | Burpee | 3 | — | level 5 + Push-up 8 reps + Bodyweight squat 15 reps | same as main | S24 (B), S11 (A) |
| 10 | `sprint_100m` | Sprint (variation of `run`) | 4 | — | (Run / walk 3 km OR Treadmill run 3 km) + 15 sessions | same as main | S29 (B), S25 (A) |
| 11 | `run_5k_time_trial` | 5 km time trial (variation of `run`) | 4 | — | (Run / walk 5 km OR Treadmill run 5 km) + 20 sessions | same as main | S26 (B) |
| 12 | `shadow_boxing` | Shadow boxing | 0 | — | Secret (chest only) | same as main | C |

**Equipment ladder** (4)

| rank | id | name | tier | equipment | unlock (proposed) | vs main | source |
|---|---|---|---|---|---|---|---|
| 1 | `bike` | Stationary bike | 1 (was 3) | stationary_bike | **Starter** (day 1) | **promoted to starter** | S3 (A), S10 (A) |
| 2 | `treadmill_run` | Treadmill run | 1 (was 3) | treadmill | **Starter** (day 1) | **promoted to starter** | S3 (A), S10 (A) |
| 3 | `incline_treadmill_walk` | Incline treadmill walk (variation of `treadmill_run`) | 3 | treadmill | Treadmill run 1 km | same as main | S23 (B) |
| 4 | `jump_rope` | Jump rope | 3 | jump_rope | 10 sessions + Jumping jack 60s | same as main | S24 (B), S18 (C) |


### Stretching & mobility (`mobility`)

**Bodyweight ladder** (7)

| rank | id | name | tier | equipment | unlock (proposed) | vs main | source |
|---|---|---|---|---|---|---|---|
| 1 | `cat_cow` | Cat-cow | 1 | — | **Starter** (day 1) | **NEW** | S35 (A), C |
| 2 | `childs_pose` | Child's pose | 1 | — | **Starter** (day 1) | **NEW** | S35 (A) |
| 3 | `hip_flexor_stretch` | Kneeling hip flexor stretch | 2 | — | Child's pose 30s + 2 sessions | **NEW** | S35 (A: hold 10-30 s); sessions [My suggestion] |
| 4 | `towel_hamstring_stretch` | Towel hamstring stretch | 2 | — | Cat-cow 30s + 3 sessions | **NEW** | S35 (A); sessions [My suggestion] |
| 5 | `doorway_chest_stretch` | Doorway chest stretch | 2 | — | Child's pose 30s + 3 sessions | **NEW** | S35 (A); sessions [My suggestion] |
| 6 | `worlds_greatest_stretch` | Lunge with reach | 3 | — | Kneeling hip flexor stretch 30s + 6 sessions | **NEW** | S35 (A), C |
| 7 | `deep_squat_hold` | Deep squat hold | 3 | — | Kneeling hip flexor stretch 30s + Bodyweight squat 15 reps + 6 sessions | **NEW** | S35 (A), C |

**Equipment ladder** (3)

| rank | id | name | tier | equipment | unlock (proposed) | vs main | source |
|---|---|---|---|---|---|---|---|
| 1 | `band_pass_through` | Band pass-through | 1 | resistance_band | **Starter** (day 1) | **NEW** | C |
| 2 | `foam_roll_calves` | Foam roll calves | 1 | foam_roller | **Starter** (day 1) | **NEW** | S41 (A) |
| 3 | `foam_roll_upper_back` | Foam roll upper back | 2 | foam_roller | Foam roll calves 60s + 3 sessions | **NEW** | S41 (A); numbers [My suggestion] |


## 5. New moves (52), in main's data model

All fields as in `src/core/types.ts`. `beat` = default unless shown. Cue length in brackets (limit 130). "Count both sides" moves follow main's convention (reps = left + right); calf raises log one leg (see cue).

| id | name | group / ladder / rank | measures | beat | equipment | muscles | focus | goals | base | tier | cue | unlock | source |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `band_chest_press` | Band chest press | chest / eq / 1 | reps | default | resistance_band | chest, triceps, shoulders | chest, arms | muscle, lean | — | 1 | Band behind your back, under your arms. Press both hands forward to straight arms, return slowly. Check the band for tears. (123) | **Starter** (day 1) | S36 (A), S2 (A) |
| `db_floor_press` | Dumbbell floor press | chest / eq / 2 | weight, reps | default | dumbbell | chest, triceps, shoulders | chest, arms | muscle, strength, lean | — | 1 | Lie on the floor, knees bent. Press the dumbbells up; lower until your upper arms touch the floor. Start light. (111) | **Starter** (day 1) | S1 (A), C |
| `db_bench_press` | Dumbbell bench press | chest / eq / 3 | weight, reps | default | dumbbell, bench | chest, triceps, shoulders | chest, arms | muscle, strength, lean | — | 3 | Feet flat, back on the bench. Lower the dumbbells to chest level, press up. Start light. (88) | (Dumbbell floor press 12 reps (loaded set) OR Push-up 15 reps) + 6 sessions | S1 (A), S7 (B); numbers [My suggestion] |
| `prone_y_raise` | Floor Y raise | back / bw / 1 | reps | default | — | upper back, rear shoulders | back, shoulders | muscle, stamina | — | 1 | Lie face down, arms in a Y, thumbs up. Lift your arms a little, squeeze your shoulder blades, lower slowly. (107) | **Starter** (day 1) | C |
| `door_frame_row` | Door frame row | back / bw / 2 | reps | default | — | back, biceps | back, arms | muscle, lean | — | 1 | Feet close to a solid door frame, hold both sides, lean back a little. Pull your chest in, lower slowly. (104) | **Starter** (day 1) | C |
| `reverse_snow_angel` | Reverse snow angel | back / bw / 3 | reps | default | — | upper back, rear shoulders | back, shoulders | muscle, stamina | — | 2 | Lie face down, arms off the floor by your hips. Sweep them out and overhead, then back. Move slowly. (100) | Floor Y raise 15 reps + 3 sessions | C; numbers [My suggestion] |
| `incline_pike_push_up` | Hands-up pike push-up | shoulders / bw / 2 | reps | default | — | shoulders, triceps | shoulders, arms | muscle, strength | `pike_push_up` | 1 | Hands on a sturdy chair against a wall, hips high. Bend your elbows, head toward the seat, push back up. (104) | **Starter** (day 1) | C (same idea as S9: hands higher = lighter) |
| `elevated_pike_push_up` | Feet-up pike push-up | shoulders / bw / 5 | reps | default | — | shoulders, triceps | shoulders, arms | strength, muscle | `pike_push_up` | 4 | Feet on a sturdy chair against a wall, hands on the floor, hips high. Lower your head toward the floor, push up. (112) | Pike push-up 12 reps + 8 sessions | C; numbers [My suggestion] |
| `wall_handstand_hold` | Wall handstand hold | shoulders / bw / 6 | time | default | — | shoulders, triceps, core | shoulders, core | strength | `handstand_push_up` | 5 | Clear wall, walk your feet up, arms straight, hold. Come down if dizzy. High blood pressure or eye problems: ask a doctor. (122) | Feet-up pike push-up 10 reps + 12 sessions | S37 (B) for the warning; C for the order |
| `db_lateral_raise` | Dumbbell side raise | shoulders / eq / 3 | weight, reps | default | dumbbell | side shoulders | shoulders | muscle, lean | — | 2 | Light dumbbells at your sides. Raise your arms out to shoulder height, lower slowly. No swinging. (97) | Dumbbell shoulder press 10 reps (loaded set) + 4 sessions | S1 (A: multi-joint before single-joint); numbers [My suggestion] |
| `towel_curl_hold` | Towel curl hold | biceps / bw / 1 | time | default | — | biceps, forearms | arms | strength, stamina | — | 1 | Stand on the middle of a towel, hold both ends, elbows bent. Pull up hard and hold. Keep breathing. (99) | **Starter** (day 1) | C |
| `door_frame_curl` | Door frame curl | biceps / bw / 2 | reps | default | — | biceps, forearms | arms | muscle | — | 1 | Stand close to a solid door frame, one hand grips it palm up, lean back a little. Curl yourself in. Count both arms. (116) | **Starter** (day 1) | C |
| `band_curl` | Band curl | biceps / eq / 1 | reps | default | resistance_band | biceps | arms | muscle, lean | — | 1 | Stand on the band, elbows at your sides. Curl up, lower slowly. Check the band for tears. (89) | **Starter** (day 1) | S36 (A) |
| `hammer_curl` | Hammer curl | biceps / eq / 3 | weight, reps | default | dumbbell | biceps, forearms | arms | muscle, strength | `db_curl` | 2 | Thumbs up, elbows at your sides. Curl up, lower slowly. No swinging. (68) | Dumbbell curl 12 reps (loaded set) + 4 sessions | C; numbers [My suggestion] |
| `close_incline_push_up` | Close-hand incline push-up | triceps / bw / 1 | reps | default | — | triceps, chest | arms, chest | muscle, lean | `close_grip_push_up` | 1 | Hands close on a sturdy table or counter, elbows by your ribs. Lower your chest to the edge, push away. (103) | **Starter** (day 1) | S9 (B: hands higher = lighter), S31 (B) |
| `table_triceps_extension` | Table triceps extension | triceps / bw / 2 | reps | default | — | triceps | arms | muscle | — | 1 | Hands on a sturdy table edge, body straight. Bend only your elbows, head toward the table, push back. (101) | **Starter** (day 1) | C |
| `chair_dip` | Chair dip (knees bent) | triceps / bw / 4 | reps | default | — | triceps, shoulders | arms | muscle, strength | — | 3 | Hands on a sturdy chair behind you, knees bent. Lower until elbows reach 90 degrees, push up. Stop if a shoulder hurts. (119) | (Close-grip push-up 10 reps OR Table triceps extension 15 reps) + 6 sessions | C; numbers [My suggestion] |
| `band_triceps_extension` | Band overhead extension | triceps / eq / 1 | reps | default | resistance_band | triceps | arms | muscle, lean | — | 1 | Stand on the band, hands behind your head, elbows up. Straighten your arms, lower slowly. Check the band for tears. (115) | **Starter** (day 1) | S36 (A) |
| `db_kickback` | Dumbbell kickback | triceps / eq / 2 | weight, reps | default | dumbbell | triceps | arms | muscle | — | 1 | One hand on a chair, flat back. Upper arm still by your side, straighten the arm back. Light weight. (100) | **Starter** (day 1) | C |
| `db_overhead_extension` | Dumbbell overhead extension | triceps / eq / 3 | weight, reps | default | dumbbell | triceps | arms | muscle, strength | — | 3 | Hold one dumbbell overhead in both hands. Lower it behind your head, elbows forward, press up. Start light. (107) | (Dumbbell kickback 12 reps (loaded set) OR Band overhead extension 15 reps) + 6 sessions | C; numbers [My suggestion] |
| `towel_squeeze_hold` | Towel squeeze hold | forearms_grip / bw / 1 | time | default | — | forearms, grip | arms | strength | — | 1 | Roll up a towel and squeeze it hard in one hand. Hold and keep breathing. Time one hand, then the other. (104) | **Starter** (day 1) | C |
| `towel_wring` | Towel wring | forearms_grip / bw / 2 | reps | default | — | forearms, grip | arms | strength, stamina | — | 1 | Hold a rolled towel in both hands. Wring it hard one way, then the other. Count both ways. (90) | **Starter** (day 1) | C |
| `farmer_carry` | Farmer carry | forearms_grip / eq / 2 | weight, time | same weight, beat time | dumbbell | grip, forearms, core | arms, core | strength, stamina | — | 1 | A dumbbell in each hand, stand tall, walk slowly. Same weight to compare. Set them down, do not drop. (101) | **Starter** (day 1) | C (loaded carries: coaching practice) |
| `db_wrist_curl` | Dumbbell wrist curl | forearms_grip / eq / 3 | weight, reps | default | dumbbell | forearms | arms | muscle | — | 2 | Forearm on your thigh, palm up, light dumbbell. Curl the wrist up, lower slowly. (80) | Farmer carry 45s (loaded set) + 4 sessions | C; numbers [My suggestion] |
| `towel_hang` | Towel hang | forearms_grip / eq / 4 | time | default | pullup_bar | grip, forearms, back | arms, back | strength | `dead_hang` | 4 | Hang two strong towels over the bar, hold them, hang with straight arms. Low bar first. Step down, do not drop. (111) | Dead hang 45s + 10 sessions | C; numbers [My suggestion] |
| `curl_up` | Curl-up | core / bw / 3 | reps | default | — | abs | core | stamina, muscle | `sit_up` | 2 | On your back, one knee bent, hands under your low back. Lift head and shoulders a little, hold 2 s, lower. (106) | Dead bug 10 reps + 2 sessions | S17 (C: lower spine load than a sit-up); numbers [My suggestion] |
| `band_pallof_press` | Band Pallof press | core / eq / 1 | reps | default | resistance_band | core, obliques | core | strength, stamina | — | 1 | Band tied to something solid at chest height, at your side. Press your hands straight out; do not let it twist you. (115) | **Starter** (day 1) | C (anti-rotation; S17 family) |
| `suitcase_carry` | Suitcase carry | core / eq / 2 | weight, time | same weight, beat time | dumbbell | obliques, core, grip | core | strength, stamina | — | 1 | One dumbbell in one hand, stand tall, walk slowly without leaning. Switch hands. Same weight to compare. (104) | **Starter** (day 1) | C (loaded carries) |
| `hanging_knee_raise` | Hanging knee raise | core / eq / 3 | reps | default | pullup_bar | abs, hip flexors, grip | core | strength, muscle | `hanging_leg_raise` | 3 | Hang still from the bar. Lift your knees to hip height, lower slowly. No swinging. Step down, do not drop. (106) | Dead hang 20s + (Standing knee raise 30 reps OR Lying leg raise 10 reps) + 6 sessions | C; numbers [My suggestion] |
| `chair_squat` | Sit-to-stand | legs / bw / 1 | reps | default | — | quads, glutes | legs | muscle, lean | `squat` | 1 | Sit on a sturdy chair against a wall. Stand up without your hands, sit down slowly. (83) | **Starter** (day 1) | S38 (B: valid test of leg strength) |
| `towel_leg_curl` | Towel leg curl | legs / bw / 7 | reps | default | — | hamstrings, glutes | legs | muscle, strength | — | 3 | On your back, heels on a towel on a smooth floor. Lift your hips, slide your heels in and out. Hips stay up. (108) | Glute bridge 20 reps + 6 sessions | C; numbers [My suggestion] |
| `clamshell` | Clamshell | glutes / bw / 1 | reps | default | — | side glutes | legs | muscle, lean | — | 1 | Lie on your side, knees bent, feet together. Open the top knee, hips still, lower slowly. Count both sides. (107) | **Starter** (day 1) | S39 (B) |
| `band_lateral_walk` | Band side walk | glutes / eq / 1 | reps | default | resistance_band | side glutes | legs | muscle, lean | — | 1 | Band above your knees, knees soft, hips back a little. Step sideways, keep the band tight. Count steps both ways. (113) | **Starter** (day 1) | S39 (B), S36 (A) |
| `db_glute_bridge` | Dumbbell glute bridge | glutes / eq / 2 | weight, reps | default | dumbbell | glutes, hamstrings | legs | muscle, strength, lean | — | 1 | On your back, hold a dumbbell on your hips with both hands. Push through your heels, squeeze, lower slowly. (107) | **Starter** (day 1) | S1 (A), S33 (B) |
| `barbell_hip_thrust` | Barbell hip thrust | glutes / eq / 3 | weight, reps | default | barbell, bench | glutes, hamstrings | legs | muscle, strength | — | 4 | Upper back on a bench against a wall, padded bar on your hips. Push up to a straight line, lower slowly. Start light. (117) | (Dumbbell glute bridge 12 reps (loaded set) OR Hip thrust (bodyweight) 20 reps) + 15 sessions | S33 (B); numbers [My suggestion] |
| `calf_raise` | Standing calf raise | calves / bw / 1 | reps | default | — | calves | legs | muscle, stamina | — | 1 | Hold a wall. Rise high onto your toes, lower slowly. (52) | **Starter** (day 1) | C |
| `step_calf_raise` | Step calf raise | calves / bw / 2 | reps | default | — | calves | legs | muscle, stamina | `calf_raise` | 1 | Balls of your feet on the bottom stair, hold the rail. Lower your heels a little, rise high. (92) | **Starter** (day 1) | C |
| `single_leg_calf_raise` | Single-leg calf raise | calves / bw / 3 | reps | default | — | calves | legs | muscle, strength | `calf_raise` | 2 | Hold a wall, one foot up. Rise high, lower slowly. Log one leg, then match it with the other. (93) | (Standing calf raise 25 reps OR Step calf raise 20 reps) + 4 sessions | S40 (B) for the 20-rep mark later; parent numbers [My suggestion] |
| `pogo_hop` | Pogo hops | calves / bw / 4 | reps | default | — | calves, ankles | legs, cardio | stamina | — | 3 | Small quick hops on the balls of your feet, knees soft. Land quietly. Stop if your shins hurt. (94) | Single-leg calf raise 20 reps + Jumping jack 60s + 8 sessions | S40 (B), S18 (C) |
| `db_calf_raise` | Dumbbell calf raise | calves / eq / 1 | weight, reps | default | dumbbell | calves | legs | muscle, strength | — | 1 | Dumbbell in one hand, other hand on a wall. Rise high onto your toes, lower slowly. Start light. (96) | **Starter** (day 1) | S1 (A) |
| `machine_calf_raise` | Machine calf raise | calves / eq / 2 | weight, reps | default | calf_raise_machine | calves | legs | muscle, strength | — | 1 | Shoulders under the pads, balls of your feet on the edge. Rise high, lower slowly. Start light. (95) | **Starter** (day 1) | S2 (A: machines vs free weights similar) |
| `db_single_leg_calf_raise` | Dumbbell single-leg calf raise | calves / eq / 3 | weight, reps | default | dumbbell | calves | legs | muscle, strength | `db_calf_raise` | 3 | Dumbbell in one hand, other hand on a wall, one foot up. Rise high, lower slowly. Log one leg. Start light. (107) | Single-leg calf raise 20 reps + Dumbbell calf raise 15 reps (loaded set) + 8 sessions | S40 (B); numbers [My suggestion] |
| `cat_cow` | Cat-cow | mobility / bw / 1 | time | default | — | spine, back | back | — (none fits) | — | 1 | On hands and knees, slowly round your back, then let it dip a little. Move with your breath. No pain. (101) | **Starter** (day 1) | S35 (A), C |
| `childs_pose` | Child's pose | mobility / bw / 2 | time | default | — | back, hips, shoulders | back | — (none fits) | — | 1 | Knees wide, sit back toward your heels, arms forward. Breathe slowly. No pain. A pillow under your hips helps. (110) | **Starter** (day 1) | S35 (A) |
| `hip_flexor_stretch` | Kneeling hip flexor stretch | mobility / bw / 3 | time | default | — | hip flexors, quads | legs | — (none fits) | — | 2 | Kneel on a folded towel, one foot forward. Tuck your hips, shift forward gently. No pain. Time each side. (105) | Child's pose 30s + 2 sessions | S35 (A: hold 10-30 s); sessions [My suggestion] |
| `towel_hamstring_stretch` | Towel hamstring stretch | mobility / bw / 4 | time | default | — | hamstrings, calves | legs | — (none fits) | — | 2 | On your back, towel around one foot. Raise the straight leg until you feel a stretch. No pain. Time each side. (110) | Cat-cow 30s + 3 sessions | S35 (A); sessions [My suggestion] |
| `doorway_chest_stretch` | Doorway chest stretch | mobility / bw / 5 | time | default | — | chest, front shoulders | chest, shoulders | — (none fits) | — | 2 | Forearm on a door frame, elbow at shoulder height. Step through gently. No pain or tingling. Time each side. (108) | Child's pose 30s + 3 sessions | S35 (A); sessions [My suggestion] |
| `worlds_greatest_stretch` | Lunge with reach | mobility / bw / 6 | time | default | — | hips, upper back, hamstrings | legs, back | — (none fits) | — | 3 | Long lunge, back knee down. Hand inside the front foot, turn and reach the other arm up. No pain. Both sides. (109) | Kneeling hip flexor stretch 30s + 6 sessions | S35 (A), C |
| `deep_squat_hold` | Deep squat hold | mobility / bw / 7 | time | default | — | hips, ankles, back | legs | — (none fits) | — | 3 | Hold a door frame, sit into a deep squat, heels down if you can. Stand up slowly. Stop if your knees hurt. (106) | Kneeling hip flexor stretch 30s + Bodyweight squat 15 reps + 6 sessions | S35 (A), C |
| `band_pass_through` | Band pass-through | mobility / eq / 1 | reps | default | resistance_band | shoulders, chest | shoulders | — (none fits) | — | 1 | Wide grip on a band, arms straight. Lift it over your head and behind you, then back. Grip wider if it pinches. (111) | **Starter** (day 1) | C |
| `foam_roll_calves` | Foam roll calves | mobility / eq / 2 | time | default | foam_roller | calves | legs | — (none fits) | — | 1 | Calves on the roller, hands behind you. Roll slowly from ankle to knee. No pain; skip sore or swollen spots. (108) | **Starter** (day 1) | S41 (A) |
| `foam_roll_upper_back` | Foam roll upper back | mobility / eq / 3 | time | default | foam_roller | upper back | back | — (none fits) | — | 2 | Roller under your shoulder blades, hands behind your head. Roll slowly. Upper back only, not neck or low back. (110) | Foam roll calves 60s + 3 sessions | S41 (A); numbers [My suggestion] |

### 5.1 Every new or changed unlock rule, as JSON (for the PM)

`loaded: true` is the proposed N4 field (6.2). Rules not listed are unchanged from main.

```text
band_chest_press: {"type":"start"}
db_floor_press: {"type":"start"}
db_bench_press: {"type":"all","rules":[{"type":"any","rules":[{"type":"record","exerciseId":"db_floor_press","value":12,"measure":"reps","loaded":true},{"type":"record","exerciseId":"push_up","value":15}]},{"type":"sessions","count":6}]}
bench_press: {"type":"any","rules":[{"type":"all","rules":[{"type":"sessions","count":15},{"type":"record","exerciseId":"push_up","value":15}]},{"type":"all","rules":[{"type":"record","exerciseId":"db_bench_press","value":10,"measure":"reps","loaded":true},{"type":"sessions","count":15}]}]}
prone_y_raise: {"type":"start"}
door_frame_row: {"type":"start"}
reverse_snow_angel: {"type":"all","rules":[{"type":"record","exerciseId":"prone_y_raise","value":15},{"type":"sessions","count":3}]}
band_row: {"type":"start"}
db_row: {"type":"start"}
deadlift: {"type":"all","rules":[{"type":"level","level":10},{"type":"any","rules":[{"type":"record","exerciseId":"db_rdl","value":10,"measure":"reps","loaded":true},{"type":"record","exerciseId":"single_leg_glute_bridge","value":15}]}]}
high_plank: {"type":"start"}
incline_pike_push_up: {"type":"start"}
plank_shoulder_tap: {"type":"any","rules":[{"type":"all","rules":[{"type":"record","exerciseId":"plank","value":40},{"type":"record","exerciseId":"push_up","value":10}]},{"type":"all","rules":[{"type":"record","exerciseId":"high_plank","value":30},{"type":"sessions","count":3}]}]}
pike_push_up: {"type":"any","rules":[{"type":"record","exerciseId":"push_up","value":12},{"type":"all","rules":[{"type":"record","exerciseId":"incline_pike_push_up","value":12},{"type":"sessions","count":4}]}]}
elevated_pike_push_up: {"type":"all","rules":[{"type":"record","exerciseId":"pike_push_up","value":12},{"type":"sessions","count":8}]}
wall_handstand_hold: {"type":"all","rules":[{"type":"record","exerciseId":"elevated_pike_push_up","value":10},{"type":"sessions","count":12}]}
handstand_push_up: {"type":"any","rules":[{"type":"all","rules":[{"type":"level","level":20},{"type":"record","exerciseId":"pike_push_up","value":15}]},{"type":"all","rules":[{"type":"record","exerciseId":"wall_handstand_hold","value":30},{"type":"record","exerciseId":"elevated_pike_push_up","value":12},{"type":"sessions","count":20}]}]}
band_pull_apart: {"type":"start"}
db_press: {"type":"start"}
db_lateral_raise: {"type":"all","rules":[{"type":"record","exerciseId":"db_press","value":10,"measure":"reps","loaded":true},{"type":"sessions","count":4}]}
overhead_press: {"type":"all","rules":[{"type":"level","level":12},{"type":"any","rules":[{"type":"record","exerciseId":"db_press","value":8,"measure":"reps","loaded":true},{"type":"record","exerciseId":"pike_push_up","value":10}]}]}
towel_curl_hold: {"type":"start"}
door_frame_curl: {"type":"start"}
band_curl: {"type":"start"}
db_curl: {"type":"start"}
hammer_curl: {"type":"all","rules":[{"type":"record","exerciseId":"db_curl","value":12,"measure":"reps","loaded":true},{"type":"sessions","count":4}]}
close_incline_push_up: {"type":"start"}
table_triceps_extension: {"type":"start"}
close_grip_push_up: {"type":"any","rules":[{"type":"all","rules":[{"type":"record","exerciseId":"push_up","value":12},{"type":"record","exerciseId":"wide_push_up","value":10}]},{"type":"all","rules":[{"type":"record","exerciseId":"close_incline_push_up","value":15},{"type":"sessions","count":4}]}]}
chair_dip: {"type":"all","rules":[{"type":"any","rules":[{"type":"record","exerciseId":"close_grip_push_up","value":10},{"type":"record","exerciseId":"table_triceps_extension","value":15}]},{"type":"sessions","count":6}]}
diamond_push_up: {"type":"any","rules":[{"type":"record","exerciseId":"push_up","value":25},{"type":"all","rules":[{"type":"record","exerciseId":"close_grip_push_up","value":15},{"type":"sessions","count":10}]}]}
band_triceps_extension: {"type":"start"}
db_kickback: {"type":"start"}
db_overhead_extension: {"type":"all","rules":[{"type":"any","rules":[{"type":"record","exerciseId":"db_kickback","value":12,"measure":"reps","loaded":true},{"type":"record","exerciseId":"band_triceps_extension","value":15}]},{"type":"sessions","count":6}]}
dips: {"type":"any","rules":[{"type":"record","exerciseId":"push_up","value":25},{"type":"all","rules":[{"type":"record","exerciseId":"chair_dip","value":15},{"type":"sessions","count":12}]}]}
towel_squeeze_hold: {"type":"start"}
towel_wring: {"type":"start"}
dead_hang: {"type":"start"}
farmer_carry: {"type":"start"}
db_wrist_curl: {"type":"all","rules":[{"type":"record","exerciseId":"farmer_carry","value":45,"measure":"time","loaded":true},{"type":"sessions","count":4}]}
towel_hang: {"type":"all","rules":[{"type":"record","exerciseId":"dead_hang","value":45},{"type":"sessions","count":10}]}
knee_raise: {"type":"start"}
dead_bug: {"type":"start"}
curl_up: {"type":"all","rules":[{"type":"record","exerciseId":"dead_bug","value":10},{"type":"sessions","count":2}]}
band_pallof_press: {"type":"start"}
suitcase_carry: {"type":"start"}
hanging_knee_raise: {"type":"all","rules":[{"type":"record","exerciseId":"dead_hang","value":20},{"type":"any","rules":[{"type":"record","exerciseId":"knee_raise","value":30},{"type":"record","exerciseId":"leg_raise","value":10}]},{"type":"sessions","count":6}]}
hanging_leg_raise: {"type":"any","rules":[{"type":"all","rules":[{"type":"record","exerciseId":"leg_raise","value":15},{"type":"record","exerciseId":"dead_hang","value":30}]},{"type":"all","rules":[{"type":"record","exerciseId":"hanging_knee_raise","value":12},{"type":"sessions","count":12}]}]}
chair_squat: {"type":"start"}
squat: {"type":"start"}
towel_leg_curl: {"type":"all","rules":[{"type":"record","exerciseId":"glute_bridge","value":20},{"type":"sessions","count":6}]}
goblet_squat: {"type":"start"}
leg_press: {"type":"start"}
barbell_squat: {"type":"any","rules":[{"type":"all","rules":[{"type":"sessions","count":15},{"type":"record","exerciseId":"squat","value":25}]},{"type":"all","rules":[{"type":"record","exerciseId":"goblet_squat","value":12,"measure":"reps","loaded":true},{"type":"sessions","count":15}]}]}
clamshell: {"type":"start"}
glute_bridge: {"type":"start"}
band_lateral_walk: {"type":"start"}
db_glute_bridge: {"type":"start"}
barbell_hip_thrust: {"type":"all","rules":[{"type":"any","rules":[{"type":"record","exerciseId":"db_glute_bridge","value":12,"measure":"reps","loaded":true},{"type":"record","exerciseId":"hip_thrust","value":20}]},{"type":"sessions","count":15}]}
calf_raise: {"type":"start"}
step_calf_raise: {"type":"start"}
single_leg_calf_raise: {"type":"all","rules":[{"type":"any","rules":[{"type":"record","exerciseId":"calf_raise","value":25},{"type":"record","exerciseId":"step_calf_raise","value":20}]},{"type":"sessions","count":4}]}
pogo_hop: {"type":"all","rules":[{"type":"record","exerciseId":"single_leg_calf_raise","value":20},{"type":"record","exerciseId":"jumping_jack","value":60},{"type":"sessions","count":8}]}
db_calf_raise: {"type":"start"}
machine_calf_raise: {"type":"start"}
db_single_leg_calf_raise: {"type":"all","rules":[{"type":"record","exerciseId":"single_leg_calf_raise","value":20},{"type":"record","exerciseId":"db_calf_raise","value":15,"measure":"reps","loaded":true},{"type":"sessions","count":8}]}
bike: {"type":"start"}
treadmill_run: {"type":"start"}
cat_cow: {"type":"start"}
childs_pose: {"type":"start"}
hip_flexor_stretch: {"type":"all","rules":[{"type":"record","exerciseId":"childs_pose","value":30},{"type":"sessions","count":2}]}
towel_hamstring_stretch: {"type":"all","rules":[{"type":"record","exerciseId":"cat_cow","value":30},{"type":"sessions","count":3}]}
doorway_chest_stretch: {"type":"all","rules":[{"type":"record","exerciseId":"childs_pose","value":30},{"type":"sessions","count":3}]}
worlds_greatest_stretch: {"type":"all","rules":[{"type":"record","exerciseId":"hip_flexor_stretch","value":30},{"type":"sessions","count":6}]}
deep_squat_hold: {"type":"all","rules":[{"type":"record","exerciseId":"hip_flexor_stretch","value":30},{"type":"record","exerciseId":"squat","value":15},{"type":"sessions","count":6}]}
band_pass_through: {"type":"start"}
foam_roll_calves: {"type":"start"}
foam_roll_upper_back: {"type":"all","rules":[{"type":"record","exerciseId":"foam_roll_calves","value":60},{"type":"sessions","count":3}]}
```

## 6. The old review's findings

### 6.1 S2 — every home-kit move is reachable through home-kit moves

Checked by a script (section 9): for each kit, take the moves doable with it, start from the
starters, and add a move when its rule can be met using records of moves already reached (sessions,
streak and level rules are always reachable). "Stuck" = doable but never unlockable with that kit.

| kit | equipment | day-1 moves | doable | reachable | stuck |
|---|---|---|---|---|---|
| Bodyweight only | — | 25 | 74 | 74 | 0 |
| Home kit (review S2) | mat, pullup_bar, dumbbell, resistance_band | 44 | 107 | 107 | 0 |
| "Home basics" preset | mat, resistance_band, jump_rope, dumbbell | 43 | 99 | 99 | 0 |
| "Park" preset | pullup_bar, dip_bars | 26 | 84 | 84 | 0 |
| "Full gym" preset | all 37 items | 49 | 125 | 125 | 0 |

Key paths (all inside the home kit): pull-up = `dead_hang` (starter) → `negative_pull_up` (30 s)
→ `pull_up` (5); chin-up = `negative_pull_up` 4; hanging moves = `dead_hang` + `knee_raise`/
`leg_raise`; `db_bench_press` needs a bench (not in the kit), so it also opens from push-up 15;
`barbell_squat`/`bench_press` keep main's bodyweight branches (squat 25 / push-up 15) so a barbell
user who never touched dumbbells is not stuck. No move needs a machine as a prerequisite.

### 6.2 N4 — unlock records on weight moves need a loaded set

**My call: yes, require `weightKg > 0`, but no minimum kg.**
- Why > 0: main logs 0 kg as "at bodyweight". A 0 kg "dumbbell row" is a different, unloaded move; it
  does not show that the loaded pattern is learned, which is what the gate is for (L1, L4).
- Why no kg number: there is no source that ties a dumbbell weight to readiness for the next move,
  and a fixed kg would block smaller or lighter users. [My suggestion]
- Today `bests.reps` is the best reps of **any** set, so 0 kg × 12 meets "12 reps". Proposed engine
  change for the PM: `{ type: 'record', exerciseId, value, measure, loaded: true }` = best of
  `measure` over sets with `weightKg > 0` only. Shown as "12 reps with weight" in `describeRule`.
- Applies to every **new** edge whose parent's main measure is weight (9 edges, marked "loaded set").
- **Two main edges** also get it: `deadlift ← db_rdl 10 reps` and `overhead_press ← db_press 8 reps`.
  This is the only place where a main rule gets stricter. It can only re-lock someone who met that
  branch with 0 kg sets and no other branch. **[Not checked]** on Boss R's data: the PM should count
  `db_rdl`/`db_press` sets with weight 0 before shipping; if any user depends on them, keep the old
  branch for those ids.
- Not applied to `hip_thrust` and `bulgarian_split_squat` (main measure reps; bodyweight sets are the
  real move there) or to time moves.
- Carries (`farmer_carry`, `suitcase_carry`) use `beat: same weight, beat time`; their gates read
  `time` with `loaded: true`.

### 6.3 Safety lines kept (and added)

- Heavy barbell cues on main are unchanged: `bench_press` "Use a spotter for heavy sets",
  `barbell_squat` "Start light; use a rack", `deadlift` and `overhead_press` "Start light". New
  `barbell_hip_thrust` says "Start light"; every new dumbbell press says "Start light".
- **Handstand.** New `wall_handstand_hold` cue ends "Come down if dizzy. High blood pressure or eye
  problems: ask a doctor." Main's `handstand_push_up` cue has **no** health line (the old build had
  restored one in commit 99d70e4). Proposed cue (125 chars): "Handstand against a wall, lower head to
  a pad, press up. Spotter at first. High blood pressure or eye problems: ask a doctor." [S37, B]
- `wall_sit` (secret, requires `squat`) can now drop from a chest after day 1, because `squat` is a
  starter. Proposed cue: "Back on the wall, slide down until your thighs are level, hold. Go
  higher if your knees hurt." [C]
- Dips at home: `chair_dip` cue limits depth to 90 degrees and says "Stop if a shoulder hurts".
- Every stretch says "No pain"; foam rolling says "skip sore or swollen spots" and "not neck or low
  back"; pogo hops say "Stop if your shins hurt".
- Note: main's `sprint_100m` cue is 197 characters (over the 130 limit). Not changed here; the PM may
  want ux-designer to shorten it without losing "warm up" and "stop if the back of your thigh pulls".

## 7. Interactions with main's rules

### 7.1 Q16 — deleted data re-locks

Unlocks stay derived from data. The rule change itself never takes anything away (L12):
15 main ids are promoted to `start`, 9 get `any[main, new]`, 52 are unchanged, 2 get the N4 edit (15 + 9 + 52 + 2 = 78).
After the change, deleting wrong data still re-locks what only that data earned, exactly as today.
Promoted starters can no longer be re-locked by deleting data (they are free now); that is intended.

### 7.2 Secrets and `requires`

All 5 secrets keep `type: 'secret'` and their `requires` (bear crawl ← plank, wall sit ← squat,
superman ← bird dog, shadow boxing ← run in place, skater jump ← jumping jack, as Boss R approved in
Q21). Two effects: `wall_sit` and `shadow_boxing` can drop on day 1 now (their bases are starters):
both are low-impact, and wall sit gets a knee line (6.3). No new secrets. `requires` is only read
when a chest opens, so it never re-locks a secret already found.

### 7.3 Variations (`base`)

New variations name their base: `incline_pike_push_up`, `elevated_pike_push_up` → `pike_push_up`;
`wall_handstand_hold` → `handstand_push_up`; `close_incline_push_up` → `close_grip_push_up`;
`curl_up` → `sit_up`; `chair_squat` → `squat`; `hammer_curl` → `db_curl`; `towel_hang` →
`dead_hang`; `hanging_knee_raise` → `hanging_leg_raise`; `step_calf_raise`, `single_leg_calf_raise`
→ `calf_raise`; `db_single_leg_calf_raise` → `db_calf_raise`. Some are **regressions whose base is
still locked** (hands-up pike, close-hand incline, sit-to-stand, curl-up, hanging knee raise). Main's UI
already hides a locked base's name (Progress, ExerciseDemo), so no surprise is spoiled. A regression
being a starter matches round-1 principle 3 ("regressions are never locked").

### 7.4 Q24 / Q27 — does a variation count as a full unlock for gear?

**Recommendation: yes, keep it a full unlock (today's default).** Reason: Boss R's current gear count
already includes the variations he unlocked; counting them less would lower his gear, which is the
visible re-lock the reviewer flagged. If 130 moves make gear come too fast, **add new gear tiers above
27**; never raise an existing threshold. [Design choice; the balance sim decides the new tiers]
Still Boss R's call (Q24/Q27 stay open).

### 7.5 Starters and avatar gear (never lower his gear)

The old build counted "earned unlocks only (starters excluded)" with raised thresholds; moves that
had been earned on main became starters, stopped counting, and his gear dropped. Proposed rule:

- **Gear count** = main's 5 day-1 starters (main's `STARTER_IDS` today: `incline_push_up`,
  `push_up`, `knee_push_up`, `run`, `run_in_place`, frozen as a constant)
  + every **promoted** starter whose **main rule** is met (`gearRule`, table below)
  + every other unlocked move that is not a starter (ladder unlocks and chest secrets).
  New starters never count: they are free on day 1.
- **Thresholds unchanged** (6/8/11/15/20/27). New tiers may be appended above 27 only.
- Why it never lowers gear: every id unlocked on main is still unlocked (L12), and it counts under
  exactly the condition it counted under on main (promoted ones by their old rule; the rest by a rule
  that contains main's). So the count can only stay the same or grow. Proved on 400 random histories
  (section 9). A new user on day 1 counts 5, like main today (main's comment "Day 1 has 4 starters"
  is out of date since `knee_push_up` became a starter in round 2).
- Equipment note: main counts **visible** unlocks (doable with the user's equipment, or already
  revealed). Keep that: apply the gear count to visible unlocks only.

| promoted starter | counts toward gear when (main's old rule) |
|---|---|
| `band_row` | 7 sessions |
| `db_row` | 6 sessions |
| `high_plank` | Plank 20s |
| `band_pull_apart` | Band row 12 reps |
| `db_press` | 12 sessions |
| `db_curl` | 14 sessions |
| `dead_hang` | 8 sessions |
| `knee_raise` | 3 sessions |
| `dead_bug` | 5 sessions |
| `squat` | 2-day streak |
| `goblet_squat` | Bodyweight squat 20 reps |
| `leg_press` | 16 sessions |
| `glute_bridge` | 8 sessions |
| `bike` | 11 sessions |
| `treadmill_run` | 9 sessions |

Engine needs for the PM (no code here): `Exercise.group` (12 values; main's 7-value `focus` cannot
hold biceps/triceps/grip/glutes/calves/mobility), the `loaded` flag on record rules, and a
`gearRule` (or a fixed map) for the 15 promoted ids. Mobility moves have `goals: []` because no
main goal fits; the PM may add a goal or focus for them. **[Not checked]** how `profileScore`
treats empty goals.

## 8. Pacing notes for `game-designer` (the sim decides)

- Day 1, no equipment: 25 open moves (main: 4); full gym: 49. Main's starter plan stays 3 moves and
  Train is grouped by body part, so the screen does not show 25 at once.
- Ladder unlocks are record-gated, so a steady user cannot unlock many on one day; sessions in new
  rules are small (2–20). Check "max unlocks in one day" and "first push-up variation day" for
  steady, casual and home.
- **Cut list** (6 new moves no other move depends on, so removing them breaks no group or path):
  `reverse_snow_angel`, `towel_hang`, `db_wrist_curl`, `worlds_greatest_stretch`,
  `foam_roll_upper_back`, `db_single_leg_calf_raise`.
- Mobility "records": longer is not always better. [My suggestion] the number to beat for a stretch
  stops growing at 60 s per side (S35 total dose); the PM can cap `nextTarget` for the mobility group.

## 9. Checks run (proof)

Script in the scratchpad (not in the repo) imports main's `src/core/exercises.ts`, `equipment.ts`,
`rules.ts` and the proposal as data. Results:

- `ALL CHECKS PASS`: 130 rows; all 78 main ids present once; no new id clashes; every equipment id
  exists; every record names an existing move and a measure that move has; parent tier ≤ child tier
  (main's unit test rule); same-ladder parent rank < child rank; ranks 1..n per ladder; no cycles;
  every group has ≥ 2 + 2 starters; every new cue ≤ 130 characters; every changed main rule keeps
  main's rule as a branch (or is `start`, or is one of the 2 N4 edits).
- Reachability: 0 stuck moves in all 5 kits (table in 6.1).
- Negative test: injecting 3 errors (missing `loaded`, duplicate rank, a gym-machine parent for a
  home move) made the checker report all 3.
- Randomized history test (400 users, up to 120 days, random sets on main ids, main's own
  `buildStats` and `ruleMet`; gear counted with main's 5 `STARTER_IDS` + `gearRule` for promoted ids
  + non-start unlocks; full-gym equipment): **unlocks lost 0, gear lower 0**, gear same 391, gear
  higher 9. **[Not checked]**: the `loaded` flag (main's `ruleMet` ignores it today), so the N4 edge
  case in 6.2 is not covered by this test; and the equipment-filtered (visible) count was not
  simulated separately.

## 10. Sources

Used again from `docs/research/EXERCISE-LADDER.md` (status and links there): S1 ACSM 2009 (A),
S2 ACSM 2026 (A), S3 WHO 2020 (A, opened in round 2), S4/S23/S24 Compendium 2024 (B, opened in
round 2), S7 Kikuchi 2017 (B, opened), S9 Ebben 2011 (B), S10 Wewege 2017 (A), S11 Scoubeau 2022 (A,
opened), S16 Fenwick 2009 (B), S17 McGill (C), S18 plyometric progression (C), S19 Lally 2010 (B),
S20 Kaushal & Rhodes 2015 (B), S22 split squat (C), S25 Gist 2014 (A), S26 Nielsen 2014 (B), S28
Cooper 1968 (B), S29 Danielsson 2020 (B, opened), S31 Cogley 2005 (B), S32 Youdas 2010 (B), S33
Contreras 2015 (B). C = coaching convention (no trial found for the order).

New this round (all **search only**; `pmc.ncbi.nlm.nih.gov` did not resolve in this container):

| Code | Source | What we use | Link | Grade |
|---|---|---|---|---|
| S35 | Garber CE et al. ACSM position stand: quantity and quality of exercise for cardiorespiratory, musculoskeletal and neuromotor fitness. *Med Sci Sports Exerc* 2011;43(7):1334–1359. DOI 10.1249/MSS.0b013e318213fefb | Stretch holds 10–30 s (older adults 30–60 s), 2–4 repeats, ≥2–3 days a week, to tightness or slight discomfort. The "60 s total" is a derived number, not a stated rule | [PubMed 21694556](https://pubmed.ncbi.nlm.nih.gov/21694556/); table reproduced at [UNM summary](https://www.unm.edu/~lkravitz/Article%20folder/ACSMGuidelinesUNM.pdf) | A |
| S36 | Lopes JSS et al. Effects of training with elastic resistance versus conventional resistance on muscular strength: a systematic review and meta-analysis. *SAGE Open Med* 2019;7. 8 studies; no meaningful difference for upper or lower limb strength (an erratum, PMC7485002, corrects one SMD) | Band moves are fair starters | [PMC6383082](https://pmc.ncbi.nlm.nih.gov/articles/PMC6383082), [DOAJ](https://doaj.org/article/f76933a02f3a4ff08fd3d81de9169831) | A |
| S37 | Baskaran M et al. Intraocular pressure changes and ocular biometry during Sirsasana (headstand). *J Glaucoma* 2006 (10 volunteers: pressure more than doubled, reversible); Jasien JV et al. *PLoS One* 2015 (head-down yoga poses raised pressure in people with and without glaucoma) | Handstand health line | [PMC4689525](https://pmc.ncbi.nlm.nih.gov/articles/PMC4689525), [AOA news](https://www.aoa.org/news/clinical-eye-care/head-down-yoga-poses-increase-eye-pressure-in-glaucoma-patients) | B |
| S38 | Jones CJ, Rikli RE, Beam WC. A 30-s chair-stand test as a measure of lower body strength in community-residing older adults. *Res Q Exerc Sport* 1999;70(2). Reliable; correlated with leg-press strength (r ≈ 0.71–0.78) | Sit-to-stand is a valid strength move (tested in older adults only) | [PubMed 10380242](https://pubmed.ncbi.nlm.nih.gov/10380242/) | B |
| S39 | DiStefano LJ et al. Gluteal muscle activation during common therapeutic exercises. *J Orthop Sports Phys Ther* 2009;39(7):532–540. 21 people, 12 exercises (surface EMG): side-lying abduction highest for gluteus medius; single-leg squat/deadlift highest for gluteus maximus | Clamshell and band side walk as side-glute starters; one-leg moves later | [QxMD record](https://read.qxmd.com/read/19574661/gluteal-muscle-activation-during-common-therapeutic-exercises) | B |
| S40 | Hébert-Losier K et al. Updated reliability and normative values for the standing heel-rise test in healthy adults. *Physiotherapy* 2017. 566 adults 20–81 y, single-leg heel rises to fatigue on a 10° incline: median 24 (men) and 21 (women) | 20 single-leg calf raises ≈ a healthy adult's level → gate for pogo hops and the loaded single-leg raise | [PubMed 28886865](https://pubmed.ncbi.nlm.nih.gov/28886865/) | B |
| S41 | Wilke J et al. Acute effects of foam rolling on range of motion in healthy adults: a systematic review with multilevel meta-analysis. *Sports Med* 2020;50(2):387–402. 26 trials: large short-term range gain vs no exercise; not better than stretching | Foam rolling is a fair mobility option, not a must | [Springer](https://link.springer.com/article/10.1007/s40279-019-01205-7) | A |

Not used (could not verify): a heel-rise norm of "25 reps" (Lunsford & Perry 1995; not found);
ab-wheel EMG ranking (only a magazine summary found); suitcase/farmer carry EMG (not found) → carries
stay **C**. Pallof press: **C** (anti-rotation coaching practice).

## 11. Open questions for Boss R (through maxfit-pm)

1. **Q-1 Barbell squat safety.** Add `squat_rack` to `barbell_squat` equipment so it only shows where
   there is a rack with safety bars? Users who already saw it keep it (main's "revealed" list); others
   with a barbell but no rack would no longer see it. — Safety vs. a hidden move. (Coach's Q3.)
2. **Q-2 Household items.** Bodyweight moves use a sturdy chair, table, towel, door frame, wall and a
   bottom stair. OK, or should the door-frame and stair moves be marked "needs a door frame / stairs"
   (new equipment items)? — Some homes do not have them.
3. **Q-3 Gear rule.** OK that new day-1 starters do not count toward avatar gear, and moves you already
   earned keep counting exactly as now (gear never drops)? — Decides how gear looks on day 1.
4. **Q-4 (Q24/Q27 again) Variations.** Keep counting a variation as a full unlock for gear? I
   recommend yes, because counting it less would lower your gear today.
5. **Q-5 Chest starters.** Chest gets 3 bodyweight starters (incline, knee and regular push-up)
   because push-up was always a day-1 move. OK, or keep only 2 and keep push-up open only for you?
   — Your rule was 2 + 2.
6. **Q-6 Weight moves.** OK that a weight move counts toward an unlock only with a weight above 0 kg
   (any weight)? — Stops a 0 kg set from opening a heavier move.
7. **Q-7 Size.** 52 new moves (130 total). Want all, or drop the 6 on the cut list (section 8)?

## 12. Risks (premortem: "Boss R is unhappy a month later because...")

- **R1 — Too many choices on day 1** (25 open moves) → habit drops. Mitigation: starter plan stays 3
  moves; Train grouped and collapsed; balance sim "home" run.
- **R2 — Self-set effort moves** (towel holds, towel wring, self-chosen lean on door-frame moves) give
  records that are easy to "beat" by trying harder or leaning more. Mitigation: labelled a rough guide;
  checked that none of them is a prerequisite for any other move.
- **R3 — Household-item injuries** (chair slides, door frame grip slips). Mitigation: "sturdy",
  "against a wall", "small lean" in every cue; Q-2.
- **R4 — All new sources search only.** A number could be slightly off. Mitigation: grades and links
  listed; no rule depends on a new source's exact number except the 20-rep calf gate (S40, a median,
  set slightly below it).
- **R5 — N4 edit re-locks a move** for someone who logged 0 kg RDL or press sets. Mitigation: PM checks
  the data first (6.2).
- **R6 — Pacing.** Many new record gates could make a casual user's weeks feel empty, or a full-gym
  user unlock too much at once. Mitigation: `npm run balance` steady, casual and home before merge;
  cut list ready.
- **R7 — Engine changes** (`group`, `loaded`, `gearRule`) touch rules and sync. Mitigation: they are
  pure engine fields; unit tests for each; code-reviewer pass.

## 13. Who did what

- `exercise-scientist` (high, this doc): ladder, prerequisites, grades, the checks in section 9.
  One revision: fixed my own gear-count wording (main has 5 day-1 starters, not 4) before handing over.
- Input reused: `fitness-coach` library (ids, names, several cues and safety notes),
  round-1/2 research (S1–S34). Pacing numbers go to `game-designer`; cues to `fitness-coach` for a final
  read; code to `maxfit-pm`.

## 14. Addendum 2026-11-30: curl-up path and casual-user gaps (game-designer questions)

Real goal: a casual user (3 days a week) should earn a first bodyweight step in every group by
day 90, without making any move unsafe or re-locking anything. Data: `scripts/research/proposal.ts`
(updated, `ALL CHECKS PASS`, 0 stuck moves in all 5 kits). Game-designer copies the 4 rules into
`src/core/exercises.ts` and owns the session counts (pacing).

### 14.1 Answer table

| # | Move (first bodyweight step) | Verdict | Exact rule (old rule stays first branch) | Grade |
|---|---|---|---|---|
| 1 | `curl_up` | **OK as built** | `any[ all[dead_bug 8 reps, 2 sessions], streak 2 days ]` | B (curl-up: best muscle work per spine load, S42); [My suggestion] for the numbers |
| 2 | `close_grip_push_up` (triceps) | **(a) add a session branch** | `any[ main, all[close_incline_push_up 15 reps, 4 sessions], all[push_up 11 reps, 14 sessions] ]` | B (S31 narrow hands = more triceps; S9 load is set by body angle, not hand width); numbers [My suggestion] |
| 3 | `sumo_squat` (legs) | **(a)** | `any[ main (squat 12 + 6 sessions), all[squat 10 reps, 18 sessions] ]` | A for 10 reps = a full novice set (S1, 8–12 RM); C for the gate; numbers [My suggestion] |
| 4 | `marching_glute_bridge` (glutes) | **(a)** | `any[ main (glute bridge 15), all[glute_bridge 10 reps, 22 sessions] ]` | A for 10 reps (S1); C for the gate; numbers [My suggestion] |
| 5 | `single_leg_calf_raise` (calves) | **(a)** | `any[ all[(calf_raise 25 OR step_calf_raise 20), 4 sessions], all[calf_raise 11 reps, 26 sessions] ]` | B (S40: healthy adults already do ~21–24 one-leg heel rises); C for the gate; numbers [My suggestion] |

Measure is `reps` for every record (each parent's main measure). New gate values are free on their
parent (push-up 11, squat 10, glute bridge 10, calf raise 11), so they do not open with another move.

### 14.2 Why

**Curl-up (Q1).** The curl-up is the low-load entry to trunk flexion; in a lab study of 12 ab
exercises the partial curl-up gave the best muscle work for the least low-back compression (S42).
It needs no strength gate for safety; the dead-bug gate was only order, and it was my suggestion.
"2 days in a row" counts any session, not two ab sessions, so it does not mean training the same
muscle hard on back-to-back days (the ACSM 48 h rest between hard sessions for one muscle group,
S35, is about training-intensity work; a small 2 s curl-up hold is low load). Keep the cue as it is
(small lift, hold 2 s). Do not copy a streak-only path to `sit_up` or `leg_raise` (more spine or hip
flexor load). Note: the sim's casual user trains Mon–Tue–Wed, so it gets the streak on day 2; a
Mon/Wed/Fri user never has a 2-day streak and takes the dead bug 8 + 2 sessions path. Both are fine.

**Casual gaps (Q2) — options.** (b) lower the readiness gate: rejected, it would change main's gates
(must stay) and speed up everyone. (c) accept: half right. A user who trains a group once every
~9 days progresses slowly (ACSM: each muscle group 2–3 days a week, S1/S35; higher weekly frequency
gave more growth when volume was not matched, S43), so slower unlocks are honest. But 4 groups with
no step in 90 days is a habit risk, and Boss R's first goal is the habit. (a) **picked**: a lower
record that is still one full novice set (10–11 reps, inside 8–12 RM, S1) on the **same movement
pattern**, plus more sessions as proof of showing up. Each child is a small step from its parent:
sumo squat = squat stance change; marching bridge = bridge with one foot lifted; close-grip push-up =
floor push-up with the hands moved in (same body angle, so about the same load, S9); single-leg calf
raise = a normal-function clinical test most healthy adults pass at 20+ reps (S40). For triceps I
used the floor push-up, not the close-hand incline push-up, as the parent: table height carries much
less body weight than the floor (S9), so incline reps do not prove floor readiness; and I did not
open `chair_dip` earlier (shoulder end-range load, cue already says stop if it hurts).

**Ranges for game-designer.** Science allows record 9–11 reps (squat, bridge, push-up) and 10–12
(calf raise), and any session count of 12 or more (about 4 weeks at 3 days a week) [My suggestion].
The counts 14 / 18 / 22 / 26 are staggered only so the four paths do not open on the same day
[Design choice]; tune them freely inside the range.

### 14.3 Sim check (scratch copy of the repo, not committed; same sim)

`npm run balance` on a scratch `exercises.ts` with the 4 rules above:

| Run | Before: triceps / legs / glutes / calves first step | After |
|---|---|---|
| casual groups | never / never / never / never | day 43 / 72 / 73 / 87 |
| casual hints | never / never / never / never | day 64 / never / never / never |
| steady groups | day 44 / 26 / 38 / 73 | day 16 / 20 / 25 / 30 |
| home groups | day 44 / 26 / 38 / 73 | day 16 / 20 / 25 / 30 |
| home hints | day 33 / 48 / never / never | day 16 / 48 / 34 / 39 |

- Casual "hints" still gets no legs, glutes or calves step: that user model almost never trains
  those groups, and no training should mean no unlock (option c holds there).
- Steady/home users also get these steps earlier; that is sound (the gate is still a full set + many
  sessions). Steady groups went from days with 3+ unlocks 22, 25, 44 (max 4) to 22, 25 (4), 44 (4);
  pacing is game-designer's call. **[Not checked]**: unit tests and the repo's own balance runs (no
  code edits here).

### 14.4 New sources (search only; full texts not opened, unm.edu and PubMed blocked here)

| Code | Source | What we use | Link | Grade |
|---|---|---|---|---|
| S42 | Axler CT, McGill SM. Low back loads over a variety of abdominal exercises: searching for the safest abdominal challenge. *Med Sci Sports Exerc* 1997 (issue and pages not checked). 9 people, 12 exercises; partial curl-ups had the best muscle challenge to spine compression ratio; no single exercise trained all ab muscles at low load | Curl-up is safe as an early ab step | [abstract index](https://acnpsearch.tweb-dev.unibo.it/singlejournalindex/7588015) | B |
| S43 | Schoenfeld BJ, Ogborn D, Krieger JW. Effects of resistance training frequency on measures of muscle hypertrophy: a systematic review and meta-analysis. *Sports Med* 2016;46(11):1689–1697. Higher frequency gave a larger effect when volume was not matched; later work finds little difference when volume is matched | Training a group rarely = slower progress, so slower unlocks are honest | [PubMed 27102172](https://pubmed.ncbi.nlm.nih.gov/27102172/) | A |

S35's "48 h between sessions for the same muscle group" is confirmed only in a secondary summary
(Kravitz, UNM), not in the Garber text itself: treat that detail as **search only**.

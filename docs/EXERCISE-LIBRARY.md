# MaxFit Exercise Library (proposal)

> **Note (2026-11-29, PM):** this library was written against v0.1 (38 ids). `main` is v0.4 with 78 ids and a new data model (measures, focus, goals, base, beat, demo). It is input for the rebuild on main, not the final ladder.

Written by `fitness-coach`, 2026-11-29 (GMT+8). Status: **proposal for `game-designer` and `maxfit-pm`**.
No code is changed. The game-designer sets the final unlock numbers and runs `npm run balance`.

## Why this exists

Renz (a beginner) wanted to train abs and had nothing to log, because every core move started
locked. He asked for a library where **every body part has bodyweight AND equipment moves**,
ranked easiest to hardest, and harder moves unlock as he gets stronger. [Source: Renz said, 2026-11-29]

## How to read the tables

- **Two ladders per group:** a bodyweight ladder (no equipment ids) and an equipment ladder.
- **rank** counts inside its own ladder: 1 = easiest bodyweight move, 1 = easiest equipment move.
- **Bodyweight** = no equipment id. Household items (wall, sturdy chair, table, towel, door frame,
  stairs, sofa) count as bodyweight; the cue names the item.
- **starter?** `yes` = open from day 1 (equipment starters only show where the place has that
  equipment). `secret` = only from mystery chests (unchanged). Empty = unlocks from its parent.
- **parent id** = the easier move it grows from. A parent may sit in the other ladder of the same
  group, or (marked "related") in a closely related group.
- **proposed record on parent** = the record on the parent that should unlock this move.
  The game-designer may add a sessions count ("record + show up"). All targets are
  **[My suggestion]** unless a source key is shown. Some rows give an "or" parent so a user who
  trains only at home (or only at the gym) is not blocked.
- **Existing ids** (already in `src/core/exercises.ts`) are in **bold**. All 38 are kept, with the same
  id and name.
- Source keys like [S1] point to the list at the end and to `docs/RESEARCH.md` section 6.

## Rules behind the ladders

| Rule | Why | Source |
|---|---|---|
| Move up by making the same pattern harder (incline → knee → full → decline push-up) | Progressive overload: raise the demand step by step | ACSM 2009 [S1]; progressive push-up variations built strength in a trial [S3] |
| Push-up order: hands raised and knee push-ups are the lightest, feet-raised push-ups the heaviest | Measured force on the hands in each variation | Wurm/Ebben et al. 2011 [S5] |
| A bodyweight move can lead to its weight version (push-up → bench press) | Push-ups and bench press gave similar strength gains at matched effort | Calatayud et al. 2015 [S4] |
| Beginners work in about 8–12 reps; 2–3 days a week | ACSM's novice guidance | ACSM 2009 [S1] |
| Reps unlock target: about **15 clean reps** on the parent (12 for `weight_reps`) | Just past the 8–12 range: once 8–12 is easy, a harder move keeps the right effort | **[My suggestion]**, based on [S1] |
| Holds unlock target: **30 s** for stretches, **30–60 s** for core holds | Stretches: hold 10–30 s per ACSM; core numbers are a coaching choice | Stretch: Garber 2011 [S2]. Core: **[My suggestion]** |
| Core starters are low-load "spine-friendly" moves (dead bug, bird dog, side plank); sit-ups come later | Low-load core moves are a common back-safe base | McGill 2010 and his "Big 3" [S6] (search only, mostly secondary) |
| Cardio starts as run/walk intervals | Couch to 5K starts with 1 min run / 90 s walk, 3 times a week | NHS Couch to 5K [S7] |
| Every big muscle group gets a ladder | WHO: strength work for all major muscle groups on 2+ days a week | WHO 2020 [S8] |
| Mobility is gentle and timed; "no pain" | Stretch to mild tension, not pain | Garber 2011 [S2] (hold time); cue wording **[My suggestion]** |

---

## 1. Chest

**Bodyweight ladder**

| id | name | group | rank | metric | equipment ids | starter? | parent id | proposed record on parent | muscles | cue | safety note |
|---|---|---|---|---|---|---|---|---|---|---|---|
| wall_push_up | Wall push-up | chest | 1 | reps | — | yes | — | — | chest, triceps, shoulders | Hands on a wall at chest height, chest to the wall, push back. | — |
| incline_push_up | Incline push-up | chest | 2 | reps | — | yes | — | — | chest, triceps, shoulders | Hands on a sturdy table or counter, body straight, chest to the edge, push. | Use something that cannot slide. |
| knee_push_up | Knee push-up | chest | 3 | reps | — | | incline_push_up | 15 reps [S5] | chest, triceps, shoulders | Knees on a folded towel, body straight from knees to head, chest down, push. | — |
| **push_up** | **Push-up** | chest | 4 | reps | — | | knee_push_up | 15 reps [S3][S5] | chest, triceps, shoulders, core | Body straight like a plank. Chest close to the floor, then push up. | Today a starter: see Question 1. |
| decline_push_up | Decline push-up | chest | 5 | reps | — | | push_up | 15 reps [S5] | upper chest, shoulders, triceps | Feet on a sturdy chair, hands on the floor, lower slowly. | Put the chair against a wall. |
| **archer_push_up** | **Archer push-up** | chest | 6 | reps | — | | decline_push_up | 12 reps (or push_up 25) | chest, triceps, shoulders | Wide hands, shift your weight to one arm, the other stays straight. | — |

**Equipment ladder**

| id | name | group | rank | metric | equipment ids | starter? | parent id | proposed record on parent | muscles | cue | safety note |
|---|---|---|---|---|---|---|---|---|---|---|---|
| band_chest_press | Band chest press | chest | 1 | reps | resistance_band | yes | — | — | chest, triceps | Band behind your back, press both hands forward, return slowly. | Check the band for tears. |
| machine_chest_press | Machine chest press | chest | 2 | weight_reps | chest_press | yes | — | — | chest, triceps, shoulders | Handles at mid-chest, press out, do not lock elbows hard. | Start light. |
| pec_deck_fly | Pec deck fly | chest | 3 | weight_reps | pec_deck | | machine_chest_press | 12 reps | chest, front shoulders | Soft elbows, bring the pads together, open slowly. | Do not stretch past comfort. |
| db_floor_press | Dumbbell floor press | chest | 4 | weight_reps | dumbbell | | band_chest_press | 15 reps (or push_up 10) | chest, triceps | Lie on the floor, press dumbbells up, lower until elbows touch the floor. | Start light. |
| db_bench_press | Dumbbell bench press | chest | 5 | weight_reps | dumbbell, bench | | db_floor_press | 12 reps (or machine_chest_press 12) | chest, triceps, shoulders | Feet flat, lower to chest level, press up. | Start light. |
| cable_fly | Cable fly | chest | 6 | weight_reps | cable_machine | | pec_deck_fly | 12 reps | chest, front shoulders | Step forward, soft elbows, hug the handles together. | Start light. |
| incline_db_press | Incline dumbbell press | chest | 7 | weight_reps | dumbbell, incline_bench | | db_bench_press | 12 reps | upper chest, shoulders, triceps | Bench at a low angle, press up over your upper chest. | Start light. |
| **bench_press** | **Bench press** | chest | 8 | weight_reps | barbell, bench | | db_bench_press | 12 reps, plus push_up 15 [S4] | chest, triceps, shoulders | Feet flat, bar to mid-chest, press up. Use a spotter for heavy sets. | Start light. Use a spotter or safety bars. |

## 2. Back

**Bodyweight ladder**: short. Real bodyweight pulling past rank 5 needs a bar (equipment ladder).

| id | name | group | rank | metric | equipment ids | starter? | parent id | proposed record on parent | muscles | cue | safety note |
|---|---|---|---|---|---|---|---|---|---|---|---|
| prone_y_raise | Floor Y raise | back | 1 | reps | — | yes | — | — | upper back, rear shoulders | Lie face down, thumbs up, lift arms in a Y, lower slowly. | — |
| door_frame_row | Door frame row | back | 2 | reps | — | yes | — | — | back, biceps | Hold both sides of a door frame, lean back a little, pull your chest in. | Solid frame only. Feet close to the frame. |
| reverse_snow_angel | Reverse snow angel | back | 3 | reps | — | | prone_y_raise | 15 reps | upper back, rear shoulders | Lie face down, arms off the floor, sweep them from hips to overhead. | — |
| **superman_hold** | **Superman hold** | back | 4 | time | — | secret | (prone_y_raise) | secret: chest only | lower back, glutes | Lie face down, lift arms and legs, hold. | Lift low; stop if your back hurts. |
| one_arm_door_row | One-arm door frame row | back | 5 | reps | — | | door_frame_row | 15 reps | back, biceps, core | One hand on the door frame, lean back, pull in. Count both arms. | Solid frame only. |

**Equipment ladder**

| id | name | group | rank | metric | equipment ids | starter? | parent id | proposed record on parent | muscles | cue | safety note |
|---|---|---|---|---|---|---|---|---|---|---|---|
| band_row | Band seated row | back | 1 | reps | resistance_band | yes | — | — | back, biceps | Sit tall, band around your feet, pull hands to your ribs. | Check the band for tears. |
| machine_row | Machine seated row | back | 2 | weight_reps | seated_row | yes | — | — | back, biceps | Chest on the pad, pull handles to your ribs, shoulders down. | Start light. |
| **db_row** | **Dumbbell row** | back | 3 | weight_reps | dumbbell | | band_row | 15 reps (or machine_row 12) | back, biceps | Flat back, pull the weight to your hip, lower slowly. | One hand on a bench or chair for support. |
| **lat_pulldown** | **Lat pulldown** | back | 4 | weight_reps | cable_machine | | machine_row | 12 reps | back, biceps | Pull the bar to your upper chest, elbows down and back. | Do not pull behind the neck. |
| kb_deadlift | Kettlebell deadlift | back | 5 | weight_reps | kettlebell | | glute_bridge (related: glutes) | 20 reps | back, glutes, hamstrings | Bell between your feet, hips back, flat back, stand up tall. | Start light. Flat back. |
| inverted_row | Suspension row | back | 6 | reps | suspension_trainer | | db_row | 12 reps | back, biceps, core | Hold the handles, body straight, pull your chest to your hands. | Walk feet back to make it easier. |
| assisted_pull_up | Assisted pull-up | back | 7 | weight_reps | assisted_pullup | | lat_pulldown | 12 reps | back, biceps | Knees on the pad, pull chin over the bar, lower slowly. | More assist weight = easier. See note A. |
| **pull_up** | **Pull-up** | back | 8 | reps | pullup_bar | | assisted_pull_up | 8 reps (or dead_hang 30 s plus lat_pulldown 12) | back, biceps | Hang with straight arms, pull chin over the bar, lower slowly. | — |
| **deadlift** | **Deadlift** | back | 9 | weight_reps | barbell | | kb_deadlift | 12 reps | back, glutes, hamstrings | Bar over mid-foot, flat back, push the floor away. Start light. | Start light. Learn form with a coach if you can. |
| **muscle_up** | **Muscle-up** | back | 10 | reps | pullup_bar | | pull_up | 12 reps (keeps today's rule) | back, chest, triceps | Explosive pull-up, lean over the bar, press to straight arms. | Advanced. Not for beginners. |

Note A: on the assisted machine a *lower* assist weight is harder. `weight_reps` "heavier beats lighter" is
wrong for this move. **[Not checked]** in code; see Question 4.

## 3. Shoulders

**Bodyweight ladder**

| id | name | group | rank | metric | equipment ids | starter? | parent id | proposed record on parent | muscles | cue | safety note |
|---|---|---|---|---|---|---|---|---|---|---|---|
| arm_circles | Arm circles | shoulders | 1 | time | — | yes | — | — | shoulders | Arms out to the sides, small slow circles, then switch direction. | — |
| knee_shoulder_tap | Knee plank shoulder tap | shoulders | 2 | reps | — | yes | — | — | shoulders, core | Hands under shoulders, knees down, tap one shoulder, switch. Count both. | Keep hips still. |
| shoulder_tap | Plank shoulder tap | shoulders | 3 | reps | — | | knee_shoulder_tap | 20 reps | shoulders, core | High plank, feet wide, tap one shoulder, switch. Count both. | — |
| pike_push_up | Pike push-up | shoulders | 4 | reps | — | | push_up (related: chest) | 15 reps (or shoulder_tap 30) | shoulders, triceps | Hips high like an upside-down V, lower your head toward the floor, push. | Lower slowly. |
| elevated_pike_push_up | Feet-up pike push-up | shoulders | 5 | reps | — | | pike_push_up | 12 reps | shoulders, triceps | Feet on a sturdy chair, hips high, lower your head, push. | Chair against a wall. |
| wall_handstand_hold | Wall handstand hold | shoulders | 6 | time | — | | elevated_pike_push_up | 10 reps | shoulders, triceps, core | Chest to the wall, walk feet up slowly, hold with straight arms. | Clear space. Come down if dizzy. Talk to a doctor if you have high blood pressure or eye problems. |
| **handstand_push_up** | **Wall handstand push-up** | shoulders | 7 | reps | — | | wall_handstand_hold | 30 s, plus elevated_pike_push_up 12 | shoulders, triceps | Handstand against a wall, lower head to a pad, press up. | Advanced. Use a soft pad. |

**Equipment ladder**

| id | name | group | rank | metric | equipment ids | starter? | parent id | proposed record on parent | muscles | cue | safety note |
|---|---|---|---|---|---|---|---|---|---|---|---|
| band_pull_apart | Band pull-apart | shoulders | 1 | reps | resistance_band | yes | — | — | rear shoulders, upper back | Arms straight in front, pull the band apart to your chest. | Check the band for tears. |
| machine_shoulder_press | Machine shoulder press | shoulders | 2 | weight_reps | shoulder_press_machine | yes | — | — | shoulders, triceps | Back on the pad, press up, lower to chin height. | Start light. |
| db_lateral_raise | Dumbbell side raise | shoulders | 3 | weight_reps | dumbbell | | band_pull_apart | 15 reps (or machine_shoulder_press 12) | side shoulders | Light dumbbells, raise arms out to shoulder height, lower slowly. | Start light. No swinging. |
| **db_press** | **Dumbbell shoulder press** | shoulders | 4 | weight_reps | dumbbell | | db_lateral_raise | 12 reps (or machine_shoulder_press 12) | shoulders, triceps | Start at shoulders, press straight up, do not arch your back. | Start light. |
| cable_face_pull | Cable face pull | shoulders | 5 | weight_reps | cable_machine | | band_pull_apart | 20 reps | rear shoulders, upper back | Rope at face height, pull to your eyes, elbows high. | Start light. |
| **overhead_press** | **Barbell overhead press** | shoulders | 6 | weight_reps | barbell | | db_press | 12 reps | shoulders, triceps, core | Bar at collarbone, squeeze glutes, press straight up. | Start light. Use a rack to set up the bar. |

## 4. Biceps

**Bodyweight ladder**: honestly short (3 moves). Biceps need a load or a bar. Next real step is the
chin-up (equipment ladder).

| id | name | group | rank | metric | equipment ids | starter? | parent id | proposed record on parent | muscles | cue | safety note |
|---|---|---|---|---|---|---|---|---|---|---|---|
| towel_curl_hold | Towel curl hold | biceps | 1 | time | — | yes | — | — | biceps, forearms | Stand on a towel, hold both ends, pull up with bent elbows, hold. | Push hard but smooth; breathe. |
| self_resist_curl | Self-resisted curl | biceps | 2 | reps | — | yes | — | — | biceps | Curl one arm while the other hand pushes down on the wrist. Count both. | — |
| door_frame_curl | Door frame curl | biceps | 3 | reps | — | | towel_curl_hold | 30 s (or self_resist_curl 20) | biceps, forearms | One hand palm-up on a door frame, lean back, curl yourself in. Count both. | Solid frame only. Small lean first. |

**Equipment ladder**

| id | name | group | rank | metric | equipment ids | starter? | parent id | proposed record on parent | muscles | cue | safety note |
|---|---|---|---|---|---|---|---|---|---|---|---|
| band_curl | Band curl | biceps | 1 | reps | resistance_band | yes | — | — | biceps | Stand on the band, elbows at your sides, curl up, lower slowly. | Check the band for tears. |
| **db_curl** | **Dumbbell curl** | biceps | 2 | weight_reps | dumbbell | yes | — | — | biceps | Elbows fixed at your sides. Lift, then lower slowly. | Start light. |
| hammer_curl | Hammer curl | biceps | 3 | weight_reps | dumbbell | | db_curl | 12 reps | biceps, forearms | Thumbs up, elbows at your sides, curl, lower slowly. | — |
| cable_curl | Cable curl | biceps | 4 | weight_reps | cable_machine | | band_curl | 15 reps (or db_curl 12) | biceps | Stand tall, elbows still, curl the bar to your chest. | Start light. |
| ez_bar_curl | EZ bar curl | biceps | 5 | weight_reps | ez_bar | | db_curl | 12 reps | biceps, forearms | Hands on the angled grips, elbows still, curl, lower slowly. | No swinging. |
| preacher_curl | Preacher curl | biceps | 6 | weight_reps | preacher_bench, ez_bar | | ez_bar_curl | 12 reps | biceps | Arms on the pad, curl up, lower slowly but not to a hard lock. | Start light; the bottom is the weak point. |
| chin_up | Chin-up | biceps | 7 | reps | pullup_bar | | assisted_pull_up (related: back) | 8 reps (or dead_hang 30 s plus db_curl 12) | biceps, back | Palms toward you, pull chin over the bar, lower slowly. | — |

## 5. Triceps

**Bodyweight ladder**

| id | name | group | rank | metric | equipment ids | starter? | parent id | proposed record on parent | muscles | cue | safety note |
|---|---|---|---|---|---|---|---|---|---|---|---|
| close_wall_push_up | Close-hand wall push-up | triceps | 1 | reps | — | yes | — | — | triceps, chest | Hands close on a wall, elbows by your ribs, bend and push back. | — |
| close_incline_push_up | Close-hand incline push-up | triceps | 2 | reps | — | yes | — | — | triceps, chest | Hands close on a sturdy table, elbows by your ribs, lower and push. | Use something that cannot slide. |
| chair_dip | Chair dip (knees bent) | triceps | 3 | reps | — | | close_incline_push_up | 15 reps | triceps, shoulders | Hands on a sturdy chair behind you, knees bent, lower a little, push up. | Chair against a wall. Elbows no deeper than 90 degrees. Stop if the front of the shoulder hurts. |
| straight_leg_chair_dip | Chair dip (legs straight) | triceps | 4 | reps | — | | chair_dip | 15 reps | triceps, shoulders | Same as chair dip with legs straight out. | Same as chair dip. |
| **diamond_push_up** | **Diamond push-up** | triceps | 5 | reps | — | | push_up (related: chest) | 20 reps (today's rule: 25) | triceps, chest | Hands together under your chest, elbows close to the body. | — |

**Equipment ladder**

| id | name | group | rank | metric | equipment ids | starter? | parent id | proposed record on parent | muscles | cue | safety note |
|---|---|---|---|---|---|---|---|---|---|---|---|
| band_tricep_extension | Band overhead extension | triceps | 1 | reps | resistance_band | yes | — | — | triceps | Stand on the band, hands behind your head, straighten arms up. | Check the band for tears. |
| cable_pushdown | Cable pushdown | triceps | 2 | weight_reps | cable_machine | yes | — | — | triceps | Elbows at your sides, push the bar down, return slowly. | Start light. |
| db_kickback | Dumbbell kickback | triceps | 3 | weight_reps | dumbbell | | band_tricep_extension | 15 reps (or cable_pushdown 12) | triceps | Lean forward, upper arm still, straighten your arm back. | Light weight; flat back. |
| db_overhead_extension | Dumbbell overhead extension | triceps | 4 | weight_reps | dumbbell | | db_kickback | 12 reps | triceps | One dumbbell in both hands overhead, lower behind your head, press up. | Start light. Elbows point forward. |
| assisted_dip | Assisted dip | triceps | 5 | weight_reps | assisted_pullup | | cable_pushdown | 12 reps (or chair_dip 15) | triceps, chest | Knees on the pad, lower to 90 degrees, press up. | More assist = easier (note A). |
| **dips** | **Dips** | triceps | 6 | reps | dip_bars | | assisted_dip | 10 reps (or straight_leg_chair_dip 15) | triceps, chest, shoulders | Lower until elbows are at 90 degrees, push back up. | Stop if the shoulder hurts. Do not sink too deep. |
| ez_skull_crusher | EZ bar skull crusher | triceps | 7 | weight_reps | ez_bar, bench | | db_overhead_extension | 12 reps | triceps | Lie on the bench, lower the bar to just above your forehead, press up. | Start light. Lower slowly. |
| close_grip_bench | Close-grip bench press | triceps | 8 | weight_reps | barbell, bench | | bench_press (related: chest) | 8 reps | triceps, chest | Hands shoulder-width, elbows close, bar to lower chest, press. | Start light. Use a spotter. |

## 6. Forearms and grip

**Bodyweight ladder**: honestly short (2 moves). Grip needs something to hold; the next step is the
dead hang (needs a bar, so it is equipment).

| id | name | group | rank | metric | equipment ids | starter? | parent id | proposed record on parent | muscles | cue | safety note |
|---|---|---|---|---|---|---|---|---|---|---|---|
| towel_squeeze_hold | Towel squeeze hold | forearms_grip | 1 | time | — | yes | — | — | forearms, grip | Roll a towel, squeeze it as hard as you can, hold, breathe. | — |
| towel_wring | Towel wring | forearms_grip | 2 | reps | — | yes | — | — | forearms, grip | Twist a rolled towel like wringing it out, then twist the other way. Count both. | — |

**Equipment ladder**

| id | name | group | rank | metric | equipment ids | starter? | parent id | proposed record on parent | muscles | cue | safety note |
|---|---|---|---|---|---|---|---|---|---|---|---|
| db_wrist_curl | Dumbbell wrist curl | forearms_grip | 1 | weight_reps | dumbbell | yes | — | — | forearms | Forearm on your thigh, palm up, curl the wrist up, lower slowly. | Very light weight. |
| farmer_carry | Farmer carry | forearms_grip | 2 | time | dumbbell | yes | — | — | grip, forearms, core | A dumbbell in each hand, stand tall, walk slowly. Same weight each time. | Start light. Clear path. |
| db_reverse_wrist_curl | Reverse wrist curl | forearms_grip | 3 | weight_reps | dumbbell | | db_wrist_curl | 15 reps | forearms | Forearm on your thigh, palm down, lift the back of the hand. | Very light weight. |
| dead_hang | Dead hang | forearms_grip | 4 | time | pullup_bar | | farmer_carry | 45 s (or towel_squeeze_hold 45 s) | grip, shoulders, back | Hang from the bar with straight arms, feet off the floor, breathe. | Step down, do not drop. Stop if the shoulder hurts. |
| plate_pinch | Plate pinch hold | forearms_grip | 5 | time | barbell | | farmer_carry | 60 s | grip, fingers | Pinch two small plates together, smooth sides out, hold at your side. | Small plates; keep feet clear. |
| towel_hang | Towel hang | forearms_grip | 6 | time | pullup_bar | | dead_hang | 45 s | grip, forearms | Drape two towels over the bar, hold them, hang with straight arms. | Strong towels only; low bar first. |

## 7. Core (abs and core)

**Bodyweight ladder**: Renz's main ask. Two real core moves are open from day 1, and the plank is one step away.

| id | name | group | rank | metric | equipment ids | starter? | parent id | proposed record on parent | muscles | cue | safety note |
|---|---|---|---|---|---|---|---|---|---|---|---|
| **knee_raise** | **Standing knee raise** | core | 1 | reps | — | yes | — | — | core, hip flexors | Stand tall. Drive one knee to hip height, switch. Count both legs. | — |
| dead_bug | Dead bug | core | 2 | reps | — | yes | — | — | core | On your back, arms up, knees bent. Lower opposite arm and leg slowly. Count both. | Keep your low back on the floor. [S6 style] |
| bird_dog | Bird dog | core | 3 | reps | — | | dead_bug | 16 reps | core, lower back, glutes | On hands and knees, reach one arm and the opposite leg out, hold 5 s. Count both. | Keep your back flat. [S6] |
| **plank** | **Plank** | core | 4 | time | — | | dead_bug | 20 reps (or bird_dog 16) (today's rule: push_up 12) | core, shoulders | Forearms down, body in one line. Squeeze glutes, breathe. | Drop to your knees if your back sags. |
| side_plank | Side plank | core | 5 | time | — | | plank | 30 s | side core, shoulders | On one forearm, body in a line, hips up. Knees bent is fine. Do both sides. | [S6] |
| **sit_up** | **Sit-up** | core | 6 | reps | — | | dead_bug | 20 reps (or plank 30 s) | core, hip flexors | Knees bent, feet flat. Curl up slowly; do not pull your neck. | Skip if your low back hurts and talk to a doctor. |
| **mountain_climber** | **Mountain climber** | core | 7 | reps | — | | plank | 45 s (keeps today's rule) | core, shoulders, heart | High plank. Drive knees to chest fast. Count both legs. | — |
| **bear_crawl** | **Bear crawl** | core | 8 | time | — | secret | (plank) | secret: chest only | full body, core, shoulders | Hands and feet, knees just off the floor. Crawl forward and back. | — |
| hollow_hold | Hollow body hold | core | 9 | time | — | | plank | 60 s | core | On your back, low back pressed down, lift shoulders and legs, hold. | Bend knees to make it easier. Stop if your back arches. |

**Equipment ladder**

| id | name | group | rank | metric | equipment ids | starter? | parent id | proposed record on parent | muscles | cue | safety note |
|---|---|---|---|---|---|---|---|---|---|---|---|
| band_pallof_press | Band Pallof press | core | 1 | reps | resistance_band | yes | — | — | core, obliques | Band anchored at your side, press hands straight out, do not twist. Count both sides. | Solid anchor point. |
| suitcase_carry | Suitcase carry | core | 2 | time | dumbbell | yes | — | — | side core, grip | One dumbbell in one hand, stand tall, walk slowly. Switch hands. | Start light. Do not lean. |
| cable_crunch | Kneeling cable crunch | core | 3 | weight_reps | cable_machine | | sit_up | 15 reps (or dead_bug 20) | core | Kneel, rope by your head, curl your ribs toward your hips. | Start light. Move slowly. |
| med_ball_russian_twist | Medicine ball twist | core | 4 | reps | medicine_ball | | side_plank | 30 s | obliques, core | Sit, lean back a little, feet on the floor, turn the ball side to side. Count both. | Feet down; slow turns. Skip if your back hurts. |
| cable_woodchop | Cable woodchop | core | 5 | weight_reps | cable_machine | | band_pallof_press | 15 reps | obliques, core | Pull the handle across your body, turn from hips and chest together. | Start light. |
| ab_wheel_rollout | Ab wheel rollout (knees) | core | 6 | reps | ab_wheel | | plank | 45 s | core, shoulders | On your knees, roll out a short way, keep your back flat, roll back. | Short range first. Stop if your low back sags or hurts. |
| hanging_knee_raise | Hanging knee raise | core | 7 | reps | pullup_bar | | knee_raise | 30 reps, plus dead_hang 20 s | core, hip flexors, grip | Hang still, lift knees to hip height, lower slowly. | No swinging. |
| **hanging_leg_raise** | **Hanging leg raise** | core | 8 | reps | pullup_bar | | hanging_knee_raise | 12 reps (today's rule: knee_raise 30 + plank 90 s) | core, hip flexors, grip | Hang still, raise straight legs to hip height, lower slowly. | No swinging. |

## 8. Legs (quads and hamstrings)

**Bodyweight ladder**

| id | name | group | rank | metric | equipment ids | starter? | parent id | proposed record on parent | muscles | cue | safety note |
|---|---|---|---|---|---|---|---|---|---|---|---|
| chair_squat | Sit-to-stand | legs | 1 | reps | — | yes | — | — | quads, glutes | Sit on a sturdy chair, stand up without your hands, sit down slowly. | Chair against a wall. |
| **squat** | **Bodyweight squat** | legs | 2 | reps | — | yes | — | — | quads, glutes | Feet shoulder-width. Sit back until thighs are level, chest up. | — |
| **wall_sit** | **Wall sit** | legs | 3 | time | — | secret | (squat) | secret: chest only | quads | Back on the wall, thighs level, hold. | Go higher if your knees hurt. |
| reverse_lunge | Reverse lunge | legs | 4 | reps | — | | squat | 20 reps | quads, glutes, hamstrings | Step back, lower both knees, push up through the front foot. Count both legs. | Hold a wall for balance at first. |
| **lunge** | **Lunge** | legs | 5 | reps | — | | reverse_lunge | 20 reps | quads, glutes | Long step, both knees to 90 degrees. Count both legs. | — |
| towel_leg_curl | Towel leg curl | legs | 6 | reps | — | | glute_bridge (related: glutes) | 20 reps | hamstrings, glutes | Bridge up with heels on a towel on a smooth floor, slide heels in and out. | Smooth floor only. Lower hips if hamstrings cramp. |
| **jump_squat** | **Jump squat** | legs | 7 | reps | — | | squat | 30 reps (keeps today's rule) | quads, glutes, heart | Squat down, jump up, land soft and go straight into the next. | Land soft, knees over toes. |
| **skater_jump** | **Skater jump** | legs | 8 | reps | — | secret | (lunge) | secret: chest only | legs, balance | Leap side to side, land on one foot. Count both sides. | Land soft. Clear space. |
| split_squat_chair | Bulgarian split squat | legs | 9 | reps | — | | lunge | 20 reps | quads, glutes | Rear foot on a sturdy chair, lower straight down, push up. Count both legs. | Chair against a wall. |
| **pistol_squat** | **Pistol squat (assisted ok)** | legs | 10 | reps | — | | split_squat_chair | 12 reps (or jump_squat 20, today's rule) | quads, glutes, balance | One leg out in front, sit down slowly. Hold a door frame at first. | Advanced. Use support; stop if the knee hurts. |

**Equipment ladder**

| id | name | group | rank | metric | equipment ids | starter? | parent id | proposed record on parent | muscles | cue | safety note |
|---|---|---|---|---|---|---|---|---|---|---|---|
| **leg_press** | **Leg press** | legs | 1 | weight_reps | leg_press | yes | — | — | quads, glutes | Feet mid-plate. Lower until knees reach 90 degrees. Do not lock knees. | Start light. Use the safety stops. |
| **goblet_squat** | **Goblet squat** | legs | 2 | weight_reps | dumbbell | yes | — | — | quads, glutes | Hold one dumbbell at your chest. Squat deep, chest up. | Start light. |
| leg_curl_machine | Machine leg curl | legs | 3 | weight_reps | leg_curl | | leg_press | 12 reps (or towel_leg_curl 15) | hamstrings | Pad above your heels, curl down, return slowly. | Start light. |
| leg_extension_machine | Machine leg extension | legs | 4 | weight_reps | leg_extension | | leg_press | 12 reps | quads | Pad on your shins, straighten your legs, lower slowly. | Start light. Stop if the knee hurts. |
| box_step_up | Box step-up | legs | 5 | reps | plyo_box | | squat | 20 reps (or goblet_squat 12) | quads, glutes | Whole foot on a low box, step up tall, step down slowly. Count both legs. | Low, stable box first. |
| db_romanian_deadlift | Dumbbell Romanian deadlift | legs | 6 | weight_reps | dumbbell | | goblet_squat | 12 reps, plus glute_bridge 20 | hamstrings, glutes, back | Soft knees, push hips back, dumbbells slide down your thighs, stand up. | Start light. Flat back. |
| hack_squat_machine | Hack squat | legs | 7 | weight_reps | hack_squat | | leg_press | 12 reps | quads, glutes | Back on the pad, lower to 90 degrees, push up. | Start light. Use the safety stops. |
| **barbell_squat** | **Barbell back squat** | legs | 8 | weight_reps | barbell | | goblet_squat | 12 reps (today: squat 25 + 15 sessions) | quads, glutes, back | Bar on upper back, brace, sit down to parallel, stand up. | Start light. Use a rack with safety bars (see Question 3). |

## 9. Glutes

**Bodyweight ladder**

| id | name | group | rank | metric | equipment ids | starter? | parent id | proposed record on parent | muscles | cue | safety note |
|---|---|---|---|---|---|---|---|---|---|---|---|
| **glute_bridge** | **Glute bridge** | glutes | 1 | reps | — | yes | — | — | glutes, hamstrings | Lie on your back, push through heels, squeeze at the top. | — |
| clamshell | Clamshell | glutes | 2 | reps | — | yes | — | — | side glutes | Lie on your side, knees bent, open the top knee, feet together. Count both. | — |
| donkey_kick | Donkey kick | glutes | 3 | reps | — | | clamshell | 20 reps | glutes | On hands and knees, push one heel up to the ceiling. Count both. | Do not arch your back. |
| couch_hip_thrust | Sofa hip thrust | glutes | 4 | reps | — | | glute_bridge | 20 reps | glutes, hamstrings | Upper back on a sofa, feet flat, push hips up, squeeze. | Sofa against a wall. |
| single_leg_glute_bridge | Single-leg glute bridge | glutes | 5 | reps | — | | couch_hip_thrust | 20 reps | glutes, hamstrings | One foot down, other leg up, push hips up. Count both. | — |
| single_leg_hip_thrust | Single-leg sofa hip thrust | glutes | 6 | reps | — | | single_leg_glute_bridge | 15 reps | glutes, hamstrings | Upper back on a sofa, one foot down, push hips up. Count both. | Sofa against a wall. |

**Equipment ladder**

| id | name | group | rank | metric | equipment ids | starter? | parent id | proposed record on parent | muscles | cue | safety note |
|---|---|---|---|---|---|---|---|---|---|---|---|
| band_glute_bridge | Band glute bridge | glutes | 1 | reps | resistance_band | yes | — | — | glutes | Band above your knees, push knees out, bridge up, squeeze. | — |
| band_lateral_walk | Band side walk | glutes | 2 | reps | resistance_band | yes | — | — | side glutes | Band above your knees, knees soft, step sideways. Count both ways. | — |
| db_glute_bridge | Dumbbell glute bridge | glutes | 3 | weight_reps | dumbbell | | glute_bridge | 20 reps (or band_glute_bridge 20) | glutes, hamstrings | Dumbbell on your hips, hold it, bridge up, squeeze. | Hold the weight with both hands. |
| cable_kickback | Cable kickback | glutes | 4 | weight_reps | cable_machine | | donkey_kick | 20 reps | glutes | Strap on your ankle, hold the frame, kick the leg back. Count both. | Start light. No back arch. |
| kb_swing | Kettlebell swing | glutes | 5 | reps | kettlebell | | kb_deadlift (related: back) | 12 reps | glutes, hamstrings, back | Hinge, swing the bell back, snap hips to float it to chest height. | Learn the deadlift first. Start light. Hips do the work, not arms. |
| db_hip_thrust | Dumbbell hip thrust | glutes | 6 | weight_reps | dumbbell, bench | | db_glute_bridge | 12 reps | glutes, hamstrings | Upper back on the bench, dumbbell on hips, push up, squeeze. | Bench against a wall. |
| barbell_hip_thrust | Barbell hip thrust | glutes | 7 | weight_reps | barbell, bench | | db_hip_thrust | 12 reps | glutes, hamstrings | Upper back on the bench, padded bar on hips, push up, squeeze. | Start light. Pad the bar. |

## 10. Calves

**Bodyweight ladder**

| id | name | group | rank | metric | equipment ids | starter? | parent id | proposed record on parent | muscles | cue | safety note |
|---|---|---|---|---|---|---|---|---|---|---|---|
| seated_calf_raise | Seated calf raise | calves | 1 | reps | — | yes | — | — | calves | Sit on a chair, feet flat, lift heels high, lower slowly. | — |
| calf_raise | Standing calf raise | calves | 2 | reps | — | yes | — | — | calves | Hold a wall, rise onto your toes, lower slowly. | — |
| step_calf_raise | Step calf raise | calves | 3 | reps | — | | calf_raise | 25 reps | calves | Balls of feet on a stair, hold the rail, heels down and up. | Hold the rail. Bottom stair only. |
| single_leg_calf_raise | Single-leg calf raise | calves | 4 | reps | — | | calf_raise | 25 reps | calves, balance | Hold a wall, one foot up, rise onto your toes. Count both legs. | — |
| single_leg_step_calf_raise | Single-leg step calf raise | calves | 5 | reps | — | | single_leg_calf_raise | 15 reps | calves, balance | One foot on a stair edge, hold the rail, heel down and up. Count both. | Hold the rail. Bottom stair only. |
| pogo_hop | Pogo hops | calves | 6 | reps | — | | single_leg_calf_raise | 15 reps | calves, ankles | Small quick hops on the balls of your feet, knees soft. | Land soft. Stop if your shins hurt. |

**Equipment ladder**

| id | name | group | rank | metric | equipment ids | starter? | parent id | proposed record on parent | muscles | cue | safety note |
|---|---|---|---|---|---|---|---|---|---|---|---|
| band_calf_press | Band calf press | calves | 1 | reps | resistance_band | yes | — | — | calves | Sit, legs straight, band around the ball of your foot, point your toes. | Check the band for tears. |
| machine_calf_raise | Machine calf raise | calves | 2 | weight_reps | calf_raise_machine | yes | — | — | calves | Shoulders under the pads, rise high, lower slowly. | Start light. |
| db_calf_raise | Dumbbell calf raise | calves | 3 | weight_reps | dumbbell | | calf_raise | 20 reps (or band_calf_press 20) | calves | A dumbbell in one hand, other hand on a wall, rise high. | Start light. |
| leg_press_calf_raise | Leg press calf raise | calves | 4 | weight_reps | leg_press | | machine_calf_raise | 15 reps | calves | Balls of feet on the plate edge, knees soft, push with your toes. | Start light. Keep the safety stops on; feet must not slip. |
| smith_calf_raise | Smith machine calf raise | calves | 5 | weight_reps | smith_machine | | machine_calf_raise | 15 reps | calves | Bar on upper back, rise high on your toes, lower slowly. | Start light. Set the safety stops. |
| db_single_leg_calf_raise | Dumbbell single-leg calf raise | calves | 6 | weight_reps | dumbbell | | db_calf_raise | 15 reps, plus single_leg_calf_raise 15 | calves, balance | Dumbbell in one hand, other hand on a wall, one foot up, rise high. | Start light. |

## 11. Cardio

**Bodyweight ladder**

| id | name | group | rank | metric | equipment ids | starter? | parent id | proposed record on parent | muscles | cue | safety note |
|---|---|---|---|---|---|---|---|---|---|---|---|
| march_in_place | March in place | cardio | 1 | time | — | yes | — | — | legs, heart | Lift knees, swing arms, breathe steady. | — |
| **run** | **Run / walk** | cardio | 2 | distance | — | yes | — | — | legs, heart | Run when you can, walk when you must. Log the km at the end. | Start with walk breaks [S7]. |
| **run_in_place** | **Run in place** | cardio | 3 | time | — | | march_in_place | 300 s (5 min) | legs, heart | Light, quick steps on the balls of your feet. Arms swing. | — |
| stair_steps | Stair steps | cardio | 4 | time | — | | march_in_place | 300 s | legs, heart | Walk up and down your stairs at a steady pace. | Hold the rail. Good light. |
| jumping_jack | Jumping jack | cardio | 5 | reps | — | | run_in_place | 180 s | legs, shoulders, heart | Jump feet out and arms up, then back. Step it out to go easy. | Land soft. |
| high_knees | High knees | cardio | 6 | time | — | | run_in_place | 300 s | legs, core, heart | Run in place, knees to hip height, quick arms. | Land soft. |
| **shadow_boxing** | **Shadow boxing** | cardio | 7 | time | — | secret | (run_in_place) | secret: chest only | shoulders, heart | Guard up, light on your feet, throw fast straight punches. | Do not lock elbows on punches. |
| **burpee** | **Burpee** | cardio | 8 | reps | — | | jumping_jack | 40 reps, plus push_up 10 (today's rule: level 5) | full body, heart | Squat, jump feet back, push-up, jump feet in, jump up. | Step back instead of jumping at first. |

**Equipment ladder**

| id | name | group | rank | metric | equipment ids | starter? | parent id | proposed record on parent | muscles | cue | safety note |
|---|---|---|---|---|---|---|---|---|---|---|---|
| **treadmill_run** | **Treadmill run** | cardio | 1 | distance | treadmill | yes | — | — | legs, heart | Same as a run. Log the km from the screen. | Clip the safety key on. Walking is fine. |
| **bike** | **Stationary bike** | cardio | 2 | distance | stationary_bike | yes | — | — | legs, heart | Seat at hip height. Steady cadence. Log the km. | — |
| elliptical_session | Elliptical | cardio | 3 | distance | elliptical | | bike | 3 km (or treadmill_run 2 km) | legs, heart | Stand tall, smooth strides, hold the handles. Log the km. | — |
| rowing | Rowing machine | cardio | 4 | distance | rowing_machine | | bike | 5 km | legs, back, heart | Push with legs, then lean back, then pull arms. Reverse to return. | Learn the order slowly. Flat back. |
| stair_climber_session | Stair climber | cardio | 5 | time | stair_climber | | treadmill_run | 2 km (or stair_steps 300 s) | legs, glutes, heart | Slow steady steps, stand tall, light hands on the rails. | Start slow. |
| **jump_rope** | **Jump rope** | cardio | 6 | time | jump_rope | | run_in_place | 180 s | calves, heart | Small hops, wrists turn the rope, elbows close. | Land soft. Stop if your shins hurt. |
| battle_ropes_session | Battle ropes | cardio | 7 | time | battle_ropes | | jump_rope | 60 s | shoulders, arms, core, heart | Soft knees, make fast waves with both arms. | Short bursts. Flat back. |

## 12. Mobility (stretching and mobility)

All moves are `time` (seconds held or done), gentle, and **no pain**. Stretch to mild tension only. [S2]

**Bodyweight ladder**

| id | name | group | rank | metric | equipment ids | starter? | parent id | proposed record on parent | muscles | cue | safety note |
|---|---|---|---|---|---|---|---|---|---|---|---|
| cat_cow | Cat-cow | mobility | 1 | time | — | yes | — | — | spine, back | On hands and knees, slowly round then arch your back. No pain. | Small range if your back is stiff. |
| childs_pose | Child's pose | mobility | 2 | time | — | yes | — | — | back, hips, shoulders | Knees wide, sit back on your heels, arms forward, breathe. No pain. | Put a pillow under your hips if knees feel tight. |
| doorway_chest_stretch | Doorway chest stretch | mobility | 3 | time | — | | childs_pose | 30 s [S2] | chest, front shoulders | Forearm on a door frame, step through gently. No pain. Do both sides. | No tingling in the arm; ease off if so. |
| towel_hamstring_stretch | Towel hamstring stretch | mobility | 4 | time | — | | childs_pose | 30 s [S2] | hamstrings, calves | Lie on your back, towel around one foot, raise the straight leg gently. No pain. Both sides. | — |
| hip_flexor_stretch | Kneeling hip flexor stretch | mobility | 5 | time | — | | cat_cow | 30 s [S2] | hip flexors, quads | Kneel on a folded towel, one foot forward, shift hips forward gently. No pain. Both sides. | Hold a chair for balance. |
| worlds_greatest_stretch | Lunge with reach | mobility | 6 | time | — | | hip_flexor_stretch | 30 s [S2] | hips, upper back, hamstrings | Lunge, hand inside the front foot, turn and reach the other arm up. No pain. Both sides. | Back knee down to make it easier. |
| deep_squat_hold | Deep squat hold | mobility | 7 | time | — | | hip_flexor_stretch | 30 s, plus squat 15 | hips, ankles, back | Hold a door frame, sit into a deep squat, heels down if you can. No pain. | Stand up slowly. Stop if your knees hurt. |

**Equipment ladder**

| id | name | group | rank | metric | equipment ids | starter? | parent id | proposed record on parent | muscles | cue | safety note |
|---|---|---|---|---|---|---|---|---|---|---|---|
| band_hamstring_stretch | Band hamstring stretch | mobility | 1 | time | resistance_band | yes | — | — | hamstrings, calves | Lie on your back, band around one foot, raise the straight leg gently. No pain. Both sides. | — |
| foam_roll_calves | Foam roll calves | mobility | 2 | time | foam_roller | yes | — | — | calves | Calves on the roller, roll slowly from ankle to knee. No pain. | Skip bruises or swollen areas. |
| foam_roll_quads | Foam roll quads | mobility | 3 | time | foam_roller | | foam_roll_calves | 60 s | quads | Face down, roller under your thighs, roll slowly hip to knee. No pain. | Do not roll over the kneecap. |
| foam_roll_upper_back | Foam roll upper back | mobility | 4 | time | foam_roller | | foam_roll_calves | 60 s | upper back | Roller under your shoulder blades, hands behind head, roll slowly. No pain. | Upper back only: not the neck or low back. |
| band_pass_through | Band pass-through | mobility | 5 | time | resistance_band | | doorway_chest_stretch | 30 s | shoulders, chest | Wide grip on the band, straight arms, lift it over your head and back. No pain. | Grip wider if it pinches. |
| kb_goblet_squat_hold | Goblet squat hold | mobility | 6 | time | kettlebell | | deep_squat_hold | 30 s | hips, ankles, back | Hold a light bell at your chest, sit deep, use elbows to open the knees. No pain. | Light weight only. Stand up slowly. |

---

## Counts

| Group | Bodyweight (non-secret) | Secret | Equipment | BW starters | Equip starters | Note |
|---|---|---|---|---|---|---|
| chest | 6 | 0 | 8 | 2 | 2 | |
| back | 4 | 1 | 10 | 2 | 2 | BW ladder short; bar moves are equipment |
| shoulders | 7 | 0 | 6 | 2 | 2 | |
| biceps | 3 | 0 | 7 | 2 | 2 | BW ladder honestly short |
| triceps | 5 | 0 | 8 | 2 | 2 | |
| forearms_grip | 2 | 0 | 6 | 2 | 2 | BW ladder honestly short |
| core | 8 | 1 | 8 | 2 | 2 | |
| legs | 8 | 2 | 8 | 2 | 2 | |
| glutes | 6 | 0 | 7 | 2 | 2 | |
| calves | 6 | 0 | 6 | 2 | 2 | |
| cardio | 7 | 1 | 7 | 2 | 2 | |
| mobility | 7 | 0 | 6 | 2 | 2 | |
| **Total** | **69** | **5** | **87** | **24** | **24** | 161 moves; 38 existing + 123 new |

Day 1 with **no equipment**: 24 moves open (2 per group). Today only 2 (push-up, run) are open.

## What changes for the 38 existing ids

| id | Group | Today | Proposed |
|---|---|---|---|
| push_up | chest | starter | rank 4, from knee_push_up 15 (see Question 1) |
| run | cardio | starter | starter (no change) |
| squat | legs | streak 2 | **starter** |
| knee_raise | core | 3 sessions | **starter** |
| glute_bridge | glutes | 8 sessions | **starter** |
| db_curl | biceps | 6 sessions | **equipment starter** |
| goblet_squat | legs | squat 20 | **equipment starter** (light dumbbell is beginner-safe) |
| leg_press | legs | 16 sessions | **equipment starter** (guided machine) |
| treadmill_run | cardio | 9 sessions | **equipment starter** |
| bike | cardio | 11 sessions | **equipment starter** |
| sit_up | core | streak 4 / 7 sessions | from dead_bug 20 |
| run_in_place | cardio | 5 sessions | from march_in_place 300 s |
| plank | core | push_up 12 | from dead_bug 20 (a core parent, not a chest one) |
| lunge | legs | streak 6 / 12 sessions | from reverse_lunge 20 |
| mountain_climber | core | plank 45 s | no change |
| burpee | cardio | level 5 | from jumping_jack 40 + push_up 10 |
| jump_rope | cardio | 10 sessions | from run_in_place 180 s |
| db_press | shoulders | 12 sessions | from db_lateral_raise 12 or machine_shoulder_press 12 |
| db_row | back | 14 sessions | from band_row 15 or machine_row 12 |
| pull_up | back | push_up 20 | from assisted_pull_up 8 or dead_hang 30 s + lat_pulldown 12 |
| diamond_push_up | triceps | push_up 25 | push_up 20 |
| jump_squat | legs | squat 30 | no change |
| dips | triceps | push_up 25 | from assisted_dip 10 or straight_leg_chair_dip 15 |
| bench_press | chest | 15 sessions + push_up 15 | db_bench_press 12 + push_up 15 |
| barbell_squat | legs | 15 sessions + squat 25 | goblet_squat 12 (+ sessions); add `squat_rack` to equipment (Question 3) |
| lat_pulldown | back | 18 sessions | machine_row 12 |
| deadlift | back | level 10 + streak/sessions | kb_deadlift 12 (+ sessions) |
| overhead_press | shoulders | level 12 | db_press 12 |
| pistol_squat | legs | jump_squat 20 | split_squat_chair 12 (or jump_squat 20) |
| hanging_leg_raise | core | knee_raise 30 + plank 90 s | hanging_knee_raise 12 |
| archer_push_up | chest | diamond_push_up 20 | decline_push_up 12 (or push_up 25) |
| muscle_up | back | pull_up 12 | no change |
| handstand_push_up | shoulders | level 20 + push_up 40 | wall_handstand_hold 30 s + elevated_pike_push_up 12 |
| bear_crawl, wall_sit, superman_hold, shadow_boxing, skater_jump | core, legs, back, cardio, legs | secret | secret (no change) |

## Moves that are NOT for a beginner (keep them gated)

These stay locked behind records. None is a starter.

- **deadlift, barbell_squat, bench_press, close_grip_bench, overhead_press, barbell_hip_thrust**: heavy barbell. Start light, use a spotter or safety bars, learn form first.
- **kb_swing**: a fast hinge. Learn kb_deadlift first.
- **muscle_up, handstand_push_up, wall_handstand_hold**: advanced. Handstands put the head below the heart: talk to a doctor first if you have high blood pressure, glaucoma or a heart condition.
- **pistol_squat, split_squat_chair, jump_squat, skater_jump, pogo_hop, burpee**: hard on knees and ankles; land soft.
- **chair_dip, straight_leg_chair_dip, dips**: can strain the front of the shoulder. Not too deep.
- **sit_up, med_ball_russian_twist, ab_wheel_rollout, hanging_leg_raise**: can load the low back. Stop if it hurts.

For any pain, injury or health condition: stop and talk to a doctor.

## Sources

Full rows are in `docs/RESEARCH.md` section 6. Page fetches were blocked in this session, so every
source below is **search only**. Re-check by opening the page.

- [S1] ACSM 2009, "Progression models in resistance training for healthy adults". [PubMed 19204579](https://pubmed.ncbi.nlm.nih.gov/19204579/)
- [S2] Garber et al. 2011, ACSM position stand on cardiorespiratory, musculoskeletal and neuromotor fitness. DOI 10.1249/MSS.0b013e318213fefb. [PubMed 21694556](https://pubmed.ncbi.nlm.nih.gov/21694556/)
- [S3] Kotarsky et al. 2018, "Effect of progressive calisthenic push-up training on muscle strength and thickness". [PubMed 29466268](https://pubmed.ncbi.nlm.nih.gov/29466268/)
- [S4] Calatayud et al. 2015, "Bench press and push-up at comparable levels of muscle activity results in similar strength gains". [PubMed 24983847](https://pubmed.ncbi.nlm.nih.gov/24983847/)
- [S5] Wurm, Ebben et al. 2011, "Kinetic analysis of several variations of push-ups" (ISBS proceedings). [ojs.ub.uni-konstanz.de](https://ojs.ub.uni-konstanz.de/cpa/article/view/4457)
- [S6] McGill 2010, "Core training: evidence translating to better performance and injury prevention", *Strength Cond J* 32(3). "Big 3" protocol details come from secondary pages only.
- [S7] NHS Couch to 5K plan. [nhs.uk](https://www.nhs.uk/better-health/get-active/get-running-with-couch-to-5k/couch-to-5k-running-plan)
- [S8] WHO 2020 guidelines on physical activity (Bull et al., *BJSM* 2020). [bjsm.bmj.com](https://bjsm.bmj.com/content/54/24/1451)

## Open questions (for Renz, through maxfit-pm)

1. **Push-up starter.** The push-up is a starter today. I rank it 4th (after wall, incline and knee push-ups).
   If Renz has already logged push-ups, should it stay unlocked for him? (I suggest: never re-lock a move
   someone has already unlocked.)
2. **Secret moves.** Should the 5 secret moves keep their place in the ladders? (I listed them with
   their nearest group and a nearby "parent" in brackets; they still come only from chests.)
3. **Barbell squat safety.** May we add `squat_rack` to barbell_squat's equipment, so it only shows
   where there is a rack with safety bars? Same idea for overhead_press.
4. **Assisted machines.** On assisted_pull_up and assisted_dip, *less* assist weight is harder. The current
   `weight_reps` rule ("heavier beats lighter") would get the record backwards. Track these as `reps` only?
5. **Household items.** Is it fine for bodyweight moves to use a towel, sturdy chair, sofa, door frame and
   stairs? Some homes may not have stairs or a strong door frame.

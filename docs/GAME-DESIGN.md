# MaxFit game design

Goal: make showing up feel like a game, then make getting stronger feel like levelling up.
Code: `src/core/exercises.ts` (ladder) and `src/core/rules.ts` (all numbers). Tested in
`src/core/rules.test.ts` and `scripts/balance-sim.ts`.

## Core loop

1. Start a session at a location → only exercises you unlocked **and** have equipment for show.
2. Each exercise shows **Last · Record · Beat this**. Log a set → rest timer starts by itself.
3. Rest too long → alarm. Beat a record → 🏆 and a new, higher target.
4. Finish → XP, level, streak, daily goal, **new unlocks**, and a **mystery chest**.
5. Level-ups evolve the avatar; more unlocks add gear to it.

## Unlock ladder (2026-11-29: 161 moves, 12 body parts)

Renz's brief: "start with running and push-ups; 2 days in a row unlocks a new one". On 2026-11-29 he asked
for every body part to be trainable from day 1, with harder moves unlocking as he gets stronger.
Move list, order, cues and sources: `docs/EXERCISE-LIBRARY.md` (fitness-coach). Numbers: this file.

**How it works**
- 12 groups, in this order: Chest, Back, Shoulders, Biceps, Triceps, Forearms & grip, Abs & core, Legs,
  Glutes, Calves, Cardio, Stretching & mobility. Each has a **bodyweight** ladder and an **equipment** ladder,
  ranked 1 = easiest.
- **Day 1:** 50 starters are open: 2 bodyweight + 2 equipment per group, plus push-up and knee push-up in
  chest (push-up stays a starter; knee push-up is easier than it, so it is open too). At a place with no
  equipment that is **26 moves, at least 2 per body part**. Equipment starters show only where the place has the item.
- **Every other move = record on the easier move + showing up** **[Design choice]**: a record (best set) on its
  parent AND a number of finished sessions. Records make sure the easier move is really done; sessions set the
  pace, so a strong person does not skip the habit. "Or" parents keep home-only or gym-only users from being blocked.
- **Weight moves:** an unlock record on a `weight_reps` move counts **reps in one set (any weight)**, because kg
  depends on the person. The "beat this" record is still the heaviest set.
- **First unlock** = Bird dog: dead bug 16 reps + (2 days in a row OR 3 sessions), so Renz's "2 days in a row"
  example still works, and a 3-days-a-week user gets it by session 3.
- **Pacing guard:** at most **2 unlocks per finished session** (`MAX_UNLOCKS_PER_SESSION`). A move whose rule
  is met later waits for the next session; the Train screen shows it as "ready". Rules only go from "not met"
  to "met", so nothing is lost. Mystery-chest secrets are extra.
- **Never re-lock:** all 38 old ids and names are kept. An old profile keeps every move it had and gets the new
  starters on the next app start (`ensureStarters`). Starters are not shown as "new unlocks".
- Unlocks never re-lock. Streak rules use the best streak ever. Records = the best single set.

**Tiers** (used for sorting and the Progress screen): 1 Starter (day 1) · 2 Habit (first step off a starter,
3–15 sessions; 16 moves) · 3 Builder (16–51 sessions; 53) · 4 Strong (40–70; 29) · 5 Advanced (67–83; 6) ·
6 Legend (96; 2) · Secret (5, mystery chest only).

**Train screen helpers** (`src/core/rules.ts`): `groupByBodyPart()` gives, per group, the open moves (bodyweight
first, then equipment, easiest first), `of` (non-secret moves in the group), and `next` (the locked move here
closest to opening, with `text`, `current/needed` and `ready`). `ladderLevel()` gives "Lv 2 of 6" inside a
move's own ladder. `unlockNeedsText()` gives the hint ("Push-up 15 reps + 29 sessions").

The tables below are generated from `src/core/exercises.ts` (2026-11-29). BW = bodyweight ladder, Eq = equipment ladder.
### Chest

| Ladder · rank | Move | Tier | Needs | Unlock |
|---|---|---|---|---|
| BW 1 | Wall push-up | 1 Starter | — | day 1 |
| BW 2 | Incline push-up | 1 Starter | — | day 1 |
| BW 3 | Knee push-up | 1 Starter | — | day 1 |
| BW 4 | Push-up | 1 Starter | — | day 1 |
| BW 5 | Decline push-up | 3 Builder | — | Push-up 12 reps + 16 sessions |
| BW 6 | Archer push-up | 4 Strong | — | (Decline push-up 12 reps or Push-up 25 reps) + 40 sessions |
| Eq 1 | Band chest press | 1 Starter | Resistance band | day 1 |
| Eq 2 | Machine chest press | 1 Starter | Chest press machine | day 1 |
| Eq 3 | Pec deck fly | 2 Habit | Pec deck / fly machine | Machine chest press 12 reps + 14 sessions |
| Eq 4 | Dumbbell floor press | 3 Builder | Dumbbells | (Band chest press 15 reps or Push-up 10 reps or Knee push-up 15 reps) + 22 sessions |
| Eq 5 | Dumbbell bench press | 3 Builder | Dumbbells + Flat bench | (Dumbbell floor press 12 reps or Machine chest press 12 reps) + 42 sessions |
| Eq 6 | Cable fly | 3 Builder | Cable machine / lat pulldown | (Pec deck fly 12 reps or Dumbbell floor press 12 reps) + 45 sessions |
| Eq 7 | Incline dumbbell press | 4 Strong | Dumbbells + Adjustable / incline bench | Dumbbell bench press 12 reps + 61 sessions |
| Eq 8 | Bench press | 4 Strong | Barbell + plates + Flat bench | Dumbbell bench press 12 reps + Push-up 15 reps + 67 sessions |

### Back

| Ladder · rank | Move | Tier | Needs | Unlock |
|---|---|---|---|---|
| BW 1 | Floor Y raise | 1 Starter | — | day 1 |
| BW 2 | Door frame row | 1 Starter | — | day 1 |
| BW 3 | Reverse snow angel | 2 Habit | — | Floor Y raise 15 reps + 9 sessions |
| BW 4 | Superman hold | 0 Secret | — | mystery chest only |
| BW 5 | One-arm door frame row | 3 Builder | — | Door frame row 15 reps + 32 sessions |
| Eq 1 | Band seated row | 1 Starter | Resistance band | day 1 |
| Eq 2 | Machine seated row | 1 Starter | Seated row machine | day 1 |
| Eq 3 | Dumbbell row | 2 Habit | Dumbbells | (Band seated row 15 reps or Machine seated row 12 reps or Door frame row 15 reps) + 14 sessions |
| Eq 4 | Lat pulldown | 3 Builder | Cable machine / lat pulldown | (Machine seated row 12 reps or Dumbbell row 12 reps) + 26 sessions |
| Eq 5 | Kettlebell deadlift | 3 Builder | Kettlebell | Glute bridge 20 reps + 38 sessions |
| Eq 6 | Suspension row | 4 Strong | Suspension trainer (TRX) | Dumbbell row 12 reps + 48 sessions |
| Eq 7 | Assisted pull-up | 4 Strong | Assisted pull-up / dip machine | Lat pulldown 12 reps + 51 sessions |
| Eq 8 | Pull-up | 4 Strong | Pull-up bar | (Assisted pull-up 8 reps or (Dead hang 30 s + Lat pulldown 12 reps)) + 64 sessions |
| Eq 9 | Deadlift | 5 Advanced | Barbell + plates | (Kettlebell deadlift 12 reps or Dumbbell Romanian deadlift 12 reps) + 74 sessions |
| Eq 10 | Muscle-up | 6 Legend | Pull-up bar | Pull-up 12 reps + 96 sessions |

### Shoulders

| Ladder · rank | Move | Tier | Needs | Unlock |
|---|---|---|---|---|
| BW 1 | Arm circles | 1 Starter | — | day 1 |
| BW 2 | Knee plank shoulder tap | 1 Starter | — | day 1 |
| BW 3 | Plank shoulder tap | 2 Habit | — | Knee plank shoulder tap 20 reps + 11 sessions |
| BW 4 | Pike push-up | 3 Builder | — | (Push-up 15 reps or Plank shoulder tap 30 reps) + 35 sessions |
| BW 5 | Feet-up pike push-up | 4 Strong | — | Pike push-up 12 reps + 54 sessions |
| BW 6 | Wall handstand hold | 5 Advanced | — | Feet-up pike push-up 10 reps + 74 sessions |
| BW 7 | Wall handstand push-up | 6 Legend | — | Wall handstand hold 30 s + Feet-up pike push-up 12 reps + 96 sessions |
| Eq 1 | Band pull-apart | 1 Starter | Resistance band | day 1 |
| Eq 2 | Machine shoulder press | 1 Starter | Shoulder press machine | day 1 |
| Eq 3 | Dumbbell side raise | 2 Habit | Dumbbells | (Band pull-apart 15 reps or Machine shoulder press 12 reps or Floor Y raise 15 reps) + 15 sessions |
| Eq 4 | Dumbbell shoulder press | 3 Builder | Dumbbells | (Dumbbell side raise 12 reps or Machine shoulder press 12 reps) + 34 sessions |
| Eq 5 | Cable face pull | 3 Builder | Cable machine / lat pulldown | (Band pull-apart 20 reps or Reverse snow angel 15 reps) + 46 sessions |
| Eq 6 | Barbell overhead press | 5 Advanced | Barbell + plates + Squat rack / power rack | Dumbbell shoulder press 12 reps + 70 sessions |

### Biceps

| Ladder · rank | Move | Tier | Needs | Unlock |
|---|---|---|---|---|
| BW 1 | Towel curl hold | 1 Starter | — | day 1 |
| BW 2 | Self-resisted curl | 1 Starter | — | day 1 |
| BW 3 | Door frame curl | 2 Habit | — | (Towel curl hold 30 s or Self-resisted curl 20 reps) + 13 sessions |
| Eq 1 | Band curl | 1 Starter | Resistance band | day 1 |
| Eq 2 | Dumbbell curl | 1 Starter | Dumbbells | day 1 |
| Eq 3 | Hammer curl | 3 Builder | Dumbbells | Dumbbell curl 12 reps + 24 sessions |
| Eq 4 | Cable curl | 3 Builder | Cable machine / lat pulldown | (Band curl 15 reps or Dumbbell curl 12 reps) + 37 sessions |
| Eq 5 | EZ bar curl | 3 Builder | EZ curl bar | Dumbbell curl 12 reps + 50 sessions |
| Eq 6 | Preacher curl | 4 Strong | Preacher curl bench + EZ curl bar | EZ bar curl 12 reps + 70 sessions |
| Eq 7 | Chin-up | 4 Strong | Pull-up bar | (Assisted pull-up 8 reps or (Dead hang 30 s + Dumbbell curl 12 reps)) + 61 sessions |

### Triceps

| Ladder · rank | Move | Tier | Needs | Unlock |
|---|---|---|---|---|
| BW 1 | Close-hand wall push-up | 1 Starter | — | day 1 |
| BW 2 | Close-hand incline push-up | 1 Starter | — | day 1 |
| BW 3 | Chair dip (knees bent) | 3 Builder | — | Close-hand incline push-up 15 reps + 21 sessions |
| BW 4 | Chair dip (legs straight) | 3 Builder | — | Chair dip (knees bent) 15 reps + 43 sessions |
| BW 5 | Diamond push-up | 4 Strong | — | Push-up 20 reps + 48 sessions |
| Eq 1 | Band overhead extension | 1 Starter | Resistance band | day 1 |
| Eq 2 | Cable pushdown | 1 Starter | Cable machine / lat pulldown | day 1 |
| Eq 3 | Dumbbell kickback | 3 Builder | Dumbbells | (Band overhead extension 15 reps or Cable pushdown 12 reps or Close-hand incline push-up 15 reps) + 27 sessions |
| Eq 4 | Dumbbell overhead extension | 3 Builder | Dumbbells | Dumbbell kickback 12 reps + 46 sessions |
| Eq 5 | Assisted dip | 3 Builder | Assisted pull-up / dip machine | (Cable pushdown 12 reps or Chair dip (knees bent) 15 reps) + 40 sessions |
| Eq 6 | Dips | 4 Strong | Dip bars | (Assisted dip 10 reps or Chair dip (legs straight) 15 reps) + 59 sessions |
| Eq 7 | EZ bar skull crusher | 4 Strong | EZ curl bar + Flat bench | Dumbbell overhead extension 12 reps + 66 sessions |
| Eq 8 | Close-grip bench press | 5 Advanced | Barbell + plates + Flat bench | Bench press 8 reps + 83 sessions |

### Forearms & grip

| Ladder · rank | Move | Tier | Needs | Unlock |
|---|---|---|---|---|
| BW 1 | Towel squeeze hold | 1 Starter | — | day 1 |
| BW 2 | Towel wring | 1 Starter | — | day 1 |
| Eq 1 | Dumbbell wrist curl | 1 Starter | Dumbbells | day 1 |
| Eq 2 | Farmer carry | 1 Starter | Dumbbells | day 1 |
| Eq 3 | Reverse wrist curl | 2 Habit | Dumbbells | Dumbbell wrist curl 12 reps + 13 sessions |
| Eq 4 | Dead hang | 3 Builder | Pull-up bar | (Farmer carry 45 s or Towel squeeze hold 45 s) + 29 sessions |
| Eq 5 | Plate pinch hold | 3 Builder | Barbell + plates | Farmer carry 60 s + 43 sessions |
| Eq 6 | Towel hang | 4 Strong | Pull-up bar | Dead hang 45 s + 62 sessions |

### Abs & core

| Ladder · rank | Move | Tier | Needs | Unlock |
|---|---|---|---|---|
| BW 1 | Standing knee raise | 1 Starter | — | day 1 |
| BW 2 | Dead bug | 1 Starter | — | day 1 |
| BW 3 | Bird dog | 2 Habit | — | Dead bug 16 reps + (2 days in a row or 3 sessions) |
| BW 4 | Plank | 2 Habit | — | (Dead bug 16 reps or Bird dog 16 reps) + 6 sessions |
| BW 5 | Side plank | 3 Builder | — | Plank 30 s + 21 sessions |
| BW 6 | Sit-up | 3 Builder | — | (Dead bug 20 reps or Plank 30 s) + 26 sessions |
| BW 7 | Mountain climber | 3 Builder | — | Plank 45 s + 38 sessions |
| BW 8 | Bear crawl | 0 Secret | — | mystery chest only |
| BW 9 | Hollow body hold | 4 Strong | — | Plank 60 s + 54 sessions |
| Eq 1 | Band Pallof press | 1 Starter | Resistance band | day 1 |
| Eq 2 | Suitcase carry | 1 Starter | Dumbbells | day 1 |
| Eq 3 | Kneeling cable crunch | 3 Builder | Cable machine / lat pulldown | (Sit-up 15 reps or Dead bug 20 reps) + 30 sessions |
| Eq 4 | Medicine ball twist | 3 Builder | Medicine ball | Side plank 30 s + 40 sessions |
| Eq 5 | Cable woodchop | 3 Builder | Cable machine / lat pulldown | (Band Pallof press 15 reps or Side plank 30 s) + 35 sessions |
| Eq 6 | Ab wheel rollout (knees) | 4 Strong | Ab wheel | Plank 45 s + 48 sessions |
| Eq 7 | Hanging knee raise | 4 Strong | Pull-up bar | Standing knee raise 30 reps + Dead hang 20 s + 45 sessions |
| Eq 8 | Hanging leg raise | 5 Advanced | Pull-up bar | Hanging knee raise 12 reps + 67 sessions |

### Legs

| Ladder · rank | Move | Tier | Needs | Unlock |
|---|---|---|---|---|
| BW 1 | Sit-to-stand | 1 Starter | — | day 1 |
| BW 2 | Bodyweight squat | 1 Starter | — | day 1 |
| BW 3 | Wall sit | 0 Secret | — | mystery chest only |
| BW 4 | Reverse lunge | 2 Habit | — | Bodyweight squat 15 reps + 5 sessions |
| BW 5 | Lunge | 3 Builder | — | Reverse lunge 16 reps + 20 sessions |
| BW 6 | Towel leg curl | 3 Builder | — | Glute bridge 20 reps + 32 sessions |
| BW 7 | Jump squat | 4 Strong | — | Bodyweight squat 30 reps + 42 sessions |
| BW 8 | Skater jump | 0 Secret | — | mystery chest only |
| BW 9 | Bulgarian split squat | 4 Strong | — | Lunge 20 reps + 54 sessions |
| BW 10 | Pistol squat (assisted ok) | 5 Advanced | — | (Bulgarian split squat 12 reps or Jump squat 20 reps) + 77 sessions |
| Eq 1 | Leg press | 1 Starter | Leg press machine | day 1 |
| Eq 2 | Goblet squat | 1 Starter | Dumbbells | day 1 |
| Eq 3 | Machine leg curl | 3 Builder | Leg curl machine | (Leg press 12 reps or Towel leg curl 15 reps) + 16 sessions |
| Eq 4 | Machine leg extension | 3 Builder | Leg extension machine | (Leg press 12 reps or Goblet squat 12 reps) + 24 sessions |
| Eq 5 | Box step-up | 3 Builder | Plyo box / sturdy step | (Bodyweight squat 20 reps or Goblet squat 12 reps) + 34 sessions |
| Eq 6 | Dumbbell Romanian deadlift | 3 Builder | Dumbbells | Goblet squat 12 reps + Glute bridge 20 reps + 40 sessions |
| Eq 7 | Hack squat | 3 Builder | Hack squat machine | (Leg press 12 reps or Goblet squat 12 reps) + 48 sessions |
| Eq 8 | Barbell back squat | 4 Strong | Barbell + plates + Squat rack / power rack | Goblet squat 12 reps + Bodyweight squat 25 reps + 58 sessions |

### Glutes

| Ladder · rank | Move | Tier | Needs | Unlock |
|---|---|---|---|---|
| BW 1 | Glute bridge | 1 Starter | — | day 1 |
| BW 2 | Clamshell | 1 Starter | — | day 1 |
| BW 3 | Donkey kick | 2 Habit | — | Clamshell 20 reps + 10 sessions |
| BW 4 | Sofa hip thrust | 3 Builder | — | Glute bridge 20 reps + 22 sessions |
| BW 5 | Single-leg glute bridge | 3 Builder | — | Sofa hip thrust 20 reps + 43 sessions |
| BW 6 | Single-leg sofa hip thrust | 4 Strong | — | Single-leg glute bridge 15 reps + 61 sessions |
| Eq 1 | Band glute bridge | 1 Starter | Resistance band | day 1 |
| Eq 2 | Band side walk | 1 Starter | Resistance band | day 1 |
| Eq 3 | Dumbbell glute bridge | 3 Builder | Dumbbells | (Glute bridge 20 reps or Band glute bridge 20 reps) + 29 sessions |
| Eq 4 | Cable kickback | 3 Builder | Cable machine / lat pulldown | Donkey kick 20 reps + 42 sessions |
| Eq 5 | Kettlebell swing | 4 Strong | Kettlebell | Kettlebell deadlift 12 reps + 64 sessions |
| Eq 6 | Dumbbell hip thrust | 3 Builder | Dumbbells + Flat bench | Dumbbell glute bridge 12 reps + 50 sessions |
| Eq 7 | Barbell hip thrust | 4 Strong | Barbell + plates + Flat bench | Dumbbell hip thrust 12 reps + 69 sessions |

### Calves

| Ladder · rank | Move | Tier | Needs | Unlock |
|---|---|---|---|---|
| BW 1 | Seated calf raise | 1 Starter | — | day 1 |
| BW 2 | Standing calf raise | 1 Starter | — | day 1 |
| BW 3 | Step calf raise | 2 Habit | — | Standing calf raise 20 reps + 15 sessions |
| BW 4 | Single-leg calf raise | 3 Builder | — | Standing calf raise 25 reps + 34 sessions |
| BW 5 | Single-leg step calf raise | 4 Strong | — | Single-leg calf raise 15 reps + 53 sessions |
| BW 6 | Pogo hops | 4 Strong | — | Single-leg calf raise 15 reps + 58 sessions |
| Eq 1 | Band calf press | 1 Starter | Resistance band | day 1 |
| Eq 2 | Machine calf raise | 1 Starter | Calf raise machine | day 1 |
| Eq 3 | Dumbbell calf raise | 3 Builder | Dumbbells | (Standing calf raise 20 reps or Band calf press 20 reps) + 30 sessions |
| Eq 4 | Leg press calf raise | 3 Builder | Leg press machine | (Machine calf raise 12 reps or Dumbbell calf raise 12 reps) + 38 sessions |
| Eq 5 | Smith machine calf raise | 3 Builder | Smith machine | (Machine calf raise 12 reps or Dumbbell calf raise 12 reps) + 51 sessions |
| Eq 6 | Dumbbell single-leg calf raise | 4 Strong | Dumbbells | Dumbbell calf raise 12 reps + Single-leg calf raise 15 reps + 62 sessions |

### Cardio

| Ladder · rank | Move | Tier | Needs | Unlock |
|---|---|---|---|---|
| BW 1 | March in place | 1 Starter | — | day 1 |
| BW 2 | Run / walk | 1 Starter | — | day 1 |
| BW 3 | Run in place | 2 Habit | — | March in place 300 s + 12 sessions |
| BW 4 | Stair steps | 3 Builder | — | March in place 300 s + 26 sessions |
| BW 5 | Jumping jack | 3 Builder | — | Run in place 180 s + 35 sessions |
| BW 6 | High knees | 3 Builder | — | Run in place 300 s + 45 sessions |
| BW 7 | Shadow boxing | 0 Secret | — | mystery chest only |
| BW 8 | Burpee | 4 Strong | — | (Jumping jack 30 reps or Bodyweight squat 20 reps) + (Push-up 10 reps or Knee push-up 20 reps) + 45 sessions |
| Eq 1 | Treadmill run | 1 Starter | Treadmill | day 1 |
| Eq 2 | Stationary bike | 1 Starter | Stationary bike | day 1 |
| Eq 3 | Elliptical | 2 Habit | Elliptical | (Stationary bike 3 km or Treadmill run 2 km) + 15 sessions |
| Eq 4 | Rowing machine | 3 Builder | Rowing machine | (Stationary bike 5 km or Treadmill run 3 km) + 37 sessions |
| Eq 5 | Stair climber | 3 Builder | Stair climber | (Treadmill run 2 km or Stair steps 300 s) + 32 sessions |
| Eq 6 | Jump rope | 3 Builder | Jump rope | Run in place 180 s + 42 sessions |
| Eq 7 | Battle ropes | 4 Strong | Battle ropes | (Jump rope 60 s or High knees 300 s) + 59 sessions |

### Stretching & mobility

| Ladder · rank | Move | Tier | Needs | Unlock |
|---|---|---|---|---|
| BW 1 | Cat-cow | 1 Starter | — | day 1 |
| BW 2 | Child's pose | 1 Starter | — | day 1 |
| BW 3 | Doorway chest stretch | 2 Habit | — | Child's pose 30 s + 8 sessions |
| BW 4 | Towel hamstring stretch | 3 Builder | — | Child's pose 30 s + 24 sessions |
| BW 5 | Kneeling hip flexor stretch | 3 Builder | — | Cat-cow 30 s + 30 sessions |
| BW 6 | Lunge with reach | 3 Builder | — | Kneeling hip flexor stretch 30 s + 46 sessions |
| BW 7 | Deep squat hold | 4 Strong | — | Kneeling hip flexor stretch 30 s + Bodyweight squat 15 reps + 53 sessions |
| Eq 1 | Band hamstring stretch | 1 Starter | Resistance band | day 1 |
| Eq 2 | Foam roll calves | 1 Starter | Foam roller | day 1 |
| Eq 3 | Foam roll quads | 2 Habit | Foam roller | Foam roll calves 60 s + 12 sessions |
| Eq 4 | Foam roll upper back | 3 Builder | Foam roller | Foam roll calves 60 s + 32 sessions |
| Eq 5 | Band pass-through | 3 Builder | Resistance band | Doorway chest stretch 30 s + 38 sessions |
| Eq 6 | Goblet squat hold | 4 Strong | Kettlebell | Deep squat hold 30 s + 66 sessions |

## Records and "beat this"

See `.claude/skills/progressive-overload/SKILL.md`. Reps +1, holds +5 s, weights by double
progression (8→12 reps, then +2.5 kg), distance +0.1 km or a faster pace.

## XP and levels

| Source | XP |
|---|---|
| Each set | 10 |
| Each new record | 25 |
| Finishing a session | 20 |
| Each active minute | 1 |
| Streak bonus (first session of the day only) | 5 per streak day, max 50 |
| Daily goal met (once, in the session that reaches it) | 30 |
| Surprise challenge beaten | 100 |
| Mystery chest (sometimes) | 20–60 |

Total XP to reach level n = 100 · n · (n − 1). L2 = 200, L5 = 2,000, L10 = 9,000, L20 = 38,000.

Fair-play rules (from the code review, 2026-11-17) **[Design choice; Q6 for Renz]**:
- A session needs at least one logged set (or a run) to finish. Empty sessions can only be discarded,
  so they never count toward "N sessions" unlocks or open a chest.
- Streak and daily-goal bonuses are paid once per day, not per session.
- A session left open with no activity for 30+ minutes ends 1 minute after the last activity.
- One unbroken stretch counts at most 30 min of exercise or rest (4 h for run / walk), so a
  rest left running overnight cannot add hours.
- Total XP is the sum of each session's XP (not a stored counter), so two devices can never
  overwrite each other's XP.

## Avatar evolution

| Stage | From level | | Gear | Earned unlocks (starters do not count) |
|---|---|---|---|---|
| Rookie | 1 | | Headband | 3 |
| Trainee | 3 | | Wristbands | 8 |
| Fighter | 5 | | Lifting belt | 16 |
| Warrior | 8 | | Cape | 28 |
| Champion | 12 | | Power aura | 45 |
| Titan | 17 | | Crown | 70 |
| Legend | 25 | | | |

The body grows wider and more defined each stage. Colours come from chests. The avatar art is
original SVG (`src/components/Avatar.tsx`).

## Surprises

After every session: a **mystery chest** (seeded random, so it is testable). Rewards:
bonus XP, a new avatar colour, a **secret exercise**, or a **surprise challenge**
("hit your record + 2 reps for +100 XP"). A session with a new record makes non-XP rewards more likely.

## Habit builder (Renz: "short and few exercises only for building habit")

- **Starter mode** for the first 10 sessions: a plan of at most 3 exercises, 2 sets each
  (1 round for cardio), one per body part of today's zone, rotating every session **[Design choice]**:
  Core & cardio (core, cardio, mobility) → Push (chest, shoulders, triceps) → Legs (legs, glutes, calves) →
  Pull (back, biceps, forearms & grip). Only moves available at the place. With progress passed in, it picks
  in each body part the move that climbs the ladder (`frontierMove`): the easiest locked move that fits the place
  (pass `equipment`) comes first; a newly earned move that was never logged is tried first; then the closest record.
- **Daily goal** in minutes (exercise + rest) starts at 10, grows by 5 after every 5 days you
  meet it, up to 45 (both settable). Rest days do not reset the count; a missed week does.
  Reason: consistency matters more than perfection (Lally et al. 2010, `docs/RESEARCH.md`).
- **Home** shows today vs goal, "last 2 days" and "yesterday" totals, and a 7-day chart split
  into exercise and rest minutes.

## Balance results (2026-11-29, `npm run balance`)

Pretend user [assumptions, not measured]: gym with dumbbells, barbell, bench, squat rack, pull-up bar, cable
machine and treadmill. Starter plan for 10 sessions, then today's zone with the move closest to an unlock in
each ladder (up to 6 moves), chosen with `frontierMove` and the gym's equipment. First set = the first target for the easiest starters, 60% of the target for other
moves; +8% of the target per training (steady) or +4% (casual), and for rep moves at least +1 rep (steady) or
+0.5 (casual), because the app's target is record + 1 [guess]. Push-ups most sessions [guess, from Renz: "since I
can do more pushups, let's add variations"]: on days with no chest move in the plan, the user also logs the chest
bodyweight move closest to its next unlock. Steady = Mon–Sat; casual = Mon, Wed, Fri.

| Check | Steady (6 days/week) | Casual (3 days/week, never 2 in a row) |
|---|---|---|
| First unlock | day 2 (Bird dog, 2 days in a row) | day 5 (session 3) |
| First 2 weeks | 8 unlocks in 12 sessions (1 per 1.5) | 3 in 6 sessions (1 per 2) |
| Max unlocks in one day | 2 (0 days with 3+) | 2 (0 days with 3+) |
| Weeks with no unlock | 0 of 13 | 0 of 13 |
| Unlocks per week | 3, 5, 7, 5, 8, 10, 10, 8, 7, 8, 4, 7, 5 | 1, 2, 2, 3, 5, 2, 1, 4, 3, 4, 3, 3, 4 |
| Habit tier (doable here) all open | day 17 | day 33 |
| Level 5 / Fighter | day 11 | day 24 |
| Level 12 / Champion | day 47 | not in 90 days (level 11) |
| Daily goal reaches 45 min | day 41 | day 82 |
| Day 30 | level 9, 23 earned, gear up to belt | level 5, 10 earned, wristbands |
| Day 60 | level 13, 62 earned, up to aura | level 9, 22 earned, belt |
| Day 90 | level 17, 87 of 106 earned, crown | level 11, 37 earned, cape |
| Lunge / Burpee | day 36 / day 87 | not by day 90 |
| 1st bodyweight step in every group that has one | yes | yes (latest: triceps, day 47) |

1st / 2nd earned **bodyweight** step per group (steady · casual): Chest 18, 50 · 36, –. Back 10, 37 · 19, 73.
Shoulders 12, 40 · 24, 80. Biceps 15, – · 29, –. Triceps 24, 54 · 47, –. Forearms: no bodyweight steps.
Abs & core 2, 6 · 5, 12. Legs 5, 36 · 10, 73. Glutes 11, 25 · 22, 50. Calves 17, 39 · 33, 78. Cardio 13, 30 ·
26, 59. Stretching 9, 29 · 17, 57.

Chest depends on logging push-ups often: with push-ups only on Push days (every 4th session), the first chest
step comes on day 30 (steady) and not by day 90 (casual, at +0.5 rep per training).

Tuning log (2026-11-29): the first version gave the steady user 13 unlocks in the first 12 sessions and
about 8–10 a week after. The sessions part was then stretched (Habit 3–15, others × 1.6): now 8 in 12. A
further × 1.25 made weeks with no unlock (steady week 4, casual weeks 7–8), so it was rolled back. PM review:
chest was too slow (first step day 44 / never), so decline push-up went to push-up 12 + 16 sessions and archer
push-up to (decline 12 or push-up 25) + 40 sessions (tier 4). Coach review: side raise "or" parent is now
Floor Y raise 15 (not arm circles); Lunge = reverse lunge 16 + 20 sessions; Burpee = (jumping jack 30 or squat 20)
+ (push-up 10 or knee push-up 20) + 45 sessions. Lunge was still locked at day 90 because the plan kept training
squats for Box step-up (no box at this gym) and never tried new moves; `frontierMove` now skips moves that do not
fit the place, climbs the easiest locked move first, and tries a new move once.

Before (2026-11-17, 38 moves): first unlock day 2; Fighter day 10 / 17; Champion day 54 / not reached;
goal 45 min day 41 / 80; 28 of 33 (steady) and 18 of 33 (casual) unlocked after 90 days.

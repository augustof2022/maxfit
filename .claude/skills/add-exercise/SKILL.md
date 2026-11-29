---
name: add-exercise
description: Add a new exercise to the MaxFit unlock ladder safely - pick metric, equipment, tier and unlock rule, write a safe cue, check the science with fitness-coach, then prove balance with the simulator and tests. Use when adding, moving or changing any exercise.
---

# Add an exercise to MaxFit

The ladder has 12 body-part groups (`BODY_PARTS`), each with a **bodyweight** ladder (no equipment)
and an **equipment** ladder. Content comes from `docs/EXERCISE-LIBRARY.md` (fitness-coach).

## 1. Fill in the card (in `src/core/exercises.ts`)

| Field | How to choose |
|---|---|
| `id` | snake_case, unique, **never renamed or removed later** (records and profiles point to it) |
| `group` | one of the 12 `BodyPart` ids (`chest` … `mobility`) |
| `rank` | place in its ladder inside the group, 1 = easiest. Unique per group + ladder. Renumber the moves after it if you insert one |
| `metric` | `reps` (count), `time` (seconds; all mobility moves), `weight_reps` (kg × reps), `distance` (km, cardio). Assisted machines (less weight = harder) use `reps` |
| `equipment` | every item needed, from `EQUIPMENT`. Empty = bodyweight, shows at every place. Household items (towel, chair, sofa, door frame, stairs) = empty; the cue names the item |
| `tier` | 1 Starter · 2 Habit (3–15 sessions) · 3 Builder (16–51) · 4 Strong (40–70) · 5 Advanced (67–83) · 6 Legend · 0 Secret |
| `unlock` | see rules below |
| `cue` | one line (130 characters max), safe, plain English. Heavy barbell moves: "Start light" / "use a spotter" |

## 2. Pick the unlock rule

- **Starter** (`START`, tier 1): only the 2 easiest of a ladder. A move ranked easier than a starter in the
  same ladder must also be a starter (a regression; the test checks it). Keep chest bodyweight at 4 or fewer.
- **Every other move**: `earn(record(s) on the easier move, sessions)`, which means record AND showing up.
  - `rec(id, value)`: best single set of the parent. For a `weight_reps` parent the value is **reps in one set**
    (any weight), because kg depends on the person. Use 12 for weight moves (the top of 8–12; the app's
    targets never ask for more).
  - "Or" parents: `oneOf(rec(a, x), rec(b, y))`. Give every equipment move a path a home or dumbbell-only
    user can reach (a bodyweight or dumbbell parent of the same pattern), so nobody is blocked by one machine.
  - Earliest Habit steps may add a streak: `earn(rec(...), 3, 2)` means record + (2 days in a row OR 3 sessions).
    Never streak-only.
- A record must point to an existing, non-secret move of the same or lower tier (the test checks it).
- Secret moves: `SECRET`, tier 0, bodyweight only (chest rewards only).
- Pacing guard: at most `MAX_UNLOCKS_PER_SESSION` (2) unlocks per session; extra met moves wait for the next one.

## 3. Check

1. `fitness-coach` confirms the order, the record target and the cue are safe; source in `docs/RESEARCH.md`.
2. `npm run balance` and `npm run balance -- casual`: note the day it unlocks for each.
   Targets: no day with 3+ unlocks; first 2 weeks about 1 unlock per 1–3 sessions; no week without an
   unlock; Habit tier reachable by a casual user in about 5 weeks; every group has an earned move for
   a casual user by day 90.
3. `npm run typecheck && TZ=Asia/Manila npm test` green (`src/core/exercises.test.ts` checks the catalog).
4. Update the ladder tables in `docs/GAME-DESIGN.md` (generate them from the data; do not hand-type numbers).

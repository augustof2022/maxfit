---
name: add-exercise
description: Add a new exercise to the MaxFit unlock ladder safely - pick its body-part group, ladder rank, measures, equipment, tier and unlock rule, write a safe cue, check the science with exercise-scientist / fitness-coach, then prove balance with the simulator and tests. Use when adding, moving or changing any exercise.
---

# Add an exercise to MaxFit

Since 2026-11-30 the ladder is by body part: 12 groups, each with a **bodyweight** ladder (no equipment)
and an **equipment** ladder. Science first (CLAUDE.md rule 10): new moves, order and prerequisites come
from `exercise-scientist` (`docs/research/`). The data source is `scripts/research/proposal.ts`; add the
row there, run its checker, then add the same card to `src/core/exercises.ts` in its group and ladder.

## 1. Fill in the card (in `src/core/exercises.ts`, inside its group's block)

| Field | How to choose |
|---|---|
| `id` | snake_case, unique, never renamed later (records point to it). Never reuse a dropped id |
| `group` | one of `BODY_PARTS`: chest, back, shoulders, biceps, triceps, forearms_grip, core, legs, glutes, calves, cardio, mobility |
| `rank` | its step in its ladder (1 = easiest). Ladder = bodyweight if `equipment` is empty, else equipment. Ranks are 1..n with no gaps; renumber the moves after it |
| `measures` | main one first: `reps`, `time` (longer wins), `speed` (faster wins), `distance`, `weight` |
| `equipment` | every item needed, from `EQUIPMENT`. Empty = bodyweight, shows at every place. Household items (chair, towel, wall, door frame) count as bodyweight |
| `tier` | 1 Starter · 2 Habit · 3 Builder · 4 Strong · 5 Advanced · 6 Legend · 0 Secret |
| `unlock` | see rules below |
| `gearRule` | starters only. Leave it out for a new starter (free on day 1, never counts for gear). Never change an existing one |
| `cue` | one line, at most 130 characters, safe, plain English. Barbell: "start light" / "use a spotter". Stretch: "No pain". Head-down: "ask a doctor" line |

## 2. Pick the unlock rule

- Every group keeps at least 2 bodyweight + 2 equipment starters (`{ type: 'start' }`).
- The next step: a `record` on the easier move of the same pattern, usually `all`[record, sessions] so
  strength AND showing up come first. The parent has the same or lower tier, and in the same ladder a lower rank.
- A record on a **weight** move: add `loaded: true` (only sets with weight > 0 kg count; hint reads "with weight").
- Tier 2 (habit): never streak-only; use `any`[streak, sessions] so a 3-days-a-week user can still get it.
- The parent must be reachable with the same equipment (a home-kit move must never need a gym move).
- **Never make an existing id harder to unlock.** To add a path, keep the old rule as the first branch:
  `{ type: 'any', rules: [oldRule, newPath] }`. Unlocks are derived from data, so a stricter rule re-locks moves.
- Secret moves: `{ type: 'secret' }`, tier 0, bodyweight only, `requires` = its base move.
- Avoid a gate value that other moves already use on the same parent (e.g. push-up 12 / 15 / 25): moves with the
  same gate open on the same day.

## 3. Check

1. `npx tsx scripts/research/proposal.ts check` → `ALL CHECKS PASS`, 0 stuck moves in every kit.
2. `exercise-scientist` / `fitness-coach` confirm order, prerequisites and cue; source in `docs/research/`.
3. `npm run balance`, `npm run balance -- casual`, `npm run balance -- home` (add `groups` for the body-part user).
   Read the summary: first earned unlock, days with 3+ unlocks, weeks with no unlock, first step per group.
4. `TZ=Asia/Manila npm test` green (`src/core/ladder.test.ts` checks ranks, starters, cues, reachability per kit,
   no re-lock and gear-never-lower against `src/core/fixtures/main-v04.ts`). If the day-1 count changes, update
   the counts in `src/core/rules.test.ts`, `src/core/ladder.test.ts` and `tests/e2e/smoke.mjs`.
5. Update `docs/GAME-DESIGN.md` (body-part ladder section and balance table).

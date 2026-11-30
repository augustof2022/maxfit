# Decisions

| Date | Decision | Options considered | Who | Why |
|---|---|---|---|---|
| 2026-11-17 | Build fresh; borrow ideas only | Fork wger/Liftosaur (AGPL), fork Bati (MIT), build fresh | Renz (clearance) | No AGPL limits; no existing app has the unlock ladder + avatar |
| 2026-11-17 | Web app + Android APK via Capacitor | PWA only, native Android, PWA + Capacitor | Renz | One codebase; real scheduled alarms in the APK |
| 2026-11-17 | Cloud sync with login (Supabase) | Phone only + backup file, cloud sync | Renz | Multi-device and cloud backup. App stays local-first so it works offline |
| 2026-11-17 | Team + working MVP this session | Team + plan only | Renz | — |
| 2026-11-17 | Rebalanced XP (100·n·(n−1), PR 25), habit goal +5 min per 5 met days, `any` unlock rules | Keep first numbers | maxfit-pm + game-designer | Balance sim showed goal 10→45 min in 25 days, Champion at day 23, casual users locked out |
| 2026-11-17 | New Supabase project just for MaxFit | Share the notes-app project | Renz | Keeps MaxFit data separate |
| 2026-11-17 | `main` branch created; work merges through PRs | No main | Renz | A PR needs a base branch |
| 2026-11-17 | Equipment library: name a place, pick from 37 built-in items in 5 groups, add your own items (synced) | Fixed checklist of 13 items | Renz | Gyms differ; type once, reuse everywhere |
| 2026-11-17 | Keep WHO BMI ranges; keep fair-play rules; many short sessions each count | Asian BMI cut-offs; stricter session rule | Renz | — |
| 2026-11-18 | Beat rule A: one number up, none down | B main only; C combined score | Renz | Simple and fair; targets always satisfy it |
| 2026-11-18 | Unlocks derived from data (deleted data locks again) | Keep "never re-lock" | Renz | Test data and wrong entries must be fixable |
| 2026-11-18 | Locked exercises hidden; nameless hints | Show all with lock icons | Renz | Surprise |
| 2026-11-18 | Progress photos on the phone only | Also cloud | Renz | Cloud space; personal device |
| 2026-11-18 | New agent `exercise-scientist` (high) | Raise fitness-coach effort; borrow My Staffs researcher | Renz | Everything training-related science-backed |
| 2026-11-18 | Fixed APK signing key in GitHub secrets; version = run number; publish from main only | Keep debug key | Renz | In-app "Update" needs the same key every build |
| 2026-11-18 | Avatar: one jointed figure, 3 styles (athlete, neon line, buddy), CSS motion | Lottie/Rive files | maxfit-pm | No art files needed; same moves in every style; light |
| 2026-11-18 | "Faster time" as its own measure (lower wins) | A per-exercise flag | maxfit-pm | Works with the measure picker and rule A with no extra settings |
| 2026-11-18 | Surprises only for equipment in Renz's places | Reveal all | Renz | "Don't surprise-add an exercise I can't do" |
| 2026-11-18 | Demos = public-domain photos + avatar + YouTube search | Avatar only; hand-picked video links | maxfit-pm | Clear, offline, no broken or made-up links |
| 2026-11-18 | "How to beat it" per exercise: any (rule A) or same weight/distance (records per level; heavier = record) | Rule A only; one combined score | Renz | A heavier weight lowers reps; that must count as progress |
| 2026-11-18 | One Sprint exercise; the user picks the distance; best time per distance | Fixed 100 m | Renz (Q25) | Any distance, own records |
| 2026-11-18 | Round 4: plans are a new synced table `plans` (soft delete, LWW); import / duplicate = deep copy with a new id | Plans inside the profile row; plans linked to the original | maxfit-pm [Design choice] | Copies must never change the original; the profile merge is a union, wrong for edits |
| 2026-11-18 | Sync skips a newer table the server refuses (check violation) and retries it later | Fail the whole sync | maxfit-pm [Design choice] | Shipping the APK before the cloud update cannot break sync |
| 2026-11-18 | Grand reward cards: record unlocks mid-session; streak / session / level unlocks when the session ends (that is when they are earned) | Predict unlocks before Finish | maxfit-pm [Design choice] | Honest: a discarded session would take back a predicted unlock |
| 2026-11-29 | Streak calendar on Home: weeks Sun–Sat (GMT+8); a week counts at 3+ workout days (setting 1–7) | 1+ day; 7/7 | Renz (clearance) | Builds a habit and allows rest days |
| 2026-11-29 | Exercise library in 12 body-part groups (chest, back, shoulders, biceps, triceps, forearms & grip, abs & core, legs, glutes, calves, cardio, stretching & mobility), ranked easy→hard | 7 groups | Renz | Every body part trainable from day 1 |
| 2026-11-29 | 2 bodyweight + 2 equipment starters per group; harder moves unlock by "record on the easier move + show up" | 1+1; records only; streak/sessions only | Renz | Progression that follows real strength |
| 2026-11-29 | First build was on a stale v0.1 base; branch reset to main v0.4 (merge, no force-push) and the work is rebuilt on main's data model, keeping all 78 ids | Resolve 23 conflicts by hand | maxfit-pm | code-reviewer blocker B1: old ladder would hide 23 live ids and their records |
| 2026-11-30 | Body-part ladder on main: keep all 78 ids and rules; add new moves only where a group has a gap; every home-kit move reachable with home-kit moves; plan in docs/research/2026-11-29-body-part-ladder.md | Coach's 161 as-is; starters only | exercise-scientist + maxfit-pm | Science first (rule 10); no re-lock |
| 2026-11-30 | PM defaults on scientist's Q-1..Q-7: squat_rack for barbell squat; household items = bodyweight; new starters do not count for gear, earned ones keep counting (gear never drops); variation = full unlock (main default); 3 chest bodyweight starters; "weight > 0 kg" only on NEW record edges (main's deadlift/OHP edges unchanged, so nothing re-locks); drop the 6 optional moves (46 new, 124 total) | Apply loaded flag to main edges; keep all 52 | maxfit-pm [Design choice] | Safety; no re-lock; less choice overload. Renz can overrule (Q31) |
| 2026-11-30 | barbell_squat keeps main's equipment (no squat_rack); the cue says "use a rack" | Add squat_rack | game-designer + maxfit-pm | Equipment is per move: a rack requirement would hide an unlocked move at a place with a barbell but no rack (changes Q31 default) |
| 2026-11-30 | Starters never show unlock cards; new starters reach existing users silently | Show all new starters as cards | game-designer | Avoids 20–40 cards on the first session after the update |

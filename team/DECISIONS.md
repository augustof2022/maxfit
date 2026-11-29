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
| 2026-11-29 | Streak calendar on Home: weeks Sun–Sat (GMT+8); a week counts at 3+ workout days (setting 1–7) | 1+ day; 7/7 | Renz (clearance) | Builds a habit and allows rest days |
| 2026-11-29 | Exercise library in 12 body-part groups (chest, back, shoulders, biceps, triceps, forearms & grip, abs & core, legs, glutes, calves, cardio, stretching & mobility), ranked easy→hard | 7 groups | Renz | Every body part trainable from day 1 |
| 2026-11-29 | 2 bodyweight + 2 equipment starters per group; harder moves unlock by "record on the easier move + show up" | 1+1 starters; records only; streak/sessions only | Renz | Strategic progression that follows real strength |
| 2026-11-29 | Keep every old exercise id; existing users get the new starters at once (no re-lock) | Rename ids | maxfit-pm | Records point to ids; unlocks never re-lock |
| 2026-11-29 | Exercise library content: 161 moves (38 old + 123 new) in docs/EXERCISE-LIBRARY.md | — | fitness-coach | Sources S1–S8 in RESEARCH.md (search only) |
| 2026-11-29 | PM defaults on coach questions: push-up stays a starter (brief + never re-lock); moves easier than a starter are open too (regressions); secret moves stay secret; barbell squat and overhead press need `squat_rack` (safety); assisted pull-up/dip logged as reps; towel/chair/sofa/door frame/stairs count as bodyweight | — | maxfit-pm [Design choice] | Safety first; no re-lock; Renz can overrule (Q11) |
| 2026-11-29 | Avatar gear counts earned unlocks only (not starters) | Count all unlocked | maxfit-pm | 24+ starters would give day-1 gear for free |

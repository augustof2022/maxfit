# Work log

## 2026-11-17 — v0.1 MVP
- Research: 9 open-source apps compared (docs/RESEARCH.md). Renz chose build fresh, PWA + APK, Supabase sync.
- Built: game engine, 38 exercises in 6 tiers + secrets, 5 screens, session/rest/cardio timers,
  weight + BMI, locations + equipment, habit builder, alarms/reminders, Supabase sync, backup.
- Team: maxfit-pm + 8 workers, 7 skills, plugin `maxfit-devkit` (5 commands + balance hook).
- Checks: typecheck clean; 27 unit tests pass; e2e 16/16 pass; balance sim run for steady + casual;
  Android project generates (Gradle build runs in CI).
- Code review (code-reviewer via general-purpose, high): 10 findings — new device could reset progress,
  server overwrote newer rows, pull paging could skip rows, restore never synced, two accounts could mix,
  forgotten sessions inflated XP, empty sessions farmed unlocks, double-tap Start, non-atomic Finish,
  cardio Cancel without asking. All fixed; 12 new tests (39 total); SQL checked in PGlite.
- Re-check by code-reviewer: 8/9 fixed, #6 partly → per-mode time caps added (30 min exercise/rest, 4 h run/walk); recent-row re-read now paged; migration adds seq if missing. 43 unit tests, e2e 16/16. First APK built in GitHub Actions.

## 2026-11-17 — Renz's answers + equipment library
- `main` branch created; draft PR #1 opened. New Supabase project to come from Renz. WHO BMI kept. Fair-play rules kept.
- Equipment library: places start with a name; 37 built-in items in 5 groups; search; quick-fill; add your own (synced, backups include them); live "exercises possible here". "+ New place" on Train too.
- Checks: 49 unit tests; e2e 20/20.
- Review of equipment library (code-reviewer, high): no data loss on v1→v2; fixed: deleted item cleaned from places, pull cursor reset on upgrade, double-tap guard, quick-fill adds instead of replacing, 44px touch target. Migration edit OK (never applied); rule added to sync-schema-change skill.

## 2026-11-29 — Streak calendar + body-part exercise library (clearance done)
- Problem: no abs move was open at the start (sit-up, knee raise were locked); no week view of the streak.
- Premortem (release failed because…): (1) old users' records lost or unlocks re-locked when ids/tiers change → keep ids, test migration; (2) new starters only appear after the next finished session → merge starters on load, test; (3) 24+ open moves = choice overload, habit drops → starter plan stays 3, Train grouped and collapsed; (4) week streak wrong at the Sun/Sat or midnight edge in GMT+8 → unit tests with TZ=Asia/Manila; (5) unsafe or made-up exercise content → fitness-coach with sources, code-reviewer pass; (6) unlock pacing too fast/slow with ~100 moves → balance sim steady + casual.

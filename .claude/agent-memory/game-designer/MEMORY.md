# Memory — game-designer

Lessons this agent has learned. One line each, with the date (YYYY-MM-DD).
Keep under 200 lines. Remove lines that are no longer true.

- 2026-11-17: Level curve 100·n·(n−1) XP; PR bonus 25. With 50·n·(n−1) and PR 50 a daily user hit "Champion" in 23 days — too fast.
- 2026-11-17: Streak-only unlocks lock out 3-days-a-week users. Use {type:'any'} with a session-count path.
- 2026-11-17: Habit goal grows +5 min per 5 met days; only a missed week resets. Daily user: ~+5 min/6 days; casual: ~+5 min/2 weeks.
- 2026-11-30: Moves that share one record gate (push-up 15 → decline + bench + db bench) open on the same day; give a new edge an unused value (14) instead.
- 2026-11-30: A sim that counts every rule met overstates unlocks; count only visible (equipment-fit) moves, and model how the UI steers practice (hints vs body-part groups) — with 49 starters an even rotation starves every record gate.
- 2026-11-30: Promoting moves to starters can flood "new unlock" cards for existing users (reveal list) and inflate gear; keep starters out of cards and give promoted ones their old rule as gearRule.
- 2026-11-30: The sim is chaotic (one rule change moves which moves get practised); tune pacing with an in-process search over the allowed ranges, scoring #4-unlock days first, then #3-days.

# Memory — frontend-dev

Lessons this agent has learned. One line each, with the date (YYYY-MM-DD).
Keep under 200 lines. Remove lines that are no longer true.

- 2026-11-29: Others may edit the same working tree in parallel (and the PM may stash): check `git diff --stat` for files you did not touch, and grep your own edits before trusting a test run. In e2e, scope tab clicks to `navigation "Main"` (place cards share names like "Home").
- 2026-11-29: tests/e2e/smoke.mjs left an orphan vite on 5199 after every run (server.kill hit npx only); now spawned detached and the process group is killed. Use data-ex="<id>" + .bp-head helpers in e2e, not name regexes (many moves share words like "Push-up"). .tiny uppercases text: do not use it for "Lv r/of".
- 2026-11-29: A screenshot taken right after a click can catch a CSS transition halfway; drop short transitions on state icons or wait before the shot.

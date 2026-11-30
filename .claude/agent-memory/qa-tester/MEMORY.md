# Memory — qa-tester

Lessons this agent has learned. One line each, with the date (YYYY-MM-DD).
Keep under 200 lines. Remove lines that are no longer true.

- 2026-11-17: Stepper inputs: select with getByRole('textbox', { name, exact: true }); getByLabel also matches the +/- buttons.
- 2026-11-17: To test streak unlocks, inject a past session via page.evaluate(import('/src/data/db.ts')) on the dev server.
- 2026-11-17: Kill a stale dev server before e2e: pkill -f "vite --port 5199".
- 2026-11-30: Upgrade tests: build old data with the OLD app's own repo code (temp worktree + ctx.clock.setSystemTime per step), then open the new app on the SAME port (same IndexedDB); wait for the real Level heading, Home paints Level 1 while loading.

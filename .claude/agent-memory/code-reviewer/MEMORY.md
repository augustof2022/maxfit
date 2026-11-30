# Memory — code-reviewer

Lessons this agent has learned. One line each, with the date (YYYY-MM-DD).
Keep under 200 lines. Remove lines that are no longer true.


- 2026-11-17: In local-first sync, look first at seed rows' updatedAt, push/pull order, server-side conflict rule, and pagination cursors. These hid the worst bugs.
- 2026-11-17: For a Dexie version bump, prove the upgrade with a scratch v1 DB opened by the new class. Check what references a deleted item.
- 2026-11-18: In LWW sync, never bump updatedAt for view/use stamps; keep them local or derive them (plans markPlanViewed).
- 2026-11-18: When a new full-screen layer gets its own z-index, check every app-level host (confirm, toast, rewards) against it in a browser; e2e passed while the confirm sheet was unreachable.
- 2026-11-18: To check a hidden-layer fix, compare its z-index against every fixed layer (toast, timer, reward), not just the broken one.
- 2026-11-30: In a shared checkout, re-check git status and HEAD before trusting gates; run gates on a git archive copy of the reviewed commit (real node_modules, not a symlink).
- 2026-11-30: Prove 'nothing re-locks' by importing main's real rules.ts from a git-archive copy next to the PR copy (differential test); and look for focus effects whose flag stays true, since they fire again on every remount (search clear stole focus).

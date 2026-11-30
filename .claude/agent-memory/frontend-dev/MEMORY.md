# Memory — frontend-dev

Lessons this agent has learned. One line each, with the date (YYYY-MM-DD).
Keep under 200 lines. Remove lines that are no longer true.

- (no lessons yet)
- 2026-11-18: Canvas overlays: stack from the bottom up and measure free space; memoise array props that feed render effects.
- 2026-11-18: Renz's standing rule: all design/UI work uses the skills taste-skill and impeccable (load with the Skill tool first). If not installed, report the gap and follow their sources + docs/DESIGN.md.
- 2026-11-18: In a flex-column sheet, an overflow-x chip row shrinks to 0 height; give sheet children flex-shrink:0. Keep test-bound glyph names with a .vh span, then ask PM to drop them.
- 2026-11-30: Re-port on a moved base: re-read main's design system first (group + panel, Lucide, .vh) and rebuild the UI to it; keep only the pure core from history. Day-based memos need a 'today' state in their deps (useToday).
- 2026-11-30: Playwright puts a space between block/flex children in accessible names ('Chest , 2 open'): match tile names with \\s*, or keep the vh comma inside the name span. Fixed 300 ms waits get flaky as test data grows: wait for the expected text.
- 2026-11-30: A focus request passed as a prop must be one-shot (child clears it via onFocused), or a re-mount steals focus. Never return a value from an arrow-body useEffect (`() => fn(x)` returned a Map and crashed unmount). Prove a new e2e check by running it once without the fix.

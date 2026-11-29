// Starter moves for existing users (pure, no browser code; unit-tested in starters.test.ts).
// When the ladder gains new starter exercises, an existing profile must get them on the next
// app start, without finishing a session. Unlocks never re-lock: every id the profile already
// has is kept, even one that is no longer in EXERCISES.

/**
 * Returns `unlocked` plus any starter id it is missing (old ids first, order kept, no duplicates).
 * Returns the SAME array when nothing is missing, so callers can skip the write
 * (`withStarters(u, s) === u` means "no change").
 */
export function withStarters(unlocked: readonly string[] | null | undefined, starterIds: readonly string[]): string[] {
  const base = Array.isArray(unlocked) ? (unlocked as string[]) : [];
  const have = new Set(base);
  const missing: string[] = [];
  for (const id of starterIds) {
    if (!have.has(id)) {
      have.add(id);
      missing.push(id);
    }
  }
  if (missing.length === 0 && Array.isArray(unlocked)) return unlocked as string[];
  return [...base, ...missing];
}

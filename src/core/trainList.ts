import { BODY_PARTS, EXERCISE_BY_ID } from './exercises';
import type { BodyPartGroup } from './rules';
import type { BodyPart, EquipmentId, WorkSet } from './types';

// Train screen list helpers (spec 2026-11-29 §2.3-2.5). Pure; the screen only renders what these return.

/**
 * "This session" (spec 2.5): the starter-plan moves in plan order, then every other move with a set logged in
 * this session, in the order of its first set. Unknown ids are dropped.
 */
export function sessionMoveIds(planIds: string[], sessionSets: WorkSet[]): string[] {
  const out: string[] = [];
  const add = (id: string) => {
    if (EXERCISE_BY_ID[id] && !out.includes(id)) out.push(id);
  };
  planIds.forEach(add);
  [...sessionSets].sort((a, b) => a.at - b.at).forEach((s) => add(s.exerciseId));
  return out;
}

/** "More exercises": the same groups without the moves already shown in "This session" (no duplicate cards). */
export function withoutMoves(groups: BodyPartGroup[], ids: readonly string[]): BodyPartGroup[] {
  const skip = new Set(ids);
  return groups.map((g) => ({ ...g, open: g.open.filter((e) => !skip.has(e.id)) }));
}

/** Second line of a body-part header (spec 2.3). */
export type GroupStatus =
  | { kind: 'next'; name: string; current: number; needed: number; ready: boolean }
  | { kind: 'all_open' }
  | { kind: 'needs'; equipment: EquipmentId[] }
  | { kind: 'none' };

export function groupStatus(g: BodyPartGroup): GroupStatus {
  if (g.next) return { kind: 'next', name: g.next.exercise.name, current: Math.min(g.next.current, g.next.needed), needed: g.next.needed, ready: g.next.ready };
  if (g.open.length === 0 && g.missingEquipment.length > 0) return { kind: 'needs', equipment: g.missingEquipment };
  if (g.open.length === 0) return { kind: 'none' };
  return { kind: 'all_open' };
}

const GROUP_IDS = new Set<string>(BODY_PARTS.map((b) => b.id));

/** Read the remembered open groups (a JSON array of ids). Anything broken or unknown → all closed. */
export function parseOpenGroups(raw: string | null): BodyPart[] {
  if (!raw) return [];
  try {
    const v: unknown = JSON.parse(raw);
    if (!Array.isArray(v)) return [];
    return [...new Set(v.filter((x): x is BodyPart => typeof x === 'string' && GROUP_IDS.has(x)))];
  } catch {
    return [];
  }
}

import { describe, expect, it } from 'vitest';
import { EXERCISE_BY_ID, STARTER_IDS } from './exercises';
import { availableExercises, buildStats, groupByBodyPart } from './rules';
import { groupStatus, parseOpenGroups, sessionMoveIds, withoutMoves } from './trainList';
import type { WorkSet } from './types';

const set = (exerciseId: string, at: number): WorkSet => ({ id: `${exerciseId}-${at}`, sessionId: 's1', exerciseId, at, reps: 5, isPR: false, updatedAt: at });
const st0 = buildStats([], [], 0, Date.now());

describe('sessionMoveIds ("This session" list)', () => {
  it('plan moves first, in plan order, then logged moves by first set', () => {
    const ids = sessionMoveIds(['dead_bug', 'run'], [set('squat', 30), set('push_up', 10), set('squat', 5), set('dead_bug', 1)]);
    expect(ids).toEqual(['dead_bug', 'run', 'squat', 'push_up']);
  });
  it('no duplicates and unknown ids dropped', () => {
    expect(sessionMoveIds(['push_up', 'push_up', 'gone'], [set('gone', 1), set('push_up', 2)])).toEqual(['push_up']);
  });
  it('empty plan + no sets = empty list', () => {
    expect(sessionMoveIds([], [])).toEqual([]);
  });
});

describe('withoutMoves ("More exercises" list)', () => {
  it('drops the session moves from their groups and keeps everything else', () => {
    const home = availableExercises(STARTER_IDS, []);
    const groups = groupByBodyPart(home, STARTER_IDS, [], st0);
    const left = withoutMoves(groups, ['dead_bug']);
    const core = left.find((g) => g.part === 'core')!;
    expect(core.open.map((e) => e.id)).not.toContain('dead_bug');
    expect(core.open.map((e) => e.id)).toContain('knee_raise');
    expect(core.next).toEqual(groups.find((g) => g.part === 'core')!.next);
    const total = (gs: typeof groups) => gs.reduce((n, g) => n + g.open.length, 0);
    expect(total(left)).toBe(total(groups) - 1);
  });
});

describe('groupStatus (header second line)', () => {
  const home = availableExercises(STARTER_IDS, []);
  const groups = groupByBodyPart(home, STARTER_IDS, [], st0);
  it('a group with a locked move here shows Next with progress clamped to needed', () => {
    const core = groups.find((g) => g.part === 'core')!;
    const s = groupStatus(core);
    expect(s.kind).toBe('next');
    if (s.kind === 'next') expect(s.current).toBeLessThanOrEqual(s.needed);
    const over = groupStatus({ ...core, next: { ...core.next!, current: 99, needed: 16 } });
    expect(over.kind === 'next' && over.current).toBe(16);
  });
  it('nothing open and no locked move here: names the missing equipment', () => {
    const g = { ...groups[0], open: [], next: null, missingEquipment: ['dumbbell'] };
    expect(groupStatus(g)).toEqual({ kind: 'needs', equipment: ['dumbbell'] });
    expect(groupStatus({ ...g, missingEquipment: [] })).toEqual({ kind: 'none' });
  });
  it('open moves and no locked move here: all open', () => {
    expect(groupStatus({ ...groups[0], open: [EXERCISE_BY_ID.push_up], next: null })).toEqual({ kind: 'all_open' });
  });
});

describe('parseOpenGroups (remembered open sections)', () => {
  it('reads known ids, drops unknown and duplicates', () => {
    expect(parseOpenGroups('["core","abs","core",3,"chest"]')).toEqual(['core', 'chest']);
  });
  it('broken or missing value means all closed', () => {
    expect(parseOpenGroups(null)).toEqual([]);
    expect(parseOpenGroups('not json')).toEqual([]);
    expect(parseOpenGroups('{"core":true}')).toEqual([]);
  });
});

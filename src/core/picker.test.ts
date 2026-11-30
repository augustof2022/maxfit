import { describe, expect, it } from 'vitest';
import { EXERCISE_BY_ID, EXERCISES } from './exercises';
import { filterExercises, fitsKit, groupLine, groupsSummary, kitLine, ladderNeeds, needsText } from './picker';

const list = ['push_up', 'plank', 'run_in_place', 'db_curl', 'squat', 'high_knees', 'dead_bug', 'knee_raise'].map((id) => EXERCISE_BY_ID[id]).filter(Boolean);

describe('exercise picker filters', () => {
  it('search matches the name in any spelling, the group name and muscles', () => {
    expect(filterExercises(list, { query: 'push up' }).map((e) => e.id)).toEqual(['push_up']);
    expect(filterExercises(list, { query: 'PUSH-UP' }).map((e) => e.id)).toEqual(['push_up']);
    expect(filterExercises(list, { query: 'biceps' }).map((e) => e.id)).toContain('db_curl');
    expect(filterExercises(list, { query: 'zzz' })).toEqual([]);
  });

  it('"abs" lists only Abs & core moves; "core" no longer finds High knees (spec 2026-11-30 §4.3)', () => {
    const abs = filterExercises(EXERCISES, { query: 'abs' });
    expect(abs.length).toBeGreaterThan(0);
    expect(abs.every((e) => e.group === 'core')).toBe(true);
    expect(filterExercises(list, { query: 'core' }).map((e) => e.id)).not.toContain('high_knees');
    expect(filterExercises(list, { query: 'core' }).map((e) => e.id)).toEqual(expect.arrayContaining(['plank', 'dead_bug', 'knee_raise']));
  });

  it('group filter: one group per move', () => {
    expect(filterExercises(list, { group: 'cardio' }).map((e) => e.id)).toEqual(['run_in_place', 'high_knees']);
    expect(filterExercises(list, { group: 'core' }).map((e) => e.id)).toEqual(['plank', 'dead_bug', 'knee_raise']);
    expect(filterExercises(list, { group: 'all' })).toHaveLength(list.length);
  });

  it('bodyweight = no equipment; equipment = needs some', () => {
    expect(filterExercises(list, { kit: 'bodyweight' }).map((e) => e.id)).not.toContain('db_curl');
    expect(filterExercises(list, { kit: 'equipment' }).map((e) => e.id)).toEqual(['db_curl']);
    expect(fitsKit(EXERCISE_BY_ID.push_up, 'any')).toBe(true);
  });

  it('row lines: kit and group', () => {
    expect(kitLine(EXERCISE_BY_ID.dead_bug)).toBe('Bodyweight');
    expect(groupLine(EXERCISE_BY_ID.dead_bug)).toBe('Abs & core · Bodyweight');
    expect(groupLine(EXERCISE_BY_ID.band_pallof_press)).toBe('Abs & core · Resistance band');
  });
});

describe('equipment needed for an empty equipment ladder', () => {
  it('abs at a bodyweight-only place: band, then dumbbells', () => {
    expect(ladderNeeds('core', [])).toEqual(['resistance_band', 'dumbbell']);
    expect(needsText(ladderNeeds('core', []))).toBe('a resistance band or dumbbells');
  });
  it('skips what the place has; at most 2', () => {
    expect(ladderNeeds('core', ['resistance_band'])).not.toContain('resistance_band');
    expect(ladderNeeds('core', []).length).toBeLessThanOrEqual(2);
    expect(ladderNeeds('core', ladderNeeds('core', []), 1)).toHaveLength(1);
  });
  it('article rule: a / an, plurals bare, two capitals kept', () => {
    expect(needsText(['pullup_bar'])).toBe('a pull-up bar');
    expect(needsText(['ab_wheel'])).toBe('an ab wheel');
    expect(needsText(['dumbbell'])).toBe('dumbbells');
    expect(needsText(['ez_bar'])).toBe('an EZ curl bar');
    expect(needsText([])).toBe('');
  });
});

describe('plan summary by group', () => {
  const it3 = (ids: string[]) => ids.map((exerciseId) => ({ exerciseId, sets: 3, target: {} }));
  it('unique group names in plan order, at most 2, then +k', () => {
    expect(groupsSummary(it3(['push_up', 'dead_bug', 'plank', 'squat']))).toBe('Chest, Abs & core +1');
    expect(groupsSummary(it3(['push_up']))).toBe('Chest');
    expect(groupsSummary(it3(['nope']))).toBe('');
  });
});

import { describe, expect, it } from 'vitest';
import { EQUIPMENT_BY_ID } from './equipment';
import { BODY_PARTS, EXERCISES, EXERCISE_BY_ID, STARTER_IDS, SECRET_IDS, ladderLevel, ladderOf } from './exercises';
import { availableExercises, buildStats, gearFor, newUnlocks, recordParents } from './rules';
import { withStarters } from './starters';
import type { UnlockRule } from './types';

// The 38 ids (and names) from before the 2026-11-29 library. Records and profiles point to these. Never change them.
const OLD: [string, string][] = [
  ['push_up', 'Push-up'], ['run', 'Run / walk'], ['squat', 'Bodyweight squat'], ['knee_raise', 'Standing knee raise'], ['sit_up', 'Sit-up'],
  ['run_in_place', 'Run in place'], ['plank', 'Plank'], ['lunge', 'Lunge'], ['glute_bridge', 'Glute bridge'], ['mountain_climber', 'Mountain climber'],
  ['burpee', 'Burpee'], ['jump_rope', 'Jump rope'], ['db_curl', 'Dumbbell curl'], ['db_press', 'Dumbbell shoulder press'], ['db_row', 'Dumbbell row'],
  ['treadmill_run', 'Treadmill run'], ['bike', 'Stationary bike'], ['pull_up', 'Pull-up'], ['diamond_push_up', 'Diamond push-up'], ['jump_squat', 'Jump squat'],
  ['goblet_squat', 'Goblet squat'], ['dips', 'Dips'], ['bench_press', 'Bench press'], ['barbell_squat', 'Barbell back squat'], ['leg_press', 'Leg press'],
  ['lat_pulldown', 'Lat pulldown'], ['deadlift', 'Deadlift'], ['overhead_press', 'Barbell overhead press'], ['pistol_squat', 'Pistol squat (assisted ok)'],
  ['hanging_leg_raise', 'Hanging leg raise'], ['archer_push_up', 'Archer push-up'], ['muscle_up', 'Muscle-up'], ['handstand_push_up', 'Wall handstand push-up'],
  ['bear_crawl', 'Bear crawl'], ['wall_sit', 'Wall sit'], ['superman_hold', 'Superman hold'], ['shadow_boxing', 'Shadow boxing'], ['skater_jump', 'Skater jump'],
];
const OLD_SECRETS = ['bear_crawl', 'wall_sit', 'superman_hold', 'shadow_boxing', 'skater_jump'];
const ALL_EQUIPMENT = Object.keys(EQUIPMENT_BY_ID);

function leaves(r: UnlockRule): UnlockRule[] {
  return r.type === 'all' || r.type === 'any' ? r.rules.flatMap(leaves) : [r];
}

describe('exercise library (161 moves, 12 body parts)', () => {
  it('has 161 moves with unique ids', () => {
    expect(EXERCISES.length).toBe(161);
    expect(new Set(EXERCISES.map((e) => e.id)).size).toBe(EXERCISES.length);
  });

  it('keeps all 38 old ids with the same names', () => {
    expect(OLD.length).toBe(38);
    for (const [id, name] of OLD) {
      expect(EXERCISE_BY_ID[id], id).toBeDefined();
      expect(EXERCISE_BY_ID[id].name).toBe(name);
    }
  });

  it('lists the 12 body parts in Renz’s order with display names', () => {
    expect(BODY_PARTS.map((b) => b.name)).toEqual([
      'Chest', 'Back', 'Shoulders', 'Biceps', 'Triceps', 'Forearms & grip', 'Abs & core', 'Legs', 'Glutes', 'Calves', 'Cardio', 'Stretching & mobility',
    ]);
    const ids = new Set(BODY_PARTS.map((b) => b.id));
    for (const e of EXERCISES) expect(ids.has(e.group), `${e.id} group ${e.group}`).toBe(true);
  });

  it('every group has 2+ bodyweight and 2+ equipment starters', () => {
    for (const b of BODY_PARTS) {
      const starters = EXERCISES.filter((e) => e.group === b.id && e.unlock.type === 'start');
      expect(starters.filter((e) => ladderOf(e) === 'bodyweight').length, `${b.id} bodyweight`).toBeGreaterThanOrEqual(2);
      expect(starters.filter((e) => ladderOf(e) === 'equipment').length, `${b.id} equipment`).toBeGreaterThanOrEqual(2);
    }
  });

  it('push-up and run stay starters; chest has at most 4 bodyweight moves open on day 1', () => {
    expect(STARTER_IDS).toContain('push_up');
    expect(STARTER_IDS).toContain('run');
    expect(EXERCISES.filter((e) => e.group === 'chest' && ladderOf(e) === 'bodyweight' && e.unlock.type === 'start').length).toBeLessThanOrEqual(4);
  });

  it('moves easier than a starter in the same ladder are open too (regressions)', () => {
    for (const s of EXERCISES.filter((e) => e.unlock.type === 'start')) {
      const easier = EXERCISES.filter((e) => e.group === s.group && ladderOf(e) === ladderOf(s) && e.rank < s.rank && e.tier !== 0);
      for (const e of easier) expect(e.unlock.type, `${e.id} is easier than starter ${s.id}`).toBe('start');
    }
  });

  it('ranks are unique inside each ladder of a group', () => {
    for (const b of BODY_PARTS)
      for (const ladder of ['bodyweight', 'equipment'] as const) {
        const ranks = EXERCISES.filter((e) => e.group === b.id && ladderOf(e) === ladder).map((e) => e.rank);
        expect(new Set(ranks).size, `${b.id} ${ladder}`).toBe(ranks.length);
        for (const r of ranks) expect(r).toBeGreaterThanOrEqual(1);
      }
  });

  it('tier matches the unlock: starters 1, secrets 0, earned 2-6', () => {
    for (const e of EXERCISES) {
      if (e.unlock.type === 'start') expect(e.tier, e.id).toBe(1);
      else if (e.unlock.type === 'secret') expect(e.tier, e.id).toBe(0);
      else {
        expect(e.tier, e.id).toBeGreaterThanOrEqual(2);
        expect(e.tier, e.id).toBeLessThanOrEqual(6);
      }
    }
  });

  it('every record rule points to an existing, non-secret move of the same or a lower tier', () => {
    for (const e of EXERCISES)
      for (const p of recordParents(e.unlock)) {
        const parent = EXERCISE_BY_ID[p.exerciseId];
        expect(parent, `${e.id} -> ${p.exerciseId}`).toBeDefined();
        expect(parent.tier, `${e.id} -> secret ${p.exerciseId}`).toBeGreaterThan(0);
        expect(parent.tier, `${e.id} (tier ${e.tier}) -> ${p.exerciseId} (tier ${parent.tier})`).toBeLessThanOrEqual(e.tier);
        expect(p.value).toBeGreaterThan(0);
      }
  });

  it('every earned move needs a record AND showing up (sessions); streaks only as an "or" with sessions', () => {
    const check = (r: UnlockRule, insideAnyWithSessions: boolean) => {
      if (r.type === 'streak') expect(insideAnyWithSessions).toBe(true);
      if (r.type === 'all') r.rules.forEach((x) => check(x, false));
      if (r.type === 'any') r.rules.forEach((x) => check(x, r.rules.some((y) => y.type === 'sessions')));
    };
    for (const e of EXERCISES) {
      check(e.unlock, false);
      if (e.unlock.type === 'start' || e.unlock.type === 'secret') continue;
      const ls = leaves(e.unlock);
      expect(ls.some((l) => l.type === 'record'), `${e.id} has a record`).toBe(true);
      expect(ls.some((l) => l.type === 'sessions'), `${e.id} has a sessions count`).toBe(true);
    }
  });

  it('the Habit tier is reachable by a 3-days-a-week user in about 5 weeks (sessions part 15 or fewer)', () => {
    for (const e of EXERCISES.filter((x) => x.tier === 2)) {
      const counts = leaves(e.unlock).filter((l) => l.type === 'sessions').map((l) => (l as { count: number }).count);
      expect(Math.min(...counts), e.id).toBeLessThanOrEqual(15);
    }
  });

  it('every equipment id exists; household items count as bodyweight', () => {
    for (const e of EXERCISES) for (const q of e.equipment) expect(EQUIPMENT_BY_ID[q], `${e.id} needs ${q}`).toBeDefined();
    for (const id of ['door_frame_row', 'towel_curl_hold', 'chair_dip', 'couch_hip_thrust', 'step_calf_raise', 'stair_steps', 'deep_squat_hold']) {
      expect(EXERCISE_BY_ID[id].equipment, id).toEqual([]);
    }
  });

  it('every move has a short cue and muscles', () => {
    for (const e of EXERCISES) {
      expect(e.cue.trim().length, e.id).toBeGreaterThan(10);
      expect(e.cue.length, `${e.id} cue is long`).toBeLessThanOrEqual(130);
      expect(e.muscles.length, e.id).toBeGreaterThan(0);
    }
  });

  it('safety: heavy barbell moves say "start light"; barbell squat and overhead press need a squat rack', () => {
    for (const id of ['deadlift', 'barbell_squat', 'bench_press', 'close_grip_bench', 'overhead_press', 'barbell_hip_thrust']) {
      expect(EXERCISE_BY_ID[id].cue.toLowerCase(), id).toContain('start light');
    }
    expect(EXERCISE_BY_ID.barbell_squat.equipment).toContain('squat_rack');
    expect(EXERCISE_BY_ID.overhead_press.equipment).toContain('squat_rack');
    expect(EXERCISE_BY_ID.bench_press.cue.toLowerCase()).toContain('spotter');
  });

  it('safety: handstand moves keep the coach\'s health warning (ask a doctor)', () => {
    expect(EXERCISE_BY_ID.wall_handstand_hold.cue.toLowerCase()).toContain('doctor');
    expect(EXERCISE_BY_ID.handstand_push_up.cue.toLowerCase()).toContain('doctor');
  });

  it('assisted machines are logged as reps (less assist = harder breaks "heavier wins")', () => {
    expect(EXERCISE_BY_ID.assisted_pull_up.metric).toBe('reps');
    expect(EXERCISE_BY_ID.assisted_dip.metric).toBe('reps');
  });

  it('stretching & mobility moves are all timed', () => {
    for (const e of EXERCISES.filter((x) => x.group === 'mobility')) expect(e.metric, e.id).toBe('time');
  });

  it('secret moves stay secret (chests only) and bodyweight', () => {
    expect([...SECRET_IDS].sort()).toEqual([...OLD_SECRETS].sort());
    for (const id of SECRET_IDS) expect(EXERCISE_BY_ID[id].equipment).toEqual([]);
  });

  it('ladder level for display: push-up is Lv 4 of 6; secrets have none and do not count', () => {
    expect(ladderLevel(EXERCISE_BY_ID.push_up)).toEqual({ level: 4, of: 6 });
    expect(ladderLevel(EXERCISE_BY_ID.bench_press)).toEqual({ level: 8, of: 8 });
    expect(ladderLevel(EXERCISE_BY_ID.superman_hold)).toBeNull();
    // back bodyweight: Y raise, door row, snow angel, (secret superman), one-arm row -> 4 levels
    expect(ladderLevel(EXERCISE_BY_ID.one_arm_door_row)).toEqual({ level: 4, of: 4 });
  });
});

describe('no re-lock for existing profiles', () => {
  // A profile from the old ladder that had unlocked moves which now have new rules.
  const OLD_PROFILE = ['push_up', 'run', 'squat', 'knee_raise', 'plank', 'sit_up', 'run_in_place', 'lunge', 'glute_bridge', 'mountain_climber', 'burpee', 'db_curl', 'db_press', 'pull_up', 'bear_crawl'];

  it('keeps every old unlock and gets the new starters', () => {
    const merged = withStarters(OLD_PROFILE, STARTER_IDS);
    for (const id of OLD_PROFILE) expect(merged).toContain(id);
    for (const id of STARTER_IDS) expect(merged).toContain(id);
    const doable = availableExercises(merged, ALL_EQUIPMENT).map((e) => e.id);
    for (const id of OLD_PROFILE) expect(doable, id).toContain(id);
  });

  it('new rules never remove an old unlock (newUnlocks only adds)', () => {
    const st = buildStats([], [], 0, Date.now());
    const merged = withStarters(OLD_PROFILE, STARTER_IDS);
    expect(newUnlocks(merged, st)).toEqual([]);
  });

  it('gear counts earned unlocks only: starters alone give no gear', () => {
    expect(gearFor(STARTER_IDS)).toEqual([]);
    expect(gearFor(withStarters(OLD_PROFILE, STARTER_IDS)).length).toBeGreaterThan(0);
  });
});

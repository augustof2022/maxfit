import { describe, expect, it } from 'vitest';
import { EXERCISE_BY_ID, STARTER_IDS } from './exercises';
import {
  MAX_UNLOCKS_PER_SESSION,
  availableExercises,
  betterThan,
  describeRule,
  earnedUnlocks,
  frontierMove,
  gearFor,
  groupByBodyPart,
  ruleProgress,
  unlockNeedsText,
  bmi,
  bmiCategory,
  buildStats,
  challengeMet,
  computeRecords,
  currentStreak,
  dayKey,
  habitTarget,
  levelFromXp,
  newUnlocks,
  nextTarget,
  openChest,
  ruleMet,
  sessionXp,
  starterPlan,
  xpForLevel,
} from './rules';
import type { Session, WorkSet } from './types';

const DAY = 86_400_000;
const T0 = new Date(2026, 10, 1, 18, 0, 0).getTime(); // 1 Nov 2026, 6 PM local

let n = 0;
function session(dayOffset: number, minutes = 15): Session {
  return {
    id: `s${n++}`,
    startedAt: T0 + dayOffset * DAY,
    endedAt: T0 + dayOffset * DAY + minutes * 60_000,
    locationId: null,
    status: 'done',
    activeSec: minutes * 45,
    restSec: minutes * 15,
    xpEarned: 0,
    prs: 0,
    live: null,
    updatedAt: 0,
  };
}
function set(exerciseId: string, v: Partial<WorkSet>, at = T0): WorkSet {
  return { id: `w${n++}`, sessionId: 's', exerciseId, at, isPR: false, updatedAt: 0, ...v };
}

describe('catalog', () => {
  it('starters are open from day 1 and are not counted as new unlocks', () => {
    const st = buildStats([], [], 0, T0);
    expect(STARTER_IDS).toEqual(expect.arrayContaining(['push_up', 'run', 'dead_bug', 'knee_raise', 'squat']));
    expect(newUnlocks([], st)).toEqual([]);
  });
});

describe('streak', () => {
  it('counts consecutive days and survives until the end of the next day', () => {
    const s = [session(0), session(1), session(2)];
    expect(currentStreak(s, T0 + 2 * DAY)).toBe(3);
    expect(currentStreak(s, T0 + 3 * DAY)).toBe(3);
    expect(currentStreak(s, T0 + 4 * DAY)).toBe(0);
  });
  it('two sessions on one day count once', () => {
    expect(currentStreak([session(0), session(0)], T0)).toBe(1);
  });
});

describe('unlock ladder (Boss R example: 2 days in a row unlocks a new exercise)', () => {
  const dayOne = [...STARTER_IDS];
  it('a dead bug record + 2 days in a row unlocks bird dog', () => {
    const sets = [set('dead_bug', { reps: 16 })];
    expect(newUnlocks(dayOne, buildStats([session(0)], sets, 0, T0))).not.toContain('bird_dog');
    expect(newUnlocks(dayOne, buildStats([session(0), session(1)], sets, 0, T0 + DAY))).toContain('bird_dog');
  });
  it('a 3-days-a-week user gets bird dog by sessions instead (no streak needed)', () => {
    const spaced = [session(0), session(2), session(4)];
    const sets = [set('dead_bug', { reps: 16 })];
    expect(newUnlocks(dayOne, buildStats(spaced.slice(0, 2), sets, 0, T0 + 2 * DAY))).not.toContain('bird_dog');
    expect(newUnlocks(dayOne, buildStats(spaced, sets, 0, T0 + 4 * DAY))).toContain('bird_dog');
  });
  it('strength alone does not skip the habit: a big record still needs the sessions', () => {
    const sets = [set('push_up', { reps: 40 })];
    expect(ruleMet(EXERCISE_BY_ID.decline_push_up.unlock, buildStats([session(0)], sets, 0, T0))).toBe(false);
    const many = Array.from({ length: 16 }, (_, i) => session(i));
    expect(ruleMet(EXERCISE_BY_ID.decline_push_up.unlock, buildStats(many.slice(0, 15), sets, 0, T0 + 14 * DAY))).toBe(false);
    expect(ruleMet(EXERCISE_BY_ID.decline_push_up.unlock, buildStats(many, sets, 0, T0 + 15 * DAY))).toBe(true);
    expect(ruleMet(EXERCISE_BY_ID.decline_push_up.unlock, buildStats(many, [set('push_up', { reps: 11 })], 0, T0 + 15 * DAY))).toBe(false);
  });
  it('"all" rules need every part (bench press: dumbbell bench 12 reps + push-up 15 + sessions)', () => {
    const bench = EXERCISE_BY_ID.bench_press.unlock;
    const many = Array.from({ length: 80 }, (_, i) => session(i));
    const now = T0 + 79 * DAY;
    expect(ruleMet(bench, buildStats(many, [set('push_up', { reps: 15 })], 0, now))).toBe(false);
    expect(ruleMet(bench, buildStats(many, [set('push_up', { reps: 15 }), set('db_bench_press', { weightKg: 10, reps: 12 })], 0, now))).toBe(true);
  });
  it('"any" parents: a home user (no band, no machine) still opens dumbbell row from the door frame row', () => {
    const many = Array.from({ length: 14 }, (_, i) => session(i * 2));
    expect(ruleMet(EXERCISE_BY_ID.db_row.unlock, buildStats(many, [set('door_frame_row', { reps: 15 })], 0, T0 + 30 * DAY))).toBe(true);
  });
  it('records on weight moves count reps in one set, not kg', () => {
    const st = buildStats([session(0)], [set('db_curl', { weightKg: 40, reps: 6 }), set('db_curl', { weightKg: 5, reps: 12 }, T0 + 1)], 0, T0);
    expect(ruleProgress({ type: 'record', exerciseId: 'db_curl', value: 12 }, st)).toEqual({ current: 12, needed: 12 });
    expect(st.records.get('db_curl')?.best).toBe(40); // the "beat this" record is still the heaviest set
    expect(describeRule({ type: 'record', exerciseId: 'db_curl', value: 12 })).toBe('Dumbbell curl record: 12 reps in one set');
  });
  it('secret exercises never unlock by rules', () => {
    const many = Array.from({ length: 60 }, (_, i) => session(i));
    const st = buildStats(many, [], 1_000_000, T0 + 59 * DAY);
    expect(newUnlocks([], st)).not.toContain('bear_crawl');
  });
});

describe('equipment', () => {
  it('home with no equipment hides dumbbell moves', () => {
    const ids = availableExercises(['push_up', 'db_curl'], []).map((e) => e.id);
    expect(ids).toEqual(['push_up']);
  });
  it('gym with dumbbells shows them', () => {
    const ids = availableExercises(['push_up', 'db_curl'], ['dumbbell']).map((e) => e.id);
    expect(ids).toContain('db_curl');
  });
});

describe('records and targets', () => {
  it('reps: beat the best by one', () => {
    const recs = computeRecords([set('push_up', { reps: 10 }, T0), set('push_up', { reps: 8 }, T0 + 1)]);
    const r = recs.get('push_up')!;
    expect(r.best).toBe(10);
    expect(r.last?.reps).toBe(8);
    expect(nextTarget(EXERCISE_BY_ID.push_up, r).reps).toBe(11);
  });
  it('weight: add reps to 12, then add 2.5 kg and drop to 8', () => {
    const ex = EXERCISE_BY_ID.db_curl;
    let r = computeRecords([set('db_curl', { weightKg: 10, reps: 9 })]).get('db_curl');
    expect(nextTarget(ex, r)).toMatchObject({ weightKg: 10, reps: 10 });
    r = computeRecords([set('db_curl', { weightKg: 10, reps: 12 })]).get('db_curl');
    expect(nextTarget(ex, r)).toMatchObject({ weightKg: 12.5, reps: 8 });
  });
  it('weight: heavier beats lighter even with fewer reps', () => {
    const r = computeRecords([set('db_curl', { weightKg: 10, reps: 12 }, 1), set('db_curl', { weightKg: 12.5, reps: 6 }, 2)]).get('db_curl')!;
    expect(r.best).toBe(12.5);
  });
  it('weight: the number to beat (record, PR, target) is still kg x reps; "reps in one set" is for unlock rules only', () => {
    const ex = EXERCISE_BY_ID.db_curl;
    const heavy = set('db_curl', { weightKg: 40, reps: 6 }, 1);
    const light = set('db_curl', { weightKg: 5, reps: 12 }, 2);
    const r = computeRecords([heavy, light]).get('db_curl')!;
    // Record shown on the Train card and in Progress: the heaviest set, not the most reps.
    expect(r.best).toBe(40);
    expect(r.bestSet).toBe(heavy);
    expect(r.last).toBe(light);
    // A lighter set with more reps is NOT a new record (no PR, no trophy).
    expect(betterThan(ex, light, heavy)).toBe(false);
    // Same weight: more reps wins, as before.
    expect(betterThan(ex, set('db_curl', { weightKg: 40, reps: 7 }), heavy)).toBe(true);
    // "Beat this" target: same double progression as before.
    expect(nextTarget(ex, r)).toEqual({ weightKg: 40, reps: 7, label: 'Beat 40 kg x 6: do 7 reps' });
    // Only the unlock rule reads bestReps.
    expect(r.bestReps).toBe(12);
    const st = buildStats([session(0)], [heavy, light], 0, T0);
    expect(ruleProgress({ type: 'record', exerciseId: 'db_curl', value: 12 }, st).current).toBe(12);
  });
  it('distance: tracks best km and best pace', () => {
    const r = computeRecords([set('run', { distanceKm: 2, durationSec: 840 }), set('run', { distanceKm: 1, durationSec: 360 }, T0 + 1)]).get('run')!;
    expect(r.best).toBe(2);
    expect(r.bestPace).toBe(6);
  });
});

describe('xp and levels', () => {
  it('level thresholds', () => {
    expect(xpForLevel(2)).toBe(200);
    expect(levelFromXp(0)).toBe(1);
    expect(levelFromXp(199)).toBe(1);
    expect(levelFromXp(200)).toBe(2);
    expect(levelFromXp(9000)).toBe(10);
  });
  it('session xp adds parts and caps the streak bonus', () => {
    expect(sessionXp({ sets: 4, prs: 1, activeSec: 600, streak: 20, habitMet: true })).toBe(40 + 25 + 20 + 10 + 50 + 30);
  });
});

describe('habit builder', () => {
  it('starts at 10 minutes and grows by 5 after 5 met days', () => {
    expect(habitTarget([])).toBe(10);
    expect(habitTarget([0, 1, 2, 3].map((d) => session(d, 12)))).toBe(10);
    expect(habitTarget([0, 1, 2, 3, 4].map((d) => session(d, 12)))).toBe(15);
  });
  it('rest days do not reset the count; a missed week does', () => {
    expect(habitTarget([0, 2, 4, 7, 9].map((d) => session(d, 12)))).toBe(15);
    expect(habitTarget([0, 1, 10, 11, 12].map((d) => session(d, 12)))).toBe(10);
  });
  it('days under the goal do not count', () => {
    expect(habitTarget([0, 1, 2, 3, 4].map((d) => session(d, 8)))).toBe(10);
  });
  it('starter plan is short: max 3 exercises, only what is available here, none after 10 sessions', () => {
    const avail = availableExercises(STARTER_IDS, []);
    for (let k = 0; k < 10; k++) {
      const plan = starterPlan(avail, k);
      expect(plan.length).toBe(3);
      for (const p of plan) expect(avail.map((e) => e.id)).toContain(p.exerciseId);
    }
    expect(starterPlan(avail, 10)).toEqual([]);
  });
  it('starter plan rotates body parts: core first, then push, legs, pull', () => {
    const avail = availableExercises(STARTER_IDS, []);
    const groups = (k: number) => starterPlan(avail, k).map((p) => EXERCISE_BY_ID[p.exerciseId].group);
    expect(groups(0)).toEqual(['core', 'cardio', 'mobility']);
    expect(groups(1)).toEqual(['chest', 'shoulders', 'triceps']);
    expect(groups(2)).toEqual(['legs', 'glutes', 'calves']);
    expect(groups(3)).toEqual(['back', 'biceps', 'forearms_grip']);
    expect(groups(4)).toEqual(groups(0));
    expect(starterPlan(avail, 1).map((p) => p.exerciseId)).toContain('push_up');
    expect(starterPlan(avail, 0).find((p) => p.exerciseId === 'run')?.sets).toBe(1);
  });
  it('starter plan with progress picks the move that is closest to the next unlock', () => {
    const avail = availableExercises(STARTER_IDS, []);
    const stats = buildStats([session(0)], [set('dead_bug', { reps: 12 }), set('knee_raise', { reps: 5 })], 0, T0);
    expect(starterPlan(avail, 0, { stats, unlocked: STARTER_IDS })[0].exerciseId).toBe('dead_bug');
    expect(frontierMove('core', avail, { stats, unlocked: STARTER_IDS })?.id).toBe('dead_bug');
    // A newly earned move that was never logged is suggested first, even while another move is in progress.
    const unlocked = [...STARTER_IDS, 'reverse_lunge'];
    const legs = availableExercises(unlocked, []);
    const st2 = buildStats([session(0)], [set('squat', { reps: 20 })], 0, T0);
    expect(frontierMove('legs', legs, { stats: st2, unlocked })?.id).toBe('reverse_lunge');
    const st3 = buildStats([session(0)], [set('squat', { reps: 20 }), set('reverse_lunge', { reps: 10 })], 0, T0);
    // Easiest next rung first: Lunge (tier 3, from reverse lunge) before Jump squat (tier 4, from squat).
    expect(frontierMove('legs', legs, { stats: st3, unlocked })?.id).toBe('reverse_lunge');
    // With the place's equipment, moves that cannot be done here (Box step-up needs a box) do not pull the plan.
    const st4 = buildStats([session(0)], [set('squat', { reps: 18 }), set('reverse_lunge', { reps: 10 })], 0, T0);
    expect(frontierMove('legs', legs, { stats: st4, unlocked })?.id).toBe('squat'); // pulled by Box step-up (squat 18/20)
    expect(frontierMove('legs', legs, { stats: st4, unlocked, equipment: [] })?.id).toBe('reverse_lunge');
  });
  it('day keys use the phone time zone', () => {
    expect(dayKey(T0)).toBe('2026-11-01');
  });
});

describe('bmi', () => {
  it('computes and classifies (WHO cut-offs)', () => {
    expect(bmi(70, 170)).toBe(24.2);
    expect(bmiCategory(18.4)).toBe('Underweight');
    expect(bmiCategory(24.9)).toBe('Normal');
    expect(bmiCategory(25)).toBe('Overweight');
    expect(bmiCategory(30)).toBe('Obese');
  });
});

describe('mystery chest', () => {
  it('is deterministic for the same seed', () => {
    const ctx = { unlocked: ['push_up'], cosmetics: [], hadPR: false, records: new Map(), available: [] };
    expect(openChest('abc', ctx)).toEqual(openChest('abc', ctx));
  });
  it('gives every kind of reward across many seeds', () => {
    const records = computeRecords([set('push_up', { reps: 10 })]);
    const ctx = { unlocked: ['push_up'], cosmetics: [], hadPR: true, records, available: [EXERCISE_BY_ID.push_up] };
    const kinds = new Set(Array.from({ length: 300 }, (_, i) => openChest(`seed${i}`, ctx).kind));
    expect([...kinds].sort()).toEqual(['challenge', 'color', 'secret', 'xp']);
  });
  it('challenge is met by a set at or above target', () => {
    expect(challengeMet({ exerciseId: 'push_up', target: 12, xp: 100 }, [set('push_up', { reps: 12 })])).toBe(true);
    expect(challengeMet({ exerciseId: 'push_up', target: 12, xp: 100 }, [set('push_up', { reps: 11 })])).toBe(false);
  });
});

describe('pacing guard (no unlock floods)', () => {
  it('at most 2 rule unlocks per session; the rest wait (rules never un-meet)', () => {
    const many = Array.from({ length: 60 }, (_, i) => session(i));
    const sets = ['dead_bug', 'childs_pose', 'prone_y_raise', 'squat', 'clamshell', 'knee_shoulder_tap'].map((id) => set(id, { reps: 40, seconds: 120 }));
    const st = buildStats(many, sets, 0, T0 + 59 * DAY);
    const first = newUnlocks([...STARTER_IDS], st);
    expect(first.length).toBe(MAX_UNLOCKS_PER_SESSION);
    const second = newUnlocks([...STARTER_IDS, ...first], st);
    expect(second.length).toBe(2);
    expect(second.some((id) => first.includes(id))).toBe(false);
    expect(newUnlocks([...STARTER_IDS], st, 0)).toEqual([]); // second call in the same session gets what is left
    expect(newUnlocks([...STARTER_IDS], st, MAX_UNLOCKS_PER_SESSION - 1).length).toBe(1);
  });
  it('easiest first: Habit tier before Builder', () => {
    const many = Array.from({ length: 60 }, (_, i) => session(i));
    const st = buildStats(many, [set('dead_bug', { reps: 40 }), set('plank', { seconds: 120 })], 0, T0 + 59 * DAY);
    const got = newUnlocks([...STARTER_IDS], st, 10).map((id) => EXERCISE_BY_ID[id].tier);
    expect(got).toEqual([...got].sort((a, b) => a - b));
  });
});

describe('avatar gear', () => {
  it('counts earned unlocks only', () => {
    expect(earnedUnlocks(STARTER_IDS)).toBe(0);
    expect(gearFor(STARTER_IDS)).toEqual([]);
    expect(gearFor([...STARTER_IDS, 'bird_dog', 'plank', 'reverse_lunge'])).toEqual(['headband']);
    expect(earnedUnlocks(['bird_dog', 'bird_dog'])).toBe(1);
  });
});

describe('Train screen: body-part groups', () => {
  const home = availableExercises(STARTER_IDS, []);
  const st0 = buildStats([], [], 0, T0);
  it('day 1 at home: 12 groups in order, each with 2+ open bodyweight moves, easiest first', () => {
    const groups = groupByBodyPart(home, STARTER_IDS, [], st0);
    expect(groups.map((g) => g.part)).toEqual(['chest', 'back', 'shoulders', 'biceps', 'triceps', 'forearms_grip', 'core', 'legs', 'glutes', 'calves', 'cardio', 'mobility']);
    for (const g of groups) {
      expect(g.open.length, g.part).toBeGreaterThanOrEqual(2);
      expect(g.open.every((e) => e.equipment.length === 0)).toBe(true);
    }
    const chest = groups[0];
    expect(chest.open.map((e) => e.id)).toEqual(['wall_push_up', 'incline_push_up', 'knee_push_up', 'push_up']);
    expect(chest.of).toBe(14);
    expect(groups.find((g) => g.part === 'core')!.name).toBe('Abs & core');
  });
  it('next locked move shows the hint and progress; only moves that fit the place', () => {
    const st = buildStats([session(0)], [set('dead_bug', { reps: 10 })], 0, T0);
    const core = groupByBodyPart(home, STARTER_IDS, [], st).find((g) => g.part === 'core')!;
    expect(core.next?.exercise.id).toBe('bird_dog');
    expect(core.next?.text).toBe('Dead bug 16 reps + (2 days in a row or 3 sessions)');
    expect(core.next?.ready).toBe(false);
    const forearms = groupByBodyPart(home, STARTER_IDS, [], st).find((g) => g.part === 'forearms_grip')!;
    expect(forearms.next).toBeNull(); // every later forearm move needs equipment
  });
  it('a met rule that waits for the cap is "ready"', () => {
    const st = buildStats([session(0), session(1)], [set('dead_bug', { reps: 16 })], 0, T0 + DAY);
    const core = groupByBodyPart(home, STARTER_IDS, [], st).find((g) => g.part === 'core')!;
    expect(core.next).toMatchObject({ ready: true });
  });
  it('hint text format (spec 2.4)', () => {
    expect(unlockNeedsText(EXERCISE_BY_ID.decline_push_up.unlock)).toBe('Push-up 12 reps + 16 sessions');
    expect(unlockNeedsText(EXERCISE_BY_ID.pec_deck_fly.unlock)).toBe('Machine chest press 12 reps + 14 sessions');
    expect(unlockNeedsText({ type: 'record', exerciseId: 'plank', value: 45 })).toBe('Plank 45 s');
    expect(unlockNeedsText({ type: 'record', exerciseId: 'run', value: 2 })).toBe('Run / walk 2 km');
    expect(unlockNeedsText({ type: 'sessions', count: 1 })).toBe('1 session');
  });
});

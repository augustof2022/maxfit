// The body-part ladder (docs/research/2026-11-29-body-part-ladder.md, PM decisions 2026-11-30).
// Main v0.4's cards are frozen in ./fixtures/main-v04.ts, so these tests compare against what users had.
import { describe, expect, it } from 'vitest';
import { BODY_PARTS, EXERCISE_BY_ID, EXERCISES } from './exercises';
import { PRESETS } from './equipment';
import { MAIN_V04, MAIN_V04_BY_ID, MAIN_V04_STARTERS } from './fixtures/main-v04';
import { buildStats, describeRule, fitsEquipment, gearCount, gearFor, groupByBodyPart, ladderLevel, ladderOf, ruleMet, seededRandom, unlockedFrom } from './rules';
import type { EquipmentId, Exercise, Session, UnlockRule, WorkSet } from './types';

const DAY = 86_400_000;
const T0 = new Date(2026, 10, 1, 18, 0, 0).getTime();
let n = 0;
const session = (day: number): Session => ({ id: `s${n++}`, startedAt: T0 + day * DAY, endedAt: T0 + day * DAY + 900_000, locationId: null, status: 'done', activeSec: 600, restSec: 300, xpEarned: 0, prs: 0, live: null, updatedAt: 0 });
const set = (exerciseId: string, v: Partial<WorkSet>, at = T0): WorkSet => ({ id: `w${n++}`, sessionId: 's', exerciseId, at, isPR: false, updatedAt: 0, ...v });
const sessions = (k: number) => Array.from({ length: k }, (_, i) => session(i * 2));

const KITS: Record<string, EquipmentId[]> = {
  none: [],
  'home kit (mat, bar, dumbbells, band)': ['mat', 'pullup_bar', 'dumbbell', 'resistance_band'],
  ...Object.fromEntries(PRESETS.filter((p) => p.id !== 'none').map((p) => [p.name, p.equipment])),
};
const DROPPED = ['reverse_snow_angel', 'towel_hang', 'db_wrist_curl', 'worlds_greatest_stretch', 'foam_roll_upper_back', 'db_single_leg_calf_raise'];
const records = (r: UnlockRule): Extract<UnlockRule, { type: 'record' }>[] => (r.type === 'record' ? [r] : r.type === 'all' || r.type === 'any' ? r.rules.flatMap(records) : []);

describe('body-part ladder: main v0.4 is kept', () => {
  it('124 moves: all 78 main ids + 46 new; the 6 optional moves are not there', () => {
    expect(EXERCISES.length).toBe(124);
    expect(MAIN_V04.length).toBe(78);
    for (const m of MAIN_V04) expect(EXERCISE_BY_ID[m.id], m.id).toBeDefined();
    for (const id of DROPPED) expect(EXERCISE_BY_ID[id], id).toBeUndefined();
  });

  it('every main id keeps its name, measures, beat, base, requires, demo and equipment', () => {
    for (const m of MAIN_V04) {
      const e = EXERCISE_BY_ID[m.id];
      expect({ name: e.name, measures: e.measures, beat: e.beat, base: e.base, requires: e.requires, demo: e.demo, equipment: e.equipment }, m.id).toEqual({ name: m.name, measures: m.measures, beat: m.beat, base: m.base, requires: m.requires, demo: m.demo, equipment: m.equipment });
    }
  });

  it("every main rule is kept: unchanged, main's rule as the first `any` branch, or a starter whose gearRule is main's rule", () => {
    for (const m of MAIN_V04) {
      const e = EXERCISE_BY_ID[m.id];
      if (JSON.stringify(e.unlock) === JSON.stringify(m.unlock)) continue;
      if (e.unlock.type === 'start') expect(e.gearRule, m.id).toEqual(m.unlock);
      else {
        expect(e.unlock.type, m.id).toBe('any');
        expect((e.unlock as Extract<UnlockRule, { type: 'any' }>).rules[0], m.id).toEqual(m.unlock);
      }
    }
  });

  it("main's deadlift and overhead-press edges stay exactly as on main (no loaded flag)", () => {
    expect(EXERCISE_BY_ID.deadlift.unlock).toEqual(MAIN_V04_BY_ID.deadlift.unlock);
    expect(EXERCISE_BY_ID.overhead_press.unlock).toEqual(MAIN_V04_BY_ID.overhead_press.unlock);
    // A 0 kg Romanian deadlift x 10 still counts there, as on main.
    const st = buildStats(sessions(1), [set('db_rdl', { weightKg: 0, reps: 10 })], 9000, T0);
    expect(ruleMet(EXERCISE_BY_ID.deadlift.unlock, st)).toBe(true);
  });

  it('only the 2 safety cues changed on main ids', () => {
    const changed = MAIN_V04.filter((m) => EXERCISE_BY_ID[m.id].cue !== m.cue).map((m) => m.id);
    expect(changed.sort()).toEqual(['handstand_push_up', 'wall_sit']);
    expect(EXERCISE_BY_ID.handstand_push_up.cue).toMatch(/ask a doctor/);
    expect(EXERCISE_BY_ID.wall_sit.cue).toMatch(/knees hurt/);
  });

  it("main's 5 starters always count for gear; the 15 promoted starters count by their old rule; new starters never", () => {
    const starters = EXERCISES.filter((e) => e.unlock.type === 'start');
    for (const e of starters) {
      const m = MAIN_V04_BY_ID[e.id];
      if (!m) expect(e.gearRule, e.id).toBeUndefined();
      else if (m.unlock.type === 'start') expect(e.gearRule, e.id).toEqual({ type: 'start' });
      else expect(e.gearRule, e.id).toEqual(m.unlock);
    }
    expect(starters.filter((e) => e.gearRule && e.gearRule.type !== 'start').length).toBe(15);
  });
});

describe('body-part ladder: nothing re-locks, gear never lower (randomized, port of scripts/research/gear.ts)', () => {
  it('600 random histories in 5 kits: every main unlock stays, gear >= main', () => {
    const rnd = seededRandom('gear-never-lower');
    const ids = EXERCISES.filter((e) => e.unlock.type !== 'secret').map((e) => e.id);
    const kits = Object.values(KITS);
    let lost = 0;
    let lower = 0;
    let higher = 0;
    for (let u = 0; u < 600; u++) {
      const days = Math.floor(rnd() * 120);
      const ss: Session[] = [];
      const ws: WorkSet[] = [];
      let t = T0;
      for (let d = 0; d < days; d++) {
        t += DAY * (rnd() < 0.6 ? 1 : 2);
        const s = { ...session(0), startedAt: t, endedAt: t + 1_800_000, xpEarned: Math.floor(rnd() * 400) };
        ss.push(s);
        const g = d / 3;
        for (let k = 0; k < 4; k++) {
          ws.push(set(ids[Math.floor(rnd() * ids.length)], { sessionId: s.id, reps: Math.floor(rnd() * (5 + g)), seconds: Math.floor(rnd() * (20 + 3 * g)), weightKg: rnd() < 0.25 ? 0 : Math.floor(rnd() * 30), distanceKm: Math.round(rnd() * (1 + g / 10) * 10) / 10, durationSec: 600 }, t + k));
        }
      }
      const xp = ss.reduce((a, s) => a + s.xpEarned, 0);
      const st = buildStats(ss, ws, xp, t + 3_600_000);
      const mainUn = MAIN_V04.filter((m) => m.unlock.type === 'start' || (m.unlock.type !== 'secret' && ruleMet(m.unlock, st))).map((m) => m.id);
      const newUn = new Set(unlockedFrom(st, ss));
      lost += mainUn.filter((id) => !newUn.has(id)).length;
      const kit = kits[u % kits.length];
      const mainGear = gearFor(mainUn.filter((id) => fitsEquipment(MAIN_V04_BY_ID[id] as Exercise, kit)).length).length;
      const newGear = gearFor(gearCount([...newUn].filter((id) => fitsEquipment(EXERCISE_BY_ID[id], kit)), st)).length;
      if (newGear < mainGear) lower++;
      if (newGear > mainGear) higher++;
    }
    expect(lost).toBe(0);
    expect(lower).toBe(0);
    expect(higher).toBeGreaterThan(0); // new moves can add gear, so the test data is not trivial
  });

  it('a new user on day 1 counts 5 for gear (as on main), not 49', () => {
    const st = buildStats([], [], 0, T0);
    const day1 = unlockedFrom(st, []);
    expect(day1.length).toBe(49);
    expect(gearCount(day1, st)).toBe(5);
    expect(gearCount(day1, st)).toBe(MAIN_V04_STARTERS.length);
  });

  it('a promoted starter counts for gear once its old rule is met (dumbbell row: 6 sessions)', () => {
    const at = (k: number) => buildStats(sessions(k), [], 0, T0 + 20 * DAY);
    expect(gearCount(['db_row'], at(5))).toBe(0);
    expect(gearCount(['db_row'], at(6))).toBe(1);
  });
});

describe('loaded record rules (only sets with weight > 0 kg)', () => {
  const rule = EXERCISE_BY_ID.db_bench_press.unlock;
  it('0 kg x 12 floor presses do not open the dumbbell bench press; 5 kg x 12 do', () => {
    expect(ruleMet(rule, buildStats(sessions(6), [set('db_floor_press', { weightKg: 0, reps: 14 })], 0, T0))).toBe(false);
    expect(ruleMet(rule, buildStats(sessions(6), [set('db_floor_press', { weightKg: 0, reps: 14 }), set('db_floor_press', { weightKg: 5, reps: 12 })], 0, T0))).toBe(true);
  });
  it('the hint says "with weight"', () => {
    expect(describeRule(rule)).toMatch(/Dumbbell floor press: 12 reps with weight in one set/);
  });
  it('loaded is only used on new edges from weight moves', () => {
    for (const e of EXERCISES)
      for (const r of records(e.unlock))
        if (r.loaded) {
          expect(MAIN_V04_BY_ID[r.exerciseId]?.measures ?? EXERCISE_BY_ID[r.exerciseId].measures, `${e.id} <- ${r.exerciseId}`).toContain('weight');
          if (MAIN_V04_BY_ID[e.id]) expect(JSON.stringify((e.unlock as any).rules[0]), e.id).not.toMatch(/loaded/);
        }
  });
});

describe('body-part ladder: shape', () => {
  it('every move has one of the 12 groups; ranks are 1..n in each ladder', () => {
    expect(BODY_PARTS.map((b) => b.id)).toEqual(['chest', 'back', 'shoulders', 'biceps', 'triceps', 'forearms_grip', 'core', 'legs', 'glutes', 'calves', 'cardio', 'mobility']);
    for (const b of BODY_PARTS)
      for (const l of ['bodyweight', 'equipment'] as const) {
        const ranks = EXERCISES.filter((e) => e.group === b.id && ladderOf(e) === l).map((e) => e.rank).sort((x, y) => x - y);
        expect(ranks, `${b.id}/${l}`).toEqual(ranks.map((_, i) => i + 1));
      }
    expect(EXERCISES.every((e) => BODY_PARTS.some((b) => b.id === e.group))).toBe(true);
  });

  it('every group has at least 2 bodyweight and 2 equipment starters', () => {
    for (const b of BODY_PARTS) {
      const s = EXERCISES.filter((e) => e.group === b.id && e.unlock.type === 'start');
      expect(s.filter((e) => ladderOf(e) === 'bodyweight').length, b.id).toBeGreaterThanOrEqual(2);
      expect(s.filter((e) => ladderOf(e) === 'equipment').length, b.id).toBeGreaterThanOrEqual(2);
    }
  });

  it('a record parent has the same or a lower tier, and in the same ladder a lower rank', () => {
    for (const e of EXERCISES)
      for (const r of records(e.unlock)) {
        const p = EXERCISE_BY_ID[r.exerciseId];
        expect(p.tier, `${e.id} <- ${p.id}`).toBeLessThanOrEqual(e.tier);
        if (p.group === e.group && ladderOf(p) === ladderOf(e)) expect(p.rank, `${e.id} <- ${p.id}`).toBeLessThan(e.rank);
      }
  });

  it('cues are at most 130 characters and keep their safety words', () => {
    const KNOWN_LONG = ['sprint_100m']; // main's cue, 197 chars: for ux-designer to shorten (keep "warm up" + "stop if ... pulls")
    for (const e of EXERCISES) if (!KNOWN_LONG.includes(e.id)) expect(e.cue.length, e.id).toBeLessThanOrEqual(130);
    for (const e of EXERCISES.filter((x) => x.equipment.includes('barbell'))) expect(e.cue, e.id).toMatch(/start light|spotter/i);
    for (const id of ['handstand_push_up', 'wall_handstand_hold']) expect(EXERCISE_BY_ID[id].cue, id).toMatch(/ask a doctor/);
    for (const e of EXERCISES.filter((x) => x.group === 'mobility')) expect(e.cue, e.id).toMatch(/no pain|stop if|pinches/i);
    for (const e of EXERCISES.filter((x) => x.id.startsWith('band_'))) {
      if (!MAIN_V04_BY_ID[e.id] && e.id !== 'band_pallof_press' && e.id !== 'band_lateral_walk' && e.id !== 'band_pass_through') expect(e.cue, e.id).toMatch(/check the band/i);
    }
    expect(EXERCISE_BY_ID.pogo_hop.cue).toMatch(/stop if your shins hurt/i);
  });

  it.each(Object.entries(KITS))('every move doable with "%s" can be opened using only moves doable there', (_, kit) => {
    const doable = EXERCISES.filter((e) => e.unlock.type !== 'secret' && fitsEquipment(e, kit));
    const have = new Set<string>();
    const ok = (r: UnlockRule): boolean => (r.type === 'record' ? have.has(r.exerciseId) : r.type === 'all' ? r.rules.every(ok) : r.type === 'any' ? r.rules.some(ok) : r.type !== 'secret');
    for (let grew = true; grew; ) {
      grew = false;
      for (const e of doable) if (!have.has(e.id) && ok(e.unlock)) (have.add(e.id), (grew = true));
    }
    expect(doable.filter((e) => !have.has(e.id)).map((e) => e.id)).toEqual([]);
  });
});

describe('groupByBodyPart and ladder levels (for the Train / Progress screens)', () => {
  const day1 = () => {
    const st = buildStats([], [], 0, T0);
    return { st, un: unlockedFrom(st, []) };
  };

  it('day 1 with no equipment: 12 groups; chest opens incline, knee and floor push-ups; next is a bodyweight step', () => {
    const { st, un } = day1();
    const g = groupByBodyPart(un, st, []);
    expect(g.map((x) => x.id)).toEqual(BODY_PARTS.map((b) => b.id));
    const chest = g.find((x) => x.id === 'chest')!;
    expect(chest.open.map((e) => e.id)).toEqual(['incline_push_up', 'knee_push_up', 'push_up']);
    expect(chest.levels).toEqual({ bodyweight: { level: 3, of: 6 }, equipment: { level: 0, of: 0 } });
    expect(chest.next?.exercise.id).toBe('wide_push_up');
    expect(chest.next?.ladder).toBe('bodyweight');
    const core = g.find((x) => x.id === 'core')!;
    expect(core.levels.bodyweight).toEqual({ level: 2, of: 10 }); // ux spec 2026-11-30: Abs at Home day 1 = Lv 2/10
    expect(chest.next?.text).toMatch(/Push-up: 10 reps/);
    for (const x of g) {
      expect(x.open.every((e) => e.equipment.length === 0), x.id).toBe(true);
      if (x.next) expect(x.next.exercise.equipment, x.id).toEqual([]);
    }
  });

  it('the next move needs its prerequisites to fit the place: barbell only → only the bodyweight squat path is shown', () => {
    const ss = sessions(15);
    const st = buildStats(ss, [set('squat', { reps: 20 })], 0, T0 + 40 * DAY);
    const un = unlockedFrom(st, ss);
    expect(un).not.toContain('barbell_squat');
    const legs = (eq: EquipmentId[]) => groupByBodyPart(un, st, eq).find((x) => x.id === 'legs')!;
    const barbellOnly = legs(['barbell']).next!;
    expect(barbellOnly.exercise.id).toBe('barbell_squat'); // squat 20 of 25 + 15 sessions = the closest legs move
    expect(barbellOnly.text).toBe('Finish 15 sessions + Bodyweight squat: 25 reps in one set');
    expect(barbellOnly.ratio).toBeCloseTo(0.8);
    // With dumbbells too, the new loaded goblet-squat path is offered as well.
    expect(legs(['barbell', 'dumbbell']).next!.text).toBe('(Finish 15 sessions + Bodyweight squat: 25 reps in one set) OR (Goblet squat: 12 reps with weight in one set + Finish 15 sessions)');
    // Nothing offered anywhere at a barbell-only place needs other equipment.
    expect(groupByBodyPart(un, st, ['barbell']).every((x) => !x.next || fitsEquipment(x.next.exercise, ['barbell']))).toBe(true);
  });

  it('a move whose only prerequisite needs missing equipment is never offered (db bench press needs a bench)', () => {
    const { st, un } = day1();
    const chest = groupByBodyPart(un, st, ['dumbbell']).find((x) => x.id === 'chest')!;
    expect(chest.open.map((e) => e.id)).toContain('db_floor_press');
    expect(chest.next?.exercise.id).not.toBe('db_bench_press');
    const withBench = groupByBodyPart(un, st, ['dumbbell', 'bench']).find((x) => x.id === 'chest')!;
    expect(withBench.open.length).toBe(4); // 3 push-ups + floor press (band press needs a band)
  });

  it('ladderLevel counts unlocked moves out of the ladder size; secrets are left out', () => {
    const { un } = day1();
    expect(ladderLevel('back', 'bodyweight', un)).toEqual({ level: 2, of: 2 }); // superman hold is a secret
    expect(ladderLevel('legs', 'equipment', un, ['dumbbell'])).toEqual({ level: 1, of: 2 }); // goblet squat of goblet + RDL
  });
});

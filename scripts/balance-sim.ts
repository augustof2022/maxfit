// Game balance simulator. Plays a pretend user through N days and prints when each
// exercise unlocks, the level, avatar stage, gear and the daily goal. Use it after changing
// the ladder (src/core/exercises.ts) or XP numbers (src/core/rules.ts).
//   npm run balance              -> steady user: trains 6 days a week, +1 rep most sessions
//   npm run balance -- casual    -> trains 3 days a week, slower progress
//   npm run balance -- home      -> steady, but only at home with no equipment (Renz's usual case)
//   add "groups" (e.g. npm run balance -- casual groups) -> the user follows Train's body-part groups: each
//   session 4 groups in turn, in each the move the group's "next" step asks for (since 2026-11-30)
// Since 2026-11-30 it counts only VISIBLE unlocks (moves the user can do with their equipment), as the
// app shows them, and ends with a summary of the balance targets (docs/GAME-DESIGN.md, game-balance skill).
import { EXERCISES, EXERCISE_BY_ID } from '../src/core/exercises';
import * as R from '../src/core/rules';
import type { Exercise, Measure, Session, UnlockRule, WorkSet } from '../src/core/types';

const { AVATAR_STAGES, avatarStage, buildStats, gearFor, habitTarget, levelFromXp, newUnlocks, nextUnlockHints, sessionXp, currentStreak } = R;
// gearCount exists since 2026-11-30; on older code gear = number of visible unlocks.
const gearCountOf = (ids: string[], st: R.GameStats): number => ((R as unknown as { gearCount?: typeof R.gearCount }).gearCount?.(ids, st) ?? ids.length);

const mode = process.argv.slice(2).find((a) => a !== 'groups') ?? 'steady';
const model = process.argv.includes('groups') ? 'groups' : 'hints';
const profile = mode === 'casual' ? { daysPerWeek: 3, gain: 0.5 } : { daysPerWeek: 6, gain: 1 };
// Gym access for steady/casual; nothing for home.
const GYM = ['dumbbell', 'pullup_bar', 'barbell', 'bench', 'treadmill', 'resistance_band', 'squat_rack', 'cable_machine', 'dip_bars', 'jump_rope', 'ab_wheel'];
const EQUIP = mode === 'home' ? [] : GYM;
const DAYS = 90;
const DAY = 86_400_000;
const start = new Date(2026, 0, 5, 18).getTime(); // a Monday

const canDo = (e: Exercise) => e.equipment.every((q) => EQUIP.includes(q));
let xp = 0;
// Everything open on day 1 (starters); only what fits the equipment is visible, as in the app.
let earned = EXERCISES.filter((e) => e.unlock.type === 'start').map((e) => e.id);
const visible = () => earned.filter((x) => canDo(EXERCISE_BY_ID[x]));
const sessions: Session[] = [];
const sets: WorkSet[] = [];
const best: Record<string, number> = {};
let id = 0;

const firstVal = (m: Measure) => (m === 'time' ? 20 : m === 'distance' ? 1 : m === 'weight' ? 10 : 5);
const step = (m: Measure) => (m === 'time' ? 5 : m === 'distance' ? 0.1 : m === 'weight' ? 0.5 : 1);
const done: Record<string, number> = {};
const log: { day: number; fresh: string[]; level: number; goal: number; gear: number }[] = [];

console.log(`Profile: ${mode} (${profile.daysPerWeek} days/week, equipment: ${EQUIP.length ? 'gym' : 'none'}; user follows: ${model === 'groups' ? 'body-part groups' : 'next-unlock hints'})`);
console.log(`Day 1: ${visible().length} moves open (of ${EXERCISES.filter((e) => e.unlock.type !== 'secret' && canDo(e)).length} non-secret moves doable here)\n`);
console.log('Day  Lvl  Stage      Goal  Gear  Unlocked this day (visible)');
for (let d = 0; d < DAYS; d++) {
  if (d % 7 >= profile.daysPerWeek) continue;
  const now = start + d * DAY;
  const goal = habitTarget(sessions);
  const sid = `s${id++}`;
  const pool = visible();
  // Like a real user who reads the "next unlock" hints: up to 2 moves named in the closest record gates,
  // then fill to 4 by rotating through everything else.
  const recIds = (r: UnlockRule): string[] => (r.type === 'record' ? [r.exerciseId] : r.type === 'all' || r.type === 'any' ? r.rules.flatMap(recIds) : []);
  const hinted = [...new Set(nextUnlockHints(pool, buildStats(sessions, sets, xp, now), 4, canDo).flatMap((h) => recIds(h.exercise.unlock)))].filter((x) => pool.includes(x)).slice(0, 2);
  const rest = pool.filter((x) => !hinted.includes(x));
  let todays = [...hinted, ...Array.from({ length: Math.min(4 - hinted.length, rest.length) }, (_, k) => rest[(sessions.length * 4 + k) % rest.length])].filter((x, i, a) => a.indexOf(x) === i);
  if (model === 'groups') {
    // 4 groups per session, in turn. In each: a move the group's next step names (open here), else its top open move.
    const views = R.groupByBodyPart(pool, buildStats(sessions, sets, xp, now), EQUIP).filter((g) => g.open.length);
    todays = [];
    for (let k = 0; k < Math.min(4, views.length); k++) {
      const g = views[(sessions.length * 4 + k) % views.length];
      const named = g.next ? recIds(g.next.exercise.unlock).filter((x) => pool.includes(x)) : [];
      todays.push(named.find((x) => !todays.includes(x)) ?? g.open[g.open.length - 1].id);
    }
    todays = todays.filter((x, i, a) => a.indexOf(x) === i);
  }
  let prs = 0;
  for (const exId of todays) {
    const ex = EXERCISE_BY_ID[exId];
    const prev = best[exId] ?? 0;
    const main = ex.measures[0];
    const v = prev ? Math.round((prev + step(main) * profile.gain) * 10) / 10 : firstVal(main);
    if (prev && v > prev) prs++;
    best[exId] = Math.max(prev, v);
    done[exId] = (done[exId] ?? 0) + 1;
    for (let k = 0; k < 2; k++) {
      const s: WorkSet = { id: `w${id++}`, sessionId: sid, exerciseId: exId, at: now + k, isPR: false, updatedAt: 0 };
      if (main === 'reps') s.reps = v;
      if (main === 'time') s.seconds = v;
      // Weighted moves: reps climb 8 -> 12 (double progression), so rep-based gates can be met.
      if (main === 'weight') Object.assign(s, { weightKg: v, reps: Math.min(12, 8 + Math.floor((done[exId] * profile.gain) / 2)) });
      if (main === 'distance') Object.assign(s, { distanceKm: v, durationSec: v * 420 });
      sets.push(s);
    }
  }
  const minutes = goal + 2;
  sessions.push({ id: sid, startedAt: now, endedAt: now + minutes * 60_000, locationId: null, status: 'done', activeSec: minutes * 45, restSec: minutes * 15, xpEarned: 0, prs, live: null, updatedAt: 0 });
  xp += sessionXp({ sets: todays.length * 2, prs, activeSec: minutes * 45, streak: currentStreak(sessions, now), habitMet: true }) + 25; // + average mystery chest XP
  const stats = buildStats(sessions, sets, xp, now);
  const before = new Set(visible());
  earned = [...earned, ...newUnlocks(earned, stats)];
  const fresh = visible().filter((x) => !before.has(x));
  const lvl = levelFromXp(xp);
  const gear = gearFor(gearCountOf(visible(), stats)).length;
  log.push({ day: d + 1, fresh, level: lvl, goal, gear });
  console.log(`${String(d + 1).padStart(3)}  ${String(lvl).padStart(3)}  ${AVATAR_STAGES[avatarStage(lvl)].name.padEnd(9)}  ${String(goal).padStart(3)}m  ${String(gear).padStart(4)}  ${fresh.map((x) => EXERCISE_BY_ID[x].name).join(', ')}`);
}

// ---------- summary (the targets in the game-balance skill and the 2026-11-30 brief) ----------
const doable = EXERCISES.filter((e) => e.unlock.type !== 'secret' && canDo(e));
const never = doable.filter((e) => !earned.includes(e.id)).map((e) => e.name);
const unlockDays = log.filter((l) => l.fresh.length);
const maxDay = Math.max(0, ...log.map((l) => l.fresh.length));
const dayOf = (pred: (id: string) => boolean) => log.find((l) => l.fresh.some(pred))?.day ?? null;
const isStarter = (x: string) => EXERCISE_BY_ID[x].unlock.type === 'start';
const weeks = Math.ceil(DAYS / 7);
const emptyWeeks = Array.from({ length: weeks }, (_, w) => w + 1).filter((w) => !log.some((l) => Math.ceil(l.day / 7) === w && l.fresh.length));
const levelDay = (lv: number) => log.find((l) => l.level >= lv)?.day ?? null;
const gearDay = (g: number) => log.find((l) => l.gear >= g)?.day ?? null;
const show = (v: number | null) => (v === null ? 'not in 90 days' : `day ${v}`);
console.log(`\n== Summary (${mode}, ${model}) ==`);
console.log(`Unlocked after ${DAYS} days: ${visible().length} visible (${doable.filter((e) => earned.includes(e.id)).length} of ${doable.length} doable non-secret moves); level ${levelFromXp(xp)}`);
console.log(`First earned unlock: ${show(unlockDays[0]?.day ?? null)} (${unlockDays[0]?.fresh.map((x) => EXERCISE_BY_ID[x].name).join(', ') ?? '-'})`);
console.log(`Most unlocks in one day: ${maxDay}; days with 3+: ${log.filter((l) => l.fresh.length >= 3).map((l) => `day ${l.day} (${l.fresh.length})`).join(', ') || 'none'}`);
console.log(`Weeks with no unlock (of ${weeks}): ${emptyWeeks.length ? emptyWeeks.join(', ') : 'none'}`);
const twoWeeks = log.filter((l) => l.day <= 14);
console.log(`First 2 weeks: ${twoWeeks.reduce((t, l) => t + l.fresh.length, 0)} unlocks in ${twoWeeks.length} sessions`);
console.log(`First push-up variation (non-starter "push-up"): ${show(dayOf((x) => !isStarter(x) && /push-up/i.test(EXERCISE_BY_ID[x].name)))}`);
console.log(`Fighter (level 5): ${show(levelDay(5))}; Champion (level 12): ${show(levelDay(12))}; daily goal 45 min: ${show(log.find((l) => l.goal >= 45)?.day ?? null)}`);
console.log(`Gear: ${R.GEAR.map((g, i) => `${g.name} ${show(gearDay(i + 1)).replace('day ', 'd')}`).join(', ')}`);
// First earned bodyweight step per group (groups exist since 2026-11-30).
if (EXERCISES[0] && 'group' in EXERCISES[0]) {
  const groups = [...new Set(EXERCISES.map((e) => (e as Exercise).group))];
  const line = groups.map((g) => {
    const steps = EXERCISES.filter((e) => e.group === g && !e.equipment.length && e.unlock.type !== 'start' && e.unlock.type !== 'secret');
    if (!steps.length) return `${g}: no bodyweight step`;
    return `${g}: ${show(dayOf((x) => steps.some((e) => e.id === x)))}`;
  });
  console.log(`First bodyweight step per group: ${line.join('; ')}`);
}
console.log(`Still locked (doable here): ${never.join(', ') || 'none'}`);

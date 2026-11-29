// Game balance simulator. Plays a pretend user through 90 days and prints when each exercise
// unlocks, the level, avatar stage, gear and the daily goal. Use it after changing the ladder
// (src/core/exercises.ts) or XP numbers (src/core/rules.ts).
//   npm run balance              -> steady user: trains Mon-Sat (6 days a week)
//   npm run balance -- casual    -> casual user: trains Mon, Wed, Fri (3 days a week, never 2 days in a row)
//
// The pretend user [assumptions, Design choice - not measured]:
// - Trains at a gym with: dumbbells, barbell, bench, squat rack, pull-up bar, cable machine, treadmill
//   (plus every bodyweight move).
// - First 10 sessions: the app's starter plan (3 moves). After that: today's zone (see ZONES), and in each of
//   its 3 body parts the move closest to the next unlock, once from the bodyweight ladder and once from the
//   equipment ladder (up to 6 moves).
// - Strength: for each move, T = the smallest unlock target that points to it. The first set is T for the
//   easiest starters (rank 1-2: "a beginner can do the first step's target on day 1"), 60% of T for every other
//   move. Each time the move is trained again, +8% of T (steady) or +4% (casual), and for rep moves at least
//   +1 rep (steady) or +0.5 (casual): the app's "beat this" target is record + 1 rep (progressive-overload skill);
//   the steady user meets it each time, the casual user every other time [guess]. So a harder step needs about
//   5 trainings (steady) or 10 (casual) of its parent.
// - Push-ups most sessions [guess, from Renz: "since I can do more pushups, let's add variations"]: when today's
//   plan has no chest move, the user also logs the chest bodyweight move closest to the next unlock.
import { BODY_PARTS, EXERCISES, EXERCISE_BY_ID, STARTER_IDS, ladderOf } from '../src/core/exercises';
import {
  AVATAR_STAGES,
  avatarStage,
  buildStats,
  currentStreak,
  earnedUnlocks,
  frontierMove,
  GEAR,
  gearFor,
  habitTarget,
  levelFromXp,
  newUnlocks,
  recordParents,
  sessionXp,
  starterPlan,
  STARTER_SESSIONS,
  availableExercises,
  ZONES,
} from '../src/core/rules';
import type { Exercise, Session, WorkSet } from '../src/core/types';

const casual = process.argv[2] === 'casual';
const profile = casual ? { name: 'casual', days: [0, 2, 4], growth: 0.04 } : { name: 'steady', days: [0, 1, 2, 3, 4, 5], growth: 0.08 };
const GYM = ['dumbbell', 'barbell', 'bench', 'squat_rack', 'pullup_bar', 'cable_machine', 'treadmill'];
const DAYS = 90;
const DAY = 86_400_000;
const start = new Date(2026, 0, 5, 18).getTime(); // a Monday

// T per move: the smallest record target any rule asks of it.
const target: Record<string, number> = {};
for (const e of EXERCISES) for (const p of recordParents(e.unlock)) target[p.exerciseId] = Math.min(target[p.exerciseId] ?? Infinity, p.value);
const DEFAULT_T = { reps: 12, time: 30, weight_reps: 12, distance: 2 } as const;
const T = (e: Exercise) => target[e.id] ?? DEFAULT_T[e.metric];
const easyStarter = (e: Exercise) => e.unlock.type === 'start' && e.rank <= 2;
const minStep = { reps: 1, time: 5, weight_reps: 1, distance: 0.1 } as const; // per training, steady (casual: half)

let xp = 0;
let unlocked = [...STARTER_IDS];
const sessions: Session[] = [];
const sets: WorkSet[] = [];
const ability: Record<string, number> = {};
const unlockedOn: Record<string, number> = {}; // exercise id -> day number (1-based)
let id = 0;
const xpBySession: number[] = [];

console.log(`Profile: ${profile.name} (${profile.days.length} days/week) at a gym with ${GYM.join(', ')}\n`);
console.log('Day  Lvl  Stage      Goal  Earned  Unlocked this day');
for (let d = 0; d < DAYS; d++) {
  if (!profile.days.includes(d % 7)) continue;
  const now = start + d * DAY;
  const n = sessions.length;
  const goal = habitTarget(sessions);
  const statsBefore = buildStats(sessions, sets, xp, now);
  const available = availableExercises(unlocked, GYM);
  const ctx = { stats: statsBefore, unlocked, equipment: GYM };
  let todays: Exercise[];
  if (n < STARTER_SESSIONS) todays = starterPlan(available, n, ctx).map((p) => EXERCISE_BY_ID[p.exerciseId]);
  else {
    todays = [];
    for (const g of ZONES[n % ZONES.length].groups)
      for (const ladder of ['bodyweight', 'equipment'] as const) {
        const m = frontierMove(g, available, ctx, ladder);
        if (m && !todays.includes(m)) todays.push(m);
      }
  }
  if (!todays.some((e) => e.group === 'chest')) {
    const pushUps = frontierMove('chest', available, ctx, 'bodyweight');
    if (pushUps) todays.push(pushUps);
  }
  const sid = `s${id++}`;
  let prs = 0;
  for (const ex of todays) {
    const t = T(ex);
    const prev = ability[ex.id];
    const v = prev === undefined ? (easyStarter(ex) ? t : 0.6 * t) : prev + Math.max(t * profile.growth, casual ? minStep[ex.metric] / 2 : minStep[ex.metric]);
    if (prev !== undefined) prs++;
    ability[ex.id] = v;
    for (let k = 0; k < 2; k++) {
      const s: WorkSet = { id: `w${id++}`, sessionId: sid, exerciseId: ex.id, at: now + k, isPR: false, updatedAt: 0 };
      if (ex.metric === 'reps') s.reps = Math.floor(v);
      if (ex.metric === 'time') s.seconds = Math.floor(v);
      if (ex.metric === 'weight_reps') Object.assign(s, { weightKg: 10, reps: Math.floor(v) });
      if (ex.metric === 'distance') Object.assign(s, { distanceKm: Math.floor(v * 10) / 10, durationSec: Math.floor(v * 10) * 42 });
      sets.push(s);
    }
  }
  const minutes = goal + 2;
  sessions.push({ id: sid, startedAt: now, endedAt: now + minutes * 60_000, locationId: 'gym', status: 'done', activeSec: minutes * 45, restSec: minutes * 15, xpEarned: 0, prs, live: null, updatedAt: 0 });
  const gained = sessionXp({ sets: todays.length * 2, prs, activeSec: minutes * 45, streak: currentStreak(sessions, now), habitMet: true }) + 25; // + average mystery chest XP
  xpBySession.push(gained);
  xp += gained;
  const fresh = newUnlocks(unlocked, buildStats(sessions, sets, xp, now));
  unlocked = [...unlocked, ...fresh];
  for (const f of fresh) unlockedOn[f] = d + 1;
  const lvl = levelFromXp(xp);
  console.log(`${String(d + 1).padStart(3)}  ${String(lvl).padStart(3)}  ${AVATAR_STAGES[avatarStage(lvl)].name.padEnd(9)}  ${String(goal).padStart(3)}m  ${String(earnedUnlocks(unlocked)).padStart(6)}  ${fresh.map((x) => EXERCISE_BY_ID[x].name).join(', ')}`);
}

// ---------- summary ----------
const byDay: Record<number, number> = {};
for (const day of Object.values(unlockedOn)) byDay[day] = (byDay[day] ?? 0) + 1;
const perWeek = Array.from({ length: Math.ceil(DAYS / 7) }, (_, w) => Object.entries(byDay).filter(([day]) => Math.floor((Number(day) - 1) / 7) === w).reduce((t, [, c]) => t + c, 0));
const firstTwoWeeksSessions = sessions.filter((s) => s.startedAt < start + 14 * DAY).length;
const firstTwoWeeksUnlocks = perWeek[0] + perWeek[1];
console.log(`\n== Summary (${profile.name}) ==`);
console.log(`Unlocks per week: ${perWeek.map((c, i) => `w${i + 1}:${c}`).join(' ')}`);
console.log(`Weeks with no unlock: ${perWeek.filter((c) => c === 0).length} of ${perWeek.length}`);
console.log(`First 2 weeks: ${firstTwoWeeksUnlocks} unlocks in ${firstTwoWeeksSessions} sessions (1 per ${(firstTwoWeeksSessions / Math.max(1, firstTwoWeeksUnlocks)).toFixed(1)} sessions)`);
console.log(`First unlock: day ${Math.min(...Object.values(unlockedOn))}`);
console.log(`Max unlocks in one day: ${Math.max(0, ...Object.values(byDay))}; days with more than 2: ${Object.values(byDay).filter((c) => c > 2).length}`);
const habit = EXERCISES.filter((e) => e.tier === 2 && e.equipment.every((q) => GYM.includes(q)));
const habitDone = habit.every((e) => unlockedOn[e.id]);
console.log(`Habit tier (doable here, ${habit.length} moves): ${habitDone ? `all unlocked by day ${Math.max(...habit.map((e) => unlockedOn[e.id]))}` : `still locked: ${habit.filter((e) => !unlockedOn[e.id]).map((e) => e.name).join(', ')}`}`);

console.log('\nPer body part: earned unlocks by day 90 | day the 1st and 2nd earned BODYWEIGHT step opened (steps after the 2 starters)');
for (const b of BODY_PARTS) {
  const earned = EXERCISES.filter((e) => e.group === b.id && unlockedOn[e.id]);
  const bw = earned.filter((e) => ladderOf(e) === 'bodyweight').sort((a, b2) => unlockedOn[a.id] - unlockedOn[b2.id]);
  const bwLeft = EXERCISES.filter((e) => e.group === b.id && ladderOf(e) === 'bodyweight' && e.tier > 1).length;
  const fmt = (e?: Exercise) => (e ? `day ${unlockedOn[e.id]} (${e.name})` : bwLeft ? 'not yet' : 'n/a (no bodyweight steps)');
  console.log(`  ${b.name.padEnd(22)} ${String(earned.length).padStart(2)} | 1st: ${fmt(bw[0])} | 2nd: ${fmt(bw[1])}`);
}

// Level, stage and gear at day 30/60/90 (replayed from the sessions).
console.log('\nCheckpoints:');
for (const day of [30, 60, 90]) {
  const upTo = start + (day - 1) * DAY + DAY - 1;
  const ss = sessions.filter((s) => s.startedAt <= upTo);
  const ids = [...STARTER_IDS, ...Object.entries(unlockedOn).filter(([, dd]) => dd <= day).map(([k]) => k)];
  let x = 0;
  for (let i = 0; i < ss.length; i++) x += xpBySession[i];
  const lvl = levelFromXp(x);
  console.log(`  day ${day}: ${ss.length} sessions, level ${lvl} (${AVATAR_STAGES[avatarStage(lvl)].name}), earned ${earnedUnlocks(ids)}, gear: ${gearFor(ids).join(', ') || 'none'}, goal ${habitTarget(ss)} min`);
}
console.log('\nGear thresholds (earned unlocks): ' + GEAR.map((g) => `${g.name} ${g.unlocks}`).join(', '));
const never = EXERCISES.filter((e) => e.tier > 0 && !unlocked.includes(e.id));
const neverHere = never.filter((e) => e.equipment.every((q) => GYM.includes(q)));
console.log(`\nAfter ${DAYS} days: ${sessions.length} sessions, level ${levelFromXp(xp)}, ${earnedUnlocks(unlocked)} earned of ${EXERCISES.filter((e) => e.tier > 1).length}. Locked but doable at this gym: ${neverHere.length}${neverHere.length ? ` (${neverHere.map((e) => e.name).join(', ')})` : ''}`);

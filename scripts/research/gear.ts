import { EXERCISES, STARTER_IDS } from '../../src/core/exercises.ts';
import { buildStats, unlockedFrom, ruleMet, gearFor } from '../../src/core/rules.ts';
import { ROWS, GEAR_RULE } from './proposal.ts';
const rnd = (() => { let s = 42; return () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648; })();
let worseUnlock = 0, worseGear = 0, sameGear = 0, betterGear = 0, n = 0;
const ids = EXERCISES.filter((e) => e.unlock.type !== 'secret').map((e) => e.id);
for (let u = 0; u < 400; u++) {
  const days = Math.floor(rnd() * 120); const sessions: any[] = []; const sets: any[] = [];
  let t = Date.UTC(2026, 10, 1);
  for (let d = 0; d < days; d++) {
    t += 86400000 * (rnd() < 0.6 ? 1 : 2);
    const sid = `s${u}_${d}`;
    sessions.push({ id: sid, startedAt: t, endedAt: t + 1800000, status: 'done', activeSec: 1200, restSec: 600, xpEarned: Math.floor(rnd() * 400), prs: 0, live: null, updatedAt: t, locationId: null });
    for (let k = 0; k < 4; k++) {
      const id = ids[Math.floor(rnd() * ids.length)];
      const g = d / 3;
      sets.push({ id: `${sid}_${k}`, sessionId: sid, exerciseId: id, at: t + k, reps: Math.floor(rnd() * (5 + g)), seconds: Math.floor(rnd() * (20 + 3 * g)), weightKg: rnd() < 0.2 ? 0 : Math.floor(rnd() * 30), distanceKm: Math.round(rnd() * (1 + g / 10) * 10) / 10, durationSec: 600, isPR: false, updatedAt: t });
    }
  }
  const xp = sessions.reduce((a, s) => a + s.xpEarned, 0);
  const st = buildStats(sessions, sets, xp, t + 3600000);
  const mainUn = new Set(unlockedFrom(st, sessions, []));
  const propUn = new Set(ROWS.filter((r) => r.rule.type === 'start' || (r.rule.type !== 'secret' && ruleMet(r.rule as any, st))).map((r) => r.id));
  for (const id of mainUn) if (!propUn.has(id) && !EXERCISES.find((e) => e.id === id)!.unlock.type.includes('secret')) worseUnlock++;
  // gear: main = all visible unlocks (equipment = full gym here). proposed = main starters + promoted only when main rule met + every other earned (non-start) unlock
  const mainGear = gearFor(mainUn.size).length;
  let cnt = 0;
  for (const id of propUn) {
    const r = ROWS.find((x) => x.id === id)!;
    if (STARTER_IDS.includes(id)) cnt++;
    else if (GEAR_RULE[id]) { if (ruleMet(GEAR_RULE[id] as any, st)) cnt++; }
    else if (r.rule.type !== 'start') cnt++;
  }
  const propGear = gearFor(cnt).length;
  if (propGear < mainGear) worseGear++; else if (propGear === mainGear) sameGear++; else betterGear++;
  n++;
}
console.log({ users: n, unlocksLost: worseUnlock, gearLower: worseGear, gearSame: sameGear, gearHigher: betterGear });

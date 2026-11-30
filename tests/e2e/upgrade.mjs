// Upgrade test (premortem #1, 2026-11-30): "a record was lost / an unlock re-locked / gear dropped".
// Builds a real v0.4 profile with v0.4's OWN code (origin/main in a temp git worktree, its own vite),
// then opens THIS branch on the same origin (same IndexedDB = Renz updating the app) and checks that
// nothing he earned is gone. A second, fresh browser restores the v0.4 backup file on this branch too.
//
// Run: npm run e2e:upgrade        (screenshots + v04-backup.json + report.json in test-results/upgrade/)
// Env: UPGRADE_FROM=<git ref>     the old version (default origin/main)
//      UPGRADE_SEED=<n>           changes the session ids, so the mystery chests change (default 1)
//      UPGRADE_KEEP=1             keep the temp worktree (its path is printed)
import { execFileSync, spawn } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
// Uses the Playwright installed on the machine (npm i -g playwright && npx playwright install chromium).
const { chromium } = createRequire(import.meta.url)('playwright');

const ROOT = process.cwd();
const OUT = path.join('test-results', 'upgrade');
mkdirSync(OUT, { recursive: true });
const FROM = process.env.UPGRADE_FROM ?? 'origin/main';
const SEED = Number(process.env.UPGRADE_SEED ?? 1);
const KEEP = process.env.UPGRADE_KEEP === '1';

// ---------- dates: everything in Renz's time zone (GMT+8) ----------
/** Epoch ms for a Manila wall-clock time in Nov 2026 (day may be 30 = today, Monday). */
const T = (day, h, m = 0) => Date.UTC(2026, 10, day, h - 8, m);
const TODAY = T(30, 10, 0); // Monday 30 Nov 2026, 10:00 — "Renz updates the app today"
const key = (day) => `2026-11-${String(day).padStart(2, '0')}`;

// ---------- Renz-like v0.4 history: 3 weeks, 16 finished sessions + 1 deleted ----------
// db_curl opens at 14 sessions and the sprint at 15 sessions + a 3 km run on v0.4, so ~12 sessions could not
// hold those records honestly. Every set is checked against v0.4's own unlock list before it is logged.
const RUN = (km, runMin, walkMin) => ({ id: 'run', cardio: { km, runMin, walkMin } });
const S = (id, ...sets) => ({ id, sets });
const HISTORY = [
  { day: 9, h: 18, m: 30, loc: 'home', items: [S('push_up', { reps: 8 }, { reps: 9 }), RUN(2.0, 14, 4)] },
  { day: 10, h: 18, m: 30, loc: 'home', items: [S('push_up', { reps: 9 }, { reps: 10 }), S('run_in_place', { seconds: 60 })] },
  { day: 12, h: 19, loc: 'gym', items: [S('push_up', { reps: 10 }), S('squat', { reps: 12 }, { reps: 14 }), RUN(2.2, 15, 4)] },
  { day: 14, h: 9, loc: 'home', items: [S('push_up', { reps: 11 }), S('squat', { reps: 15 }), S('knee_raise', { reps: 20 })] },
  { day: 15, h: 9, loc: 'home', items: [S('push_up', { reps: 12 }), S('squat', { reps: 16 }), S('jumping_jack', { seconds: 40 })] },
  { day: 16, h: 19, loc: 'gym', items: [S('plank', { seconds: 30 }), S('dead_bug', { reps: 10 }), RUN(2.5, 17, 4)] },
  { day: 17, h: 18, m: 45, loc: 'home', items: [S('push_up', { reps: 12 }), S('plank', { seconds: 35 }), S('db_row', { weightKg: 8, reps: 10 })] },
  { day: 19, h: 19, loc: 'gym', items: [S('push_up', { reps: 13 }), S('plank', { seconds: 40 }), S('squat', { reps: 18 }), S('db_row', { weightKg: 10, reps: 10 })] },
  { day: 20, h: 18, m: 30, loc: 'home', items: [S('dead_hang', { seconds: 20 }), S('plank', { seconds: 45 }), S('push_up', { reps: 13 })] },
  { day: 22, h: 8, loc: 'gym', items: [RUN(3.0, 21, 4), S('squat', { reps: 20 })] },
  { day: 23, h: 6, m: 30, loc: 'home', items: [RUN(3.2, 22, 5)] },
  { day: 23, h: 19, loc: 'gym', items: [S('push_up', { reps: 14 }), S('plank', { seconds: 50 }), S('glute_bridge', { reps: 15 })] },
  { day: 25, h: 18, m: 30, loc: 'home', items: [S('db_press', { weightKg: 6, reps: 8 }), S('push_up', { reps: 13 }), S('plank', { seconds: 48 })] },
  { day: 26, h: 19, loc: 'gym', items: [S('db_row', { weightKg: 10, reps: 12 }), S('squat', { reps: 20 }), S('dead_hang', { seconds: 30 })] },
  // Q16: a session he deleted later. Its 16 push-ups would open Decline push-up (record 15); deleted data must not count.
  { day: 27, h: 18, m: 30, loc: 'home', deleteAt: T(27, 21, 0), items: [S('push_up', { reps: 16 })] },
  { day: 28, h: 9, loc: 'gym', items: [S('db_curl', { weightKg: 6, reps: 10 }, { weightKg: 8, reps: 8 }), RUN(3.0, 20, 3)] },
  { day: 29, h: 16, loc: 'home', items: [S('push_up', { reps: 12 }), S('plank', { seconds: 40 }), S('db_curl', { weightKg: 8, reps: 10 }), S('sprint_100m', { distanceKm: 0.1, seconds: 18 }, { distanceKm: 0.1, seconds: 17 })] },
];
const KEPT_DAYS = [...new Set(HISTORY.filter((s) => !s.deleteAt).map((s) => key(s.day)))].sort();
const DELETED_DAYS = HISTORY.filter((s) => s.deleteAt).map((s) => key(s.day));
const WATCH = ['push_up', 'plank', 'db_curl', 'run', 'sprint_100m'];
const PLAN = { name: 'Gym push + core', description: 'Push-ups, plank, curls, run, sprint', locationId: 'gym', items: WATCH.map((exerciseId) => ({ exerciseId, sets: 3, target: {} })) };
const CARD_NAMES = { push_up: 'Push-up', plank: 'Plank', db_curl: 'Dumbbell curl', run: 'Run / walk', sprint_100m: 'Sprint' };

// ---------- checks ----------
const results = [];
function check(name, ok, info = '') {
  results.push({ name, ok: !!ok, info });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${info ? ' - ' + info : ''}`);
}

// ---------- processes ----------
const sh = (cmd, args, opts = {}) => String(execFileSync(cmd, args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], ...opts }) ?? '').trim();

function freePort() {
  return new Promise((res, rej) => {
    const srv = net.createServer();
    srv.once('error', rej);
    srv.listen(0, '127.0.0.1', () => {
      const { port } = srv.address();
      srv.close(() => res(port));
    });
  });
}

/** Own vite in its own process group (detached), so stop() ends exactly this server and frees the port. */
async function startVite(cwd, port) {
  const proc = spawn('npx', ['vite', '--port', String(port), '--strictPort'], { cwd, stdio: 'pipe', detached: true, env: { ...process.env, TZ: 'Asia/Manila' } });
  const exited = new Promise((res) => proc.once('exit', res));
  let log = '';
  await new Promise((res, rej) => {
    proc.stdout.on('data', (d) => ((log += d), String(d).includes('Local') && res()));
    proc.stderr.on('data', (d) => (log += d));
    proc.once('exit', () => rej(new Error(`vite exited (${cwd}):\n${log}`)));
    setTimeout(() => rej(new Error(`vite start timeout (${cwd})`)), 30000);
  });
  return {
    async stop() {
      try {
        process.kill(-proc.pid, 'SIGTERM');
      } catch {
        return; /* already gone */
      }
      await Promise.race([exited, new Promise((r) => setTimeout(r, 5000))]);
    },
  };
}

// ---------- the v0.4 app: origin/main in a temp worktree ----------
try {
  sh('git', ['fetch', 'origin', 'main']);
} catch {
  console.log('note: git fetch failed (offline?), using the local origin/main');
}
const fromSha = sh('git', ['rev-parse', FROM]);
const OLD = path.join(process.env.UPGRADE_TMP ?? os.tmpdir(), `maxfit-old-${fromSha.slice(0, 10)}`);
if (!existsSync(OLD)) sh('git', ['worktree', 'add', '--detach', OLD, fromSha]);
if (sh('git', ['rev-parse', 'HEAD'], { cwd: OLD }) !== fromSha) throw new Error(`${OLD} is not at ${fromSha}`);
if (!existsSync(path.join(OLD, 'node_modules'))) sh('npm', ['ci', '--no-audit', '--no-fund'], { cwd: OLD, stdio: 'ignore' });
const branchSha = sh('git', ['rev-parse', 'HEAD']);
console.log(`old app: ${FROM} ${fromSha.slice(0, 7)} at ${OLD}\nnew app: ${sh('git', ['branch', '--show-current']) || 'HEAD'} ${branchSha.slice(0, 7)}`);

const PORT = await freePort();
const BASE = `http://localhost:${PORT}/`;
let server = null;
const browser = await chromium.launch();
const ctxOpts = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, timezoneId: 'Asia/Manila', permissions: [] };

/** Repeatable ids: the chest is seeded by the session id. The counter lives in localStorage, so a reload or
 *  the new app on the same origin never makes an id twice. `tag` keeps two browsers' ids apart. */
async function stableIds(ctx, tag) {
  await ctx.addInitScript(
    ([seed, tag]) => {
      const hex = (n, w) => n.toString(16).padStart(w, '0').slice(-w);
      crypto.randomUUID = () => {
        let n = 0;
        try {
          n = Number(localStorage.getItem('qa.uuid.n') || 0) + 1;
          localStorage.setItem('qa.uuid.n', String(n));
        } catch {
          n = Math.floor(Math.random() * 1e9);
        }
        return `${hex(seed, 8)}-${hex(tag, 4)}-4000-8000-${hex(n, 12)}`;
      };
    },
    [SEED, tag],
  );
}

const errors = [];
function watchErrors(page, phase) {
  page.on('pageerror', (e) => errors.push(`${phase}: ${String(e)}`));
  page.on('console', (m) => m.type() === 'error' && errors.push(`${phase}: ${m.text()}`));
}
const shot = async (page, n) => {
  await page.waitForTimeout(600);
  await page.screenshot({ path: path.join(OUT, `${n}.png`), fullPage: true });
};
const repo = (page, name, ...args) =>
  page.evaluate(
    async ({ name, args }) => {
      const R = await import('/src/data/repo.ts');
      return R[name](...args);
    },
    { name, args },
  );

/** One picture of the data, made by THIS app's own engine (rules.ts of the version that is running). */
function snapshot(page) {
  return page.evaluate(async (watch) => {
    const { db } = await import('/src/data/db.ts');
    const R = await import('/src/core/rules.ts');
    const M = await import('/src/core/measures.ts');
    const { EXERCISE_BY_ID } = await import('/src/core/exercises.ts');
    const profile = await db.profile.get('me');
    const sessions = await db.sessions.toArray();
    const sets = (await db.sets.toArray()).filter((s) => !s.deleted);
    const locations = await db.locations.toArray();
    const g = R.deriveGame(profile, sessions, sets, Date.now());
    const owned = R.ownedEquipment(locations);
    const visible = R.visibleUnlocks(g.unlocked, (e) => R.fitsEquipment(e, owned), profile.revealed);
    // The same formula as each version's useGame: v0.4 counts every visible unlock, the branch uses gearCount.
    const gearUnits = R.gearCount ? R.gearCount(visible, g.stats) : visible.length;
    const gear = R.gearFor(gearUnits);
    const records = {};
    for (const id of watch) {
      const ex = EXERCISE_BY_ID[id];
      const rec = g.stats.records.get(id);
      if (!ex || !rec) {
        records[id] = null;
        continue;
      }
      const ms = g.measuresOf(ex);
      const beat = g.beatOf(ex);
      records[id] = {
        count: rec.count,
        best: rec.best,
        bests: rec.bests,
        last: M.fmtValues(ms, rec.last, true),
        lastId: rec.last?.id ?? null,
        record: rec.bestSet ? M.fmtValues(ms, rec.bestSet, true) : null,
        recordId: rec.bestSet?.id ?? null,
        levels: [...rec.levels.entries()].map(([k, v]) => `${k}:${v?.id ?? v}`).sort(),
        beatThis: R.fmtTarget(ms, R.nextTarget(ex, rec, ms, profile.goals ?? [], beat)),
      };
    }
    const done = sessions.filter((s) => s.status === 'done' && !s.deleted);
    return {
      xp: g.xp,
      level: R.levelFromXp(g.xp),
      stats: { sessions: g.stats.sessions, streak: g.stats.streak, bestStreak: g.stats.bestStreak, totalMinutes: g.stats.totalMinutes },
      unlockedAll: g.unlocked,
      visible,
      gear,
      gearUnits,
      starters: visible.filter((id) => EXERCISE_BY_ID[id].unlock.type === 'start'),
      records,
      workoutDays: [...new Set(done.map((s) => R.dayKey(s.startedAt)))].sort(),
      doneIds: done.map((s) => s.id).sort(),
      deletedIds: sessions.filter((s) => s.deleted).map((s) => s.id).sort(),
      chestSecrets: done.map((s) => s.chestSecret).filter(Boolean),
      xpBySession: Object.fromEntries(done.map((s) => [s.id, s.xpEarned])),
      locations: locations.map((l) => ({ id: l.id, name: l.name, deleted: !!l.deleted, equipment: [...l.equipment].sort() })).sort((a, b) => a.id.localeCompare(b.id)),
      plans: (await db.plans.toArray()).filter((p) => !p.deleted).map((p) => ({ id: p.id, name: p.name, locationId: p.locationId, items: p.items.map((i) => `${i.exerciseId}x${i.sets}`) })).sort((a, b) => a.id.localeCompare(b.id)),
      weights: (await db.weights.toArray()).filter((w) => !w.deleted).map((w) => `${w.date}:${w.kg}`).sort(),
      profile: { heightCm: profile.heightCm, goals: profile.goals, focus: profile.focus, cosmetics: profile.cosmetics, color: profile.color, settings: profile.settings },
    };
  }, WATCH);
}

/** Read Last / Record / Beat this from each plan card of the running session (the screen Renz sees). */
async function readCards(page) {
  const out = {};
  for (const id of WATCH) {
    const name = CARD_NAMES[id];
    const re = new RegExp(`^${name.replace(/[/]/g, '\\/')}(\\s|$)`);
    const card = page.locator('.ex-card').filter({ has: page.locator('button.ex .meta > b', { hasText: re }) }).first();
    if (!(await card.count())) {
      out[id] = null;
      continue;
    }
    const btn = card.locator('button.ex');
    if ((await btn.getAttribute('aria-expanded')) !== 'true') await btn.click();
    await card.locator('.beat').waitFor();
    out[id] = (await card.locator('.beat').innerText()).replace(/\s+/g, ' ').trim();
  }
  return out;
}

const rewardsSeen = [];
async function dismissRewards(page) {
  for (let i = 0; i < 80; i++) {
    const card = page.locator('.reward');
    if (!(await card.isVisible().catch(() => false))) {
      await page.waitForTimeout(300);
      if (!(await card.isVisible().catch(() => false))) return;
    }
    rewardsSeen.push({ kicker: await page.locator('.reward-kicker').textContent(), title: await page.locator('.reward-title').textContent() });
    await page.getByRole('button', { name: /^Continue/ }).click();
    await page.waitForTimeout(200);
  }
}

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const missing = (from, to) => from.filter((x) => !to.includes(x));

/** Everything v0.4 had must still be there on the branch. */
function compare(label, v4, nb) {
  const lostAll = missing(v4.unlockedAll, nb.unlockedAll);
  check(`${label}: every move unlocked on v0.4 is still unlocked (${v4.unlockedAll.length} on v0.4, ${nb.unlockedAll.length} now)`, lostAll.length === 0, lostAll.join(', '));
  const lostVis = missing(v4.visible, nb.visible);
  check(`${label}: every move shown on v0.4 is still shown (${v4.visible.length} -> ${nb.visible.length})`, lostVis.length === 0, lostVis.join(', '));
  const lostSecrets = missing(v4.chestSecrets, nb.unlockedAll);
  check(`${label}: chest secrets kept (${v4.chestSecrets.join(', ') || 'none found with this seed'})`, lostSecrets.length === 0, lostSecrets.join(', '));
  check(`${label}: avatar gear same or higher`, missing(v4.gear, nb.gear).length === 0, `v0.4 [${v4.gear.join(', ')}] now [${nb.gear.join(', ')}]`);
  // v0.4 is past the top gear (Crown at 27), so also check the number itself: never lower than v0.4 gave.
  check(`${label}: gear count never lower than v0.4's (${v4.gearUnits} -> ${nb.gearUnits})`, nb.gearUnits >= v4.gearUnits);
  for (const id of WATCH) {
    const a = v4.records[id];
    const b = nb.records[id];
    check(`${label}: ${id} best / last / record / beat-this identical`, !!a && same(a, b), a && b ? `last ${b.last} · record ${b.record} · beat ${b.beatThis}` : `v0.4 ${JSON.stringify(a)} now ${JSON.stringify(b)}`);
  }
  check(`${label}: XP and level identical`, v4.xp === nb.xp && v4.level === nb.level, `xp ${v4.xp} -> ${nb.xp}, level ${v4.level} -> ${nb.level}`);
  check(`${label}: XP of each session identical`, same(v4.xpBySession, nb.xpBySession));
  check(`${label}: sessions, streaks and minutes identical`, same(v4.stats, nb.stats), JSON.stringify(nb.stats));
  check(`${label}: places and their equipment identical`, same(v4.locations, nb.locations), nb.locations.map((l) => `${l.name}(${l.equipment.length})`).join(', '));
  check(`${label}: plans identical (names, exercises, sets)`, same(v4.plans, nb.plans), nb.plans.map((p) => `${p.name}[${p.items.length}]`).join(', '));
  check(`${label}: weigh-ins, height, goals, colours identical`, same(v4.weights, nb.weights) && same(v4.profile.heightCm, nb.profile.heightCm) && same(v4.profile.goals, nb.profile.goals) && same(v4.profile.cosmetics, nb.profile.cosmetics));
  check(`${label}: deleted session stays deleted (Q16)`, same(v4.deletedIds, nb.deletedIds) && same(v4.doneIds, nb.doneIds));
}

const report = { fromRef: FROM, fromSha, branchSha, seed: SEED, worktree: OLD };
let ctx = null;
try {
  // ======================= Phase 1: v0.4 builds Renz's data =======================
  server = await startVite(OLD, PORT);
  ctx = await browser.newContext(ctxOpts);
  await stableIds(ctx, 1);
  await ctx.clock.install({ time: T(9, 7, 0) });
  const p1 = await ctx.newPage();
  watchErrors(p1, 'v0.4');
  await p1.goto(BASE);
  await p1.getByRole('heading', { name: 'MaxFit' }).waitFor();
  await p1.getByRole('heading', { name: 'Level 1', exact: true }).waitFor();

  // Profile, two places (Home: mat + pull-up bar + dumbbells; Gym: full, as v0.4 seeds it), first weigh-in.
  await repo(p1, 'saveLocation', { id: 'home', name: 'Home', kind: 'home', equipment: ['mat', 'pullup_bar', 'dumbbell'] });
  await repo(p1, 'setGoals', ['muscle', 'lose_weight'], ['chest', 'core']);
  await repo(p1, 'updateProfile', { heightCm: 170 });
  await repo(p1, 'addWeight', key(9), 78.4);

  const v4Unlocked = () => p1.evaluate(async () => {
    const { db } = await import('/src/data/db.ts');
    const R = await import('/src/core/rules.ts');
    const g = R.deriveGame(await db.profile.get('me'), await db.sessions.toArray(), (await db.sets.toArray()).filter((s) => !s.deleted), Date.now());
    return g.unlocked;
  });
  let deletedId = null;
  for (const spec of HISTORY) {
    let t = T(spec.day, spec.h, spec.m ?? 0);
    await ctx.clock.setSystemTime(t);
    const s = await repo(p1, 'startSession', spec.loc, null);
    const open = await v4Unlocked();
    for (const it of spec.items) {
      if (!open.includes(it.id)) throw new Error(`setup: ${it.id} is not unlocked on v0.4 on Nov ${spec.day} (have: ${open.join(', ')})`);
      if (it.cardio) {
        t += 60_000;
        await ctx.clock.setSystemTime(t);
        await repo(p1, 'startCardio', s.id, it.id);
        t += it.cardio.runMin * 60_000;
        await ctx.clock.setSystemTime(t);
        await repo(p1, 'setMode', s.id, 'walk');
        t += it.cardio.walkMin * 60_000;
        await ctx.clock.setSystemTime(t);
        await repo(p1, 'finishCardio', s.id, it.cardio.km);
        continue;
      }
      for (const v of it.sets) {
        t += 90_000; // rest
        await ctx.clock.setSystemTime(t);
        await repo(p1, 'setMode', s.id, 'exercise');
        t += 40_000; // the set
        await ctx.clock.setSystemTime(t);
        await repo(p1, 'logSet', s.id, it.id, v);
        await repo(p1, 'restartRest', s.id);
      }
    }
    t += 60_000;
    await ctx.clock.setSystemTime(t);
    await repo(p1, 'finishSession', s.id);
    if (spec.deleteAt) {
      await ctx.clock.setSystemTime(spec.deleteAt);
      await repo(p1, 'deleteSession', s.id);
      deletedId = s.id;
    }
  }
  await ctx.clock.setSystemTime(T(23, 7, 0));
  await repo(p1, 'addWeight', key(23), 77.6);
  await ctx.clock.setSystemTime(T(29, 20, 0));
  const v4Open = await v4Unlocked();
  check('Setup: all 5 watched moves are unlocked on v0.4', WATCH.every((id) => v4Open.includes(id)), missing(WATCH, v4Open).join(', '));
  await repo(p1, 'savePlan', PLAN);

  // What Renz sees on v0.4 (UI): level, unlock count, gear, the plan's cards.
  await p1.reload();
  await p1.getByRole('heading', { name: 'MaxFit' }).waitFor();
  const v4 = await snapshot(p1);
  report.v04 = v4;
  check('Setup: Q16 deleted session left push-up record at 14 and Decline push-up locked on v0.4', v4.records.push_up?.best === 14 && !v4.unlockedAll.includes('decline_push_up') && !!deletedId);
  // Home paints "Level 1" for a moment while sessions load; wait for the real level.
  await p1.getByRole('heading', { name: `Level ${v4.level}`, exact: true }).waitFor();
  const v4Level = await p1.getByRole('heading', { name: /^Level \d+$/ }).first().textContent();
  const v4UnlockLine = (await p1.getByText(/exercises unlocked/).first().textContent()).trim();
  await shot(p1, 'v04-01-home');
  await p1.getByRole('button', { name: 'Progress', exact: true }).click();
  await p1.locator('.gear').waitFor();
  const v4GearUi = await p1.locator('.gear .badge.new').allInnerTexts();
  await shot(p1, 'v04-02-progress');
  await p1.getByRole('button', { name: 'Train', exact: true }).click();
  await p1.getByRole('radio', { name: 'Gym', exact: true }).first().click();
  await p1.getByRole('button', { name: `Start ${PLAN.name}`, exact: true }).click();
  await p1.getByText('Working').waitFor();
  const v4Cards = await readCards(p1);
  await shot(p1, 'v04-03-plan-cards');
  const active = await p1.evaluate(async () => (await import('/src/data/repo.ts')).activeSession());
  await repo(p1, 'discardSession', active.id); // he looked, then left: no data changes
  report.v04ui = { level: v4Level, unlockLine: v4UnlockLine, gear: v4GearUi, cards: v4Cards };
  console.log(`v0.4: ${v4Level} · ${v4UnlockLine} · gear [${v4GearUi.map((g) => g.split(' (')[0]).join(', ')}] · ${v4.stats.sessions} sessions`);
  const backup = await repo(p1, 'exportAll');
  writeFileSync(path.join(OUT, 'v04-backup.json'), backup);
  const v4After = await snapshot(p1); // after the discard (one more deleted, empty session) = what the branch will see
  await p1.close();
  await server.stop();
  server = null;

  // ======================= Phase 2: the same phone updates to this branch =======================
  server = await startVite(ROOT, PORT);
  await ctx.clock.setSystemTime(TODAY);
  const page = await ctx.newPage();
  watchErrors(page, 'branch');
  await page.goto(BASE);
  await page.getByRole('heading', { name: 'MaxFit' }).waitFor();
  await page.waitForTimeout(1500);
  check('Update: no reward card pops up on first open', !(await page.locator('.reward').isVisible()));
  const nb = await snapshot(page);
  report.branch = nb;
  compare('Update', v4After, nb);
  check('Update: Decline push-up still locked (the 16 push-ups were deleted, Q16)', !nb.unlockedAll.includes('decline_push_up'));
  check('Update: new starters Dead bug + Standing knee raise unlocked with no new session', nb.unlockedAll.includes('dead_bug') && nb.unlockedAll.includes('knee_raise') && nb.stats.sessions === v4After.stats.sessions);
  check('Update: no week-goal setting on v0.4 data reads as 3 days', !('weekGoalDays' in nb.profile.settings));

  // Home: level, unlock count, avatar, week card.
  await page.getByRole('heading', { name: `Level ${nb.level}`, exact: true }).waitFor({ timeout: 5000 }).catch(() => undefined);
  const nbLevel = await page.getByRole('heading', { name: /^Level \d+$/ }).first().textContent();
  const nbUnlockLine = (await page.getByText(/exercises unlocked/).first().textContent()).trim();
  check('Home: same level heading as v0.4', nbLevel === v4Level, `${v4Level} -> ${nbLevel}`);
  check('Home: unlock count same or higher', Number(nbUnlockLine.match(/^\d+/)[0]) >= Number(v4UnlockLine.match(/^\d+/)[0]), `"${v4UnlockLine}" -> "${nbUnlockLine}"`);
  const ws = page.getByTestId('week-streak');
  await ws.scrollIntoViewIfNeeded();
  const big = (await ws.locator('.ws-big').innerText()).replace(/\s+/g, ' ');
  const status = await page.getByTestId('week-status').textContent();
  check('Week: 3 weeks in a row (3 full Sun–Sat weeks with 3+ days)', big === '3 weeks in a row', big);
  check('Week: this week 1/3 (only Sunday 29 so far)', status === '1/3 this week — 2 more days', status);
  const strip = await ws.locator('ol.strip [data-day]').evaluateAll((els) => els.map((e) => ({ day: e.getAttribute('data-day'), cls: e.className })));
  const stripLetters = await ws.locator('ol.strip .wd').allInnerTexts();
  const expStrip = ['2026-11-29', '2026-11-30', '2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-05'];
  check('Week strip: Sun 29 Nov to Sat 5 Dec, starting on Sunday', same(strip.map((s) => s.day), expStrip) && stripLetters.join('') === 'SMTWTFS', strip.map((s) => s.day.slice(5)).join(' '));
  check('Week strip: Sun 29 done, Mon 30 today (not done), Tue–Sat coming', /\bon\b/.test(strip[0].cls) && /\btoday\b/.test(strip[1].cls) && !/\bon\b/.test(strip[1].cls) && strip.slice(2).every((s) => /\bfut\b/.test(s.cls)), strip.map((s) => s.cls).join(' | '));
  await shot(page, 'new-01-home');
  await page.getByRole('button', { name: 'Show month' }).click();
  await page.locator('table.cal').waitFor();
  const monthOn = await page.locator('table.cal [data-day].on').evaluateAll((els) => els.map((e) => e.getAttribute('data-day')).sort());
  check('Month: workout days = the 15 seeded days, the deleted Fri 27 not marked', same(monthOn, KEPT_DAYS) && !monthOn.some((d) => DELETED_DAYS.includes(d)), `marked ${monthOn.map((d) => d.slice(8)).join(',')}`);
  const rows = await page.locator('table.cal tbody tr').evaluateAll((trs) => trs.map((tr) => ({ start: tr.querySelector('[data-day]')?.getAttribute('data-day'), cell: tr.querySelector('[data-testid="week-cell"] [aria-hidden="true"]')?.textContent?.trim(), cls: tr.querySelector('[data-testid="week-cell"]')?.className })));
  const rowOf = (d) => rows.find((r) => r.start === d);
  const weeksOk = rowOf('2026-11-01')?.cell === '' && ['2026-11-08', '2026-11-15', '2026-11-22'].every((d) => rowOf(d)?.cell === '3/3' && /good/.test(rowOf(d)?.cls)) && rowOf('2026-11-29')?.cell === '1/3' && /now/.test(rowOf('2026-11-29')?.cls);
  check('Month: rows start on Sunday; weeks of 8, 15, 22 Nov counted 3/3; this week 1/3; 1–7 Nov blank', weeksOk && rows.every((r) => new Date(`${r.start}T12:00:00Z`).getUTCDay() === 0), rows.map((r) => `${r.start.slice(5)}:${r.cell || '-'}`).join(' '));
  check('Month: no month before the first workout, none after this one', (await page.getByRole('button', { name: /^Previous month/ }).getAttribute('aria-disabled')) === 'true' && (await page.getByRole('button', { name: /^Next month/ }).getAttribute('aria-disabled')) === 'true');
  await shot(page, 'new-02-month');
  await page.getByRole('button', { name: 'Show this week' }).click();

  // Progress: gear.
  await page.getByRole('button', { name: 'Progress', exact: true }).click();
  await page.locator('.gear').waitFor();
  const nbGearUi = await page.locator('.gear .badge.new').allInnerTexts();
  check('Progress: avatar gear badges same or more than v0.4', missing(v4GearUi, nbGearUi).length === 0, `v0.4 [${v4GearUi.join(', ')}] now [${nbGearUi.join(', ')}]`);
  await shot(page, 'new-03-progress');

  // Train: the plan is still there with its exercises; New plan -> Abs & core shows the new starters.
  await page.getByRole('button', { name: 'Train', exact: true }).click();
  await page.getByRole('radio', { name: 'Gym', exact: true }).first().click();
  await page.getByRole('button', { name: new RegExp(`^${PLAN.name.replace(/[+]/g, '\\+')}, 5 exercises`) }).click();
  const planRegion = page.getByRole('region', { name: `Plan ${PLAN.name}` });
  await planRegion.waitFor();
  const planEx = await planRegion.locator('.plan-ex b').allTextContents();
  const lockedAgain = await planRegion.getByText('Locked again', { exact: false }).count();
  check('Plan opens with its 5 exercises in order, none "Locked again"', same(planEx, WATCH.map((id) => CARD_NAMES[id])) && lockedAgain === 0, planEx.join(', '));
  await shot(page, 'new-04-plan');
  await page.getByRole('button', { name: 'New plan', exact: true }).first().click();
  const tile = (g) => page.getByRole('button', { name: new RegExp(`^${g.replace(/[&]/g, '\\$&')}\\s*, `) });
  await tile('Abs & core').click();
  await page.getByRole('heading', { name: 'Abs & core', level: 3 }).waitFor();
  const absRows = await page.locator('.picker .pick-row').evaluateAll((rs) => rs.map((r) => r.getAttribute('aria-label')));
  check('New plan -> Abs & core lists Standing knee raise and Dead bug', absRows.includes('Standing knee raise') && absRows.includes('Dead bug'), absRows.join(', '));
  await shot(page, 'new-05-picker-abs');
  await page.getByRole('button', { name: 'Close', exact: true }).first().click();
  const leave = page.getByRole('button', { name: 'Leave', exact: true });
  if (await leave.isVisible().catch(() => false)) await leave.click();

  // Start the plan: same Last / Record / Beat this as v0.4.
  await page.getByRole('button', { name: `Start ${PLAN.name}`, exact: true }).click();
  await page.getByText('Working').waitFor();
  await dismissRewards(page);
  const nbCards = await readCards(page);
  for (const id of WATCH) check(`Card ${CARD_NAMES[id]}: Last / Record / Beat this same as v0.4`, !!v4Cards[id] && v4Cards[id] === nbCards[id], `v0.4 "${v4Cards[id]}" now "${nbCards[id]}"`);
  await shot(page, 'new-06-session-cards');

  // Log one Dead bug from Abs & core, finish: count the reward cards (premortem: a flood of starter cards).
  const more = page.getByRole('button', { name: /^More exercises by body part/ });
  if (await more.count()) await more.click();
  await tile('Abs & core').click();
  const region = page.getByRole('region', { name: 'More exercises by body part' });
  check('Session: Abs & core shows Dead bug and Standing knee raise', (await region.getByRole('button', { name: /^Dead bug/ }).count()) === 1 && (await region.getByRole('button', { name: /^Standing knee raise/ }).count()) === 1);
  await region.getByRole('button', { name: /^Dead bug/ }).click();
  await region.getByRole('button', { name: 'Log set + rest' }).click();
  await page.getByText(/^(Set logged|🏆)/).first().waitFor();
  const midStart = rewardsSeen.length;
  await dismissRewards(page);
  const midCards = rewardsSeen.slice(midStart);
  await page.getByRole('button', { name: 'Hide more exercises' }).click().catch(() => undefined);
  await page.mouse.wheel(0, 5000);
  await page.getByRole('button', { name: 'Finish session' }).click();
  await page.getByRole('button', { name: 'Finish', exact: true }).click();
  await page.getByRole('heading', { name: /Session complete/ }).waitFor();
  const endStart = rewardsSeen.length;
  await dismissRewards(page);
  const endCards = rewardsSeen.slice(endStart);
  await shot(page, 'new-07-summary');
  await page.getByRole('button', { name: 'Open mystery chest' }).click();
  const chestStart = rewardsSeen.length;
  await dismissRewards(page);
  const chestCards = rewardsSeen.slice(chestStart);
  await page.getByRole('button', { name: 'Done' }).click();
  const exCards = [...midCards, ...endCards].filter((r) => r.kicker === 'New exercise unlocked').map((r) => r.title);
  const starterNames = await page.evaluate(async () => (await import('/src/core/exercises.ts')).EXERCISES.filter((e) => e.unlock.type === 'start').map((e) => e.name));
  check('Finish one session: no unlock-card flood (at most 3 new-exercise cards, none for a starter)', exCards.length <= 3 && !exCards.some((n) => starterNames.includes(n)), `exercise cards: ${exCards.join(', ') || 'none'}; all cards: ${[...midCards, ...endCards].map((r) => `${r.kicker}: ${r.title}`).join(' | ') || 'none'}; chest: ${chestCards.map((r) => r.title).join(', ') || 'no card'}`);
  report.rewards = { midCards, endCards, chestCards };
  const names = await page.evaluate(async () => Object.fromEntries((await import('/src/core/exercises.ts')).EXERCISES.map((e) => [e.id, e.name])));
  const earnedByNewRules = nb.visible.filter((id) => !v4After.visible.includes(id) && !nb.starters.includes(id)).map((id) => names[id]).sort();
  check('Cards after one session = exactly the non-starter moves the new rules opened from old data (one card each)', same([...exCards].sort(), earnedByNewRules), `opened by new rules: ${earnedByNewRules.join(', ') || 'none'}; starters added quietly: ${nb.starters.filter((id) => !v4After.visible.includes(id)).length}`);

  // After the session: today is done on the week strip; everything still there after a reload.
  const status2 = await page.getByTestId('week-status').textContent();
  check('Week: after today\'s session 2/3 and "Today done"', status2 === '2/3 this week — 1 more day · Today done', status2);
  await shot(page, 'new-08-home-after');
  const before = await snapshot(page);
  await page.reload();
  await page.getByRole('heading', { name: 'MaxFit' }).waitFor();
  const afterReload = await snapshot(page);
  check('Reload keeps everything (unlocks, gear, records, plans, XP)', same(before, afterReload));
  check('After the session: still nothing lost vs v0.4', missing(v4After.unlockedAll, afterReload.unlockedAll).length === 0 && missing(v4After.gear, afterReload.gear).length === 0 && WATCH.every((id) => same(v4After.records[id], afterReload.records[id])));
  check('Week status survives reload', (await page.getByTestId('week-status').textContent()) === status2);
  await page.close();
  await ctx.close();
  ctx = null;

  // ======================= Phase 3: a new phone restores the v0.4 backup file =======================
  ctx = await browser.newContext(ctxOpts);
  await stableIds(ctx, 3);
  await ctx.clock.install({ time: TODAY });
  const p3 = await ctx.newPage();
  watchErrors(p3, 'restore');
  await p3.goto(BASE);
  await p3.getByRole('heading', { name: 'MaxFit' }).waitFor();
  await repo(p3, 'importAll', backup);
  await p3.reload();
  await p3.getByRole('heading', { name: 'MaxFit' }).waitFor();
  await p3.waitForTimeout(800);
  const restored = await snapshot(p3);
  report.restored = restored;
  compare('Restore', v4After, restored);
  await shot(p3, 'new-09-restored-home');
} catch (e) {
  check('Upgrade test ran to the end', false, String(e?.stack ?? e).split('\n').slice(0, 4).join(' | '));
} finally {
  check('No page errors (v0.4, branch, restore)', errors.length === 0, errors.slice(0, 5).join(' | '));
  writeFileSync(path.join(OUT, 'report.json'), JSON.stringify({ ...report, results, errors }, null, 2));
  await ctx?.close().catch(() => undefined);
  await browser.close();
  await server?.stop();
  if (!KEEP) {
    try {
      sh('git', ['worktree', 'remove', '--force', OLD]);
    } catch (e) {
      console.log(`note: could not remove ${OLD}: ${e.message}`);
    }
  } else console.log(`kept old worktree: ${OLD}`);
}

const fails = results.filter((r) => !r.ok);
console.log(`\n${results.length - fails.length}/${results.length} passed${fails.length ? ` — FAILED: ${fails.map((f) => f.name).join('; ')}` : ''}`);
process.exitCode = fails.length ? 1 : 0;

// End-to-end smoke test: drives the real app in Chromium at phone size.
// Run: npm run e2e   (starts the Vite dev server itself; screenshots go to test-results/)
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
// Uses the Playwright installed on the machine (npm i -g playwright && npx playwright install chromium).
const { chromium } = createRequire(import.meta.url)('playwright');

const PORT = 5199;
const BASE = `http://localhost:${PORT}/`;
const OUT = 'test-results';
mkdirSync(OUT, { recursive: true });

const server = spawn('npx', ['vite', '--port', String(PORT), '--strictPort'], { stdio: 'pipe', detached: true, env: { ...process.env, TZ: 'Asia/Manila' } });
// Kill the whole group (npx + vite); killing npx alone leaves an orphan vite holding the port.
const stopServer = () => {
  try {
    process.kill(-server.pid, 'SIGTERM');
  } catch {
    server.kill();
  }
};
await new Promise((res, rej) => {
  server.stdout.on('data', (d) => String(d).includes('Local') && res());
  server.on('exit', () => rej(new Error('vite exited')));
  setTimeout(() => rej(new Error('vite start timeout')), 20000);
});

const results = [];
function check(name, ok, info = '') {
  results.push({ name, ok, info });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${info ? ' - ' + info : ''}`);
}

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, timezoneId: 'Asia/Manila', permissions: [] });
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
const shot = (n) => page.screenshot({ path: `${OUT}/${n}.png`, fullPage: true });
const view = (n) => page.screenshot({ path: `${OUT}/${n}.png` }); // exactly the 390x844 viewport

// Train body-part sections (spec 2026-11-29 §2): open a group if it is closed (the state is remembered).
const groupHead = (name) => page.locator('.bp-head').filter({ has: page.locator('b', { hasText: new RegExp(`^${name.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')}$`) }) });
async function openGroup(name) {
  const h = groupHead(name);
  if ((await h.getAttribute('aria-expanded')) !== 'true') await h.click();
}
// The card button for a move: in "This session", or else inside its body-part group.
async function exButton(id, group) {
  const b = page.locator(`[data-ex="${id}"] > button.ex`);
  if ((await b.count()) === 0) await openGroup(group);
  return b.first();
}

try {
  await page.goto(BASE);
  await page.getByRole('heading', { name: 'MaxFit' }).waitFor();
  await page.getByRole('heading', { name: 'Level 1', exact: true }).waitFor();
  check('Home loads with level 1 avatar', true);
  // Real counts from the ladder (game-designer may re-tune it): every starter, and the bodyweight ones at Home (mat only).
  const counts = await page.evaluate(async () => {
    const { STARTER_IDS } = await import('/src/core/exercises.ts');
    const { availableExercises } = await import('/src/core/rules.ts');
    return { starters: STARTER_IDS.length, home: availableExercises(STARTER_IDS, ['mat']).length };
  });
  check(`Starter: ${counts.starters} exercises unlocked`, await page.getByText(`${counts.starters} exercises unlocked`).isVisible());
  await shot('01-home');

  // Week streak card (spec 2026-11-29 §1): compact view, empty state, fold check, month toggle.
  const ws = page.getByTestId('week-streak');
  check('Week streak card shows on Home', await ws.isVisible());
  check('Empty week copy', (await page.getByTestId('week-status').textContent()) === 'Train 3 days this week to start your week streak.');
  const startBox = await page.getByRole('button', { name: 'Start session' }).boundingBox();
  check('Start session is above the fold at 390x844', !!startBox && startBox.y >= 0 && startBox.y + startBox.height <= 780, startBox ? `bottom y=${Math.round(startBox.y + startBox.height)}` : 'no box');
  const wsBox = await ws.boundingBox();
  check('Week card sits under Start session', !!wsBox && !!startBox && wsBox.y > startBox.y + startBox.height, wsBox ? `card top y=${Math.round(wsBox.y)}` : '');
  await page.screenshot({ path: `${OUT}/home-week-empty.png` });
  await page.getByRole('button', { name: 'Show month ▾' }).click();
  check('Month view toggles on', (await page.locator('table.cal').count()) === 1 && (await page.getByRole('button', { name: 'Show this week ▴' }).getAttribute('aria-expanded')) === 'true');
  check('No future months (› disabled)', await page.getByRole('button', { name: /^Next month/ }).isDisabled());
  check('No sessions: ‹ disabled on this month', await page.getByRole('button', { name: /^Previous month/ }).isDisabled());
  await page.getByRole('button', { name: 'Show this week ▴' }).click();
  check('Month view toggles off', (await page.locator('table.cal').count()) === 0 && (await page.locator('ol.strip').count()) === 1);

  // Train: location picker -> Home has no dumbbells
  await page.getByRole('button', { name: 'Start session' }).click();
  await page.getByRole('heading', { name: 'Train' }).waitFor();
  check(`Train shows the ${counts.home} bodyweight moves at Home`, (await page.getByText(`You can do here (${counts.home})`).count()) === 1);
  const heads = page.locator('.bp-head');
  const names = await heads.locator('b').allTextContents();
  const order = ['Chest', 'Back', 'Shoulders', 'Biceps', 'Triceps', 'Forearms & grip', 'Abs & core', 'Legs', 'Glutes', 'Calves', 'Cardio', 'Stretching & mobility'];
  check('12 body-part headers in Renz\'s order', names.join('|') === order.join('|'), names.join('|'));
  const expanded = await heads.evaluateAll((els) => els.map((e) => e.getAttribute('aria-expanded')));
  check('All body parts closed by default', expanded.every((x) => x === 'false'));
  const heights = await heads.evaluateAll((els) => els.map((e) => e.getBoundingClientRect().height));
  check('Every header is 56 px or taller', heights.every((h) => h >= 56), `min ${Math.min(...heights)}`);
  const dockBox = await page.getByRole('button', { name: 'Start session', exact: true }).boundingBox();
  check('Start session (sticky dock) visible without scrolling', !!dockBox && dockBox.y >= 0 && dockBox.y + dockBox.height <= 844 - 64, dockBox ? `bottom y=${Math.round(dockBox.y + dockBox.height)}` : 'no box');
  check('Safety line shows on Train', await page.getByText('Pain? Stop and talk to a doctor.').isVisible());
  await view('train-groups-closed');
  await shot('02-train-pre');

  await openGroup('Abs & core');
  const abs = page.locator('#bp-core');
  check('Abs & core opens', (await groupHead('Abs & core').getAttribute('aria-expanded')) === 'true');
  check('Abs & core shows Dead bug and Standing knee raise', (await abs.locator('[data-ex="dead_bug"]').getByText('Dead bug').isVisible()) && (await abs.locator('[data-ex="knee_raise"]').getByText('Standing knee raise').isVisible()));
  check('Moves show "Lv r/of"', await abs.locator('[data-ex="dead_bug"]').getByText(/^Lv \d+\/\d+$/).isVisible());
  const teaser = abs.getByTestId('locked-teaser');
  check('A next-locked hint with "Needs:" and a bar is visible', (await teaser.isVisible()) && (await teaser.getByText(/^Needs: /).isVisible()) && (await teaser.getByRole('progressbar').count()) === 1);
  await groupHead('Abs & core').evaluate((el) => el.scrollIntoView({ block: 'start' }));
  await view('train-abs-open');
  await page.evaluate(() => window.scrollTo(0, 0));

  // Settings: rest limit 15 s so the alarm test is quick
  await page.getByRole('button', { name: 'Settings' }).click();
  for (let i = 0; i < 5; i++) await page.getByRole('button', { name: 'Less Alarm when rest is longer than' }).click();
  await page.waitForTimeout(300);
  check('Rest limit set to 15 s', (await page.getByRole('textbox', { name: 'Alarm when rest is longer than', exact: true }).inputValue()) === '15');
  await shot('03-settings');

  // Start session, log push-ups
  await page.getByRole('button', { name: 'Train' }).click();
  await page.getByRole('button', { name: 'Start session', exact: true }).click();
  await page.getByText('Working').waitFor();
  check('"This session" lists the plan', (await page.locator('section[aria-labelledby="this-session"] [data-ex]').count()) >= 1);
  await (await exButton('push_up', 'Chest')).click();
  check('First push-up target shown', await page.getByText('First time: try 5').isVisible());
  for (let i = 0; i < 5; i++) await page.getByRole('button', { name: 'More Reps done' }).click();
  await page.getByRole('button', { name: 'Log set + rest' }).click();
  await page.getByText('Resting').waitFor();
  check('Logging a set starts the rest timer', true);
  check('Logged move moves up to "This session", not left in its group', (await page.locator('section[aria-labelledby="this-session"] [data-ex="push_up"]').count()) === 1 && (await page.locator('#bp-chest [data-ex="push_up"]').count()) === 0);
  await shot('04-resting');
  await page.waitForTimeout(16000);
  check('Rest alarm state after limit', await page.getByText('Rest is over. Back to work!').isVisible());
  await shot('05-rest-over');
  await page.getByRole('button', { name: 'Back to work' }).click();

  // Second set beats the record -> PR
  check('Target is now record + 1 (11)', await page.getByText('Beat 10: do 11').isVisible());
  await page.getByRole('button', { name: 'Log set + rest' }).click();
  await page.getByText(/NEW RECORD/).waitFor({ timeout: 3000 });
  check('Beating the record shows NEW RECORD', true);
  await page.getByRole('button', { name: 'Back to work' }).click();

  // Cardio: run / walk / rest, stop, enter km
  await (await exButton('run', 'Cardio')).click();
  await page.getByRole('button', { name: 'Start run / walk' }).click();
  await page.waitForTimeout(1200);
  await page.getByRole('button', { name: '🚶 Walk' }).click();
  await page.waitForTimeout(1200);
  await page.getByRole('button', { name: '⏸ Rest' }).click();
  await page.waitForTimeout(1200);
  await shot('06-cardio');
  await page.getByRole('button', { name: '⏹ Stop' }).click();
  await page.getByRole('heading', { name: 'How far did you go?' }).waitFor();
  await page.getByRole('button', { name: 'Save' }).click();
  await page.getByText(/Run \/ walk saved: 1 km/).waitFor();
  check('Cardio saved with km', true);

  // Finish -> summary -> chest
  await page.getByRole('button', { name: 'Finish session' }).click();
  await page.getByRole('button', { name: 'Finish', exact: true }).click();
  await page.getByRole('heading', { name: /Session complete/ }).waitFor();
  check('Summary shows XP', await page.getByText(/\+\d+ XP/).first().isVisible());
  await page.getByRole('button', { name: 'Open mystery chest' }).click();
  await shot('07-summary');
  await page.getByRole('button', { name: 'Done' }).click();

  // Week streak after the first finished session: today's cell is filled, "1/N this week".
  // N = 3, except in the very first week, which needs only the days left (Fri: 2, Sat: 1).
  await page.getByRole('navigation', { name: 'Main' }).getByRole('button', { name: 'Home' }).click();
  const todayKey = await page.evaluate(async () => (await import('/src/core/rules.ts')).dayKey(Date.now()));
  const firstNeed = Math.min(3, 7 - new Date(`${todayKey}T00:00:00Z`).getUTCDay());
  const todayCell = page.locator(`ol.strip [data-day="${todayKey}"]`);
  check("Today's cell is marked after a session", (await todayCell.getAttribute('class'))?.split(' ').includes('on') ?? false);
  const status1 = (await page.getByTestId('week-status').textContent()) ?? '';
  check(`"1/${firstNeed} this week" shows`, status1.startsWith(`1/${firstNeed} this week`), status1);
  await page.getByText(/Run \/ walk saved/).waitFor({ state: 'hidden', timeout: 8000 }).catch(() => {});
  await page.screenshot({ path: `${OUT}/home-week-compact.png` });
  await page.getByRole('button', { name: 'Show month ▾' }).click();
  check('Month grid marks today', (await page.locator(`table.cal [data-day="${todayKey}"]`).getAttribute('class'))?.split(' ').includes('on') ?? false);
  check('Current week row shows its count', (await page.locator('table.cal tr.now [data-testid="week-cell"]').textContent())?.includes(`1/${firstNeed}`) ?? false);
  await page.getByTestId('week-streak').evaluate((el) => el.scrollIntoView({ block: 'start' }));
  await page.screenshot({ path: `${OUT}/home-week-month.png` });
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.reload();
  await page.getByTestId('week-streak').waitFor();
  check('Month view is remembered after reload', (await page.locator('table.cal').count()) === 1);
  await page.getByRole('button', { name: 'Show this week ▴' }).click();

  // Settings stepper: stays in 1–7; changing it updates Home.
  await page.getByRole('button', { name: 'Settings' }).click();
  const weekBox = page.getByRole('textbox', { name: 'A week counts at', exact: true });
  check('Week setting defaults to 3', (await weekBox.inputValue()) === '3');
  await page.getByRole('button', { name: 'Fewer days' }).click();
  await page.getByRole('button', { name: 'Fewer days' }).click();
  await page.waitForTimeout(200);
  check('Week setting stops at 1', (await weekBox.inputValue()) === '1' && (await page.getByRole('button', { name: 'Fewer days' }).isDisabled()));
  await weekBox.fill('9');
  await page.waitForTimeout(300);
  check('Typed 9 is clamped to 7', (await weekBox.inputValue()) === '7' && (await page.getByRole('button', { name: 'More days' }).isDisabled()));
  await weekBox.fill('2');
  await page.waitForTimeout(300);
  await page.getByRole('navigation', { name: 'Main' }).getByRole('button', { name: 'Home' }).click();
  const status2 = (await page.getByTestId('week-status').textContent()) ?? '';
  const need2 = Math.min(2, firstNeed);
  check('Setting 2 updates the Home copy', need2 === 1 ? status2.includes('Week counted') : status2.startsWith('1/2 this week'), status2);
  await page.getByRole('button', { name: 'Settings' }).click();
  await page.getByRole('button', { name: 'More days' }).click();
  await page.waitForTimeout(200);
  check('Week setting back to 3', (await weekBox.inputValue()) === '3');

  // Weight + BMI
  await page.getByRole('button', { name: 'Body' }).click();
  await page.getByRole('textbox', { name: 'Height', exact: true }).fill('170');
  await page.getByRole('button', { name: 'Save height' }).click();
  await page.getByRole('textbox', { name: 'Weight', exact: true }).fill('70');
  await page.getByRole('button', { name: 'Save weight' }).click();
  await page.getByText('24.2').first().waitFor();
  check('BMI 70 kg / 170 cm = 24.2 Normal', await page.getByText('Normal').first().isVisible());
  await shot('08-body');

  // Simulate yesterday's session to test the 2-day streak unlock (Boss R's example).
  await page.evaluate(async () => {
    const { db } = await import('/src/data/db.ts');
    const t = Date.now() - 86400000;
    await db.sessions.put({ id: 'yday', startedAt: t, endedAt: t + 900000, locationId: null, status: 'done', activeSec: 700, restSec: 200, xpEarned: 0, prs: 0, live: null, updatedAt: Date.now() });
  });
  await page.getByRole('button', { name: 'Train' }).click();
  await page.getByRole('button', { name: 'Start session', exact: true }).click();
  await page.getByText('Working').waitFor();
  // Abs: find a core move in its group and log a set of it (Renz could not find abs before).
  await openGroup('Abs & core');
  check('In a session, Abs & core lists Dead bug and Standing knee raise', (await page.locator('#bp-core [data-ex="dead_bug"]').count()) === 1 && (await page.locator('#bp-core [data-ex="knee_raise"]').count()) === 1);
  await (await exButton('dead_bug', 'Abs & core')).click();
  await page.getByRole('textbox', { name: 'Reps done', exact: true }).fill('16');
  await page.getByRole('button', { name: 'Log set + rest' }).click();
  await page.getByText('Resting').waitFor();
  check('Dead bug set logged and listed under "This session"', (await page.locator('section[aria-labelledby="this-session"] [data-ex="dead_bug"]').getByText('1 done').count()) === 1 && (await page.locator('#bp-core [data-ex="dead_bug"]').count()) === 0);
  await page.evaluate(() => window.scrollTo(0, 0));
  await view('session-active');
  await page.getByRole('button', { name: 'Back to work' }).click();
  await page.getByRole('button', { name: 'Finish session' }).click();
  await page.getByRole('button', { name: 'Finish', exact: true }).click();
  await page.getByRole('heading', { name: /Session complete/ }).waitFor();
  check('Dead bug 16 + 2-day streak unlocks Bird dog', await page.getByText('Bird dog').first().isVisible());
  await page.getByRole('button', { name: 'Open mystery chest' }).click();
  await shot('09-unlock');
  await page.getByRole('button', { name: 'Done' }).click();

  await shot('10-home-after');
  await page.getByRole('button', { name: 'Progress' }).click();
  await shot('11-progress');

  // Gym location shows equipment exercises once unlocked; Home does not.
  await page.evaluate(async () => {
    const { db } = await import('/src/data/db.ts');
    await db.profile.update('me', { unlocked: ['push_up', 'run', 'db_curl'] });
  });
  await page.getByRole('button', { name: 'Train' }).click();
  await page.getByRole('radio', { name: /Gym/ }).click();
  await page.waitForTimeout(400);
  if ((await page.getByRole('button', { name: 'Open all' }).count()) > 0) await page.getByRole('button', { name: 'Open all' }).click();
  const gymHasCurl = (await page.getByText('Dumbbell curl').count()) > 0;
  await page.getByRole('radio', { name: /Home/ }).click();
  await page.waitForTimeout(400);
  const homeHasCurl = (await page.getByText('Dumbbell curl').count()) > 0;
  check('Saved locations load equipment (curl at Gym, not at Home)', gymHasCurl && !homeHasCurl, `gym=${gymHasCurl} home=${homeHasCurl}`);

  // New place: type a name, pick equipment from the library, add a custom item.
  await page.getByRole('button', { name: 'Settings' }).click();
  await page.getByRole('button', { name: '+ New place' }).click();
  await page.getByPlaceholder(/Office gym/).fill('Office gym');
  await page.getByRole('button', { name: 'Dumbbells' }).click();
  await page.getByRole('searchbox', { name: 'Search equipment' }).fill('hip abductor');
  check('Search shows "not in the library yet"', await page.getByText('is not in the library yet').isVisible());
  await page.getByRole('button', { name: /\+ Add new equipment/ }).click();
  await page.getByRole('button', { name: 'Add + select' }).click();
  await page.waitForTimeout(300);
  check('Custom equipment added and selected', await page.getByRole('button', { name: /✓ hip abductor ★/ }).isVisible());
  await shot('12-place-editor');
  await page.getByRole('button', { name: 'Save place' }).click();
  await page.waitForTimeout(300);
  check('New place listed with its equipment', await page.getByText('Office gym').isVisible() && (await page.getByText(/2 items: Dumbbells, hip abductor/).count()) > 0);
  await page.getByRole('button', { name: 'Train' }).click();
  await page.getByRole('radio', { name: /Office gym/ }).click();
  await page.waitForTimeout(300);
  check('Training at the new place loads its equipment', (await page.getByText('Dumbbell curl').count()) > 0);
  await shot('13-train-new-place');

  // Reload keeps data (local database)
  await page.reload();
  await page.getByRole('button', { name: 'Progress' }).click();
  check('Data survives reload', await page.getByText('Recent sessions').isVisible());
} catch (e) {
  check('Flow ran to the end', false, String(e).split('\n')[0]);
  await shot('99-failure');
} finally {
  check('No page errors', errors.length === 0, errors.slice(0, 3).join(' | '));
  await browser.close();
  stopServer();
}
const failed = results.filter((r) => !r.ok).length;
console.log(`\n${results.length - failed}/${results.length} checks passed`);
process.exit(failed ? 1 : 0);

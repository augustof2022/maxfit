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

// detached = its own process group, so the finally block stops exactly this vite (npx + its child) and nothing else.
const server = spawn('npx', ['vite', '--port', String(PORT), '--strictPort'], { stdio: 'pipe', detached: true, env: { ...process.env, TZ: 'Asia/Manila' } });
const stopServer = () => {
  try {
    process.kill(-server.pid, 'SIGTERM');
  } catch {
    /* already gone */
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
// Wait for the screen's ease-in (about 0.5 s) so screenshots show the settled screen.
const shot = async (n) => {
  await page.waitForTimeout(600);
  await page.screenshot({ path: `${OUT}/${n}.png`, fullPage: true });
};

// No workout without a plan (round 5): start a plan by name, then open one body-part group of the rest
// (spec 2026-11-30 §5: "More exercises by body part" -> tile).
async function startPlan(name = 'Starter plan', group = 'Chest') {
  await page.getByRole('button', { name: `Start ${name}`, exact: true }).click();
  await page.getByText('Working').waitFor();
  if (group) await openSessionGroup(group);
}
// A body-part tile's name is "Abs & core, 2 exercises open" (or "…, Nothing here yet").
const tile = (group) => page.getByRole('button', { name: new RegExp(`^${group.replace(/[&]/g, '\\$&')}\\s*, `) });
async function openSessionGroup(group) {
  const more = page.getByRole('button', { name: /^More exercises by body part/ });
  if (await more.count()) await more.click();
  const backBtn = page.getByRole('button', { name: 'Back to body parts' });
  if (await backBtn.count()) await backBtn.click();
  await tile(group).click();
  await page.getByRole('heading', { name: group, level: 3 }).waitFor();
}
// Surprise rule (Renz, 2026-11-18): a group view shows only the rows of moves you have. Every other name of
// that group (locked moves) must be absent from its text and its accessible names.
async function leakedNames(root) {
  return root.evaluate(async (el) => {
    const { EXERCISES, BODY_PARTS } = await import('/src/core/exercises.ts');
    const title = document.getElementById('bp-title')?.textContent ?? '';
    const g = BODY_PARTS.find((b) => b.name === title)?.id;
    const shown = [...el.querySelectorAll('.pick-row, .ex-card')].map((r) => r.getAttribute('aria-label') ?? r.querySelector('.ex b')?.firstChild?.textContent?.trim() ?? '');
    let text = [el.innerText, ...[...el.querySelectorAll('[aria-label]')].map((x) => x.getAttribute('aria-label'))].join(' \n ');
    for (const n of shown.sort((x, y) => y.length - x.length)) text = text.split(n).join(' ');
    return EXERCISES.filter((e) => e.group === g && !shown.includes(e.name) && text.includes(e.name)).map((e) => e.name);
  });
}

// Grand reward cards (unlocks, gear, level-ups) come one at a time: tap Continue until none is left.
const rewardsSeen = [];
async function dismissRewards() {
  for (let i = 0; i < 60; i++) {
    const card = page.locator('.reward');
    if (!(await card.isVisible().catch(() => false))) {
      await page.waitForTimeout(250);
      if (!(await card.isVisible().catch(() => false))) return;
    }
    rewardsSeen.push((await page.locator('.reward-kicker').textContent()) + ': ' + (await page.locator('.reward-title').textContent()));
    await page.getByRole('button', { name: /^Continue/ }).click();
    await page.waitForTimeout(200);
  }
}

try {
  await page.goto(BASE);
  await page.getByRole('heading', { name: 'MaxFit' }).waitFor();
  await page.getByRole('heading', { name: 'Level 1', exact: true }).waitFor();
  check('Home loads with level 1 avatar', true);
  // Body-part ladder (2026-11-30): 49 starters; the seeded Gym has every item, so all 49 show.
  check('Starter: 49 exercises unlocked on day 1 (body-part ladder)', await page.getByText(/^49 exercises unlocked/).isVisible());
  check('Goal prompt shows on first open', await page.getByRole('heading', { name: 'What is your goal?' }).isVisible());
  await shot('01-home');

  // Week streak card (spec 2026-11-29 §1): empty state, fold check, month toggle, no future months.
  const ws = page.getByTestId('week-streak');
  check('Week streak card shows on Home', await ws.isVisible());
  check('Empty week copy', (await page.getByTestId('week-status').textContent()) === 'Train 3 days this week to start your week streak.');
  const tabTop = (await page.locator('.tabbar').boundingBox())?.y ?? 844;
  const startBox = await page.getByRole('button', { name: 'Start session' }).boundingBox();
  check('Start session is above the fold at 390x844', !!startBox && startBox.y >= 0 && startBox.y + startBox.height <= tabTop, startBox ? `bottom y=${Math.round(startBox.y + startBox.height)}, tab bar y=${Math.round(tabTop)}` : 'no box');
  const wsBox = await ws.boundingBox();
  check('Week card sits under Start session', !!wsBox && !!startBox && wsBox.y > startBox.y + startBox.height, wsBox ? `card top y=${Math.round(wsBox.y)}` : '');
  await page.getByRole('button', { name: 'Show month' }).click();
  check('Month view toggles on', (await page.locator('table.cal').count()) === 1 && (await page.getByRole('button', { name: 'Show this week' }).getAttribute('aria-expanded')) === 'true');
  check('No future months (next arrow aria-disabled)', (await page.getByRole('button', { name: /^Next month/ }).getAttribute('aria-disabled')) === 'true');
  check('No sessions: previous arrow aria-disabled on this month', (await page.getByRole('button', { name: /^Previous month/ }).getAttribute('aria-disabled')) === 'true');
  await page.getByRole('button', { name: 'Show this week' }).click();
  check('Month view toggles off', (await page.locator('table.cal').count()) === 0 && (await page.locator('ol.strip').count()) === 1);

  // Home's Start opens the plans of this place: there is no plan-less session anywhere (Chief of Staff review).
  await page.getByRole('button', { name: 'Start session' }).click();
  await page.getByRole('heading', { name: 'Start a plan at Home' }).waitFor();
  const activeAfterHomeStart = await page.evaluate(async () => {
    const { db } = await import('/src/data/db.ts');
    return (await db.sessions.toArray()).filter((x) => x.status === 'active' && !x.deleted).length;
  });
  check('Home cannot start a plan-less session: Start shows the plans', activeAfterHomeStart === 0 && (await page.getByRole('button', { name: 'Start Starter plan', exact: true }).count()) === 1);
  await shot('01b-home-start-sheet');
  await page.getByRole('button', { name: 'Change place or edit plans' }).click();
  await page.getByRole('heading', { name: 'Train' }).waitFor();
  // Round 5: Train = "Where are you today?" + "My plans at <place>" only; every place has a Starter plan.
  await page.getByRole('heading', { name: 'My plans at Home' }).waitFor();
  check('Train shows only the place picker and My plans', (await page.getByText(/You can do here/).count()) === 0 && (await page.getByRole('heading', { name: 'Starter plan' }).count()) === 0 && (await page.getByRole('heading', { level: 2 }).count()) === 2);
  check('Home has a default, editable Starter plan', (await page.getByRole('button', { name: 'Start Starter plan', exact: true }).count()) === 1);
  check('No free session: no plain Start session on Train', (await page.getByRole('button', { name: 'Start session', exact: true }).count()) === 0);
  await shot('02-train-pre');

  // Settings: rest limit 15 s so the alarm test is quick
  await page.getByRole('button', { name: 'Settings' }).click();
  for (let i = 0; i < 5; i++) await page.getByRole('button', { name: 'Less Alarm when rest is longer than' }).click();
  await page.waitForTimeout(300);
  check('Rest limit set to 15 s', (await page.getByRole('textbox', { name: 'Alarm when rest is longer than', exact: true }).inputValue()) === '15');
  await shot('03-settings');

  // Start session, log push-ups
  await page.getByRole('button', { name: 'Train' }).click();
  await startPlan();
  await page.getByRole('button', { name: /^Push-up/ }).click();
  check('First push-up target shown', await page.getByText('First time: try 5').isVisible());
  for (let i = 0; i < 5; i++) await page.getByRole('button', { name: 'More Reps', exact: true }).click();
  await page.getByRole('button', { name: 'Log set + rest' }).click();
  await page.getByText('Resting').waitFor();
  check('Logging a set starts the rest timer', true);
  await shot('04-resting');
  await page.waitForTimeout(16000);
  check('Rest alarm state after limit', await page.getByText('Rest is over. Back to work!').isVisible());
  // "Back to work" floats: still on screen after scrolling to the bottom.
  await page.mouse.wheel(0, 3000);
  await page.waitForTimeout(400);
  const fab = await page.getByRole('button', { name: 'Back to work' }).boundingBox();
  check('Back to work FAB stays visible while resting', !!fab && fab.y > 0 && fab.y + fab.height <= 844);
  check('Rep exercise shows a big Start set while resting', await page.getByRole('button', { name: 'Start set', exact: true }).isVisible());
  await shot('05-rest-over');
  await page.getByRole('button', { name: 'Start set', exact: true }).click();
  await page.getByText('Set in progress').waitFor();
  check('Start set switches to working', await page.getByText('Working', { exact: true }).isVisible());

  // Second set beats the record -> PR
  check('Target is now record + 1 (11)', await page.getByText(/Beat 10 reps: one more rep → 11 reps/).isVisible());
  await page.getByRole('button', { name: 'Log set + rest' }).click();
  await page.getByText(/NEW RECORD/).waitFor({ timeout: 3000 });
  check('Beating the record shows NEW RECORD', true);
  await dismissRewards();
  await page.getByRole('button', { name: 'Back to work' }).click();

  // Cardio: run / walk / rest, stop, enter km
  await openSessionGroup('Cardio');
  await page.getByRole('button', { name: /Run \/ walk/ }).click();
  await page.getByRole('button', { name: 'Start run / walk' }).click();
  await page.waitForTimeout(1200);
  await page.getByRole('button', { name: 'Walk', exact: true }).click();
  await page.waitForTimeout(1200);
  await page.getByRole('button', { name: 'Rest', exact: true }).click();
  await page.waitForTimeout(1200);
  await shot('06-cardio');
  await page.getByRole('button', { name: 'Stop', exact: true }).click();
  await page.getByRole('heading', { name: 'How far did you go?' }).waitFor();
  await page.getByRole('button', { name: 'Save' }).click();
  await page.getByText(/Run \/ walk saved: 1 km/).waitFor();
  check('Cardio saved with km', true);

  // Finish -> summary -> chest
  await page.getByRole('button', { name: 'Finish session' }).click();
  await page.getByRole('button', { name: 'Finish', exact: true }).click();
  await page.getByRole('heading', { name: /Session complete/ }).waitFor();
  await dismissRewards();
  check('Summary shows XP', await page.getByText(/\+\d+ XP/).first().isVisible());
  await page.getByRole('button', { name: 'Open mystery chest' }).click();
  await dismissRewards();
  await shot('07-summary');
  await page.getByRole('button', { name: 'Done' }).click();

  // Week streak after the first finished session: today's disc is filled, "1/N this week".
  // N = 3, except in the very first week, which needs only the days left (Fri: 2, Sat: 1).
  await page.locator('.tabbar').getByRole('button', { name: 'Home' }).click();
  await page.getByTestId('week-streak').waitFor();
  const todayKey = await page.evaluate(async () => (await import('/src/core/rules.ts')).dayKey(Date.now()));
  const firstNeed = Math.min(3, 7 - new Date(`${todayKey}T00:00:00Z`).getUTCDay());
  check("Today's disc is marked after a session", (await page.locator(`ol.strip [data-day="${todayKey}"]`).getAttribute('class'))?.split(' ').includes('on') ?? false);
  const status1 = (await page.getByTestId('week-status').textContent()) ?? '';
  check(`"1/${firstNeed} this week" shows`, firstNeed === 1 ? status1.includes('Week counted') : status1.startsWith(`1/${firstNeed} this week`), status1);
  const startBox2 = await page.getByRole('button', { name: /^(Start|Continue) session$/ }).boundingBox();
  check('Start session still above the fold after a session', !!startBox2 && startBox2.y + startBox2.height <= tabTop, startBox2 ? `bottom y=${Math.round(startBox2.y + startBox2.height)}` : 'no box');
  await page.waitForTimeout(2500); // let toasts fade
  await page.getByTestId('week-streak').evaluate((el) => el.scrollIntoView({ block: 'center' }));
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${OUT}/home-week-compact.png` });
  await page.getByRole('button', { name: 'Show month' }).click();
  check('Month grid marks today', (await page.locator(`table.cal [data-day="${todayKey}"]`).getAttribute('class'))?.split(' ').includes('on') ?? false);
  check('Current week row shows its count', (await page.locator('table.cal tr.now [data-testid="week-cell"]').textContent())?.includes(`1/${firstNeed}`) ?? false);
  await page.getByTestId('week-streak').evaluate((el) => el.scrollIntoView({ block: 'center' }));
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${OUT}/home-week-month.png` });
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.reload();
  await page.getByTestId('week-streak').waitFor();
  check('Month view is remembered after reload', (await page.locator('table.cal').count()) === 1);
  await page.getByRole('button', { name: 'Show this week' }).click();

  // Settings: "A week counts at" stays in 1–7; an empty box saves nothing (review N1); limits keep focus (N3).
  await page.getByRole('button', { name: 'Settings' }).click();
  const weekBox = page.getByRole('textbox', { name: 'A week counts at', exact: true });
  const savedGoal = () => page.evaluate(async () => (await (await import('/src/data/db.ts')).db.profile.get('me'))?.settings.weekGoalDays ?? null);
  check('Week setting defaults to 3', (await weekBox.inputValue()) === '3');
  const fewer = page.getByRole('button', { name: 'Fewer days' });
  await fewer.click();
  await fewer.click();
  await page.waitForTimeout(200);
  await fewer.focus();
  await fewer.press('Enter'); // at the limit: a no-op, focus stays
  await page.waitForTimeout(200);
  check('Week setting stops at 1, button stays focusable', (await weekBox.inputValue()) === '1' && (await fewer.getAttribute('aria-disabled')) === 'true' && (await fewer.evaluate((el) => el === document.activeElement)));
  await weekBox.fill('9');
  await page.waitForTimeout(300);
  check('Typed 9 is clamped to 7', (await weekBox.inputValue()) === '7' && (await page.getByRole('button', { name: 'More days' }).getAttribute('aria-disabled')) === 'true');
  await weekBox.fill('');
  await page.waitForTimeout(300);
  check('Clearing the box saves nothing (stays 7)', (await savedGoal()) === 7, `saved=${await savedGoal()}`);
  await weekBox.fill('2');
  await page.waitForTimeout(300);
  await page.locator('.tabbar').getByRole('button', { name: 'Home' }).click();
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

  // Simulate yesterday's session to test the 2-day streak unlock (Boss R's example; now the curl-up).
  await page.evaluate(async () => {
    const { db } = await import('/src/data/db.ts');
    const t = Date.now() - 86400000;
    await db.sessions.put({ id: 'yday', startedAt: t, endedAt: t + 900000, locationId: null, status: 'done', activeSec: 700, restSec: 200, xpEarned: 0, prs: 0, live: null, updatedAt: Date.now() });
  });
  await page.getByRole('button', { name: 'Train' }).click();
  await startPlan();
  await page.getByRole('button', { name: /^Push-up/ }).click();
  await page.getByRole('button', { name: 'Log set + rest' }).click();
  // 12 push-ups unlock Plank by a record: the grand card shows at once, mid-session.
  await page.locator('.reward').waitFor({ timeout: 4000 });
  check('Mid-session unlock shows a full-screen card', (await page.locator('.reward-kicker').textContent()) === 'New exercise unlocked' && /See it and try it in your exercise inventory/.test(await page.locator('.reward').textContent()));
  await shot('08b-reward-mid-session');
  await dismissRewards();
  await page.getByRole('button', { name: 'Back to work' }).click();
  await page.getByRole('button', { name: 'Finish session' }).click();
  await page.getByRole('button', { name: 'Finish', exact: true }).click();
  await page.getByRole('heading', { name: /Session complete/ }).waitFor();
  // Squat is a starter since 2026-11-30; a 2-day streak now opens the curl-up (Boss R's example).
  check('2-day streak unlocks Curl-up (grand card)', await page.getByText('Curl-up').first().isVisible());
  await dismissRewards();
  await page.getByRole('button', { name: 'Open mystery chest' }).click();
  await dismissRewards();
  await shot('09-unlock');
  await page.getByRole('button', { name: 'Done' }).click();

  await shot('10-home-after');
  await page.getByRole('button', { name: 'Progress' }).click();
  await shot('11-progress');

  // Gym location shows equipment exercises once unlocked; Home does not.
  // Unlocks come from the data now: 14 finished sessions unlock the dumbbell curl.
  await page.evaluate(async () => {
    const { db } = await import('/src/data/db.ts');
    const t = Date.now() - 30 * 86400000;
    await db.sessions.bulkPut(Array.from({ length: 14 }, (_, i) => ({ id: `old${i}`, startedAt: t + i * 3600000, endedAt: t + i * 3600000 + 600000, locationId: null, status: 'done', activeSec: 500, restSec: 100, xpEarned: 10, prs: 0, live: null, updatedAt: Date.now() })));
  });
  await page.getByRole('button', { name: 'Train' }).click();
  // The picker lists only unlocked exercises the place's equipment allows.
  const pickerHas = async (place, exercise) => {
    await page.getByRole('radio', { name: place, exact: true }).first().click();
    await page.getByRole('button', { name: 'New plan', exact: true }).first().click();
    await page.getByRole('list', { name: 'Body parts' }).waitFor();
    await page.getByRole('searchbox', { name: 'Search exercises' }).fill(exercise);
    const has = (await page.getByRole('button', { name: `Add ${exercise}`, exact: true }).count()) > 0;
    await page.getByRole('button', { name: 'Close', exact: true }).click();
    return has;
  };
  const gymHasCurl = await pickerHas('Gym', 'Dumbbell curl');
  const homeHasCurl = await pickerHas('Home', 'Dumbbell curl');
  check('Saved locations load equipment (curl at Gym, not at Home)', gymHasCurl && !homeHasCurl, `gym=${gymHasCurl} home=${homeHasCurl}`);

  // New place: type a name, pick equipment from the library, add a custom item.
  await page.getByRole('button', { name: 'Settings' }).click();
  await page.getByRole('button', { name: 'New place', exact: true }).click();
  await page.getByPlaceholder(/Office gym/).fill('Office gym');
  await page.getByRole('button', { name: 'Dumbbells' }).click();
  await page.getByRole('searchbox', { name: 'Search equipment' }).fill('hip abductor');
  check('Search shows "not in the library yet"', await page.getByText('is not in the library yet').isVisible());
  await page.getByRole('button', { name: /^Add new equipment/ }).click();
  await page.getByRole('button', { name: 'Add + select' }).click();
  await page.waitForTimeout(300);
  check('Custom equipment added and selected', (await page.getByRole('button', { name: 'hip abductor', exact: true }).getAttribute('aria-pressed')) === 'true');
  await shot('12-place-editor');
  await page.getByRole('button', { name: 'Save place' }).click();
  await page.waitForTimeout(300);
  check('New place listed with its equipment', await page.getByText('Office gym').isVisible() && (await page.getByText(/2 items: Dumbbells, hip abductor/).count()) > 0);
  await page.getByRole('button', { name: 'Train' }).click();
  await page.getByRole('radio', { name: /Office gym/ }).click();
  await page.waitForTimeout(300);
  check('A new place gets its own Starter plan', (await page.getByRole('heading', { name: 'My plans at Office gym' }).count()) === 1 && (await page.getByRole('button', { name: 'Start Starter plan', exact: true }).count()) === 1);
  check('Training at the new place loads its equipment', await pickerHas('Office gym', 'Dumbbell curl'));
  await shot('13-train-new-place');

  // ---- Exercise plans per place (Boss R, 2026-11-18) ----
  await page.getByRole('radio', { name: 'Gym', exact: true }).first().click();
  await page.getByRole('button', { name: 'New plan', exact: true }).first().click();
  // Body-part index (spec 2026-11-30 §4.1): all 12 tiles; "Abs & core" fully visible above the Save bar without scrolling.
  const footTop = (await page.locator('.page-foot').boundingBox()).y;
  check('Picker index: 12 body-part tiles', (await page.getByRole('list', { name: 'Body parts' }).getByRole('button').count()) === 12);
  const absBox = await tile('Abs & core').boundingBox();
  check('New plan: "Abs & core" tile visible without scrolling (2 taps from Train)', !!absBox && absBox.y > 0 && absBox.y + absBox.height <= footTop, `tile bottom=${absBox && Math.round(absBox.y + absBox.height)} foot=${Math.round(footTop)}`);
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${OUT}/picker-grid.png` });
  await tile('Abs & core').click();
  await page.getByRole('heading', { name: 'Abs & core', level: 3 }).waitFor();
  const absRows = await page.locator('.picker .pick-row').evaluateAll((rs) => rs.map((r) => r.getAttribute('aria-label')));
  check('Abs & core: Standing knee raise then Dead bug (rank order), each with + Add', absRows.indexOf('Standing knee raise') === 0 && absRows.indexOf('Dead bug') === 1 && (await page.getByRole('button', { name: 'Add Dead bug' }).count()) === 1 && (await page.getByRole('button', { name: 'Add Standing knee raise' }).count()) === 1, absRows.join(','));
  check('Group view: Bodyweight and With equipment ladders with "Lv r/of"', (await page.getByRole('heading', { name: /^Bodyweight\s*Level \d+ of \d+$/, level: 4 }).count()) === 1 && (await page.getByRole('heading', { name: /^With equipment/, level: 4 }).count()) === 1, (await page.locator('.picker h4').allInnerTexts()).join(' | '));
  check('Focus moves to the group title on open', (await page.evaluate(() => document.activeElement?.id)) === 'bp-title');
  // Review S1: typing then clearing the search in a group view must keep focus in the search box (the title's
  // focus is a one-time event), so the next key lands and the phone keyboard stays open.
  const sbox = page.getByRole('searchbox', { name: 'Search exercises' });
  await sbox.click();
  await page.keyboard.type('d');
  await page.keyboard.press('Backspace');
  await page.getByRole('heading', { name: 'Abs & core', level: 3 }).waitFor();
  const focusKept = await page.evaluate(() => document.activeElement?.getAttribute('aria-label'));
  await page.keyboard.type('x');
  const nextKey = await sbox.inputValue();
  check('Search typed then cleared in a group: focus stays in the search box and the next key lands', focusKept === 'Search exercises' && nextKey === 'x', `focus=${focusKept} value=${nextKey}`);
  await sbox.fill('');
  await page.getByRole('heading', { name: 'Abs & core', level: 3 }).waitFor();
  const teaser = page.locator('li.locked').filter({ hasText: /Next surprise\. Needs / });
  check('Next surprise teaser: "Needs:", a bar and current/needed, not a button', (await teaser.count()) >= 1 && /Needs: [\s\S]+\d+\/\d+/.test(await teaser.first().innerText()) && (await teaser.first().locator('.bar').count()) === 1 && (await teaser.first().getByRole('button').count()) === 0);
  check('Safety line once at the end of the group view', (await page.locator('.picker').getByText('Pain? Stop and talk to a doctor.', { exact: true }).count()) === 1 && (await page.locator('.picker').getByText('Pain? Stop and talk to a doctor.', { exact: true }).isVisible()));
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${OUT}/picker-abs.png`, fullPage: true });
  // Every group: no locked exercise name anywhere in the group view (text or accessible names).
  const leaks = [...(await leakedNames(page.locator('.picker')))];
  await page.getByRole('button', { name: 'Back to body parts' }).click();
  for (const g of ['Chest', 'Back', 'Shoulders', 'Biceps', 'Triceps', 'Forearms & grip', 'Abs & core', 'Legs', 'Glutes', 'Calves', 'Cardio', 'Stretching & mobility']) {
    if (g === 'Abs & core') continue;
    await tile(g).click();
    await page.getByRole('heading', { name: g, level: 3 }).waitFor();
    leaks.push(...(await leakedNames(page.locator('.picker'))));
    await page.getByRole('button', { name: 'Back to body parts' }).click();
  }
  check('Surprise rule: no locked exercise name in any group view (12 groups)', leaks.length === 0, leaks.join(', '));
  check('Back returns focus to the tile you came from', (await page.evaluate(() => document.activeElement?.textContent ?? '')).startsWith('Stretching & mobility'));
  // + New plan = the row list: name, kit, description, Watch the steps, my last, beat target, + Add.
  await tile('Chest').click();
  const pushRow = page.getByRole('listitem', { name: 'Push-up', exact: true });
  check('Picker row: name, kit, description, Watch the steps, Last, Beat, + Add', /Bodyweight/.test(await pushRow.textContent()) && /Body straight/.test(await pushRow.textContent()) && (await pushRow.getByRole('button', { name: 'Watch the steps: Push-up' }).count()) === 1 && /Last .*Beat: /.test(await pushRow.textContent()) && (await pushRow.getByRole('button', { name: 'Add Push-up' }).count()) === 1);
  await shot('19-picker');
  await page.getByRole('button', { name: 'Back to body parts' }).click();
  // Filters: cardio tile, bodyweight vs equipment (tiles + group sections), search across groups.
  await tile('Cardio').click();
  const cardioOk = (await page.getByRole('button', { name: 'Add Run in place' }).count()) === 1 && (await page.getByRole('button', { name: 'Add Push-up' }).count()) === 0;
  await page.getByRole('button', { name: 'Back to body parts' }).click();
  await page.getByRole('radio', { name: 'Bodyweight', exact: true }).click();
  await tile('Biceps').click();
  const bwOk = (await page.getByRole('button', { name: 'Add Dumbbell curl' }).count()) === 0 && (await page.getByRole('heading', { name: /^With equipment/, level: 4 }).count()) === 0;
  await page.getByRole('button', { name: 'Back to body parts' }).click();
  await page.getByRole('radio', { name: 'Equipment', exact: true }).click();
  await tile('Biceps').click();
  const eqOk = (await page.getByRole('button', { name: 'Add Dumbbell curl' }).count()) === 1 && (await page.getByRole('heading', { name: /^Bodyweight/, level: 4 }).count()) === 0;
  await page.getByRole('button', { name: 'Back to body parts' }).click();
  await page.getByRole('radio', { name: 'Any', exact: true }).click();
  await page.getByRole('searchbox', { name: 'Search exercises' }).fill('abs');
  const absParts = await page.locator('.picker .pick-row .parts').allInnerTexts();
  const absSearchOk = absParts.length > 0 && absParts.every((t) => t.startsWith('Abs & core · '));
  await page.getByRole('searchbox', { name: 'Search exercises' }).fill('core');
  const coreOk = (await page.getByRole('button', { name: 'Add High knees' }).count()) === 0;
  await page.getByRole('searchbox', { name: 'Search exercises' }).fill('push up');
  const searchOk = (await page.getByRole('button', { name: 'Add Push-up' }).count()) === 1 && (await page.getByRole('button', { name: 'Add Run in place' }).count()) === 0;
  check('Picker filters: cardio tile, bodyweight, equipment, search ("abs" only Abs & core, "core" no High knees)', cardioOk && bwOk && eqOk && searchOk && absSearchOk && coreOk, `cardio=${cardioOk} bw=${bwOk} eq=${eqOk} search=${searchOk} abs=${absSearchOk} core=${coreOk}`);
  await page.getByRole('button', { name: 'Add Push-up' }).click();
  await page.getByText('How to beat it', { exact: true }).waitFor();
  check('+ Add opens the config sheet: sets, target, how to beat', (await page.getByRole('textbox', { name: 'Sets', exact: true }).count()) === 1 && (await page.getByRole('textbox', { name: 'Reps', exact: true }).count()) === 1);
  check('Config sheet header: "Chest · Bodyweight"', (await page.locator('.sheet').getByText('Chest · Bodyweight', { exact: true }).count()) === 1);
  await page.getByRole('button', { name: 'More Sets' }).click();
  await shot('19b-config-sheet');
  await page.getByRole('button', { name: 'Add to plan', exact: true }).click();
  check('Back in the list with the search kept; the row shows Added', (await page.getByRole('searchbox', { name: 'Search exercises' }).inputValue()) === 'push up' && (await pushRow.getByText('Added', { exact: true }).count()) === 1 && (await page.getByRole('status').filter({ hasText: 'Push-up added' }).count()) === 1);
  for (const n of ['Dumbbell curl', 'Run in place']) {
    await page.getByRole('searchbox', { name: 'Search exercises' }).fill(n);
    await page.getByRole('button', { name: `Add ${n}`, exact: true }).click();
    await page.getByRole('button', { name: 'Add to plan', exact: true }).click();
  }
  await page.getByRole('searchbox', { name: 'Search exercises' }).fill('');
  check('Plan summary bar names the groups', (await page.getByRole('button', { name: /^3 added · Chest, Biceps \+1/ }).count()) === 1, await page.locator('.summary-bar').innerText());
  await page.getByPlaceholder('e.g. Push day').fill('Gym A');
  await page.getByRole('button', { name: 'Description', exact: true }).click();
  await page.getByPlaceholder(/Chest and arms/).fill('Quick full body');
  // "In this plan" is a summary bar; Review opens the reorder / remove list.
  await page.getByRole('button', { name: /3 added/ }).click();
  await page.getByRole('button', { name: 'Move Run in place up' }).click();
  check('Plan item keeps its sets from the sheet (4 sets)', /4 sets/.test(await page.getByRole('listitem', { name: 'Plan exercise 1: Push-up' }).textContent()));
  await shot('20-plan-editor');
  await page.getByRole('button', { name: /^Save plan/ }).click();
  await page.getByRole('region', { name: 'Plan Gym A' }).waitFor();
  const order = await page.getByRole('region', { name: 'Plan Gym A' }).locator('.plan-ex b').allTextContents();
  check('Plan saved with its exercises in the chosen order', order.join(',') === 'Push-up,Run in place,Dumbbell curl', order.join(','));
  await shot('21-plan-detail');
  await page.getByRole('button', { name: 'Duplicate', exact: true }).click();
  await page.getByRole('heading', { name: 'Edit plan' }).waitFor();
  check('Duplicate opens the copy to rename', (await page.getByPlaceholder('e.g. Push day').inputValue()) === 'Gym A (copy)');
  await page.getByPlaceholder('e.g. Push day').fill('Gym B');
  await page.getByRole('button', { name: /^Save plan/ }).click();
  await page.waitForTimeout(300);
  await page.getByRole('button', { name: 'Delete', exact: true }).click();
  await page.getByRole('button', { name: 'Delete', exact: true }).last().click();
  await page.waitForTimeout(300);
  check('Duplicate made, then deleted; the original stays', (await page.getByRole('button', { name: /^Gym B, / }).count()) === 0 && (await page.getByRole('button', { name: /^Gym A, / }).count()) === 1);
  // Import from Gym into Home: a copy. Edit the copy; the Gym original keeps 3 exercises.
  await page.getByRole('radio', { name: 'Home', exact: true }).first().click();
  await page.getByRole('button', { name: 'Import a plan from another place' }).click();
  await page.getByRole('radiogroup', { name: 'Import from place' }).getByRole('radio', { name: 'Gym', exact: true }).click();
  await page.getByRole('button', { name: 'Import Gym A' }).click();
  await page.getByRole('region', { name: 'Plan Gym A' }).waitFor();
  // Editing is obvious on the open plan: "Edit plan".
  await page.getByRole('button', { name: 'Edit plan', exact: true }).click();
  await page.getByRole('button', { name: /3 added/ }).click();
  await page.getByRole('button', { name: 'Remove Dumbbell curl' }).click();
  await shot('21b-plan-edit');
  // Code review round 5: a confirm opened from the editor must be on top and tappable.
  await page.getByRole('button', { name: 'Close', exact: true }).click();
  const leave = page.getByRole('button', { name: 'Leave', exact: true });
  await leave.waitFor();
  const onTop = await leave.evaluate((el) => {
    const r = el.getBoundingClientRect();
    const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    return !!hit && (hit === el || el.contains(hit));
  });
  check('"Leave without saving?" shows on top of the plan editor and can be tapped', onTop);
  await page.getByRole('button', { name: 'Cancel', exact: true }).click();
  await page.getByRole('button', { name: /^Save plan/ }).click();
  await page.waitForTimeout(300);
  const counts = await page.evaluate(async () => {
    const { db } = await import('/src/data/db.ts');
    return (await db.plans.toArray()).filter((p) => !p.deleted && p.name === 'Gym A').map((p) => `${p.locationId}:${p.items.length}`).sort().join(',');
  });
  check('Imported plan is a copy (Home edited, Gym original unchanged)', counts === 'gym:3,home:2', counts);

  // Start the plan at Gym: only its exercises, plus "More exercises by body part".
  await page.getByRole('radio', { name: 'Gym', exact: true }).first().click();
  await page.getByRole('button', { name: 'Start Gym A', exact: true }).click();
  await page.getByRole('heading', { name: 'Gym A', level: 1 }).waitFor();
  const onlyPlan = (await page.getByRole('button', { name: /Bodyweight squat/ }).count()) === 0;
  await openSessionGroup('Legs');
  check('A plan shows only its exercises; "More exercises by body part" -> Legs has Bodyweight squat', onlyPlan && (await page.getByRole('button', { name: /^Bodyweight squat/ }).count()) === 1);
  await page.getByRole('button', { name: 'Hide more exercises' }).click();

  // Timer: 3-2-1-GO, big clock, big Stop; Stop fills the time and starts the rest.
  await page.getByRole('button', { name: /Run in place/ }).first().click();
  await page.getByRole('button', { name: 'Start timer', exact: true }).click();
  await page.getByText('Get ready').waitFor();
  await shot('22-timer-countdown');
  await page.waitForTimeout(4200);
  check('Timer: big clock running, session switched to working', await page.locator('.timer-clock').isVisible() && (await page.evaluate(async () => {
    const { db } = await import('/src/data/db.ts');
    return (await db.sessions.toArray()).find((x) => x.status === 'active')?.live?.mode;
  })) === 'exercise');
  await shot('23-timer-running');
  await page.getByRole('button', { name: 'Stop the timer' }).click();
  await page.getByText('Resting').waitFor();
  const filled = await page.getByRole('textbox', { name: 'Time', exact: true }).inputValue();
  check('Stop fills the seconds and switches to resting', Number(filled) >= 1, `time=${filled}`);
  // 95 s of running in place unlocks High knees by a record: add it to this plan from the card.
  await page.getByRole('textbox', { name: 'Time', exact: true }).fill('95');
  await page.getByRole('button', { name: 'Log set + rest' }).click();
  await page.locator('.reward').waitFor({ timeout: 4000 });
  for (let i = 0; i < 6 && !(await page.getByRole('button', { name: /Add to plan "Gym A"/ }).isVisible()); i++) await page.getByRole('button', { name: /^Continue/ }).click();
  await shot('24-reward-add-to-plan');
  await page.getByRole('button', { name: /Add to plan "Gym A"/ }).click();
  await page.getByRole('button', { name: /Added to "Gym A"/ }).waitFor();
  await dismissRewards();
  check('New exercise added to the running plan from its unlock card', (await page.getByRole('button', { name: /High knees/ }).count()) === 1);

  // Log an abs set from "More exercises by body part" (spec 2026-11-30 §5, done-when 5): 2 taps to see abs.
  await openSessionGroup('Abs & core');
  const more = page.getByRole('region', { name: 'More exercises by body part' });
  check('Session: Abs & core shows Dead bug and Standing knee raise as cards', (await more.getByRole('button', { name: /^Dead bug/ }).count()) === 1 && (await more.getByRole('button', { name: /^Standing knee raise/ }).count()) === 1);
  const sessionLeaks = await leakedNames(more);
  check('Surprise rule in the session group view', sessionLeaks.length === 0, sessionLeaks.join(', '));
  await more.getByRole('button', { name: /^Dead bug/ }).click();
  check('Open card shows the safety line under the cue', await more.locator('.ex-card.open').getByText('Pain? Stop and talk to a doctor.', { exact: true }).isVisible());
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${OUT}/session-more-by-body-part.png`, fullPage: true });
  // Review nit 5: numbers typed but not logged survive Back to the grid and re-opening the group.
  await more.locator('.ex-card.open input[aria-label="Reps"]').fill('17');
  await page.getByRole('button', { name: 'Back to body parts' }).click();
  await tile('Abs & core').click();
  await page.getByRole('heading', { name: 'Abs & core', level: 3 }).waitFor();
  if (!(await more.locator('.ex-card.open').count())) await more.getByRole('button', { name: /^Dead bug/ }).click();
  const keptReps = await more.locator('.ex-card.open input[aria-label="Reps"]').inputValue();
  check('Session: typed-but-unlogged reps kept after Back and re-opening the group', keptReps === '17', `reps=${keptReps}`);
  await more.getByRole('button', { name: 'Log set + rest' }).click();
  await page.getByText(/^(Set logged|🏆)/).first().waitFor();
  await dismissRewards();
  const deadBugSets = await page.evaluate(async () => {
    const { db } = await import('/src/data/db.ts');
    const s = (await db.sessions.toArray()).find((x) => x.status === 'active');
    return (await db.sets.toArray()).filter((x) => x.sessionId === s?.id && x.exerciseId === 'dead_bug' && !x.deleted).length;
  });
  check('Logged a Dead bug set from the body-part view; rest started', deadBugSets === 1 && (await page.getByText('Resting').isVisible()), `sets=${deadBugSets}`);
  await page.getByRole('button', { name: 'Hide more exercises' }).click();

  // History: tap it, see days with the best set, records marked, and a trend chart.
  // (One earlier day of push-ups, so there are 2 days to chart.)
  await page.evaluate(async () => {
    const { db } = await import('/src/data/db.ts');
    const t = Date.now() - 3 * 86400000;
    await db.sets.bulkPut([{ id: 'h1', sessionId: 'old0', exerciseId: 'push_up', at: t, reps: 6, isPR: false, updatedAt: Date.now() }, { id: 'h2', sessionId: 'old0', exerciseId: 'push_up', at: t + 60000, reps: 8, isPR: false, updatedAt: Date.now() }]);
  });
  await page.getByRole('button', { name: /Push-up/ }).first().click();
  await page.getByRole('button', { name: 'History', exact: true }).click();
  const hist = page.getByRole('list', { name: 'Push-up by day' });
  await hist.waitFor();
  check('History lists days with the best set and records marked', (await hist.getByRole('listitem').count()) >= 2 && (await hist.getByText('Record', { exact: true }).count()) >= 1 && (await hist.getByText('8 reps').count()) === 1 && (await page.getByRole('img', { name: /Trend in reps/ }).count()) === 1);
  await shot('25-history');
  await page.getByRole('button', { name: 'Close', exact: true }).click();
  await page.mouse.wheel(0, 5000);
  await page.waitForTimeout(300);
  await page.getByRole('button', { name: 'Finish session' }).click();
  await page.getByRole('button', { name: 'Finish', exact: true }).click();
  await page.getByRole('heading', { name: /Session complete/ }).waitFor();
  await dismissRewards();
  await page.getByRole('button', { name: 'Open mystery chest' }).click();
  await dismissRewards();
  await page.getByRole('button', { name: 'Done' }).click();
  check('Home lists exercises done with Last and Best', (await page.getByRole('region', { name: "Exercises you've done" }).getByText(/Last .* · Best /).count()) >= 2);
  await shot('26-home-done');

  // Reload keeps data (local database)
  await page.reload();
  await page.getByRole('button', { name: 'Progress' }).click();
  check('Data survives reload', await page.getByRole('heading', { name: 'History' }).isVisible());

  // Surprises: locked moves are hidden; only a count and a nameless hint show.
  check('Locked exercises are hidden (no Muscle-up on Progress)', (await page.getByText('Muscle-up').count()) === 0 && (await page.getByText(/surprises waiting/).count()) > 0);
  await shot('14-progress-surprises');

  // How to do it: real start/finish photos + avatar + YouTube search.
  await page.getByRole('button', { name: 'How to do Push-up' }).click();
  await page.getByRole('img', { name: 'Push-up, finish position' }).waitFor();
  const ok = await page.getByRole('img', { name: 'Push-up, start position' }).evaluate((img) => img.complete && img.naturalWidth > 0);
  check('Exercise demo shows real photos and a YouTube link', ok && (await page.getByRole('link', { name: /Watch on YouTube/ }).count()) === 1);
  await shot('14b-demo');
  await page.getByRole('button', { name: 'Got it' }).click();

  // Measures: push-up measured by reps + time.
  await page.getByRole('button', { name: 'How Push-up is measured' }).click();
  await page.getByRole('radio', { name: 'Same ___, beat ___' }).click();
  await shot('15a-how-to-beat');
  check('"How to beat it" offers same weight / same distance', (await page.getByRole('radio', { name: 'Same weight' }).count()) === 1 && (await page.getByRole('radio', { name: 'Faster time' }).count()) === 1);
  await page.getByRole('radio', { name: 'Beat any number' }).click();
  await page.getByRole('button', { name: /^Time/ }).click();
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await page.getByRole('button', { name: 'Change', exact: true }).click();
  // Changing measures re-checks records: wait for the label instead of a fixed 300 ms (flaky with more data).
  await page.getByRole('button', { name: 'How Push-up is measured' }).filter({ hasText: 'Reps + Time' }).waitFor({ timeout: 5000 }).catch(() => {});
  check('Push-up can be measured by reps + time', (await page.getByRole('button', { name: 'How Push-up is measured' }).textContent()).includes('Reps + Time'));

  // Edit a set from History, with "are you sure?"
  await page.getByRole('button', { name: 'Edit Push-up set' }).first().click();
  await page.getByRole('heading', { name: /Edit set · Push-up/ }).waitFor();
  await page.getByRole('button', { name: 'More Reps', exact: true }).click();
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  check('Edit asks "Save this correction?"', await page.getByRole('heading', { name: 'Save this correction?' }).isVisible());
  await page.getByRole('button', { name: 'Save', exact: true }).last().click();
  await page.waitForTimeout(300);
  await shot('15-edited');

  // Delete a session, with confirm
  await page.getByRole('button', { name: 'Edit session' }).first().click();
  await page.getByRole('button', { name: 'Delete', exact: true }).click();
  check('Delete asks first', await page.getByRole('heading', { name: 'Delete this session?' }).isVisible());
  await page.getByRole('button', { name: 'Delete', exact: true }).last().click();
  await page.waitForTimeout(300);

  // Goals + avatar style
  await page.getByRole('button', { name: 'Settings' }).click();
  await page.getByRole('button', { name: /Lose weight/ }).first().click();
  await page.getByRole('button', { name: 'Core', exact: true }).first().click();
  await page.getByRole('button', { name: 'Save goals' }).first().click();
  await page.waitForTimeout(300);
  check('Goals saved', await page.getByRole('button', { name: /Lose weight/ }).first().getAttribute('aria-pressed') === 'true');
  await page.getByRole('radio', { name: /Neon line/ }).click();
  await page.waitForTimeout(400);
  check('Three avatar styles, one picked', (await page.getByRole('radio', { name: /Athlete|Neon line|Buddy/ }).count()) === 3 && (await page.getByRole('radio', { name: /Neon line/ }).getAttribute('aria-checked')) === 'true');
  await page.getByRole('radiogroup', { name: 'Gender' }).getByRole('radio', { name: 'Female' }).click();
  await page.waitForTimeout(300);
  check('Gender Female saved in the profile', (await page.evaluate(async () => {
    const { db } = await import('/src/data/db.ts');
    return (await db.profile.get('me')).gender;
  })) === 'female');
  await shot('16-settings-goals-style');

  // Progress photo with stats, saved to the on-phone timeline.
  await page.getByRole('button', { name: 'Body' }).click();
  const chooser = page.waitForEvent('filechooser');
  await page.getByRole('button', { name: /Choose photo/ }).click();
  await (await chooser).setFiles('tests/e2e/fixtures/photo.jpg');
  await page.getByRole('img', { name: 'Preview with your stats' }).waitFor({ timeout: 10000 });
  await page.getByRole('radio', { name: 'Glass card' }).click();
  await page.waitForTimeout(500);
  await shot('17-photo-composer');
  const dl = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await dl;
  await page.getByRole('button', { name: 'Close', exact: true }).click();
  check('Photo saved to the timeline', (await page.getByRole('button', { name: /Photo from/ }).count()) === 1);
  check('Photo row keeps the "I did" lines', (await page.evaluate(async () => {
    const { db } = await import('/src/data/db.ts');
    return (await db.photos.toArray())[0]?.did?.lines?.length ?? 0;
  })) >= 1);
  await shot('18-body-photos');

  // Delete test data (two questions), then Home is back to a fresh start.
  await page.getByRole('button', { name: 'Settings' }).click();
  await page.getByRole('button', { name: 'Delete test data' }).click();
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('button', { name: 'Delete everything' }).click();
  await page.waitForTimeout(400);
  await page.locator('.tabbar').getByRole('button', { name: 'Home' }).click();
  await page.waitForTimeout(600);
  check('Reset: back to level 1 and the 49 starters', await page.getByRole('heading', { name: 'Level 1', exact: true }).isVisible() && (await page.getByText(/^49 exercises unlocked/).count()) === 1);
} catch (e) {
  check('Flow ran to the end', false, String(e).split('\n').slice(0, 14).join(' / '));
  await shot('99-failure');
} finally {
  check('No page errors', errors.length === 0, errors.slice(0, 3).join(' | '));
  console.log('Reward cards seen: ' + rewardsSeen.join(' | '));
  await browser.close();
  stopServer();
}
const failed = results.filter((r) => !r.ok).length;
console.log(`\n${results.length - failed}/${results.length} checks passed`);
process.exit(failed ? 1 : 0);

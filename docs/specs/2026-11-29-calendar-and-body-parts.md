# Build spec: week streak calendar, body-part groups, week setting

- Date: 2026-11-29 · Author: ux-designer · For: frontend-dev (and backend-dev for the core parts)
- Decisions this rests on: `team/DECISIONS.md` rows dated 2026-11-29 (Renz).
- Measured on the current app at 390×844 (Playwright, scratchpad script):
  Home "Start session" button = y 330–383. Tab bar top = y 780. Today card ends at y 398.
  Train "Start session" sits **after** the exercise list. With 24 moves it would fall far below the fold. This spec fixes that (2.6).

Words used here:
- **Workout day**: a calendar day (phone time zone, GMT+8 for Renz; same `dayKey()` as the day streak) with at least one finished session (`status === 'done'`, not deleted).
- **Week**: Sunday to Saturday.
- **Target (T)**: the setting "A week counts at T days" (1–7, default 3).
- **Counted week**: a week with T or more workout days.

---

## 1. Week streak on Home

### 1.1 Where it goes
New card `WeekStreakCard`, placed **directly under the "Today's goal" card**, above the weigh-in banner.
New Home order: header → avatar → Today (with Start session) → **Week streak** → weigh-in banner → surprise challenge → Next unlocks → Last 7 days.

Fold check: the card starts at about y 410, under the Start session button (bottom y 383). The button does not move. **[Checked by measuring; the new card itself is Not checked until built.]**

Keep the day-streak badge in the header. Change its accessible name only:
`aria-label="Day streak: {n} day(s)"` (today it has `title="Current streak"`, which screen readers may skip).

### 1.2 Two views: compact (default) and month
The card starts **compact**, which shows this week only. A full-width button switches to the **month** view. The choice is remembered per device in `localStorage` key `maxfit.home.calendarView` (`'week' | 'month'`). Wrap every read and write in try/catch, and fall back to `'week'`.

**Compact view (about 270 px tall):**

```
┌──────────────────────────────────────────┐
│ Week streak                 Best 5 weeks │  h2 left · small muted right
│ 2  weeks in a row                        │  "2" = 36px/800 weight, --text
│ S    M    T    W    T    F    S          │  tiny muted labels, aria-hidden
│ (●)  (●)  ( )  [◯]  ( )  ( )  ( )        │  WeekStrip: 7 day discs
│ 2/3 this week — 1 more day               │  status line (see 1.5)
│ [        Show month ▾        ]           │  .btn.ghost, full width, 44px
└──────────────────────────────────────────┘
```

**Month view:** the strip is replaced by `MonthGrid` (1.3). The button text becomes "Show this week ▴". The big number, the "Best" line and the status line stay.

No open/close animation **[Design choice]**: it is a layout swap. Nothing to cut for reduced motion.

### 1.3 Month grid: layout and sizes
Usable width inside the card at 390 px: 390 − 32 (page) − 28 (card padding) − 2 (border) = **328 px**.

- Columns: 7 day columns × **40 px** + 1 week-status column × **48 px** = 328 px.
- Header row: `‹` button (44×44) · month name centered, h3 ("November 2026") · `›` button (44×44).
- Weekday row: `S M T W T F S` (13 px, `--muted`), plus an empty header cell over the status column.
- Day rows: 4–6 per month, **40 px tall** each. Every row is a full Sun–Sat week, including days from the next or previous month. Those days show, and they count toward that row's status.
- Day cells **cannot be tapped** (display only), so the 44 px rule does not apply to them. Only the two arrows and the toggle button can be tapped, and they are 44 px or more.

**Day cell (34 px circle, centered in its 40 px column):**

| State | Look | Text inside |
|---|---|---|
| Workout day (this month) | filled `--accent` circle | day number, `#1a0d00`, 700 weight (contrast 7.31:1) |
| No workout (this month, past or today) | no fill | day number, `--text` |
| Future day | no fill | day number, `--muted` |
| Day of next/previous month, no workout | no fill | day number, `--muted` |
| Day of next/previous month, workout | **2 px `--accent` ring**, no fill | day number, `--text` |
| Today (any of the above) | plus a 2 px `--text` ring with `outline-offset: 2px` | same |

Why a ring and not a faded fill for other months: a 35 % orange tint is only 1.84:1 against the card, which fails the 3:1 rule for shapes. The ring is 6.18:1. Filled and empty circles differ in **shape**, not just colour, so colour is never the only signal.

**Current week row:** `--bg2` rounded background behind the row (decoration only). The status cell and screen-reader text carry the meaning.

**Week-status cell (right column, 13 px, tabular numbers, right-aligned):**

| Week state | Shows | Colour |
|---|---|---|
| Counted (past or current) | `✓ 3/3` (days capped at T; real count goes in the screen-reader text) | `--good` (7.07:1), 700 weight |
| Current week, not yet counted | `2/3` | `--accent` (6.18:1) |
| Past week, missed, after the first-ever workout | `1/3` (also `0/3`) | `--muted`. **No red, no ✕** (Rule: no shaming) |
| Week ends before the first-ever workout | empty | — |
| Future week | empty | — |

**Month arrows:**
- `‹` `aria-label="Previous month, October 2026"`. Disabled (`disabled`, opacity .45) on the month of the first-ever workout. If there are no sessions, it is disabled on the current month.
- `›` `aria-label="Next month, December 2026"`. Disabled on the current month (no future months).
- If the month shown is not the current month, show a small text button "Back to this month" (44 px tall, `.btn.ghost`) under the grid.

### 1.4 Week strip (compact view)
- 7 columns over 328 px (about 46 px each). Circles are **40 px** here. Same day-cell states as 1.3, with no other-month case.
- Weekday letters above, `aria-hidden`.

### 1.5 Copy for every state
`T` = target, `D` = workout days this week, `L` = days left this week **including today**, `best` = best week streak.
Plurals: "1 week" / "2 weeks", "1 more day" / "2 more days".

**Big number line:** `{current}` + ` week(s) in a row`.
**Best (top right):** `Best {best} week(s)`. If best is 0, hide it.

**Status line, under the strip or grid (one line; wraps to two at most):**

| State | Rule | Copy |
|---|---|---|
| First day, no sessions ever | 0 sessions | `Train {T} days this week to start your week streak.` |
| In progress, still possible | D < T and T − D ≤ L | `{D}/{T} this week — {T−D} more day(s)` |
| …and trained today | same, plus a workout today | add ` · Today done ✓` |
| Not possible any more this week | D < T and T − D > L | `{D}/{T} this week. Every workout still builds the habit. New week starts Sunday.` |
| Week counted | D = T | `{D}/{T} this week ✓ Week counted!` |
| Week counted, extra days | D > T | `{D} days this week ✓ Week counted! Extra days are a bonus.` |

**Streak broken** (current = 0 and best > 0): add a line under the big number, `--muted`, small:
`Fresh start. Your best is still {best} week(s).`
Do not use "lost", "broken", "failed", red, or ✕ anywhere in this card.

**Sunday (new week, 0 days):** the streak from past weeks still shows, because the current week does not break it while it is in progress. Status: `0/3 this week — 3 more days`.

### 1.6 Streak rules (pure function in `src/core/`, unit-tested in TZ=Asia/Manila)
- `weekStart(dayKey)` = the Sunday on or before that day.
- **Current week streak** = the number of counted weeks in a row, counting back from the **last full week**. If the current week is already counted, add 1. A current week that is not yet counted adds nothing and breaks nothing.
- **Best week streak** = the longest run of counted weeks, including the current week if it is counted.
- Everything is **derived from sessions** (like XP), so two devices always agree, and nothing new is stored except the setting.
- Changing T re-checks **all** past weeks. **[My suggestion]. See Question 1.**
- Week streak is **display only**. It does not feed XP, unlocks or chests. If it ever does, run `npm run balance` (Rule 8).

### 1.7 Screen reader
- `<section aria-labelledby="ws-title">` with `<h2 id="ws-title">Week streak</h2>`.
- Big number: `<p><b>2</b> weeks in a row</p>` reads naturally. No extra label.
- Week strip: `<ol aria-label="This week, Sunday to Saturday">`. Each `<li>` holds the visible letter (`aria-hidden`) plus `.sr-only` text, for example `Sunday 23 November: workout`, `Wednesday 26 November, today: no workout yet`, `Friday 28 November: no workout`.
- Month grid: a real `<table>` (not ARIA grid; nothing in it is interactive).
  - `<caption class="sr-only">November 2026. Week streak 2 weeks. A week counts at 3 workout days.</caption>`
  - `<th scope="col"><abbr title="Sunday">S</abbr></th>` … plus `<th scope="col"><span class="sr-only">Week</span></th>`.
  - Day cell: the number plus `.sr-only` text `, workout` / `, today` / `, October`.
  - Status cell: visible `✓ 3/3` is `aria-hidden`; `.sr-only` text says `4 workout days, week counted` / `2 of 3 days so far` / `1 of 3 days` / nothing.
- Toggle button: `aria-expanded={view==='month'}` and `aria-controls` pointing at the grid container.
- Add a `.sr-only` utility to `styles.css` (it does not exist yet):
  `position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0;`

---

## 2. Train screen grouped by body part

### 2.1 Options considered
| Option | Good | Bad |
|---|---|---|
| A. Horizontal scroll chips, one group at a time | Short list | Hidden chips are hard to find; one-handed sideways scrolling; hides the other 11 groups |
| B. Wrapped filter chips + list | All groups visible | 12 chips take about 4 rows (about 200 px) before any exercise; two controls for one job |
| **C. Collapsible sections (accordion), all closed by default** | All 12 body parts visible as a short index (about 56 px each); one tap opens a group; several can be open | About 670 px tall when all are closed |

**Picked: C [Design choice].** Seeing all 12 body parts at once tells Renz "every body part is trainable from day 1" (his decision). It is one tap with no hidden state, and it works the same before and during a session.

### 2.2 PreSession layout (top to bottom)
1. `h1` Train
2. "Where are you today?" card (no change)
3. **Starter plan** card (no change; it stays on top while it exists)
4. **"You can do here ({n})"** card → `BodyPartList` (2.3)
5. **Start session** → now in a **sticky dock** (2.6)

Under the card heading add one small muted line: `Tap a body part to see its moves.`
At the right of the heading: a text button `Open all` / `Close all` (`.btn.ghost`, min 44 px tall).

### 2.3 Body-part section header (the button that opens or closes a group)
Fixed order (Renz's list): Chest, Back, Shoulders, Biceps, Triceps, Forearms & grip, Abs & core, Legs, Glutes, Calves, Cardio, Stretching & mobility. No group icons **[Design choice]**: body-part emoji are unclear.

```
┌──────────────────────────────────────────┐
│ Chest                          3 open  › │  16px/700 · badge · chevron
│ Next: Push-up · 9/15                     │  13px muted
└──────────────────────────────────────────┘
```
- The whole row is one `<button>`, full width, **min-height 56 px**, inside an `<h3>`. Rows are separated by a 1 px `--line` divider.
- `aria-expanded`, `aria-controls="bp-{id}"`. The chevron is `aria-hidden` and turns 90° (transition 150 ms; the global reduced-motion rule already removes it).
- Accessible name (from the visible text): "Chest, 3 open, Next: Push-up, 9 of 15". Put `.sr-only` " of " in place of "/" for the screen reader.
- Second line, by state:
  - next locked move fits this place → `Next: {name} · {current}/{needed}`
  - every move for this group that fits here is open → `All moves here are open`
  - no move in this group is open here → header text in `--muted`, badge `0 open`, second line `Nothing here yet · needs {equipment name}` (the equipment of the easiest locked move in the group)
- Open/close state is remembered per device: `localStorage` key `maxfit.train.openGroups` (array of ids). Use try/catch and default to all closed.

### 2.4 Inside an open group
Open exercises, sorted by `rank` (easiest first), then **one** locked teaser row.

**Open exercise row (PreSession; display only, as now):**
```
💪 Knee push-up                        Best 9
   ●●○○○○○  Lv 2/7
```
- Line 1: metric icon (existing `ICONS`) + name (16 px) · right: `Best {fmtRecord}` (small muted, tabular numbers) or a `New` badge (`.badge.new`) if there is no record.
- Line 2: `RankDots` + text `Lv {rank}/{of}` (11 px `--muted`). **The text carries the meaning; the dots are `aria-hidden`.**
- Rank dots: `of` dots, 6 px each, 3 px gap. Filled `--accent2` up to `rank`, empty `--line`. Secret moves show a `Secret` badge (`.badge`) instead of dots and rank. They do not count in `of`.
- `of` = the number of non-secret moves in that body part **in the whole library** (not just this place), so a move's rank never changes when you change places.
- Screen-reader text for line 2: `Level 2 of 7`.

**Locked teaser row (one per group, the lowest-rank locked move that fits this place):**
```
🔒 Push-up                     Lv 3/7
   Needs: Knee push-up 15 reps
   [██████░░░░]  9/15
```
- Text says "🔒" and "Needs:"; this is not shown by opacity alone. Name in `--muted` (6.26:1). Bar = existing `Bar`.
- Hint format **[Design choice]**: `Needs: {source} {value}{unit}`. This avoids broken plurals ("15 dipss") that the brief's example style ("15 knee push-ups → unlocks Push-up") would need for every name. The locked name is already the row title, so "unlocks" is not repeated.
  - record → `Knee push-up 15 reps` / `Plank 45 s` / `Goblet squat 12 kg` / `Run 2 km`
  - sessions → `6 sessions` · streak → `2 days in a row` · level → `level 5` · minutes → `300 min in total`
  - `all` → parts joined with ` + ` (`Knee push-up 15 reps + 6 sessions`)
  - `any` → joined with ` or `
  - Bar and `current/needed` = existing `ruleProgress()` (weakest part for `all`, closest for `any`).
- If no locked move fits this place, show no teaser.
- Screen reader: `Locked: Push-up, level 3 of 7. Needs Knee push-up 15 reps. 9 of 15.`

### 2.5 Active session
Order:
1. Clock header + mode card (no change)
2. **"This session"** (`h2`): `ExerciseCard`s for starter-plan moves **plus any move with 1 or more sets logged in this session**, in plan order and then in the order of the first set. This keeps the move you are repeating between sets at the top, so there is no hunting mid-set.
   On these cards, add `{Body part} · Lv {rank}/{of}` under the name (they are outside their group).
3. **"More exercises"** (`h2`): the same `BodyPartList`, with `ExerciseCard` (closed) as rows and the locked teaser at the end. Moves already in "This session" are **left out** here, so there are never two input cards for one move. Header counts are for what is left.
   When a set is logged from a card in this list, that move moves up to "This session" on the next render. Keep `open` (the expanded card id) so the card stays open after the move.
4. Discard / Finish row (no change).

Cardio in progress: the list is already hidden (no change).

### 2.6 Sticky Start session dock (PreSession only)
- Wrapper `.dock`: `position: sticky; bottom: calc(var(--tabbar) + env(safe-area-inset-bottom) + 8px); z-index: 10;`
  with a background fade `linear-gradient(to top, var(--bg) 70%, transparent)` and padding-top 12 px.
- It contains the existing `btn primary big` "Start session" (min 56 px tall, full width), always in thumb reach above the tab bar.

### 2.7 States on Train
| State | What shows |
|---|---|
| First day at Home (bodyweight only) | 12 groups, each "2 open" (2 bodyweight starters per group, per decision). All closed. Starter plan on top. |
| Gym with equipment | Same groups with bigger counts |
| Group with nothing open here | 2.3 "Nothing here yet · needs …" |
| Everything open in a group | No teaser; "All moves here are open" |
| Newly unlocked move | `New` badge until it has a record (existing rule) |
| Offline / error | No change: this list is local data and does not use the network |

---

## 3. Settings: "A week counts at" stepper

Place: a new card **directly after the Reminders card**, before "Daily goal".

```
Week streak                                   h2
A week counts at
[ − ]  [  3  ]  [ + ]  days                   existing Stepper
Weeks run Sunday to Saturday. A week with this many workout days adds 1 to
your week streak. A workout day is any day you finish a session.   (small muted)
```
- `<section className="card stack" aria-label="Week streak">`
- `Stepper label="A week counts at" unit="days" value={s.weekTargetDays ?? 3} min={1} max={7} step={1}`
- `−` is disabled at 1 and `+` is disabled at 7 (needs the new `max` prop, 4.2). Typed values are rounded and clamped to 1–7.
- Button names: `lessLabel="Fewer days"`, `moreLabel="More days"` (new optional props; the default stays "Less {label}"/"More {label}", so the current e2e test keeps working).
- No claim that 3 is "recommended": there is no source in `docs/RESEARCH.md` for weekly frequency. 3 is Renz's choice.

---

## 4. Components and props frontend-dev should build

### 4.1 Core (pure, `src/core/`, unit tests in TZ=Asia/Manila). Owner: backend-dev or frontend-dev, PM decides
```ts
// types.ts
export type BodyPart = 'chest'|'back'|'shoulders'|'biceps'|'triceps'|'forearms'|'abs'|'legs'|'glutes'|'calves'|'cardio'|'mobility';
interface Exercise { /* existing */ bodyPart: BodyPart; rank: number /* 1 = easiest in its body part; ignored for tier 0 */ }
interface Settings { /* existing */ weekTargetDays?: number /* 1–7, read as ?? 3 */ }

// exercises.ts (data owned by game-designer + fitness-coach)
export const BODY_PARTS: { id: BodyPart; name: string }[]; // order + names exactly as in 2.3

// rules.ts
export function weekStart(key: string): string;                       // Sunday on/before
export interface WeekInfo { start: string; days: number; counted: boolean; state: 'counted'|'in_progress'|'missed'|'future'|'before_start' }
export interface WeekStreak { current: number; best: number; thisWeek: WeekInfo & { daysLeft: number; trainedToday: boolean }; workoutDays: Set<string>; firstDay: string | null; week(start: string): WeekInfo }
export function weekStreak(sessions: Session[], now: number, target: number): WeekStreak;

export interface BodyPartGroup { part: BodyPart; name: string; open: Exercise[]; of: number; next: { exercise: Exercise; text: string; current: number; needed: number } | null; missingEquipment: EquipmentId[] }
export function groupByBodyPart(available: Exercise[], unlocked: string[], equipment: EquipmentId[], stats: GameStats): BodyPartGroup[];
export function unlockNeedsText(rule: UnlockRule): string;            // 2.4 hint format
```

### 4.2 UI (`src/components/`)
| Component | Props | Notes |
|---|---|---|
| `WeekStreakCard` | `ws: WeekStreak; target: number; today: string` | Owns the view toggle + localStorage |
| `WeekStrip` | `start: string; today: string; workoutDays: Set<string>` | 1.4 |
| `MonthGrid` | `month: string /* YYYY-MM */; today: string; ws: WeekStreak; target: number; onMonth: (m: string) => void; minMonth: string; maxMonth: string` | 1.3 |
| `RankDots` | `rank: number; of: number` | Dots `aria-hidden` + visible `Lv r/of` + sr "Level r of of" |
| `BodyPartList` | `groups: BodyPartGroup[]; renderExercise: (e: Exercise) => ReactNode; storageKey: string` | 2.3–2.4; renders the teaser itself |
| `LockedTeaser` | `next: NonNullable<BodyPartGroup['next']>; of: number` | 2.4 |
| `Stepper` (change) | add `max?: number; lessLabel?: string; moreLabel?: string` | Disable buttons at min/max; clamp typed value |
| `ExerciseCard` (change) | add `showGroup?: boolean` | Shows `{Body part} · Lv r/of` in "This session" |
| Home header badge (change) | — | `aria-label` 1.1 |

### 4.3 CSS to add to `src/styles.css` (use existing tokens only)
`.sr-only`, `.dock`, `.bp-head` (min-height 56 px), `.dots` / `.dots i` (6 px), `.cal` (table, `border-spacing:0`, `width:100%`), `.cal td` (40 px tall), `.cal .d` (34 px circle; 40 px in `.strip`), `.d.on` (fill `--accent`, colour `#1a0d00`), `.d.ring` (`box-shadow: inset 0 0 0 2px var(--accent)`), `.d.today` (`outline: 2px solid var(--text); outline-offset: 2px`), `.cal tr.now` (background `--bg2`), `.wk` (status cell, 48 px, right-aligned).

---

## 5. Contrast (computed, WCAG formula)
| Pair | Ratio | Use |
|---|---|---|
| `#1a0d00` on `--accent` | 7.31 | number in a workout-day circle |
| `--text` on `--accent` | **2.37 (fails)** | **do not use** |
| `--accent` ring vs `--card` | 6.18 | other-month workout day, current-week status |
| 35 % orange tint vs `--card` | **1.84 (fails 3:1)** | **do not use** |
| `--good` on `--card` | 7.07 | `✓ 3/3` |
| `--muted` on `--card` | 6.26 | labels, missed weeks, locked names |
| `--text` on `--card` | 14.63 | numbers |

## 6. "Done when" tests (for frontend-dev and qa-tester)
1. Home at 390×844, first day: the Start session button is fully visible without scrolling, and the Week streak card shows `Train 3 days this week to start your week streak.` (screenshot `home-week-empty`).
2. With 2 workout days this week and T=3: status `2/3 this week — 1 more day`, and the current week row shows `2/3` (unit test plus screenshot).
3. History: 3 counted weeks, 1 missed week, then the current week already counted → current 1, best 3, no fresh-start line. Same history but the current week at 0 days → current 0, best 3, line `Fresh start. Your best is still 3 weeks.` shows. 3 counted weeks and the current week at 1/3 → current 3 (the week in progress does not break it). Unit tests in TZ=Asia/Manila.
4. A session at 23:30 and one at 00:30 (GMT+8) land on two different days, and a Saturday 23:59 session counts for the week that ends that Saturday (unit test).
5. `›` is disabled on the current month; `‹` is disabled on the first-workout month (e2e).
6. Settings stepper stays in 1–7; changing it to 2 updates the Home copy to `/2` (e2e).
7. Train at Home, first day: 12 body-part headers in Renz's order, all closed, each 56 px or taller; Start session is visible without scrolling (screenshot `train-groups`).
8. Opening Chest shows open moves easiest first with `Lv r/of`, plus one 🔒 teaser with `Needs:` and a bar.
9. Active session: after logging a set from "More exercises", that move shows under "This session" and not in its group.
10. axe or manual check: every button has a name, the calendar table has a caption, and no tappable target is under 44 px.

## 7. Questions for Renz (via maxfit-pm)
1. If you change "A week counts at" (for example 3 → 4), should past weeks be re-checked (your streak may drop) or keep the old rule for past weeks? **Suggested: re-check (simpler, and the numbers always match the calendar).**
2. Your first week may start mid-week (for example on a Friday, with only 2 days left). Should that first week count with fewer days? **Suggested: yes, the first week needs only min(T, days left from your first workout).** Without this, a new user's first week shows "missed".

## 8. Risks (premortem)
- Phone time zone is not GMT+8 → day and week edges move. The app uses the phone's zone everywhere already (`dayKey`); the calendar must use the same helper, or the day streak and week streak will disagree.
- Exercise data has no `bodyPart` / `rank` yet (`src/core/exercises.ts` today). This spec depends on game-designer and fitness-coach filling them in for all moves, with `npm run balance`.
- Active session: with groups closed, "Finish session" is about 700 px down. It is acceptable because it is used once per session; watch it in the review screenshots.
- Two streaks (day badge and week card) could confuse. The labels "day(s)" vs "weeks in a row" plus the card title keep them apart. Check with Renz after he uses it.

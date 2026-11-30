# Build spec: body-part groups on main's Train (round 5 picker, plans, session)

- Date: 2026-11-30 · Author: ux-designer (high) · For: frontend-dev (UI), game-designer (core helper shape), qa-tester
- Replaces section 2 of `docs/specs/2026-11-29-calendar-and-body-parts.md` (that one was for the old v0.1 Train screen; input only).
- Rests on: `team/DECISIONS.md` 2026-11-29 / 2026-11-30 rows (12 groups, 2 + 2 starters, ladder plan),
  2026-11-18 row "Locked exercises hidden; nameless hints" and "Surprises only for equipment in Renz's places".
- Design system: `docs/DESIGN.md` (Operate mode). Skills loaded: `impeccable` (Operate mode, craft floor) and
  `taste-skill` (its rules target marketing sites; only the "one system / one button style / equal edges /
  reduced motion" parts apply to this app screen).

**Real goal (one line):** Renz wants to do abs today, find the abs exercises fast, put them in a plan, and log them.

---

## 0. What main does today (measured, 390×844, Playwright, own vite, TZ Asia/Manila)

| Fact | Number | Why it matters |
|---|---|---|
| Day 1 at Home (fresh profile) | **5 exercises** you can do, none for abs | The real cause of "no abs exercise". The new ladder fixes it with data (25 open day 1, `knee_raise` + `dead_bug` are abs starters). |
| Picker body-part chips (New plan) | 7 chips; **"Core" chip at x 433** (screen is 390 wide) | Abs is off screen; you must swipe a row you may not know scrolls. 13 chips (All + 12) would be worse. |
| Picker sticky filter block | **214 px** (y 277–491): search 48 + chips 46 + kit seg 52 + count line | Leaves room for about 1 row under it. |
| Picker row (`.pick-row`) | **~210 px** each (209–250) | 25 rows in "All" = about 5,250 px of scrolling. |
| "Core" filter result | Standing knee raise, Plank, **High knees** | `focus` puts cardio moves under Core. One `group` per move fixes this. |
| Picker empty state (Core + Equipment) | "No exercise matches these filters." + Clear filters | No hint about what equipment would help. |
| Plan editor footer (Save plan) | top at **y 763** | Anything below y 763 is hidden by the footer. |
| Train: New plan button | y 263–307, 116×44 | One tap from Train to the picker. |
| Session: "Show all exercises here (7 more)" | y 696–744 (just above the tab bar at 780) | With 25 open moves it would open a ~2,600 px flat list of cards. |
| Exercise card (closed) | 94–114 px | |

Screenshots of these (scratchpad, not committed): `m01-train.png`, `m02-picker.png`, `m03-picker-core.png`,
`m04-picker-empty.png`, `m05-config-sheet.png`, `m06-session.png`, `m07-session-all.png`.
Round-5 reference shots: `docs/screens/round5/02-train.png`, `04-new-plan-picker.png`, `05-picker-filter-cardio.png`, `06-config-sheet.png`.

## 1. Brief check

| Part | Clear? | Note |
|---|---|---|
| Purpose | Clear | Find and log abs (and every body part) on main's round-5 flow |
| User | Clear | Renz, beginner, one thumb, often mid-session |
| Output | Clear | This spec + components/props + "done when" |
| Scope | Partly | The core helper's exact shape is game-designer's; section 8.1 says what the UI needs from it |

**Assumptions (and how checked):**
1. Every exercise gets one `group` (12 ids) and a per-ladder rank (bodyweight or equipment ladder). Checked in `docs/research/2026-11-29-body-part-ladder.md` §0, §3, §4.
2. "Lv r/of" is the **ladder level** from game-designer's in-progress helper `groupByBodyPart` (`src/core/rules.ts`, uncommitted on 2026-11-30): per group and ladder (bodyweight / equipment), `level` = moves unlocked, `of` = moves in that ladder that fit this place, secrets left out. Abs at Home day 1: bodyweight `Lv 2/10`. Exercise rows show no number; their order is the rank (easiest first).
3. Locked exercises stay **nameless** ("Next surprise") because Renz decided so on 2026-11-18. The PM brief says "show the next locked move"; I show its hint and progress, not its name. **Question 1.**
4. "No workout without a plan" (round 5) stays. Body parts live inside the picker and inside the session's extra list. Train itself keeps only "place + plans".

## 2. Options

| Option | Good | Bad |
|---|---|---|
| A. Swap the 7 area chips for 13 body-part chips (All + 12) in the picker | Smallest code change | Measured: chips past x 390 are hidden; "Abs & core" is chip 8 → needs a swipe. Wrapping 13 chips = ~4 rows (~200 px) **inside a sticky header** that is already 214 px. Fails "≤ 2 taps". |
| **B. Body-part index in the picker: a 2-column grid of 12 group tiles; tap one to open that group (ladders by rank, next surprise, empty states)** | All 12 visible at once; "Abs & core" is 2 taps from Train with no scroll (computed below); the same component serves the session's extra list; drops the old chip row, so the sticky header gets **shorter** (214 → ~160 px) | One more level (index → group). Search must still cut across groups (it does, 4.3). |
| C. A new "Exercises by body part" area on the Train screen | 1 tap to see abs | A second browse surface next to the picker; breaks round-5 "Train = place + plans"; from there you still cannot log without a plan. |

**Picked: B [Design choice].** It meets "≤ 2 taps", keeps main's components (picker, `.pick-row`, ConfigSheet, `ExerciseCard`, `.seg`, `.list`, `Bar`, `.empty`), and fixes the flat-list problem in the session too.

**Premortem ("Renz is unhappy a month later because…")** → mitigation:
- "I still could not find abs" → the tile is above the fold in the New plan page (done-when 1) and in the session (done-when 5).
- "The list is endless" → a group shows only its own moves (abs at Home day 1 = 2 rows).
- "I tapped a locked move and nothing happened" → the teaser is not a button and looks different (lock tile, no Add).
- "It told me to buy a pull-up bar" → the equipment line says what it needs, never pushes; no surprise for equipment he does not have (Renz 2026-11-18).

## 3. Flows and tap counts

| Goal | Path | Taps |
|---|---|---|
| See abs exercises from Train | Train → **New plan** (1) → **Abs & core** tile (2) | **2** |
| Add abs to an existing plan | Train → plan row (1) → Edit plan (2) → Abs & core (3) → Add (4) → Add to plan (5) → Save plan (6) | 6 (main today: same, minus finding the chip) |
| Log an abs set inside a running session | Session → **More exercises by body part** (1) → **Abs & core** (2) → card (3) → Log set + rest (4) | 2 to see abs |
| Find by name | New plan → type "abs" or "plank" in Search | 1 + typing |

"Abs & core" tile position in New plan, **computed** from the measured layout (not built yet, **[Not checked]**):
sticky filters start y 277; new block = padding 12 + search 48 + gap 8 + seg 52 + gap 8 + count line 20 + padding 12 = 160 → ends y 437.
Grid starts y 445; tiles 64 tall, 8 apart. "Abs & core" is tile 7 = row 4, left → **y 661–725**, above the Save footer (y 763).

## 4. The picker (`ExercisePicker`) — three views

The sticky `.picker-filters` block stays. The 7-chip area row is **removed**. The view depends on state:

| State | View |
|---|---|
| Search empty, no group chosen | **Index** (4.1) |
| Search empty, a group chosen | **Group** (4.2) |
| Search has text | **Results** across all groups (4.3) |

The chosen group, the search text and the kit filter are kept when the ConfigSheet closes (main already keeps search and filters).
Clearing the search returns to the view you were in before.

### 4.1 Index view (2-column grid of 12 tiles)

```
┌ sticky ─────────────────────────────────┐
│ [🔍 Search exercises                  ] │ 48
│ [  Any  | Bodyweight | Equipment     ] │ 52  existing .seg (kit)
│ 25 exercises you can do at Home         │ small faint
└─────────────────────────────────────────┘
┌───────────────────┐ ┌───────────────────┐
│ Chest             │ │ Back              │  tile 171×64
│ 3 open            │ │ 2 open            │
└───────────────────┘ └───────────────────┘
│ Shoulders         │ │ Biceps            │
│ Triceps           │ │ Forearms & grip   │
│ Abs & core        │ │ Legs              │  ← row 4, y ≈ 661–725
│ Glutes            │ │ Calves            │
│ Cardio            │ │ Stretching &      │
│                   │ │ mobility          │  may wrap to 2 lines; tile grows
```
- Order is fixed (Renz's list): Chest, Back, Shoulders, Biceps, Triceps, Forearms & grip, Abs & core, Legs, Glutes, Calves, Cardio, Stretching & mobility. **All 12 always show**, even with 0 open.
- Tile = one `<button>`: name (`--fs-md`, 700, `--text`) and count line (`--fs-sm`, `--text-2`, tabular):
  - n ≥ 1 → `{n} open`
  - n = 0 → `Nothing here yet` (`--text-3`); the tile stays tappable and opens the group's empty state.
- Counts follow the kit filter (Any / Bodyweight / Equipment).
- No icons on tiles **[Design choice]**: Lucide has no clear body-part icons; words are faster.
- Look: same family as `.chip` (background `--surface`, 1 px `--line-strong`, radius `--r-sm`), left-aligned text, padding 12. Pressed = `--raised` + scale .98 (`--t-fast`). Not a card.
- Count line under the sticky block: `{n} exercises you can do at {place}` (main's line, kept).

### 4.2 Group view

```
┌ sticky ─────────────────────────────────┐
│ [🔍 Search exercises                  ] │
│ [‹ Body parts]  Abs & core     2 open   │ 44  back = .btn.secondary.sm; h3; small faint
└─────────────────────────────────────────┘
Bodyweight                       Lv 2/10      h4 (--fs-sm 700 --text-2) + RankText (levels.bodyweight)
┌─────────────────────────────────────────┐
│ [icon] Standing knee raise      [+ Add] │  existing .pick-row
│        Bodyweight                       │  .parts line (was "Core, Cardio · Bodyweight")
│ Stand tall. Drive one knee to hip…      │
│ Not done yet                            │
│ ◷ Watch the steps                       │
├─────────────────────────────────────────┤
│ [icon] Dead bug                 [+ Add] │
│        Bodyweight                       │
│ …                                       │
├─────────────────────────────────────────┤
│ [🔒]  Next surprise                     │  LockedTeaser (4.4), not a button
│       Needs: Dead bug: 10 reps in one set + Finish 2 sessions
│       [██████░░░░]  6/10                │
└─────────────────────────────────────────┘
With equipment
┌─────────────────────────────────────────┐
│ Nothing here yet · needs a resistance   │  empty line (4.5)
│ band or dumbbells                       │
│ Got one? Add it in Settings → My places.│
└─────────────────────────────────────────┘
Pain? Stop and talk to a doctor.              small, --text-2 (section 7)
```
- The kit `.seg` is **hidden** in the group view [Design choice]: the two ladder sections already split bodyweight and equipment. If the kit filter is Bodyweight or Equipment when you open a group, show only that ladder's section.
- Each ladder section = `h4` + `Lv {level}/{of}` (hidden when `of` = 0) + one `.list` panel: open exercises in rank order (split `open` by `ladderOf(ex)`), then the teaser (4.4) if `next` belongs to this ladder, or the empty line (4.5).
- If a ladder has no open move here, show only the empty line.
- Row `.parts` line in the group view: `Bodyweight`, or the equipment names for the equipment ladder (`Resistance band`).
- Secret move found in a chest: `.badge` "Secret" on its row. Secrets never count in `of` (helper rule).
- Focus: opening a group moves focus to its `h3` (`tabIndex={-1}`); "‹ Body parts" returns focus to the tile you came from.

### 4.3 Results view (search text present)

- Flat `.pick-row` list across all groups, main's order (rank order inside group order).
- `.parts` line: `{Group} · Bodyweight` or `{Group} · {equipment}` (e.g. `Abs & core · Bodyweight`).
- Search matches name, **group name** and muscles (so "abs", "core", "glutes", "grip" work). Drop the old 7 area words from the search text so "Core" no longer finds High knees.
- No teasers in results (a nameless surprise cannot match a search).
- No match → main's `.empty` "No exercise matches these filters." + Clear filters (kept).

### 4.4 Locked teaser (one per ladder, per group)

| Part | Content |
|---|---|
| Tile | Lucide `Lock` 20 px in an `--raised` 40×40 tile (same size as `ExIcon`), `aria-hidden` |
| Title | `Next surprise` (`--fs-md`, 700, `--text-2`) |
| Hint | `Needs: {next.text}` (`--fs-sm`, `--text-2`). `text` comes from the helper (main's `describeRule` words, e.g. `Dead bug: 10 reps in one set + Finish 2 sessions`); a locked source move already reads "a hidden exercise". |
| Progress | existing `Bar` (accent) + `{current}/{needed}` (tabular; round `current` down). `all` = weakest part, `any` = closest part (main's `ruleProgress`, done by the helper). |

Rules:
- One teaser per group = the helper's `next` (the locked move closest to opening that this place can open; it and its prerequisites fit). Show it in the section of `ladderOf(next.exercise)`. `next` = null → no teaser (Renz 2026-11-18: no surprises he cannot do).
- The helper returns `next.exercise`. **Never render its name, demo, cue or icon** (Renz 2026-11-18, locked = nameless). If Renz answers Question 1 with "show names", only the title changes to `Next: {name}`.
- The teaser is **not** a button (no Add, no chevron). Colour is not the signal: the lock icon and the word "Needs:" are.
- Every ladder fully open here → no teaser; the section ends with its last row.

### 4.5 Empty states

| Case | What shows |
|---|---|
| Ladder has nothing open and nothing that fits here (Home, equipment ladder) | `Nothing here yet · needs {equipment}` + `Got one? Add it in Settings → My places.` (`--fs-sm`, `--text-2`) |
| `{equipment}` | names of the equipment of the lowest-rank moves in that ladder that this place lacks, at most 2, joined with " or ". Article: "a " + name with the first letter lowercased, except plural names (ending in "s") get no article and names starting with 2 capitals stay as they are. Examples: `needs a pull-up bar`, `needs a resistance band or dumbbells`. |
| Group tile with 0 open (kit filter = Equipment at Home) | tile line `Nothing here yet`; group view shows the line above |
| Search, nothing matches | main's `.empty` + Clear filters (kept) |
| First day at Home | every tile `2 open` or more (2 + 2 starters rule; chest 3) |
| Offline / error | no change: all local data, no network |

## 5. Session: "More exercises by body part"

Main's `ActiveSession` plan view keeps the plan's cards on top (no change). Below them:

- The button `Show all exercises here (N more)` becomes `More exercises by body part (N)` (`.btn.secondary`, full width, 48 px, `aria-expanded`).
- Open → the same **index grid** (4.1, counts = `open` minus moves already in this plan, no kit seg) → tap a tile → the **group view** with closed `ExerciseCard`s in place of `.pick-row`s (renderer prop), same teaser, same empty line, same safety line. "‹ Body parts" returns to the grid. Button text when open: `Hide more exercises`.
- The open card id (`open`) is kept while you switch views, so the card you are logging stays open when you come back to its group.
- A session with no plan (old data) shows the grid directly under the mode card.
- Cardio in progress: unchanged (the list is hidden).

## 6. Groups in plans

- **Plan editor, "In this plan" review rows:** `.sub` = `{Group} · {fmtPlanItem}` (e.g. `Abs & core · 3 sets × 12 reps`).
- **Plan editor summary bar:** `{n} added · {groups}` where groups = unique group names in plan order, at most 2, then `+{k}` (e.g. `3 added · Chest, Abs & core +1`).
- **Plan detail (Train, open plan):** each exercise `.sub` = `{Group} · {fmtPlanItem}`.
- **ConfigSheet header:** the small line under the name becomes `{Group} · Bodyweight` / `{Group} · {equipment}` (was the 7-area list).
- **Exercise card in a session (plan cards):** prefix the existing small muted line with `{Group} · ` (inside a group view: nothing, the group is the heading).
- **Train, place line:** `… · {n} exercises you can do in 12 body parts. Edit places in Settings.` (copy only).
- Plan row on Train: no change **[Design choice]** (it already holds name, description, count, last used; more text would wrap at 260 px).

## 7. Safety line

`Pain? Stop and talk to a doctor.` — `--fs-sm`, `--text-2`, no icon, no colour.
- At the end of every **group view** (picker and session), once, not per row.
- Inside every **open `ExerciseCard`**, directly under the cue (`ex.cue`).
- Not medical advice and no BMI/health claims (Rule 9). Text is fixed; do not shorten it.

## 8. Components and props for frontend-dev

### 8.1 Core: use game-designer's helper (in progress, `src/core/rules.ts` + `types.ts`, 2026-11-30)

Already there (uncommitted, read on 2026-11-30): `BodyPart` (12 ids, `'core'` = Abs & core, `'mobility'` = Stretching & mobility),
`Exercise.group`, `Exercise.rank`, `BODY_PARTS` (names + Renz's order), `Ladder`, `ladderOf(ex)`, `ladderLevel(...)`, and

```ts
groupByBodyPart(unlocked: string[], st: GameStats, equipment: EquipmentId[]): BodyPartView[]
// BodyPartView = { id; name; open: Exercise[] /* bodyweight first, each by rank */;
//                  levels: Record<Ladder, { level; of }>; next: NextInGroup | null }
// NextInGroup  = { exercise; current; needed; ratio; text }
```

The UI also needs (small, pure, unit-tested; frontend-dev or game-designer, PM decides):
- `ladderNeeds(group: BodyPart, equipment: EquipmentId[]): EquipmentId[]` — for the equipment ladder when no move of it is open here: the equipment of its lowest-rank non-secret moves that this place lacks, at most 2 ids.
- `needsText(ids: EquipmentId[]): string` — 4.5 article rule (`a pull-up bar`, `a resistance band or dumbbells`).
- `groupsSummary(items: PlanItem[], max = 2): string` — section 6 (`Chest, Abs & core +1`).
- Session counts: filter `open` by the plan's ids in the component (no core change).

The UI receives `next.exercise` but must never show it (4.4). **[My suggestion]** for game-designer: return `next` without the
exercise object (only `ladder`, `current`, `needed`, `text`), so the surprise rule cannot be broken by a UI slip.

### 8.2 `src/core/picker.ts` changes
- `PickerArea` → `PickerGroup = 'all' | BodyPart`; `filterExercises(list, { query, group, kit })`.
- Search text = name + group name + muscles (drop `AREA_LABEL` words).
- `areaChips` and `bodyParts` are no longer used by the picker; keep `AREA_LABEL` only if the goal profile still uses `focus`.
- `needsText` and `groupsSummary` can live here (8.1). Unit tests for both.

### 8.3 UI components (`src/components/`)

| Component | Props | Notes |
|---|---|---|
| `BodyPartIndex` (new) | `groups: BodyPartView[]; count: (g: BodyPartView) => number; onPick: (id: BodyPart) => void; returnFocusTo?: BodyPart` | 4.1. `<ul className="bp-grid">` of `<li><button className="bp-tile">`. Name from visible text: "Abs & core, 2 open". |
| `BodyPartGroup` (new) | `group: BodyPartView; equipment: EquipmentId[]; ladders?: Ladder[]; onBack: () => void; renderExercise: (ex: Exercise) => ReactNode` | 4.2. Sticky back row + h3 (focus target) + ladder sections + `LockedTeaser` / `EquipmentNeeded` + safety line. Used by the picker (renders `.pick-row`) and the session (renders `ExerciseCard`). |
| `LockedTeaser` (new) | `next: NextInGroup; group: string` | 4.4. `<li className="row-item locked">`, not a button. Reads only `current`, `needed`, `text`. |
| `EquipmentNeeded` (new) | `ids: EquipmentId[]` | 4.5 line + "Got one?" line. |
| `RankText` (new, tiny) | `level: number; of: number` | Visible `Lv 2/10` (`aria-hidden`) + `.vh` "Level 2 of 10". Renders nothing when `of` = 0. |
| `SafetyLine` (new, tiny) | none | `<p className="small muted safety">Pain? Stop and talk to a doctor.</p>` |
| `ExercisePicker` (change) | add state `group: BodyPart \| null`, `lastTile: BodyPart \| null` | Remove the chip row; views 4.1–4.3; hide `.seg` in group view; keep `added`, `announce`, ConfigSheet, ExerciseDemo as they are. |
| `ConfigSheet` (change) | none | Header small line = `{Group} · Bodyweight / {equipment}` (section 6). |
| `PlanEditor`, `PlanDetail` (change) | none | Group prefix in `.sub`; summary bar text (section 6). |
| `ActiveSession` (change) | none | Section 5: button text, grid + group view with `ExerciseCard` renderer. |
| `ExerciseCard` (change) | add `groupLine?: ReactNode` | Prefix of the small muted line (section 6); add `SafetyLine` under the cue when open. |

### 8.4 CSS (`src/styles.css`, existing tokens only)
- `.bp-grid { display:grid; grid-template-columns:1fr 1fr; gap:var(--s2); list-style:none; margin:0; padding:var(--s2) 0 0; }`
- `.bp-tile { width:100%; min-height:64px; display:flex; flex-direction:column; align-items:flex-start; justify-content:center; gap:2px; padding:var(--s3); text-align:left; background:var(--surface); border:1px solid var(--line-strong); border-radius:var(--r-sm); color:var(--text); transition:background-color var(--t-fast) var(--ease-out), transform var(--t-fast) var(--ease-out); }`
  `.bp-tile:active { background:var(--raised); transform:scale(.98); }` `.bp-tile .n { font-size:var(--fs-sm); color:var(--text-2); font-variant-numeric:tabular-nums; }` `.bp-tile.zero .n { color:var(--text-3); }`
- `.bp-head { display:flex; align-items:center; gap:var(--s3); min-height:44px; }` (inside `.picker-filters`)
- `.ladder-head { font-size:var(--fs-sm); font-weight:700; color:var(--text-2); margin:var(--s4) 0 var(--s2); }`
- `.row-item.locked .name { color:var(--text-2); }` — no opacity on the teaser (opacity 42% means "disabled" in DESIGN.md).
- Focus: `:focus-visible` uses the existing outline. Reduced motion: the global rule already removes the scale; nothing new animates.

## 9. Screen reader and touch

- Tiles: `<button>` name "Abs & core, 2 open" (from visible text; `.vh` " exercises" after the number: "2 exercises open"). Grid `aria-label="Body parts"` on the `<ul>`.
- Group view: `<section aria-labelledby="bp-title">`; `h3#bp-title` gets focus on open. Back button: "Back to body parts".
- Ladder sections: `<h4>` "Bodyweight" / "With equipment"; each `.list` is a `<ul>`.
- Ladder level: `RankText` (visible text `aria-hidden`, `.vh` "Level 2 of 10").
- Teaser: `<li aria-label="Next surprise. Needs Dead bug: 10 reps in one set + Finish 2 sessions. 6 of 10.">`; `Bar` gets `label="Progress to the next surprise"`.
- Added via ConfigSheet: main's polite live region already says "{name} added" (kept).
- Targets: tiles ≥ 64 px tall, back button 44 px, Add 44 px (measured 80×44), Watch the steps 48 px (measured). Teaser has no target.
- Contrast: `--text-2` on `--surface` ≥ 7:1 and `--text-3` ≥ 4.5:1 (DESIGN.md token rule); no orange text on orange.

## 10. Ripple list (rule 11) — what else must change with it

| File | Change |
|---|---|
| `src/core/picker.test.ts` | area tests → group tests; add `needsText`, `groupsSummary`, search "abs" / "core" (no High knees) |
| `tests/e2e/smoke.mjs` | helper at line ~51 (`Show all exercises here`) and lines ~404–411 → `More exercises by body part` + tile; line ~328 `radio 'Cardio'` → tile "Cardio" |
| `tests/e2e/screens.mjs` | line ~87 `radio 'Cardio'` → tile; add shots `bp-01..bp-05` |
| `docs/DESIGN.md` | Patterns: add "Body-part index (2-column tiles)" and "Locked teaser (nameless, not a button)" |
| `docs/screens/round5/` | regenerate after build |

## 11. "Done when" (frontend-dev builds, qa-tester checks at 390×844)

1. **Train → New plan → "Abs & core" in 2 taps:** the tile is fully visible without scrolling (its bottom ≤ the Save footer's top, ~763). Screenshot `bp-01-picker-index`.
2. **Abs at Home, day 1 (no equipment):** heading `Bodyweight · Lv 2/10`; rows Standing knee raise then Dead bug (rank order), each with `+ Add`; a `Next surprise` teaser with `Needs:` text, a bar and `current/needed`; With equipment shows only `Nothing here yet · needs a resistance band or dumbbells`. Screenshot `bp-02-abs-home`.
3. **Abs at a place with a band and dumbbells:** With equipment shows Band Pallof press then Suitcase carry, heading `Lv 2/2` (pull-up bar and ab wheel moves do not fit there, so they are not counted); the teaser never points to a move whose equipment is not there (unit test on `groupByBodyPart` + screenshot `bp-03-abs-gym`).
4. **Add keeps context:** Add Dead bug → ConfigSheet header reads `Abs & core · Bodyweight` → Add to plan → back in the Abs & core view, the row shows "Added"; Save plan → open plan on Train shows `Abs & core · …` under Dead bug (e2e).
5. **Session:** start a plan → `More exercises by body part` → `Abs & core` (2 taps) → open Dead bug → Log set + rest saves a set and the rest timer starts (e2e). Screenshot `bp-04-session-abs`.
6. **Search:** "abs" lists only Abs & core moves, each row `Abs & core · …`; "core" no longer lists High knees (unit + e2e).
7. **Surprise rule:** no teaser shows a locked exercise's name, demo or cue; the DOM has no locked exercise name anywhere in the picker (e2e text check against the locked names list).
8. **Safety line:** `Pain? Stop and talk to a doctor.` appears once at the end of every group view and in every open exercise card (e2e count).
9. **Access:** every new tappable element ≥ 44 px (tiles ≥ 64); keyboard: tile → focus on the group `h3`; Back → focus on the same tile; teaser has the full sentence as its accessible name (e2e box check + manual screen-reader pass **[Not checked until built]**).
10. **Gate:** `npm run typecheck`, `TZ=Asia/Manila npm test`, `npm run e2e` green; `code-reviewer` passed.

## 12. Questions for Renz (through maxfit-pm)

1. **Next locked exercise per body part: show its name, or keep it a nameless "Next surprise"?** You chose "locked exercises hidden; nameless hints" on 2026-11-18. Suggested: keep it nameless; it still shows how far you are ("Needs: Dead bug 10 reps · 6/10").
2. **"Bodyweight · Lv 2/10" (2 of 10 abs exercises open) vs. your player "Level 5":** OK to use "Lv" for both, or say "2/10 open"? Suggested: "Lv" (the brief's word); change later is copy only.

## 13. Risks (premortem)

- **Helper still moving** (8.1 was read from uncommitted work) → names may change. Mitigation: the UI uses only `BodyPartView` fields; re-check before build.
- **Surprise leak:** the helper hands the UI the locked exercise; one wrong `{next.exercise.name}` breaks Renz's rule. Mitigation: done-when 7 text check; 8.1 suggestion.
- **"Lv" confusion** with the player level (Question 2).
- **e2e helpers break** (section 10) — they find cards by name after "Show all"; the group step must be added or `npm run e2e` goes red.
- **Tile text wrap:** "Stretching & mobility" may take 2 lines → that row grows; it is below "Abs & core", so done-when 1 holds. "Forearms & grip" should fit one line at 147 px **[Not checked]**.
- **Mid-session:** a move you logged from a group view is only in that group; after you switch groups you must go back to it. Its card stays open (`open` kept). If Renz finds this slow, add a "Done this session" list on top **[My suggestion]**, later.
- **Rows are tall (~210 px):** fine inside a group (2–6 rows), heavy in search results; out of scope here.

## 14. Proof (what was measured vs not)

- Measured on main (Playwright 390×844, own vite on port 5263 in its own process group, killed after; 0 left): all numbers in section 0.
- Computed, **[Not checked]** until built: tile positions (section 3), new sticky height (160 px).
- Not built, **[Not checked]**: every new component, contrast of the new tile (uses existing token pairs only).

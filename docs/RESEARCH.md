# Research and sources

Every fitness, health or market fact used in MaxFit is listed here with its source.
Checked on 2026-11-17 (GMT+8). "Opened" = we read the page itself. "Search only" = the fact
came from a web-search summary; the page itself was blocked or not opened. Re-check those.

## 1. Open-source apps we looked at (Renz asked: "search for an open web app or Android app")

| App | What it is | License | Fit for MaxFit | Source |
|---|---|---|---|---|
| wger (Flutter app) | Workout, weight and diet tracker; Flutter app on a Django server; ~996 stars | AGPL-3.0 (with app store exception) | Mature tracker, but no game layer. AGPL would force MaxFit to stay AGPL if we copy code | [github.com/wger-project/flutter](https://github.com/wger-project/flutter) (opened) |
| Liftosaur | Weightlifting PWA (Preact + TypeScript), auto progression scripted in "Liftoscript", rest timers, shows last results; ~782 stars | AGPL-3.0 | Best idea source for "last result to beat" and progression rules. AGPL | [github.com/astashov/liftosaur](https://github.com/astashov/liftosaur) (opened) |
| workout.cool | Next.js + PostgreSQL workout planner with exercise database; ~8.7k stars | MIT | Big web stack (server + Postgres), no game layer | [github.com/Snouzy/workout-cool](https://github.com/Snouzy/workout-cool) (opened) |
| Bati — Fitness RPG | Expo / React Native + SQLite fitness RPG: village buildings rise as you train, boss fights, GPS expeditions; ~57 stars | MIT (code); art CC BY-SA 4.0 | Closest "game" idea, but its game is a village builder, not avatar evolution or exercise unlocks | [github.com/Guiforge/bati](https://github.com/Guiforge/bati) (opened) |
| free-exercise-db | 800+ exercises as JSON with equipment, level, muscles, images | The Unlicense (public domain) | Good future import for a bigger exercise list | [github.com/yuhonas/free-exercise-db](https://github.com/yuhonas/free-exercise-db) (opened) |
| openGym | Self-hosted gym tracker, React PWA + Capacitor Android | AGPL v3 (per a mirror) | Same stack idea as ours; AGPL | [noted.lol/opengym](https://noted.lol/opengym/) (search only) |
| Lyftr | Gym tracker with Android APK | MIT | PWA only planned | [github.com/Cawlumm/lyftr](https://github.com/Cawlumm/lyftr/wiki) (search only) |
| LibreFit | Native Android tracker on IzzyOnDroid | GPL-3.0-or-later | Android only | [apt.izzysoft.de](https://apt.izzysoft.de/fdroid/index/apk/org.librefit.app?repo=main) (search only) |
| Habitica | Habit RPG with avatar levels | MIT (per search) | Habits and to-dos, not exercise | [github.com/Habitica-App](https://github.com/Habitica-App) (search only) |

**Decision (Renz, 2026-11-17):** build fresh, borrow ideas only, no AGPL code.
None of the apps above has an exercise unlock ladder with avatar evolution.

## 2. Training science

| Fact used in MaxFit | Where in the app | Source | Status |
|---|---|---|---|
| For hypertrophy-style training, rest 1–2 minutes between sets; multiple sets, moderate speed | Rest alarm default 90 s; Settings hint | ACSM position stand, "Progression models in resistance training for healthy adults", *Med Sci Sports Exerc* 2009 — [PubMed 19204579](https://pubmed.ncbi.nlm.nih.gov/19204579/); copy at [sfu.ca](https://sfu.ca/~ryand/kin343/ACSMresistance.pdf) | Search only (pubmed blocked in this session) |
| A newer ACSM resistance-training position stand (2026) updated the 2009 guidance, including rest intervals | Not used yet | [exrx.net guidelines](https://exrx.net/WeightTraining/Guidelines.html), [Medical News Today](https://www.medicalnewstoday.com/amp/articles/new-resistance-training-guidelines-debunk-myths-stronger-muscles-strength-size) | **[Not checked]** — exact numbers not found. Open question Q4 |
| Progressive overload: increase the demand (reps, load) step by step | "Beat this" target | ACSM 2009 (as above) | Search only |
| Step sizes: +1 rep, +5 s, +0.1 km, +2.5 kg; rep range 8–12 | `nextTarget()` | **[Design choice]** — smallest steps a beginner can feel; 2.5 kg = smallest common plate pair | Ask `fitness-coach` before changing |

## 3. Body measures

| Fact | Where | Source | Status |
|---|---|---|---|
| BMI = weight (kg) ÷ height (m)² | Body screen | WHO fact sheet "Obesity and overweight" — [who.int](https://www.who.int/news-room/fact-sheets/detail/obesity-and-overweight) | Search only (who.int blocked in this session) |
| Adult overweight = BMI ≥ 25; obesity = BMI ≥ 30 | `bmiCategory()` | WHO fact sheet (as above) | Search only |
| Underweight < 18.5; normal 18.5–24.9 | `bmiCategory()` | WHO-linked tables, e.g. [WHO NLiS](https://www.who.int/data/nutrition/nlis/info/malnutrition-in-women) | Search only |
| BMI is a rough guide; it may not match the same fatness in different people | Body screen note | WHO fact sheet (as above) | Search only |

Note: some Asian-population BMI cut-offs differ from the WHO general ones. MaxFit uses the
WHO general cut-offs (Renz said, 2026-11-17).

## 4. Habit science

| Fact | Where | Source | Status |
|---|---|---|---|
| In one study, time to reach habit "automaticity" had a median of 66 days (range 18–254) | Starter mode length, slow goal growth | Lally et al., "How are habits formed", *Eur J Soc Psychol* 2010 — summary at [BPS Research Digest](https://bps.org.uk/research-digest/how-form-habit), [UCL blog](https://blogs.ucl.ac.uk/bsh/2012/06/29) | Search only |
| Missing one opportunity did not significantly affect habit formation | Streak survives until end of next day; rest days do not reset the habit goal | Lally et al. 2010 (as above) | Search only |
| The 66 days comes from the 39 participants whose data fit the model; small study | Caution in docs | [thebehavioralscientist.com](https://www.thebehavioralscientist.com/articles/how-long-to-form-a-habit) | Search only |

## 5. Platform facts

| Fact | Source |
|---|---|
| Capacitor Local Notifications can schedule by weekday/hour/minute (`schedule.on`) and `allowWhileIdle` | `node_modules/@capacitor/local-notifications/dist/esm/definitions.d.ts` (opened) |
| The plugin declares POST_NOTIFICATIONS, SCHEDULE_EXACT_ALARM, RECEIVE_BOOT_COMPLETED, WAKE_LOCK | `node_modules/@capacitor/local-notifications/android/src/main/AndroidManifest.xml` (opened) |
| Web apps cannot fire scheduled alarms when closed; MaxFit's web build shows reminders only while open | **[Design choice]** based on the above; Android app used for real alarms |

## 6. Exercise library (added 2026-11-29 by fitness-coach, for `docs/EXERCISE-LIBRARY.md`)

Page fetches were blocked in this session (pubmed, unm.edu, nhs.uk, who.int could not be reached).
Every row below is **search only**: the facts come from web-search summaries of the source. Re-check by opening the page.

| Key | Fact used | Where | Source | Status |
|---|---|---|---|---|
| S1 | Novices: loads of about 8–12 RM, 2–3 days a week; raise the demand step by step | Rep-based unlock targets (~15 reps on the parent, 12 for weight_reps) | ACSM 2009 position stand — [PubMed 19204579](https://pubmed.ncbi.nlm.nih.gov/19204579/) (see section 2) | Search only. The 15-rep unlock target itself is **[My suggestion]** |
| S2 | Static stretch hold 10–30 s for most adults (30–60 s for older adults); 2–4 repeats | Mobility group: `time` metric, 30 s unlock target | Garber et al., ACSM position stand, *Med Sci Sports Exerc* 2011;43(7):1334–59, DOI 10.1249/MSS.0b013e318213fefb — [PubMed 21694556](https://pubmed.ncbi.nlm.nih.gov/21694556/); ACSM blog 2021 [acsm.org](https://www.acsm.org/blog-detail/acsm-certified-blog/2021/03/18/stretching-and-flexibility-guidelines-update) | Search only |
| S3 | Progressive push-up variations (calisthenics) improved upper-body strength (bench 1RM and push-up progression) in a 4-week RCT; no significant muscle-thickness change | Push-up ladder; "harder variation" unlock idea | Kotarsky et al., *J Strength Cond Res* 2018 — [PubMed 29466268](https://pubmed.ncbi.nlm.nih.gov/29466268/) | Search only |
| S4 | Bench press and elastic-band push-ups at similar muscle activity gave similar strength gains (trained students) | Push-up record can help unlock bench press | Calatayud et al., *J Strength Cond Res* 2015 — [PubMed 24983847](https://pubmed.ncbi.nlm.nih.gov/24983847/) | Search only |
| S5 | Feet-raised push-ups gave the highest hand force; hands-raised and knee push-ups the lowest | Order: wall/incline → knee → push-up → decline | Wurm, Ebben et al. 2011, "Kinetic analysis of several variations of push-ups", ISBS proceedings — [ojs.ub.uni-konstanz.de](https://ojs.ub.uni-konstanz.de/cpa/article/view/4457) | Search only (exact % of body mass not seen) |
| S6 | Low-load core work (modified curl-up, side plank, bird dog: the "McGill Big 3") as a back-friendly base | Core starters are dead bug / knee raise; bird dog and side plank early; sit-ups later | McGill, "Core training: evidence translating to better performance and injury prevention", *Strength Cond J* 2010;32(3):33–46; Big 3 details from secondary pages, e.g. [MUSC Health](https://muschealth.org/content-hub/News/2022/12/20/the-big-three) | Search only. Hold times differ between secondary pages; not used as numbers |
| S7 | Couch to 5K: 9 weeks, 3 runs a week; week 1 = 1 min run + 90 s walk, repeated | Cardio starts with run/walk | NHS — [nhs.uk Couch to 5K plan](https://www.nhs.uk/better-health/get-active/get-running-with-couch-to-5k/couch-to-5k-running-plan) | Search only |
| S8 | Adults: 150–300 min moderate aerobic activity a week, plus muscle-strengthening for all major muscle groups on 2+ days | Every body part gets a ladder | WHO 2020 guidelines, Bull et al., *Br J Sports Med* 2020 — [bjsm.bmj.com](https://bjsm.bmj.com/content/54/24/1451) | Search only |
| — | Exact parents, record targets (15 reps, 30–60 s holds, km targets) and the rank order inside each ladder (except push-ups, S5) | All ladders | **[My suggestion]** (coaching judgment; game-designer sets final numbers) | Not a sourced fact |

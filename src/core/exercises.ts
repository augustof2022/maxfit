import type { BodyPart, Exercise } from './types';

// The unlock ladder, by body part (docs/research/2026-11-29-body-part-ladder.md, PM decisions in
// team/DECISIONS.md 2026-11-30). Every move sits in one of 12 groups and one ladder there: bodyweight
// (no equipment) or equipment. `rank` = its step in that ladder (1 = easiest). The rule decides when it opens.
// Science basis (sources S1..S41, grades): docs/research/EXERCISE-LADDER.md and the 2026-11-29 doc.
// Session counts and record values in the rules are game pacing: [Design choice], checked with `npm run balance`.
// Main v0.4's 78 cards are kept (ids, measures, beat, base, requires, demo); a changed rule keeps main's rule
// as its first `any` branch, so nothing re-locks. Frozen copy for the tests: src/core/fixtures/main-v04.ts.
// Design notes: docs/GAME-DESIGN.md. To add an exercise, follow .claude/skills/add-exercise/SKILL.md.

export { EQUIPMENT } from './equipment';

export const TIER_NAMES = ['Secret', 'Starter', 'Habit', 'Builder', 'Strong', 'Advanced', 'Legend'];

/** The 12 body-part groups, in display order (Renz, 2026-11-29). */
export const BODY_PARTS: { id: BodyPart; name: string }[] = [
  { id: 'chest', name: 'Chest' },
  { id: 'back', name: 'Back' },
  { id: 'shoulders', name: 'Shoulders' },
  { id: 'biceps', name: 'Biceps' },
  { id: 'triceps', name: 'Triceps' },
  { id: 'forearms_grip', name: 'Forearms & grip' },
  { id: 'core', name: 'Abs & core' },
  { id: 'legs', name: 'Legs' },
  { id: 'glutes', name: 'Glutes' },
  { id: 'calves', name: 'Calves' },
  { id: 'cardio', name: 'Cardio' },
  { id: 'mobility', name: 'Stretching & mobility' },
];
export const BODY_PART_NAME = Object.fromEntries(BODY_PARTS.map((b) => [b.id, b.name])) as Record<BodyPart, string>;

export const EXERCISES: Exercise[] = [
  // ================= Chest (chest) =================
  // Bodyweight ladder
  // Horizontal push, step 1 (regression). Higher hands = easier (wall → table → chair). Keep the same height until you pass 15, then go lower [S9, S7]
  { id: 'incline_push_up', group: 'chest', rank: 1, name: 'Incline push-up', measures: ['reps'], equipment: [], muscles: ['chest', 'triceps', 'shoulders'], focus: ['chest', 'arms'], goals: ['muscle', 'lean'], tier: 1, unlock: { type: 'start' }, gearRule: { type: 'start' }, cue: 'Hands on a wall, table or sturdy chair. Body straight, chest to the edge, push away.', demo: 'Incline_Push-Up' },
  // Round 2: push_up (regression) [S9 (≈49% body mass, between incline and floor), S7 (opened)]
  { id: 'knee_push_up', group: 'chest', rank: 2, name: 'Knee push-up', measures: ['reps'], equipment: [], muscles: ['chest', 'triceps', 'shoulders'], focus: ['chest', 'arms'], goals: ['muscle', 'lean'], base: 'push_up', tier: 1, unlock: { type: 'start' }, gearRule: { type: 'start' }, cue: 'Knees on a mat, body straight from knees to head. Chest to the floor, push up.' },
  // Horizontal push, step 2 (≈64% body mass) [S7, S8, S9]
  { id: 'push_up', group: 'chest', rank: 3, name: 'Push-up', measures: ['reps'], equipment: [], muscles: ['chest', 'triceps', 'shoulders'], focus: ['chest', 'arms', 'shoulders'], goals: ['muscle', 'strength', 'lean'], tier: 1, unlock: { type: 'start' }, gearRule: { type: 'start' }, cue: 'Body straight like a plank. Chest close to the floor, then push up.', demo: 'Pushups' },
  // Round 2: variation of push_up [S31, C]
  { id: 'wide_push_up', group: 'chest', rank: 4, name: 'Wide push-up', measures: ['reps'], equipment: [], muscles: ['chest', 'shoulders', 'triceps'], focus: ['chest', 'shoulders'], goals: ['muscle', 'lean'], base: 'push_up', tier: 3, unlock: { type: 'all', rules: [{ type: 'record', exerciseId: 'push_up', value: 10 }, { type: 'sessions', count: 6 }] }, cue: 'Hands a little wider than shoulders, body straight, chest down, push up. Stop if a shoulder hurts.', demo: 'Push-Up_Wide' },
  // Horizontal push, step 3 (≈70–74% body mass) [S9]
  { id: 'decline_push_up', group: 'chest', rank: 5, name: 'Decline push-up', measures: ['reps'], equipment: [], muscles: ['chest', 'shoulders', 'triceps'], focus: ['chest', 'shoulders', 'arms'], goals: ['muscle', 'strength'], tier: 4, unlock: { type: 'record', exerciseId: 'push_up', value: 15 }, cue: 'Feet on a chair or step, hands on the floor. Body straight, chest down, push up.', demo: 'Decline_Push-Up' },
  // Horizontal push, one-arm-biased step [S9, C]
  { id: 'archer_push_up', group: 'chest', rank: 6, name: 'Archer push-up', measures: ['reps'], equipment: [], muscles: ['chest', 'triceps'], focus: ['chest', 'arms'], goals: ['strength', 'muscle'], tier: 5, unlock: { type: 'any', rules: [{ type: 'record', exerciseId: 'diamond_push_up', value: 20 }, { type: 'record', exerciseId: 'decline_push_up', value: 20 }] }, cue: 'Wide hands, shift your weight to one arm, the other stays straight.' },
  // Equipment ladder
  // NEW 2026-11-30. Elastic and free-weight training gave similar strength gains. [S36 (A), S2 (A)]
  { id: 'band_chest_press', group: 'chest', rank: 1, name: 'Band chest press', measures: ['reps'], equipment: ['resistance_band'], muscles: ['chest', 'triceps', 'shoulders'], focus: ['chest', 'arms'], goals: ['muscle', 'lean'], tier: 1, unlock: { type: 'start' }, cue: 'Band behind your back, under your arms. Press both hands forward to straight arms, return slowly. Check the band for tears.' },
  // NEW 2026-11-30. Multi-joint press with load; the floor limits the range, so it is the safest first press. [S1 (A), C]
  { id: 'db_floor_press', group: 'chest', rank: 2, name: 'Dumbbell floor press', measures: ['weight', 'reps'], equipment: ['dumbbell'], muscles: ['chest', 'triceps', 'shoulders'], focus: ['chest', 'arms'], goals: ['muscle', 'strength', 'lean'], tier: 1, unlock: { type: 'start' }, cue: 'Lie on the floor, knees bent. Press the dumbbells up; lower until your upper arms touch the floor. Start light.' },
  // NEW 2026-11-30. Same press, full range. Push-up 14 (doc: 15) so it does not open on the same day as decline push-up and bench press [game-designer pacing, 2026-11-30]. [S1 (A), S7 (B); numbers [My suggestion]]
  { id: 'db_bench_press', group: 'chest', rank: 3, name: 'Dumbbell bench press', measures: ['weight', 'reps'], equipment: ['dumbbell', 'bench'], muscles: ['chest', 'triceps', 'shoulders'], focus: ['chest', 'arms'], goals: ['muscle', 'strength', 'lean'], tier: 3, unlock: { type: 'all', rules: [{ type: 'any', rules: [{ type: 'record', exerciseId: 'db_floor_press', value: 12, measure: 'reps', loaded: true }, { type: 'record', exerciseId: 'push_up', value: 14 }] }, { type: 'sessions', count: 6 }] }, cue: 'Feet flat, back on the bench. Lower the dumbbells to chest level, press up. Start light.' },
  // Horizontal push with a barbell [S2, S7]
  // 2026-11-30: main's rule kept as the first branch, OR a new path. [S7 (B), S2 (A)]
  { id: 'bench_press', group: 'chest', rank: 4, name: 'Bench press', measures: ['weight', 'reps'], equipment: ['barbell', 'bench'], muscles: ['chest', 'triceps'], focus: ['chest', 'arms'], goals: ['strength', 'muscle'], tier: 4, unlock: { type: 'any', rules: [{ type: 'all', rules: [{ type: 'sessions', count: 15 }, { type: 'record', exerciseId: 'push_up', value: 15 }] }, { type: 'all', rules: [{ type: 'record', exerciseId: 'db_bench_press', value: 10, measure: 'reps', loaded: true }, { type: 'sessions', count: 15 }] }] }, cue: 'Feet flat, bar to mid-chest, press up. Use a spotter for heavy sets.', demo: 'Barbell_Bench_Press_-_Medium_Grip' },

  // ================= Back (back) =================
  // Bodyweight ladder
  // NEW 2026-11-30. Unloaded upper-back starter. [C]
  { id: 'prone_y_raise', group: 'back', rank: 1, name: 'Floor Y raise', measures: ['reps'], equipment: [], muscles: ['upper back', 'rear shoulders'], focus: ['back', 'shoulders'], goals: ['muscle', 'stamina'], tier: 1, unlock: { type: 'start' }, cue: 'Lie face down, arms in a Y, thumbs up. Lift your arms a little, squeeze your shoulder blades, lower slowly.' },
  // NEW 2026-11-30. The only no-equipment horizontal pull; small lean = easy. [C]
  { id: 'door_frame_row', group: 'back', rank: 2, name: 'Door frame row', measures: ['reps'], equipment: [], muscles: ['back', 'biceps'], focus: ['back', 'arms'], goals: ['muscle', 'lean'], tier: 1, unlock: { type: 'start' }, cue: 'Feet close to a solid door frame, hold both sides, lean back a little. Pull your chest in, lower slowly.' },
  // Secret; back extension [C]
  { id: 'superman_hold', group: 'back', rank: 3, name: 'Superman hold', measures: ['time'], equipment: [], muscles: ['lower back', 'glutes'], focus: ['back'], goals: ['stamina'], tier: 0, unlock: { type: 'secret' }, cue: 'Lie face down, lift arms and legs a little, hold.', requires: 'bird_dog', demo: 'Superman' },
  // Equipment ladder
  // Horizontal pull at home, step 1 [S2 (equipment type not decisive), C]
  // Starter since 2026-11-30 (was tier 3: {type:sessions,count:7}). Counts toward gear only once that old rule is met.
  { id: 'band_row', group: 'back', rank: 1, name: 'Band row', measures: ['reps'], equipment: ['resistance_band'], muscles: ['back', 'biceps'], focus: ['back', 'arms'], goals: ['muscle', 'lean'], tier: 1, unlock: { type: 'start' }, gearRule: { type: 'sessions', count: 7 }, cue: 'Band anchored at chest height. Pull elbows back, squeeze shoulder blades, return slowly.' },
  // Horizontal pull with load. Moved earlier: multi-joint before single-joint [S1, S2]
  // Starter since 2026-11-30 (was tier 3: {type:sessions,count:6}). Counts toward gear only once that old rule is met.
  { id: 'db_row', group: 'back', rank: 2, name: 'Dumbbell row', measures: ['weight', 'reps'], equipment: ['dumbbell'], muscles: ['back', 'biceps'], focus: ['back', 'arms'], goals: ['muscle', 'strength', 'lean'], tier: 1, unlock: { type: 'start' }, gearRule: { type: 'sessions', count: 6 }, cue: 'Flat back, pull the weight to your hip, lower slowly.', demo: 'One-Arm_Dumbbell_Row' },
  // Vertical pull with a machine (gym regression of the pull-up) [S2]
  { id: 'lat_pulldown', group: 'back', rank: 3, name: 'Lat pulldown', measures: ['weight', 'reps'], equipment: ['cable_machine'], muscles: ['back', 'biceps'], focus: ['back', 'arms'], goals: ['muscle', 'strength', 'lean'], tier: 3, unlock: { type: 'sessions', count: 12 }, cue: 'Pull the bar to your upper chest, elbows down and back.', demo: 'Wide-Grip_Lat_Pulldown' },
  // Round 2: variation of dead_hang [C]
  { id: 'scapular_pull_up', group: 'back', rank: 4, name: 'Scapular pull-up', measures: ['reps'], equipment: ['pullup_bar'], muscles: ['back', 'shoulders'], focus: ['back'], goals: ['strength'], base: 'dead_hang', tier: 3, unlock: { type: 'all', rules: [{ type: 'record', exerciseId: 'dead_hang', value: 15 }] }, cue: 'Hang with straight arms. Pull your shoulders down to rise a little, lower slowly. Arms stay straight.', demo: 'Scapular_Pull-Up' },
  // Horizontal pull, step 2 (bodyweight). Bar at waist height [S16]
  { id: 'inverted_row', group: 'back', rank: 5, name: 'Inverted row', measures: ['reps'], equipment: ['squat_rack'], muscles: ['back', 'biceps'], focus: ['back', 'arms'], goals: ['muscle', 'strength', 'lean'], tier: 3, unlock: { type: 'sessions', count: 10 }, cue: 'Bar at waist height, body straight, heels down. Pull chest to bar, lower slowly.', demo: 'Inverted_Row' },
  // Vertical pull, step 2 (lowering only) [C]
  { id: 'negative_pull_up', group: 'back', rank: 6, name: 'Negative pull-up', measures: ['reps'], equipment: ['pullup_bar'], muscles: ['back', 'biceps'], focus: ['back', 'arms'], goals: ['strength', 'muscle'], tier: 4, unlock: { type: 'record', exerciseId: 'dead_hang', value: 30 }, cue: 'Step up so your chin is over the bar. Lower yourself slowly, about 3–5 seconds. Step down.' },
  // Vertical pull, step 3 [C]
  { id: 'pull_up', group: 'back', rank: 7, name: 'Pull-up', measures: ['reps'], equipment: ['pullup_bar'], muscles: ['back', 'biceps'], focus: ['back', 'arms'], goals: ['strength', 'muscle'], tier: 4, unlock: { type: 'record', exerciseId: 'negative_pull_up', value: 5 }, cue: 'Hang with straight arms, pull chin over the bar, lower slowly.', demo: 'Pullups' },
  // Hinge with a barbell, last step [S2, C]
  { id: 'deadlift', group: 'back', rank: 8, name: 'Deadlift', measures: ['weight', 'reps'], equipment: ['barbell'], muscles: ['back', 'glutes', 'hamstrings'], focus: ['back', 'legs'], goals: ['strength', 'muscle'], tier: 5, unlock: { type: 'all', rules: [{ type: 'level', level: 10 }, { type: 'any', rules: [{ type: 'record', exerciseId: 'db_rdl', value: 10, measure: 'reps' }, { type: 'record', exerciseId: 'single_leg_glute_bridge', value: 15 }] }] }, cue: 'Bar over mid-foot, flat back, push the floor away. Start light.', demo: 'Barbell_Deadlift' },
  // Vertical pull + dip, top skill [C]
  { id: 'muscle_up', group: 'back', rank: 9, name: 'Muscle-up', measures: ['reps'], equipment: ['pullup_bar'], muscles: ['back', 'chest', 'triceps'], focus: ['back', 'arms', 'chest'], goals: ['strength'], tier: 6, unlock: { type: 'record', exerciseId: 'pull_up', value: 12 }, cue: 'Explosive pull-up, lean over the bar, press to straight arms.' },

  // ================= Shoulders (shoulders) =================
  // Bodyweight ladder
  // Round 2: variation of plank [S24 (02024), C]
  // Starter since 2026-11-30 (was tier 3: {type:all,rules:[{type:record,exerciseId:plank,value:20}]}). Counts toward gear only once that old rule is met.
  { id: 'high_plank', group: 'shoulders', rank: 1, name: 'High plank', measures: ['time'], equipment: [], muscles: ['core', 'shoulders', 'chest'], focus: ['core', 'shoulders'], goals: ['stamina', 'strength'], base: 'plank', tier: 1, unlock: { type: 'start' }, gearRule: { type: 'all', rules: [{ type: 'record', exerciseId: 'plank', value: 20 }] }, cue: 'Hands under shoulders, arms straight, body in one line. Squeeze glutes, breathe.' },
  // NEW 2026-11-30. Regression of the pike push-up. [C (same idea as S9: hands higher = lighter)]
  { id: 'incline_pike_push_up', group: 'shoulders', rank: 2, name: 'Hands-up pike push-up', measures: ['reps'], equipment: [], muscles: ['shoulders', 'triceps'], focus: ['shoulders', 'arms'], goals: ['muscle', 'strength'], base: 'pike_push_up', tier: 1, unlock: { type: 'start' }, cue: 'Hands on a sturdy chair against a wall, hips high. Bend your elbows, head toward the seat, push back up.' },
  // Round 2: variation of plank [C]
  // 2026-11-30: main's rule kept as the first branch, OR a new path. [C; numbers [My suggestion]]
  { id: 'plank_shoulder_tap', group: 'shoulders', rank: 3, name: 'Plank shoulder tap', measures: ['reps'], equipment: [], muscles: ['core', 'shoulders'], focus: ['core', 'shoulders'], goals: ['stamina', 'strength'], base: 'plank', tier: 3, unlock: { type: 'any', rules: [{ type: 'all', rules: [{ type: 'record', exerciseId: 'plank', value: 40 }, { type: 'record', exerciseId: 'push_up', value: 10 }] }, { type: 'all', rules: [{ type: 'record', exerciseId: 'high_plank', value: 30 }, { type: 'sessions', count: 5 }] }] }, cue: 'High plank, feet wide. Tap one shoulder, then the other; keep hips still. Count both sides.' },
  // Vertical push, step 1 (home shoulder press) [C]
  // 2026-11-30: main's rule kept as the first branch, OR a new path. [C; numbers [My suggestion]]
  { id: 'pike_push_up', group: 'shoulders', rank: 4, name: 'Pike push-up', measures: ['reps'], equipment: [], muscles: ['shoulders', 'triceps'], focus: ['shoulders', 'arms'], goals: ['muscle', 'strength'], tier: 3, unlock: { type: 'any', rules: [{ type: 'record', exerciseId: 'push_up', value: 12 }, { type: 'all', rules: [{ type: 'record', exerciseId: 'incline_pike_push_up', value: 12 }, { type: 'sessions', count: 4 }] }] }, cue: 'Hips high, body in an upside-down V. Lower your head toward the floor between your hands, push up.' },
  // NEW 2026-11-30. More body weight on the hands. [C; numbers [My suggestion]]
  { id: 'elevated_pike_push_up', group: 'shoulders', rank: 5, name: 'Feet-up pike push-up', measures: ['reps'], equipment: [], muscles: ['shoulders', 'triceps'], focus: ['shoulders', 'arms'], goals: ['strength', 'muscle'], base: 'pike_push_up', tier: 4, unlock: { type: 'all', rules: [{ type: 'record', exerciseId: 'pike_push_up', value: 12 }, { type: 'sessions', count: 8 }] }, cue: 'Feet on a sturdy chair against a wall, hands on the floor, hips high. Lower your head toward the floor, push up.' },
  // NEW 2026-11-30. Learn to get up and down before pressing upside down. [S37 (B) for the warning; C for the order]
  { id: 'wall_handstand_hold', group: 'shoulders', rank: 6, name: 'Wall handstand hold', measures: ['time'], equipment: [], muscles: ['shoulders', 'triceps', 'core'], focus: ['shoulders', 'core'], goals: ['strength'], base: 'handstand_push_up', tier: 5, unlock: { type: 'all', rules: [{ type: 'record', exerciseId: 'elevated_pike_push_up', value: 10 }, { type: 'sessions', count: 12 }] }, cue: 'Clear wall, walk your feet up, arms straight, hold. Come down if dizzy. High blood pressure or eye problems: ask a doctor.' },
  // Vertical push, last step [C]
  // 2026-11-30: main's rule kept as the first branch, OR a new path. [S37 (B), C]
  // Cue 2026-11-30: safety line from docs/research/2026-11-29-body-part-ladder.md section 6.3.
  { id: 'handstand_push_up', group: 'shoulders', rank: 7, name: 'Wall handstand push-up', measures: ['reps'], equipment: [], muscles: ['shoulders', 'triceps'], focus: ['shoulders', 'arms'], goals: ['strength'], tier: 6, unlock: { type: 'any', rules: [{ type: 'all', rules: [{ type: 'level', level: 20 }, { type: 'record', exerciseId: 'pike_push_up', value: 15 }] }, { type: 'all', rules: [{ type: 'record', exerciseId: 'wall_handstand_hold', value: 30 }, { type: 'record', exerciseId: 'elevated_pike_push_up', value: 12 }, { type: 'sessions', count: 20 }] }] }, cue: 'Handstand against a wall, lower head to a pad, press up. Spotter at first. High blood pressure or eye problems: ask a doctor.', demo: 'Handstand_Push-Ups' },
  // Equipment ladder
  // Round 2: variation of band_row [C]
  // Starter since 2026-11-30 (was tier 3: {type:all,rules:[{type:record,exerciseId:band_row,value:12}]}). Counts toward gear only once that old rule is met.
  { id: 'band_pull_apart', group: 'shoulders', rank: 1, name: 'Band pull-apart', measures: ['reps'], equipment: ['resistance_band'], muscles: ['upper back', 'rear shoulders'], focus: ['back', 'shoulders'], goals: ['muscle', 'lean'], base: 'band_row', tier: 1, unlock: { type: 'start' }, gearRule: { type: 'all', rules: [{ type: 'record', exerciseId: 'band_row', value: 12 }] }, cue: 'Arms straight at chest height. Pull the band apart to your chest, squeeze shoulder blades, return slowly.', demo: 'Band_Pull_Apart' },
  // Vertical push with load [S1]
  // Starter since 2026-11-30 (was tier 3: {type:sessions,count:12}). Counts toward gear only once that old rule is met.
  { id: 'db_press', group: 'shoulders', rank: 2, name: 'Dumbbell shoulder press', measures: ['weight', 'reps'], equipment: ['dumbbell'], muscles: ['shoulders', 'triceps'], focus: ['shoulders', 'arms'], goals: ['muscle', 'strength', 'lean'], tier: 1, unlock: { type: 'start' }, gearRule: { type: 'sessions', count: 12 }, cue: 'Start at shoulders, press straight up, do not arch your back.', demo: 'Dumbbell_Shoulder_Press' },
  // NEW 2026-11-30. Single-joint after the press. 5 sessions (doc: 4) so it does not open with sit-up and jumping jack [game-designer pacing, 2026-11-30]. [S1 (A: multi-joint before single-joint); numbers [My suggestion]]
  { id: 'db_lateral_raise', group: 'shoulders', rank: 3, name: 'Dumbbell side raise', measures: ['weight', 'reps'], equipment: ['dumbbell'], muscles: ['side shoulders'], focus: ['shoulders'], goals: ['muscle', 'lean'], tier: 2, unlock: { type: 'all', rules: [{ type: 'record', exerciseId: 'db_press', value: 10, measure: 'reps', loaded: true }, { type: 'sessions', count: 5 }] }, cue: 'Light dumbbells at your sides. Raise your arms out to shoulder height, lower slowly. No swinging.' },
  // Vertical push with a barbell [S2, C]
  { id: 'overhead_press', group: 'shoulders', rank: 4, name: 'Barbell overhead press', measures: ['weight', 'reps'], equipment: ['barbell'], muscles: ['shoulders', 'triceps'], focus: ['shoulders', 'arms'], goals: ['strength', 'muscle'], tier: 5, unlock: { type: 'all', rules: [{ type: 'level', level: 12 }, { type: 'any', rules: [{ type: 'record', exerciseId: 'db_press', value: 8, measure: 'reps' }, { type: 'record', exerciseId: 'pike_push_up', value: 10 }] }] }, cue: 'Bar at collarbone, squeeze glutes, press straight up. Start light.', demo: 'Standing_Military_Press' },

  // ================= Biceps (biceps) =================
  // Bodyweight ladder
  // NEW 2026-11-30. Isometric; effort is self-set, so the record is a rough guide. [C]
  { id: 'towel_curl_hold', group: 'biceps', rank: 1, name: 'Towel curl hold', measures: ['time'], equipment: [], muscles: ['biceps', 'forearms'], focus: ['arms'], goals: ['strength', 'stamina'], tier: 1, unlock: { type: 'start' }, cue: 'Stand on the middle of a towel, hold both ends, elbows bent. Pull up hard and hold. Keep breathing.' },
  // NEW 2026-11-30. Body weight as the load; small lean = easy. [C]
  { id: 'door_frame_curl', group: 'biceps', rank: 2, name: 'Door frame curl', measures: ['reps'], equipment: [], muscles: ['biceps', 'forearms'], focus: ['arms'], goals: ['muscle'], tier: 1, unlock: { type: 'start' }, cue: 'Stand close to a solid door frame, one hand grips it palm up, lean back a little. Curl yourself in. Count both arms.' },
  // Equipment ladder
  // NEW 2026-11-30. [S36 (A)]
  { id: 'band_curl', group: 'biceps', rank: 1, name: 'Band curl', measures: ['reps'], equipment: ['resistance_band'], muscles: ['biceps'], focus: ['arms'], goals: ['muscle', 'lean'], tier: 1, unlock: { type: 'start' }, cue: 'Stand on the band, elbows at your sides. Curl up, lower slowly. Check the band for tears.' },
  // Single-joint arm move, after the rows and presses [S1]
  // Starter since 2026-11-30 (was tier 3: {type:sessions,count:14}). Counts toward gear only once that old rule is met.
  { id: 'db_curl', group: 'biceps', rank: 2, name: 'Dumbbell curl', measures: ['weight', 'reps'], equipment: ['dumbbell'], muscles: ['biceps'], focus: ['arms'], goals: ['muscle'], tier: 1, unlock: { type: 'start' }, gearRule: { type: 'sessions', count: 14 }, cue: 'Elbows fixed at your sides. Lift, then lower slowly.', demo: 'Dumbbell_Bicep_Curl' },
  // NEW 2026-11-30. Variation. 5 sessions (doc: 4) so it does not open with pull-up and chin-up [game-designer pacing, 2026-11-30]. [C; numbers [My suggestion]]
  { id: 'hammer_curl', group: 'biceps', rank: 3, name: 'Hammer curl', measures: ['weight', 'reps'], equipment: ['dumbbell'], muscles: ['biceps', 'forearms'], focus: ['arms'], goals: ['muscle', 'strength'], base: 'db_curl', tier: 2, unlock: { type: 'all', rules: [{ type: 'record', exerciseId: 'db_curl', value: 12, measure: 'reps', loaded: true }, { type: 'sessions', count: 5 }] }, cue: 'Thumbs up, elbows at your sides. Curl up, lower slowly. No swinging.' },
  // Round 2: variation of negative_pull_up [S32, C]
  { id: 'chin_up', group: 'biceps', rank: 4, name: 'Chin-up', measures: ['reps'], equipment: ['pullup_bar'], muscles: ['back', 'biceps'], focus: ['back', 'arms'], goals: ['strength', 'muscle'], base: 'negative_pull_up', tier: 4, unlock: { type: 'all', rules: [{ type: 'record', exerciseId: 'negative_pull_up', value: 4 }] }, cue: 'Palms facing you, hands shoulder-width. Pull chin over the bar, lower slowly.', demo: 'Chin-Up' },

  // ================= Triceps (triceps) =================
  // Bodyweight ladder
  // NEW 2026-11-30. Regression of the close-grip push-up. [S9 (B: hands higher = lighter), S31 (B)]
  { id: 'close_incline_push_up', group: 'triceps', rank: 1, name: 'Close-hand incline push-up', measures: ['reps'], equipment: [], muscles: ['triceps', 'chest'], focus: ['arms', 'chest'], goals: ['muscle', 'lean'], base: 'close_grip_push_up', tier: 1, unlock: { type: 'start' }, cue: 'Hands close on a sturdy table or counter, elbows by your ribs. Lower your chest to the edge, push away.' },
  // NEW 2026-11-30. Bodyweight triceps-only move; steeper body = easier. [C]
  { id: 'table_triceps_extension', group: 'triceps', rank: 2, name: 'Table triceps extension', measures: ['reps'], equipment: [], muscles: ['triceps'], focus: ['arms'], goals: ['muscle'], tier: 1, unlock: { type: 'start' }, cue: 'Hands on a sturdy table edge, body straight. Bend only your elbows, head toward the table, push back.' },
  // Round 2: variation of push_up [S31 (narrow > wide activation), C]
  // 2026-11-30: main's rule kept as the first branch, OR a new path. [S31 (B), S9 (B); numbers [My suggestion]]
  { id: 'close_grip_push_up', group: 'triceps', rank: 3, name: 'Close-grip push-up', measures: ['reps'], equipment: [], muscles: ['triceps', 'chest', 'shoulders'], focus: ['arms', 'chest'], goals: ['muscle', 'strength'], base: 'push_up', tier: 3, unlock: { type: 'any', rules: [{ type: 'all', rules: [{ type: 'record', exerciseId: 'push_up', value: 12 }, { type: 'record', exerciseId: 'wide_push_up', value: 10 }] }, { type: 'any', rules: [{ type: 'all', rules: [{ type: 'record', exerciseId: 'close_incline_push_up', value: 15 }, { type: 'sessions', count: 4 }] }, { type: 'all', rules: [{ type: 'record', exerciseId: 'push_up', value: 11 }, { type: 'sessions', count: 12 }] }] }] }, cue: 'Hands under your shoulders, elbows close to your sides. Body straight, chest down, push up.', demo: 'Push-Ups_-_Close_Triceps_Position' },
  // NEW 2026-11-30. Dip pattern at home; 90 degrees max. [C; numbers [My suggestion]]
  { id: 'chair_dip', group: 'triceps', rank: 4, name: 'Chair dip (knees bent)', measures: ['reps'], equipment: [], muscles: ['triceps', 'shoulders'], focus: ['arms'], goals: ['muscle', 'strength'], tier: 3, unlock: { type: 'all', rules: [{ type: 'any', rules: [{ type: 'record', exerciseId: 'close_grip_push_up', value: 10 }, { type: 'record', exerciseId: 'table_triceps_extension', value: 15 }] }, { type: 'sessions', count: 6 }] }, cue: 'Hands on a sturdy chair behind you, knees bent. Lower until elbows reach 90 degrees, push up. Stop if a shoulder hurts.' },
  // Horizontal push, triceps branch [C]
  // 2026-11-30: main's rule kept as the first branch, OR a new path. [C; numbers [My suggestion]]
  { id: 'diamond_push_up', group: 'triceps', rank: 5, name: 'Diamond push-up', measures: ['reps'], equipment: [], muscles: ['triceps', 'chest'], focus: ['arms', 'chest'], goals: ['muscle', 'strength'], tier: 4, unlock: { type: 'any', rules: [{ type: 'record', exerciseId: 'push_up', value: 25 }, { type: 'all', rules: [{ type: 'record', exerciseId: 'close_grip_push_up', value: 15 }, { type: 'sessions', count: 10 }] }] }, cue: 'Hands together under your chest, elbows close to the body.' },
  // Equipment ladder
  // NEW 2026-11-30. [S36 (A)]
  { id: 'band_triceps_extension', group: 'triceps', rank: 1, name: 'Band overhead extension', measures: ['reps'], equipment: ['resistance_band'], muscles: ['triceps'], focus: ['arms'], goals: ['muscle', 'lean'], tier: 1, unlock: { type: 'start' }, cue: 'Stand on the band, hands behind your head, elbows up. Straighten your arms, lower slowly. Check the band for tears.' },
  // NEW 2026-11-30. Light single-joint starter. [C]
  { id: 'db_kickback', group: 'triceps', rank: 2, name: 'Dumbbell kickback', measures: ['weight', 'reps'], equipment: ['dumbbell'], muscles: ['triceps'], focus: ['arms'], goals: ['muscle'], tier: 1, unlock: { type: 'start' }, cue: 'One hand on a chair, flat back. Upper arm still by your side, straighten the arm back. Light weight.' },
  // NEW 2026-11-30. [C; numbers [My suggestion]]
  { id: 'db_overhead_extension', group: 'triceps', rank: 3, name: 'Dumbbell overhead extension', measures: ['weight', 'reps'], equipment: ['dumbbell'], muscles: ['triceps'], focus: ['arms'], goals: ['muscle', 'strength'], tier: 3, unlock: { type: 'all', rules: [{ type: 'any', rules: [{ type: 'record', exerciseId: 'db_kickback', value: 12, measure: 'reps', loaded: true }, { type: 'record', exerciseId: 'band_triceps_extension', value: 15 }] }, { type: 'sessions', count: 6 }] }, cue: 'Hold one dumbbell overhead in both hands. Lower it behind your head, elbows forward, press up. Start light.' },
  // Vertical push down (dip) [C]
  // 2026-11-30: main's rule kept as the first branch, OR a new path. [C; numbers [My suggestion]]
  { id: 'dips', group: 'triceps', rank: 4, name: 'Dips', measures: ['reps'], equipment: ['dip_bars'], muscles: ['triceps', 'chest'], focus: ['arms', 'chest'], goals: ['muscle', 'strength'], tier: 4, unlock: { type: 'any', rules: [{ type: 'record', exerciseId: 'push_up', value: 25 }, { type: 'all', rules: [{ type: 'record', exerciseId: 'chair_dip', value: 15 }, { type: 'sessions', count: 12 }] }] }, cue: 'Lower until elbows are at 90 degrees, push back up. Stop if your shoulder hurts.', demo: 'Parallel_Bar_Dip' },

  // ================= Forearms & grip (forearms_grip) =================
  // Bodyweight ladder
  // NEW 2026-11-30. Effort is self-set; the record is a rough guide. [C]
  { id: 'towel_squeeze_hold', group: 'forearms_grip', rank: 1, name: 'Towel squeeze hold', measures: ['time'], equipment: [], muscles: ['forearms', 'grip'], focus: ['arms'], goals: ['strength'], tier: 1, unlock: { type: 'start' }, cue: 'Roll up a towel and squeeze it hard in one hand. Hold and keep breathing. Time one hand, then the other.' },
  // NEW 2026-11-30. [C]
  { id: 'towel_wring', group: 'forearms_grip', rank: 2, name: 'Towel wring', measures: ['reps'], equipment: [], muscles: ['forearms', 'grip'], focus: ['arms'], goals: ['strength', 'stamina'], tier: 1, unlock: { type: 'start' }, cue: 'Hold a rolled towel in both hands. Wring it hard one way, then the other. Count both ways.' },
  // Equipment ladder
  // Vertical pull, step 1 (grip and shoulder base) [C]
  // Starter since 2026-11-30 (was tier 3: {type:sessions,count:8}). Counts toward gear only once that old rule is met.
  { id: 'dead_hang', group: 'forearms_grip', rank: 1, name: 'Dead hang', measures: ['time'], equipment: ['pullup_bar'], muscles: ['grip', 'shoulders', 'back'], focus: ['back', 'arms'], goals: ['strength'], tier: 1, unlock: { type: 'start' }, gearRule: { type: 'sessions', count: 8 }, cue: 'Hang with straight arms, shoulders pulled slightly down. Step down, do not drop.' },
  // NEW 2026-11-30. Beat = same weight, longer time. [C (loaded carries: coaching practice)]
  { id: 'farmer_carry', group: 'forearms_grip', rank: 2, name: 'Farmer carry', measures: ['weight', 'time'], beat: { kind: 'same', fixed: 'weight', beat: 'time' }, equipment: ['dumbbell'], muscles: ['grip', 'forearms', 'core'], focus: ['arms', 'core'], goals: ['strength', 'stamina'], tier: 1, unlock: { type: 'start' }, cue: 'A dumbbell in each hand, stand tall, walk slowly. Same weight to compare. Set them down, do not drop.' },

  // ================= Abs & core (core) =================
  // Bodyweight ladder
  // Hip flexion / low-impact cardio, step 1 (Renz already does these) [S4 (moderate calisthenics, by class)]
  // Starter since 2026-11-30 (was tier 2: {type:sessions,count:3}). Counts toward gear only once that old rule is met.
  { id: 'knee_raise', group: 'core', rank: 1, name: 'Standing knee raise', measures: ['reps', 'time'], equipment: [], muscles: ['core', 'hip flexors'], focus: ['core', 'cardio'], goals: ['stamina', 'lose_weight'], tier: 1, unlock: { type: 'start' }, gearRule: { type: 'sessions', count: 3 }, cue: 'Stand tall. Drive one knee to hip height, switch. Count both legs.' },
  // Core anti-extension, step 1 (low spine load) [S17, S4]
  // Starter since 2026-11-30 (was tier 2: {type:sessions,count:5}). Counts toward gear only once that old rule is met.
  { id: 'dead_bug', group: 'core', rank: 2, name: 'Dead bug', measures: ['reps'], equipment: [], muscles: ['core'], focus: ['core'], goals: ['stamina'], tier: 1, unlock: { type: 'start' }, gearRule: { type: 'sessions', count: 5 }, cue: 'On your back, arms up, knees over hips. Lower opposite arm and leg slowly, low back stays down. Count both sides.', demo: 'Dead_Bug' },
  // NEW 2026-11-30. The abs crunch before the sit-up. Doc: dead bug 10 + 2 sessions. Now dead bug 8 + 2 sessions OR 2 days in a row: keeps Boss R's "2 days in a row unlocks a new one" (squat is a starter now) and stops it opening with bird dog [game-designer pacing, 2026-11-30]. [S17 (C: lower spine load than a sit-up); numbers [My suggestion]]
  { id: 'curl_up', group: 'core', rank: 3, name: 'Curl-up', measures: ['reps'], equipment: [], muscles: ['abs'], focus: ['core'], goals: ['stamina', 'muscle'], base: 'sit_up', tier: 2, unlock: { type: 'any', rules: [{ type: 'all', rules: [{ type: 'record', exerciseId: 'dead_bug', value: 8 }, { type: 'sessions', count: 2 }] }, { type: 'streak', days: 2 }] }, cue: 'On your back, one knee bent, hands under your low back. Lift head and shoulders a little, hold 2 s, lower.' },
  // Round 2: variation of dead_bug [S17]
  { id: 'bird_dog', group: 'core', rank: 4, name: 'Bird dog', measures: ['reps'], equipment: [], muscles: ['core', 'lower back', 'glutes'], focus: ['core', 'back'], goals: ['stamina'], base: 'dead_bug', tier: 2, unlock: { type: 'all', rules: [{ type: 'record', exerciseId: 'dead_bug', value: 10 }] }, cue: 'On hands and knees, back flat. Reach one arm and the opposite leg out long, hold 2 seconds, switch. Count both sides.' },
  // Core anti-extension, step 2 (hold) [S4 (2.8 MET), S17]
  { id: 'plank', group: 'core', rank: 5, name: 'Plank', measures: ['time'], equipment: [], muscles: ['core', 'shoulders'], focus: ['core', 'shoulders'], goals: ['stamina', 'strength'], tier: 2, unlock: { type: 'any', rules: [{ type: 'record', exerciseId: 'push_up', value: 12 }, { type: 'record', exerciseId: 'dead_bug', value: 12 }] }, cue: 'Forearms down, body in one line. Squeeze glutes, breathe.', demo: 'Plank' },
  // Trunk flexion. Kept for Renz's data; not a gate for anything [S17 (spine load caution)]
  { id: 'sit_up', group: 'core', rank: 6, name: 'Sit-up', measures: ['reps'], equipment: [], muscles: ['core'], focus: ['core'], goals: ['stamina'], tier: 2, unlock: { type: 'any', rules: [{ type: 'streak', days: 4 }, { type: 'sessions', count: 7 }] }, cue: 'Knees bent, feet flat. Curl up slowly; do not pull your neck. Stop if your back hurts.', demo: 'Sit-Up' },
  // Core anti-side-bend (time one side) [S17]
  { id: 'side_plank', group: 'core', rank: 7, name: 'Side plank', measures: ['time'], equipment: [], muscles: ['obliques', 'shoulders'], focus: ['core'], goals: ['stamina', 'strength'], tier: 3, unlock: { type: 'record', exerciseId: 'plank', value: 30 }, cue: 'On one forearm, feet stacked, hips high in one line. Time one side, then the other.', demo: 'Side_Bridge' },
  // Hip flexion, step 2 (longer lever; needs dead-bug control). Renz already does these [S17]
  { id: 'leg_raise', group: 'core', rank: 8, name: 'Lying leg raise', measures: ['reps'], equipment: [], muscles: ['core', 'hip flexors'], focus: ['core'], goals: ['stamina', 'strength'], tier: 3, unlock: { type: 'record', exerciseId: 'dead_bug', value: 16 }, cue: 'On your back, hands under hips. Raise straight legs, lower slowly, low back stays down.' },
  // Moving plank / conditioning [S11]
  { id: 'mountain_climber', group: 'core', rank: 9, name: 'Mountain climber', measures: ['reps', 'time'], equipment: [], muscles: ['core', 'shoulders', 'heart'], focus: ['core', 'cardio'], goals: ['stamina', 'lose_weight', 'lean'], tier: 3, unlock: { type: 'record', exerciseId: 'plank', value: 45 }, cue: 'High plank. Drive knees to chest fast. Count both legs.', demo: 'Mountain_Climbers' },
  // Round 2: variation of dead_bug [C]
  { id: 'hollow_hold', group: 'core', rank: 10, name: 'Hollow hold', measures: ['time'], equipment: [], muscles: ['core'], focus: ['core'], goals: ['strength', 'stamina'], base: 'dead_bug', tier: 3, unlock: { type: 'all', rules: [{ type: 'record', exerciseId: 'dead_bug', value: 20 }, { type: 'record', exerciseId: 'plank', value: 30 }] }, cue: 'On your back, low back pressed down. Lift shoulders and legs a little and hold. Bend knees to make it easier.' },
  // Secret; safe at any level [C]
  { id: 'bear_crawl', group: 'core', rank: 11, name: 'Bear crawl', measures: ['time'], equipment: [], muscles: ['full body'], focus: ['core', 'shoulders', 'cardio'], goals: ['stamina'], tier: 0, unlock: { type: 'secret' }, cue: 'Hands and feet, knees just off the floor. Crawl forward and back.', requires: 'plank' },
  // Equipment ladder
  // NEW 2026-11-30. Count both sides in the reps. [C (anti-rotation; S17 family)]
  { id: 'band_pallof_press', group: 'core', rank: 1, name: 'Band Pallof press', measures: ['reps'], equipment: ['resistance_band'], muscles: ['core', 'obliques'], focus: ['core'], goals: ['strength', 'stamina'], tier: 1, unlock: { type: 'start' }, cue: 'Band tied to something solid at chest height, at your side. Press your hands straight out; do not let it twist you.' },
  // NEW 2026-11-30. Beat = same weight, longer time. [C (loaded carries)]
  { id: 'suitcase_carry', group: 'core', rank: 2, name: 'Suitcase carry', measures: ['weight', 'time'], beat: { kind: 'same', fixed: 'weight', beat: 'time' }, equipment: ['dumbbell'], muscles: ['obliques', 'core', 'grip'], focus: ['core'], goals: ['strength', 'stamina'], tier: 1, unlock: { type: 'start' }, cue: 'One dumbbell in one hand, stand tall, walk slowly without leaning. Switch hands. Same weight to compare.' },
  // NEW 2026-11-30. Regression of the hanging leg raise. [C; numbers [My suggestion]]
  { id: 'hanging_knee_raise', group: 'core', rank: 3, name: 'Hanging knee raise', measures: ['reps'], equipment: ['pullup_bar'], muscles: ['abs', 'hip flexors', 'grip'], focus: ['core'], goals: ['strength', 'muscle'], base: 'hanging_leg_raise', tier: 3, unlock: { type: 'all', rules: [{ type: 'record', exerciseId: 'dead_hang', value: 20 }, { type: 'any', rules: [{ type: 'record', exerciseId: 'knee_raise', value: 30 }, { type: 'record', exerciseId: 'leg_raise', value: 10 }] }, { type: 'sessions', count: 6 }] }, cue: 'Hang still from the bar. Lift your knees to hip height, lower slowly. No swinging. Step down, do not drop.' },
  // Core anti-extension, last step [C]
  { id: 'ab_rollout', group: 'core', rank: 4, name: 'Ab wheel rollout (knees)', measures: ['reps'], equipment: ['ab_wheel'], muscles: ['core', 'shoulders'], focus: ['core'], goals: ['strength'], tier: 5, unlock: { type: 'record', exerciseId: 'plank', value: 90 }, cue: 'On your knees, roll out only as far as your back stays flat, roll back. Start short.', demo: 'Ab_Roller' },
  // Hip flexion, last step (needs the leg raise and the grip) [C]
  // 2026-11-30: main's rule kept as the first branch, OR a new path. [C; numbers [My suggestion]]
  { id: 'hanging_leg_raise', group: 'core', rank: 5, name: 'Hanging leg raise', measures: ['reps'], equipment: ['pullup_bar'], muscles: ['core', 'hip flexors'], focus: ['core'], goals: ['strength'], tier: 5, unlock: { type: 'any', rules: [{ type: 'all', rules: [{ type: 'record', exerciseId: 'leg_raise', value: 15 }, { type: 'record', exerciseId: 'dead_hang', value: 30 }] }, { type: 'all', rules: [{ type: 'record', exerciseId: 'hanging_knee_raise', value: 12 }, { type: 'sessions', count: 12 }] }] }, cue: 'Hang still, raise straight legs to hip height, lower slowly. Bend knees to make it easier.', demo: 'Hanging_Leg_Raise' },

  // ================= Legs (legs) =================
  // Bodyweight ladder
  // NEW 2026-11-30. Regression of the squat. [S38 (B: valid test of leg strength)]
  { id: 'chair_squat', group: 'legs', rank: 1, name: 'Sit-to-stand', measures: ['reps'], equipment: [], muscles: ['quads', 'glutes'], focus: ['legs'], goals: ['muscle', 'lean'], base: 'squat', tier: 1, unlock: { type: 'start' }, cue: 'Sit on a sturdy chair against a wall. Stand up without your hands, sit down slowly.' },
  // Squat pattern, step 1 [S1]
  // Starter since 2026-11-30 (was tier 2: {type:streak,days:2}). Counts toward gear only once that old rule is met.
  { id: 'squat', group: 'legs', rank: 2, name: 'Bodyweight squat', measures: ['reps'], equipment: [], muscles: ['quads', 'glutes'], focus: ['legs'], goals: ['muscle', 'lean'], tier: 1, unlock: { type: 'start' }, gearRule: { type: 'streak', days: 2 }, cue: 'Feet shoulder-width. Sit back until thighs are level, chest up.', demo: 'Bodyweight_Squat' },
  // Round 2: variation of squat [C]
  // 2026-11-30: main's rule kept as the first branch, OR a new path. [C; S1 (A) for 8-12 reps; numbers [My suggestion]]
  { id: 'sumo_squat', group: 'legs', rank: 3, name: 'Sumo squat', measures: ['reps'], equipment: [], muscles: ['quads', 'glutes', 'adductors'], focus: ['legs'], goals: ['muscle', 'lean'], base: 'squat', tier: 3, unlock: { type: 'any', rules: [{ type: 'all', rules: [{ type: 'record', exerciseId: 'squat', value: 12 }, { type: 'sessions', count: 6 }] }, { type: 'all', rules: [{ type: 'record', exerciseId: 'squat', value: 10 }, { type: 'sessions', count: 20 }] }] }, cue: 'Feet wide, toes turned out. Knees follow your toes, sit down, chest up.' },
  // Squat pattern, step 2 (one leg, static, easier balance than a lunge) [S22]
  { id: 'split_squat', group: 'legs', rank: 4, name: 'Split squat', measures: ['reps'], equipment: [], muscles: ['quads', 'glutes'], focus: ['legs'], goals: ['muscle', 'strength', 'lean'], tier: 3, unlock: { type: 'record', exerciseId: 'squat', value: 15 }, cue: 'Long stance, back heel up. Drop the back knee straight down. Count both legs.' },
  // Round 2: variation of squat [C]
  { id: 'pause_squat', group: 'legs', rank: 5, name: 'Pause squat', measures: ['reps'], equipment: [], muscles: ['quads', 'glutes'], focus: ['legs'], goals: ['muscle', 'strength'], base: 'squat', tier: 3, unlock: { type: 'all', rules: [{ type: 'record', exerciseId: 'squat', value: 20 }, { type: 'sessions', count: 10 }] }, cue: 'Squat down, hold still for 3 seconds at the bottom, stand up. Count only paused reps.' },
  // Round 2: variation of split_squat [S22, C]
  { id: 'reverse_lunge', group: 'legs', rank: 6, name: 'Reverse lunge', measures: ['reps'], equipment: [], muscles: ['quads', 'glutes'], focus: ['legs'], goals: ['muscle', 'lean'], base: 'split_squat', tier: 3, unlock: { type: 'all', rules: [{ type: 'record', exerciseId: 'split_squat', value: 8 }, { type: 'sessions', count: 8 }] }, cue: 'Step back, lower the back knee toward the floor, push through the front heel to stand. Count both legs.' },
  // NEW 2026-11-30. Fills the gap: no bodyweight hamstring (knee-bend) move on main. Bridge 19 (doc: 20) so it does not open with hip thrust and single-leg bridge, or with diamond push-up and dips [game-designer pacing, 2026-11-30]. [C; numbers [My suggestion]]
  { id: 'towel_leg_curl', group: 'legs', rank: 7, name: 'Towel leg curl', measures: ['reps'], equipment: [], muscles: ['hamstrings', 'glutes'], focus: ['legs'], goals: ['muscle', 'strength'], tier: 3, unlock: { type: 'all', rules: [{ type: 'record', exerciseId: 'glute_bridge', value: 19 }, { type: 'sessions', count: 6 }] }, cue: 'On your back, heels on a towel on a smooth floor. Lift your hips, slide your heels in and out. Hips stay up.' },
  // Squat pattern, step 3 (moving, more balance) [S22, S4]
  { id: 'lunge', group: 'legs', rank: 8, name: 'Lunge', measures: ['reps'], equipment: [], muscles: ['quads', 'glutes'], focus: ['legs'], goals: ['muscle', 'lean', 'stamina'], tier: 3, unlock: { type: 'all', rules: [{ type: 'any', rules: [{ type: 'streak', days: 6 }, { type: 'sessions', count: 12 }] }, { type: 'record', exerciseId: 'split_squat', value: 10 }] }, cue: 'Long step, both knees to 90 degrees. Count both legs.', demo: 'Bodyweight_Walking_Lunge' },
  // Round 2: variation of lunge [C]
  { id: 'lateral_lunge', group: 'legs', rank: 9, name: 'Side lunge', measures: ['reps'], equipment: [], muscles: ['quads', 'glutes', 'adductors'], focus: ['legs'], goals: ['muscle', 'lean', 'stamina'], base: 'lunge', tier: 3, unlock: { type: 'all', rules: [{ type: 'record', exerciseId: 'lunge', value: 12 }] }, cue: 'Big step to the side, sit back into that hip, other leg straight. Push back to stand. Count both legs.' },
  // Squat pattern, power branch (after squat volume) [S18]
  { id: 'jump_squat', group: 'legs', rank: 10, name: 'Jump squat', measures: ['reps'], equipment: [], muscles: ['quads', 'glutes', 'heart'], focus: ['legs', 'cardio'], goals: ['stamina', 'lose_weight'], tier: 4, unlock: { type: 'record', exerciseId: 'squat', value: 30 }, cue: 'Squat down, jump up, land soft and go straight into the next.', demo: 'Freehand_Jump_Squat' },
  // Squat pattern, step 4 (rear foot raised; most one-leg load before a pistol) [S22]
  { id: 'bulgarian_split_squat', group: 'legs', rank: 11, name: 'Bulgarian split squat', measures: ['reps', 'weight'], equipment: [], muscles: ['quads', 'glutes'], focus: ['legs'], goals: ['muscle', 'strength', 'lean'], tier: 4, unlock: { type: 'record', exerciseId: 'split_squat', value: 16 }, cue: 'Back foot on a chair or bench. Lower the back knee straight down, front foot flat. Count both legs.', demo: 'Split_Squat_with_Dumbbells' },
  // Squat pattern, last step (one-leg strength, not jump power, is the base) [S22, C]
  { id: 'pistol_squat', group: 'legs', rank: 12, name: 'Pistol squat (assisted ok)', measures: ['reps'], equipment: [], muscles: ['quads', 'glutes', 'balance'], focus: ['legs'], goals: ['strength'], tier: 5, unlock: { type: 'record', exerciseId: 'bulgarian_split_squat', value: 20 }, cue: 'One leg out in front, sit down slowly. Hold a door frame at first.' },
  // Secret; isometric squat [C]
  // Cue 2026-11-30: safety line from docs/research/2026-11-29-body-part-ladder.md section 6.3.
  { id: 'wall_sit', group: 'legs', rank: 13, name: 'Wall sit', measures: ['time'], equipment: [], muscles: ['quads'], focus: ['legs'], goals: ['stamina'], tier: 0, unlock: { type: 'secret' }, cue: 'Back on the wall, slide down until your thighs are level, hold. Go higher if your knees hurt.', requires: 'squat' },
  // Secret; one-leg landing (see risk R3) [S18]
  { id: 'skater_jump', group: 'legs', rank: 14, name: 'Skater jump', measures: ['reps'], equipment: [], muscles: ['legs', 'balance'], focus: ['legs', 'cardio'], goals: ['stamina', 'lose_weight'], tier: 0, unlock: { type: 'secret' }, cue: 'Leap side to side, land soft on one foot. Step instead of jump to start. Count both sides.', requires: 'jumping_jack', demo: 'Lateral_Bound' },
  // Equipment ladder
  // Squat with load, step 1 [S1]
  // Starter since 2026-11-30 (was tier 4: {type:record,exerciseId:squat,value:20}). Counts toward gear only once that old rule is met.
  { id: 'goblet_squat', group: 'legs', rank: 1, name: 'Goblet squat', measures: ['weight', 'reps'], equipment: ['dumbbell'], muscles: ['quads', 'glutes'], focus: ['legs'], goals: ['muscle', 'strength', 'lean'], tier: 1, unlock: { type: 'start' }, gearRule: { type: 'record', exerciseId: 'squat', value: 20 }, cue: 'Hold one dumbbell at your chest. Squat deep, chest up.', demo: 'Goblet_Squat' },
  // Squat pattern on a machine [S2]
  // Starter since 2026-11-30 (was tier 4: {type:sessions,count:16}). Counts toward gear only once that old rule is met.
  { id: 'leg_press', group: 'legs', rank: 2, name: 'Leg press', measures: ['weight', 'reps'], equipment: ['leg_press'], muscles: ['quads', 'glutes'], focus: ['legs'], goals: ['muscle', 'strength'], tier: 1, unlock: { type: 'start' }, gearRule: { type: 'sessions', count: 16 }, cue: 'Feet mid-plate. Lower until knees reach 90 degrees. Do not lock knees.', demo: 'Leg_Press' },
  // Hinge with load, step 3 (teaches the deadlift) [S1, C]
  { id: 'db_rdl', group: 'legs', rank: 3, name: 'Dumbbell Romanian deadlift', measures: ['weight', 'reps'], equipment: ['dumbbell'], muscles: ['hamstrings', 'glutes', 'back'], focus: ['legs', 'back'], goals: ['muscle', 'strength', 'lean'], tier: 3, unlock: { type: 'all', rules: [{ type: 'sessions', count: 10 }, { type: 'record', exerciseId: 'glute_bridge', value: 15 }] }, cue: 'Soft knees, push hips back, weights slide down your thighs. Flat back. Start light.' },
  // Squat with a barbell [S2]
  // 2026-11-30: main's rule kept as the first branch, OR a new path. [S1 (A), S2 (A); numbers [My suggestion]]
  { id: 'barbell_squat', group: 'legs', rank: 4, name: 'Barbell back squat', measures: ['weight', 'reps'], equipment: ['barbell'], muscles: ['quads', 'glutes', 'back'], focus: ['legs'], goals: ['strength', 'muscle'], tier: 4, unlock: { type: 'any', rules: [{ type: 'all', rules: [{ type: 'sessions', count: 15 }, { type: 'record', exerciseId: 'squat', value: 25 }] }, { type: 'all', rules: [{ type: 'record', exerciseId: 'goblet_squat', value: 12, measure: 'reps', loaded: true }, { type: 'sessions', count: 15 }] }] }, cue: 'Bar on upper back, brace, sit down to parallel, stand up. Start light; use a rack.', demo: 'Barbell_Squat' },

  // ================= Glutes (glutes) =================
  // Bodyweight ladder
  // NEW 2026-11-30. Side glute (gluteus medius) starter. [S39 (B)]
  { id: 'clamshell', group: 'glutes', rank: 1, name: 'Clamshell', measures: ['reps'], equipment: [], muscles: ['side glutes'], focus: ['legs'], goals: ['muscle', 'lean'], tier: 1, unlock: { type: 'start' }, cue: 'Lie on your side, knees bent, feet together. Open the top knee, hips still, lower slowly. Count both sides.' },
  // Hinge (hip), step 1 [S1]
  // Starter since 2026-11-30 (was tier 3: {type:sessions,count:8}). Counts toward gear only once that old rule is met.
  { id: 'glute_bridge', group: 'glutes', rank: 2, name: 'Glute bridge', measures: ['reps'], equipment: [], muscles: ['glutes', 'hamstrings'], focus: ['legs'], goals: ['muscle', 'lean'], tier: 1, unlock: { type: 'start' }, gearRule: { type: 'sessions', count: 8 }, cue: 'Lie on your back, push through heels, squeeze at the top.', demo: 'Butt_Lift_Bridge' },
  // Round 2: variation of glute_bridge [C]
  // 2026-11-30: main's rule kept as the first branch, OR a new path. [C; S1 (A) for 8-12 reps; numbers [My suggestion]]
  { id: 'marching_glute_bridge', group: 'glutes', rank: 3, name: 'Marching glute bridge', measures: ['reps'], equipment: [], muscles: ['glutes', 'hamstrings', 'core'], focus: ['legs', 'core'], goals: ['muscle', 'lean'], base: 'glute_bridge', tier: 3, unlock: { type: 'any', rules: [{ type: 'all', rules: [{ type: 'record', exerciseId: 'glute_bridge', value: 15 }] }, { type: 'all', rules: [{ type: 'record', exerciseId: 'glute_bridge', value: 10 }, { type: 'sessions', count: 20 }] }] }, cue: 'Bridge up and stay up. Lift one foot a little, then the other; hips stay level. Count both legs.' },
  // Round 2: variation of glute_bridge [S33]
  { id: 'hip_thrust', group: 'glutes', rank: 4, name: 'Hip thrust (bodyweight)', measures: ['reps', 'weight'], equipment: [], muscles: ['glutes', 'hamstrings'], focus: ['legs'], goals: ['muscle', 'strength', 'lean'], base: 'glute_bridge', tier: 3, unlock: { type: 'all', rules: [{ type: 'record', exerciseId: 'glute_bridge', value: 20 }, { type: 'sessions', count: 12 }] }, cue: 'Upper back on a sturdy bench or a sofa against a wall. Push through your heels to a straight line, lower slowly.' },
  // Hinge, step 2 (one leg) [C]
  { id: 'single_leg_glute_bridge', group: 'glutes', rank: 5, name: 'Single-leg glute bridge', measures: ['reps'], equipment: [], muscles: ['glutes', 'hamstrings'], focus: ['legs'], goals: ['muscle', 'strength', 'lean'], tier: 3, unlock: { type: 'record', exerciseId: 'glute_bridge', value: 20 }, cue: 'One foot down, other leg up. Push through the heel, hips level. Count both legs.', demo: 'Single_Leg_Glute_Bridge' },
  // Equipment ladder
  // NEW 2026-11-30. [S39 (B), S36 (A)]
  { id: 'band_lateral_walk', group: 'glutes', rank: 1, name: 'Band side walk', measures: ['reps'], equipment: ['resistance_band'], muscles: ['side glutes'], focus: ['legs'], goals: ['muscle', 'lean'], tier: 1, unlock: { type: 'start' }, cue: 'Band above your knees, knees soft, hips back a little. Step sideways, keep the band tight. Count steps both ways.' },
  // NEW 2026-11-30. Loaded bridge. [S1 (A), S33 (B)]
  { id: 'db_glute_bridge', group: 'glutes', rank: 2, name: 'Dumbbell glute bridge', measures: ['weight', 'reps'], equipment: ['dumbbell'], muscles: ['glutes', 'hamstrings'], focus: ['legs'], goals: ['muscle', 'strength', 'lean'], tier: 1, unlock: { type: 'start' }, cue: 'On your back, hold a dumbbell on your hips with both hands. Push through your heels, squeeze, lower slowly.' },
  // NEW 2026-11-30. Heavy barbell: start light. [S33 (B); numbers [My suggestion]]
  { id: 'barbell_hip_thrust', group: 'glutes', rank: 3, name: 'Barbell hip thrust', measures: ['weight', 'reps'], equipment: ['barbell', 'bench'], muscles: ['glutes', 'hamstrings'], focus: ['legs'], goals: ['muscle', 'strength'], tier: 4, unlock: { type: 'all', rules: [{ type: 'any', rules: [{ type: 'record', exerciseId: 'db_glute_bridge', value: 12, measure: 'reps', loaded: true }, { type: 'record', exerciseId: 'hip_thrust', value: 20 }] }, { type: 'sessions', count: 15 }] }, cue: 'Upper back on a bench against a wall, padded bar on your hips. Push up to a straight line, lower slowly. Start light.' },

  // ================= Calves (calves) =================
  // Bodyweight ladder
  // NEW 2026-11-30. [C]
  { id: 'calf_raise', group: 'calves', rank: 1, name: 'Standing calf raise', measures: ['reps'], equipment: [], muscles: ['calves'], focus: ['legs'], goals: ['muscle', 'stamina'], tier: 1, unlock: { type: 'start' }, cue: 'Hold a wall. Rise high onto your toes, lower slowly.' },
  // NEW 2026-11-30. Bigger range than the floor. [C]
  { id: 'step_calf_raise', group: 'calves', rank: 2, name: 'Step calf raise', measures: ['reps'], equipment: [], muscles: ['calves'], focus: ['legs'], goals: ['muscle', 'stamina'], base: 'calf_raise', tier: 1, unlock: { type: 'start' }, cue: 'Balls of your feet on the bottom stair, hold the rail. Lower your heels a little, rise high.' },
  // NEW 2026-11-30. Reps are per leg. Session path (2026-11-30 addendum): standing calf raise 11 + 26 sessions (a healthy adult can already do ~20 one-leg raises, S40); for a 3-days-a-week user. Sessions count = game-designer pacing. [S40 (B) for the 20-rep mark later; parent numbers [My suggestion]]
  { id: 'single_leg_calf_raise', group: 'calves', rank: 3, name: 'Single-leg calf raise', measures: ['reps'], equipment: [], muscles: ['calves'], focus: ['legs'], goals: ['muscle', 'strength'], base: 'calf_raise', tier: 2, unlock: { type: 'any', rules: [{ type: 'all', rules: [{ type: 'any', rules: [{ type: 'record', exerciseId: 'calf_raise', value: 25 }, { type: 'record', exerciseId: 'step_calf_raise', value: 20 }] }, { type: 'sessions', count: 4 }] }, { type: 'all', rules: [{ type: 'record', exerciseId: 'calf_raise', value: 11 }, { type: 'sessions', count: 26 }] }] }, cue: 'Hold a wall, one foot up. Rise high, lower slowly. Log one leg, then match it with the other.' },
  // NEW 2026-11-30. 20 per leg ~ healthy adult median; landings practised first. [S40 (B), S18 (C)]
  { id: 'pogo_hop', group: 'calves', rank: 4, name: 'Pogo hops', measures: ['reps'], equipment: [], muscles: ['calves', 'ankles'], focus: ['legs', 'cardio'], goals: ['stamina'], tier: 3, unlock: { type: 'all', rules: [{ type: 'record', exerciseId: 'single_leg_calf_raise', value: 20 }, { type: 'record', exerciseId: 'jumping_jack', value: 60 }, { type: 'sessions', count: 8 }] }, cue: 'Small quick hops on the balls of your feet, knees soft. Land quietly. Stop if your shins hurt.' },
  // Equipment ladder
  // NEW 2026-11-30. [S1 (A)]
  { id: 'db_calf_raise', group: 'calves', rank: 1, name: 'Dumbbell calf raise', measures: ['weight', 'reps'], equipment: ['dumbbell'], muscles: ['calves'], focus: ['legs'], goals: ['muscle', 'strength'], tier: 1, unlock: { type: 'start' }, cue: 'Dumbbell in one hand, other hand on a wall. Rise high onto your toes, lower slowly. Start light.' },
  // NEW 2026-11-30. Gym starter. [S2 (A: machines vs free weights similar)]
  { id: 'machine_calf_raise', group: 'calves', rank: 2, name: 'Machine calf raise', measures: ['weight', 'reps'], equipment: ['calf_raise_machine'], muscles: ['calves'], focus: ['legs'], goals: ['muscle', 'strength'], tier: 1, unlock: { type: 'start' }, cue: 'Shoulders under the pads, balls of your feet on the edge. Rise high, lower slowly. Start light.' },

  // ================= Cardio (cardio) =================
  // Bodyweight ladder
  // Home cardio base (day 1 at home). Regression: march in place [S3; MET [No source found]]
  { id: 'run_in_place', group: 'cardio', rank: 1, name: 'Run in place', measures: ['time'], equipment: [], muscles: ['legs', 'heart'], focus: ['cardio', 'legs'], goals: ['lose_weight', 'stamina'], tier: 1, unlock: { type: 'start' }, gearRule: { type: 'start' }, cue: 'Light, quick steps on the balls of your feet. March if you need a break.' },
  // Outdoor cardio base. Walk ↔ run intervals [S3, S11]
  { id: 'run', group: 'cardio', rank: 2, name: 'Run / walk', measures: ['distance', 'time'], equipment: [], muscles: ['legs', 'heart'], focus: ['cardio', 'legs'], goals: ['lose_weight', 'stamina', 'lean'], tier: 1, unlock: { type: 'start' }, gearRule: { type: 'start' }, cue: 'Run when you can, walk when you must. Log the km at the end.' },
  // Home cardio, step 2 (first impact move; teaches soft landings). Regression: step-jacks [S4 (7.5 MET), S11, S18]
  { id: 'jumping_jack', group: 'cardio', rank: 3, name: 'Jumping jack', measures: ['time', 'reps'], equipment: [], muscles: ['legs', 'shoulders', 'heart'], focus: ['cardio', 'legs'], goals: ['stamina', 'lose_weight', 'lean'], tier: 2, unlock: { type: 'sessions', count: 4 }, cue: 'Jump feet out as arms go up, jump back in. Land soft. Step side to side if jumping hurts.' },
  // Home cardio, step 3 (harder run in place) [S11, S18; MET [No source found]]
  { id: 'high_knees', group: 'cardio', rank: 4, name: 'High knees', measures: ['time', 'reps'], equipment: [], muscles: ['legs', 'hip flexors', 'heart'], focus: ['cardio', 'legs', 'core'], goals: ['stamina', 'lose_weight', 'lean'], tier: 3, unlock: { type: 'record', exerciseId: 'run_in_place', value: 90 }, cue: 'Run in place, knees to hip height, quick light steps. Land soft.' },
  // Round 2: burpee (regression; gated by its parts) [S24 (02214), S11]
  { id: 'half_burpee', group: 'cardio', rank: 5, name: 'Squat thrust (half burpee)', measures: ['reps', 'time'], equipment: [], muscles: ['full body', 'heart'], focus: ['cardio', 'legs', 'core'], goals: ['lose_weight', 'stamina', 'lean'], base: 'burpee', tier: 3, unlock: { type: 'all', rules: [{ type: 'record', exerciseId: 'squat', value: 12 }, { type: 'record', exerciseId: 'plank', value: 20 }] }, cue: 'Squat, hands down, step or jump feet back to a plank, back in, stand up. No push-up, no jump.' },
  // Round 2: variation of run [S25 (A), S10 (A), S24 (02210); 30 s / 90 s is [Design choice]]
  { id: 'interval_run', group: 'cardio', rank: 6, name: 'Interval run', measures: ['reps', 'distance'], equipment: [], muscles: ['legs', 'heart'], focus: ['cardio', 'legs'], goals: ['stamina', 'lose_weight', 'lean'], base: 'run', tier: 3, unlock: { type: 'all', rules: [{ type: 'any', rules: [{ type: 'record', exerciseId: 'run', value: 1, measure: 'distance' }, { type: 'record', exerciseId: 'treadmill_run', value: 1, measure: 'distance' }] }, { type: 'sessions', count: 8 }] }, cue: 'Warm up 5 minutes. Run hard (not all-out) 30 s, walk 90 s = 1 rep. Count the hard runs.' },
  // Round 2: variation of run [S28]
  { id: 'cooper_12min', group: 'cardio', rank: 7, name: '12-minute run (Cooper test)', measures: ['distance'], equipment: [], muscles: ['legs', 'heart'], focus: ['cardio', 'legs'], goals: ['stamina'], base: 'run', tier: 3, unlock: { type: 'all', rules: [{ type: 'any', rules: [{ type: 'record', exerciseId: 'run', value: 2, measure: 'distance' }, { type: 'record', exerciseId: 'treadmill_run', value: 2, measure: 'distance' }] }] }, cue: 'Warm up first. Cover as much ground as you can in 12 minutes; walk if you must. Log the km.' },
  // Round 2: variation of run [C (time trial as a test), S3]
  { id: 'run_1k_time_trial', group: 'cardio', rank: 8, name: '1 km time trial', measures: ['speed'], equipment: [], muscles: ['legs', 'heart'], focus: ['cardio', 'legs'], goals: ['stamina', 'lose_weight'], base: 'run', tier: 3, unlock: { type: 'all', rules: [{ type: 'any', rules: [{ type: 'record', exerciseId: 'run', value: 1.5, measure: 'distance' }, { type: 'record', exerciseId: 'treadmill_run', value: 1.5, measure: 'distance' }] }, { type: 'sessions', count: 6 }] }, cue: 'Warm up first. Run 1 km at the fastest pace you can hold to the end. Log the time.' },
  // Whole-body conditioning, built from push-up + squat [S4 (7.5 MET), S11]
  { id: 'burpee', group: 'cardio', rank: 9, name: 'Burpee', measures: ['reps', 'time'], equipment: [], muscles: ['full body', 'heart'], focus: ['cardio', 'chest', 'legs'], goals: ['lose_weight', 'stamina', 'lean'], tier: 3, unlock: { type: 'all', rules: [{ type: 'level', level: 5 }, { type: 'record', exerciseId: 'push_up', value: 8 }, { type: 'record', exerciseId: 'squat', value: 15 }] }, cue: 'Squat, jump feet back, push-up, jump feet in, jump up. Step instead of jump to start.' },
  // Round 2: variation of run [S29 (opened), S25, C]
  { id: 'sprint_100m', group: 'cardio', rank: 10, name: 'Sprint', measures: ['distance', 'speed'], beat: { kind: 'same', fixed: 'distance', beat: 'speed' }, equipment: [], muscles: ['legs', 'glutes', 'hamstrings', 'heart'], focus: ['cardio', 'legs'], goals: ['stamina', 'strength'], base: 'run', tier: 4, unlock: { type: 'all', rules: [{ type: 'any', rules: [{ type: 'record', exerciseId: 'run', value: 3, measure: 'distance' }, { type: 'record', exerciseId: 'treadmill_run', value: 3, measure: 'distance' }] }, { type: 'sessions', count: 15 }] }, cue: 'Warm up 10 minutes. Pick a distance (100 m to start) on a track or a marked flat course. Build up speed over a few runs. Stop if the back of your thigh pulls. Each distance keeps its own best time.' },
  // Round 2: variation of run [S26, C]
  { id: 'run_5k_time_trial', group: 'cardio', rank: 11, name: '5 km time trial', measures: ['speed'], equipment: [], muscles: ['legs', 'heart'], focus: ['cardio', 'legs'], goals: ['stamina', 'lose_weight'], base: 'run', tier: 4, unlock: { type: 'all', rules: [{ type: 'any', rules: [{ type: 'record', exerciseId: 'run', value: 5, measure: 'distance' }, { type: 'record', exerciseId: 'treadmill_run', value: 5, measure: 'distance' }] }, { type: 'sessions', count: 20 }] }, cue: 'Warm up first. Run 5 km at a pace you can hold; walk if you must. Log the total time.' },
  // Secret; low-impact cardio [C]
  { id: 'shadow_boxing', group: 'cardio', rank: 12, name: 'Shadow boxing', measures: ['time'], equipment: [], muscles: ['shoulders', 'heart'], focus: ['cardio', 'shoulders'], goals: ['stamina', 'lose_weight'], tier: 0, unlock: { type: 'secret' }, cue: 'Guard up, light on your feet, throw fast straight punches.', requires: 'run_in_place' },
  // Equipment ladder
  // Gym cardio, no impact [S3, S10]
  // Starter since 2026-11-30 (was tier 3: {type:sessions,count:11}). Counts toward gear only once that old rule is met.
  { id: 'bike', group: 'cardio', rank: 1, name: 'Stationary bike', measures: ['distance', 'time'], equipment: ['stationary_bike'], muscles: ['legs', 'heart'], focus: ['cardio', 'legs'], goals: ['lose_weight', 'stamina'], tier: 1, unlock: { type: 'start' }, gearRule: { type: 'sessions', count: 11 }, cue: 'Seat at hip height. Steady cadence. Log the km.', demo: 'Bicycling_Stationary' },
  // Gym cardio [S3, S10]
  // Starter since 2026-11-30 (was tier 3: {type:sessions,count:9}). Counts toward gear only once that old rule is met.
  { id: 'treadmill_run', group: 'cardio', rank: 2, name: 'Treadmill run', measures: ['distance', 'time'], equipment: ['treadmill'], muscles: ['legs', 'heart'], focus: ['cardio', 'legs'], goals: ['lose_weight', 'stamina', 'lean'], tier: 1, unlock: { type: 'start' }, gearRule: { type: 'sessions', count: 9 }, cue: 'Same as a run. Log the km from the screen.', demo: 'Running_Treadmill' },
  // Round 2: variation of treadmill_run [S23 (17355 = 3.8 flat vs 17035 = 7.0 at 6–10% grade)]
  { id: 'incline_treadmill_walk', group: 'cardio', rank: 3, name: 'Incline treadmill walk', measures: ['time', 'distance'], equipment: ['treadmill'], muscles: ['legs', 'glutes', 'heart'], focus: ['cardio', 'legs'], goals: ['lose_weight', 'stamina'], base: 'treadmill_run', tier: 3, unlock: { type: 'all', rules: [{ type: 'record', exerciseId: 'treadmill_run', value: 1, measure: 'distance' }] }, cue: 'Start with a small incline. Walk tall; hold the rail lightly only for balance. Same incline to compare records.', demo: 'Walking_Treadmill' },
  // Cardio with impact, after landing practice [S4 (11.0 MET), S18]
  { id: 'jump_rope', group: 'cardio', rank: 4, name: 'Jump rope', measures: ['time', 'reps'], equipment: ['jump_rope'], muscles: ['calves', 'heart'], focus: ['cardio', 'legs'], goals: ['stamina', 'lose_weight', 'lean'], tier: 3, unlock: { type: 'all', rules: [{ type: 'sessions', count: 10 }, { type: 'record', exerciseId: 'jumping_jack', value: 60 }] }, cue: 'Small hops, wrists turn the rope, elbows close.', demo: 'Rope_Jumping' },

  // ================= Stretching & mobility (mobility) =================
  // Bodyweight ladder
  // NEW 2026-11-30. [S35 (A), C]
  { id: 'cat_cow', group: 'mobility', rank: 1, name: 'Cat-cow', measures: ['time'], equipment: [], muscles: ['spine', 'back'], focus: ['back'], goals: [], tier: 1, unlock: { type: 'start' }, cue: 'On hands and knees, slowly round your back, then let it dip a little. Move with your breath. No pain.' },
  // NEW 2026-11-30. [S35 (A)]
  { id: 'childs_pose', group: 'mobility', rank: 2, name: 'Child\'s pose', measures: ['time'], equipment: [], muscles: ['back', 'hips', 'shoulders'], focus: ['back'], goals: [], tier: 1, unlock: { type: 'start' }, cue: 'Knees wide, sit back toward your heels, arms forward. Breathe slowly. No pain. A pillow under your hips helps.' },
  // NEW 2026-11-30. [S35 (A: hold 10-30 s); sessions [My suggestion]]
  { id: 'hip_flexor_stretch', group: 'mobility', rank: 3, name: 'Kneeling hip flexor stretch', measures: ['time'], equipment: [], muscles: ['hip flexors', 'quads'], focus: ['legs'], goals: [], tier: 2, unlock: { type: 'all', rules: [{ type: 'record', exerciseId: 'childs_pose', value: 30 }, { type: 'sessions', count: 2 }] }, cue: 'Kneel on a folded towel, one foot forward. Tuck your hips, shift forward gently. No pain. Time each side.' },
  // NEW 2026-11-30. [S35 (A); sessions [My suggestion]]
  { id: 'towel_hamstring_stretch', group: 'mobility', rank: 4, name: 'Towel hamstring stretch', measures: ['time'], equipment: [], muscles: ['hamstrings', 'calves'], focus: ['legs'], goals: [], tier: 2, unlock: { type: 'all', rules: [{ type: 'record', exerciseId: 'cat_cow', value: 30 }, { type: 'sessions', count: 3 }] }, cue: 'On your back, towel around one foot. Raise the straight leg until you feel a stretch. No pain. Time each side.' },
  // NEW 2026-11-30. [S35 (A); sessions [My suggestion]]
  { id: 'doorway_chest_stretch', group: 'mobility', rank: 5, name: 'Doorway chest stretch', measures: ['time'], equipment: [], muscles: ['chest', 'front shoulders'], focus: ['chest', 'shoulders'], goals: [], tier: 2, unlock: { type: 'all', rules: [{ type: 'record', exerciseId: 'childs_pose', value: 30 }, { type: 'sessions', count: 3 }] }, cue: 'Forearm on a door frame, elbow at shoulder height. Step through gently. No pain or tingling. Time each side.' },
  // NEW 2026-11-30. Squat 13 (doc: 15) so it does not open with split squat and burpee [game-designer pacing, 2026-11-30]. [S35 (A), C]
  { id: 'deep_squat_hold', group: 'mobility', rank: 6, name: 'Deep squat hold', measures: ['time'], equipment: [], muscles: ['hips', 'ankles', 'back'], focus: ['legs'], goals: [], tier: 3, unlock: { type: 'all', rules: [{ type: 'record', exerciseId: 'hip_flexor_stretch', value: 30 }, { type: 'record', exerciseId: 'squat', value: 13 }, { type: 'sessions', count: 6 }] }, cue: 'Hold a door frame, sit into a deep squat, heels down if you can. Stand up slowly. Stop if your knees hurt.' },
  // Equipment ladder
  // NEW 2026-11-30. Counted in passes. [C]
  { id: 'band_pass_through', group: 'mobility', rank: 1, name: 'Band pass-through', measures: ['reps'], equipment: ['resistance_band'], muscles: ['shoulders', 'chest'], focus: ['shoulders'], goals: [], tier: 1, unlock: { type: 'start' }, cue: 'Wide grip on a band, arms straight. Lift it over your head and behind you, then back. Grip wider if it pinches.' },
  // NEW 2026-11-30. [S41 (A)]
  { id: 'foam_roll_calves', group: 'mobility', rank: 2, name: 'Foam roll calves', measures: ['time'], equipment: ['foam_roller'], muscles: ['calves'], focus: ['legs'], goals: [], tier: 1, unlock: { type: 'start' }, cue: 'Calves on the roller, hands behind you. Roll slowly from ankle to knee. No pain; skip sore or swollen spots.' },
];

export const EXERCISE_BY_ID: Record<string, Exercise> = Object.fromEntries(EXERCISES.map((e) => [e.id, e]));

export const STARTER_IDS = EXERCISES.filter((e) => e.unlock.type === 'start').map((e) => e.id);
/** Starters with no equipment: shown from day 1 at any place (a new profile's "revealed" list). */
export const BODYWEIGHT_STARTER_IDS = STARTER_IDS.filter((id) => EXERCISE_BY_ID[id].equipment.length === 0);
export const SECRET_IDS = EXERCISES.filter((e) => e.unlock.type === 'secret').map((e) => e.id);

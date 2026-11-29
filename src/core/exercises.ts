import type { BodyPart, Exercise, Ladder, UnlockRule } from './types';

// The unlock ladder: 161 moves in 12 body-part groups, each with a bodyweight and an equipment ladder.
// Content (moves, order, cues, safety): docs/EXERCISE-LIBRARY.md (fitness-coach). Numbers and pacing:
// docs/GAME-DESIGN.md (game-designer). To add a move, follow .claude/skills/add-exercise/SKILL.md and
// run `npm run balance` (steady and casual).
//
// Ids are permanent: records and profiles point to them. Never rename one; only add new ids.

export { EQUIPMENT } from './equipment';

export const TIER_NAMES = ['Secret', 'Starter', 'Habit', 'Builder', 'Strong', 'Advanced', 'Legend'];

/** Body-part groups in display order (Renz, 2026-11-29). */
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

// ---------- rule helpers ----------

const START: UnlockRule = { type: 'start' };
const SECRET: UnlockRule = { type: 'secret' };
/** Best set on an easier move. For a weight_reps move the value is reps in one set (any weight). */
const rec = (exerciseId: string, value: number): UnlockRule => ({ type: 'record', exerciseId, value });
const oneOf = (...rules: UnlockRule[]): UnlockRule => ({ type: 'any', rules });
const both = (...rules: UnlockRule[]): UnlockRule => ({ type: 'all', rules });
/**
 * "Record on the easier move + show up": every record in `need`, AND `sessions` finished sessions
 * (or `streakDays` days in a row, for the earliest steps, so "2 days in a row" still unlocks something).
 */
function earn(need: UnlockRule | UnlockRule[], sessions: number, streakDays?: number): UnlockRule {
  const showUp: UnlockRule = streakDays ? oneOf({ type: 'streak', days: streakDays }, { type: 'sessions', count: sessions }) : { type: 'sessions', count: sessions };
  return both(...(Array.isArray(need) ? need : [need]), showUp);
}

// Tiers [Design choice]: 1 Starter = open on day 1 · 2 Habit = first step off a starter, 3-15 sessions ·
// 3 Builder = 16-51 sessions · 4 Strong = 40-70 · 5 Advanced = 67-83 · 6 Legend = 96 · 0 Secret (chests only).
// The sessions part paces the game; the record part makes sure the easier move is really done first.
// "rank" = order inside the group's bodyweight or equipment ladder (1 = easiest), from the library.

export const EXERCISES: Exercise[] = [
  // ===== Chest =====
  { id: 'wall_push_up', name: 'Wall push-up', group: 'chest', rank: 1, metric: 'reps', equipment: [], muscles: ['chest', 'triceps', 'shoulders'], tier: 1, unlock: START, cue: 'Hands on a wall at chest height, chest to the wall, push back.' },
  { id: 'incline_push_up', name: 'Incline push-up', group: 'chest', rank: 2, metric: 'reps', equipment: [], muscles: ['chest', 'triceps', 'shoulders'], tier: 1, unlock: START, cue: 'Hands on a sturdy table or counter that cannot slide, body straight, chest to the edge, push.' },
  // knee_push_up is easier than the push-up starter, so it is open too (a regression).
  { id: 'knee_push_up', name: 'Knee push-up', group: 'chest', rank: 3, metric: 'reps', equipment: [], muscles: ['chest', 'triceps', 'shoulders'], tier: 1, unlock: START, cue: 'Knees on a folded towel, body straight from knees to head, chest down, push.' },
  { id: 'push_up', name: 'Push-up', group: 'chest', rank: 4, metric: 'reps', equipment: [], muscles: ['chest', 'triceps', 'shoulders', 'core'], tier: 1, unlock: START, cue: 'Body straight like a plank. Chest close to the floor, then push up.' },
  { id: 'decline_push_up', name: 'Decline push-up', group: 'chest', rank: 5, metric: 'reps', equipment: [], muscles: ['upper chest', 'shoulders', 'triceps'], tier: 3, unlock: earn(rec('push_up', 12), 16), cue: 'Feet on a sturdy chair against a wall, hands on the floor, lower slowly.' },
  { id: 'archer_push_up', name: 'Archer push-up', group: 'chest', rank: 6, metric: 'reps', equipment: [], muscles: ['chest', 'triceps', 'shoulders'], tier: 4, unlock: earn(oneOf(rec('decline_push_up', 12), rec('push_up', 25)), 40), cue: 'Wide hands, shift your weight to one arm, the other stays straight.' },
  { id: 'band_chest_press', name: 'Band chest press', group: 'chest', rank: 1, metric: 'reps', equipment: ['resistance_band'], muscles: ['chest', 'triceps'], tier: 1, unlock: START, cue: 'Band behind your back, press both hands forward, return slowly. Check the band for tears.' },
  { id: 'machine_chest_press', name: 'Machine chest press', group: 'chest', rank: 2, metric: 'weight_reps', equipment: ['chest_press'], muscles: ['chest', 'triceps', 'shoulders'], tier: 1, unlock: START, cue: 'Start light. Handles at mid-chest, press out, do not lock elbows hard.' },
  { id: 'pec_deck_fly', name: 'Pec deck fly', group: 'chest', rank: 3, metric: 'weight_reps', equipment: ['pec_deck'], muscles: ['chest', 'front shoulders'], tier: 2, unlock: earn(rec('machine_chest_press', 12), 14), cue: 'Soft elbows, bring the pads together, open slowly. Do not stretch past comfort.' },
  { id: 'db_floor_press', name: 'Dumbbell floor press', group: 'chest', rank: 4, metric: 'weight_reps', equipment: ['dumbbell'], muscles: ['chest', 'triceps'], tier: 3, unlock: earn(oneOf(rec('band_chest_press', 15), rec('push_up', 10), rec('knee_push_up', 15)), 22), cue: 'Start light. Lie on the floor, press dumbbells up, lower until elbows touch the floor.' },
  { id: 'db_bench_press', name: 'Dumbbell bench press', group: 'chest', rank: 5, metric: 'weight_reps', equipment: ['dumbbell', 'bench'], muscles: ['chest', 'triceps', 'shoulders'], tier: 3, unlock: earn(oneOf(rec('db_floor_press', 12), rec('machine_chest_press', 12)), 42), cue: 'Start light. Feet flat, lower to chest level, press up.' },
  { id: 'cable_fly', name: 'Cable fly', group: 'chest', rank: 6, metric: 'weight_reps', equipment: ['cable_machine'], muscles: ['chest', 'front shoulders'], tier: 3, unlock: earn(oneOf(rec('pec_deck_fly', 12), rec('db_floor_press', 12)), 45), cue: 'Start light. Step forward, soft elbows, hug the handles together.' },
  { id: 'incline_db_press', name: 'Incline dumbbell press', group: 'chest', rank: 7, metric: 'weight_reps', equipment: ['dumbbell', 'incline_bench'], muscles: ['upper chest', 'shoulders', 'triceps'], tier: 4, unlock: earn(rec('db_bench_press', 12), 61), cue: 'Start light. Bench at a low angle, press up over your upper chest.' },
  { id: 'bench_press', name: 'Bench press', group: 'chest', rank: 8, metric: 'weight_reps', equipment: ['barbell', 'bench'], muscles: ['chest', 'triceps', 'shoulders'], tier: 4, unlock: earn([rec('db_bench_press', 12), rec('push_up', 15)], 67), cue: 'Start light. Feet flat, bar to mid-chest, press up. Use a spotter or safety bars for heavy sets.' },

  // ===== Back =====
  { id: 'prone_y_raise', name: 'Floor Y raise', group: 'back', rank: 1, metric: 'reps', equipment: [], muscles: ['upper back', 'rear shoulders'], tier: 1, unlock: START, cue: 'Lie face down, thumbs up, lift arms in a Y, lower slowly.' },
  { id: 'door_frame_row', name: 'Door frame row', group: 'back', rank: 2, metric: 'reps', equipment: [], muscles: ['back', 'biceps'], tier: 1, unlock: START, cue: 'Solid frame only. Feet close to the frame, hold both sides, lean back a little, pull your chest in.' },
  { id: 'reverse_snow_angel', name: 'Reverse snow angel', group: 'back', rank: 3, metric: 'reps', equipment: [], muscles: ['upper back', 'rear shoulders'], tier: 2, unlock: earn(rec('prone_y_raise', 15), 9), cue: 'Lie face down, arms off the floor, sweep them from hips to overhead.' },
  { id: 'superman_hold', name: 'Superman hold', group: 'back', rank: 4, metric: 'time', equipment: [], muscles: ['lower back', 'glutes'], tier: 0, unlock: SECRET, cue: 'Lie face down, lift arms and legs low, hold. Stop if your back hurts.' },
  { id: 'one_arm_door_row', name: 'One-arm door frame row', group: 'back', rank: 5, metric: 'reps', equipment: [], muscles: ['back', 'biceps', 'core'], tier: 3, unlock: earn(rec('door_frame_row', 15), 32), cue: 'Solid frame only. One hand on the frame, lean back, pull in. Count both arms.' },
  { id: 'band_row', name: 'Band seated row', group: 'back', rank: 1, metric: 'reps', equipment: ['resistance_band'], muscles: ['back', 'biceps'], tier: 1, unlock: START, cue: 'Sit tall, band around your feet, pull hands to your ribs. Check the band for tears.' },
  { id: 'machine_row', name: 'Machine seated row', group: 'back', rank: 2, metric: 'weight_reps', equipment: ['seated_row'], muscles: ['back', 'biceps'], tier: 1, unlock: START, cue: 'Start light. Chest on the pad, pull handles to your ribs, shoulders down.' },
  { id: 'db_row', name: 'Dumbbell row', group: 'back', rank: 3, metric: 'weight_reps', equipment: ['dumbbell'], muscles: ['back', 'biceps'], tier: 2, unlock: earn(oneOf(rec('band_row', 15), rec('machine_row', 12), rec('door_frame_row', 15)), 14), cue: 'Flat back, one hand on a bench or chair, pull the weight to your hip, lower slowly.' },
  { id: 'lat_pulldown', name: 'Lat pulldown', group: 'back', rank: 4, metric: 'weight_reps', equipment: ['cable_machine'], muscles: ['back', 'biceps'], tier: 3, unlock: earn(oneOf(rec('machine_row', 12), rec('db_row', 12)), 26), cue: 'Pull the bar to your upper chest, elbows down and back. Never behind the neck.' },
  { id: 'kb_deadlift', name: 'Kettlebell deadlift', group: 'back', rank: 5, metric: 'weight_reps', equipment: ['kettlebell'], muscles: ['back', 'glutes', 'hamstrings'], tier: 3, unlock: earn(rec('glute_bridge', 20), 38), cue: 'Start light. Bell between your feet, hips back, flat back, stand up tall.' },
  { id: 'inverted_row', name: 'Suspension row', group: 'back', rank: 6, metric: 'reps', equipment: ['suspension_trainer'], muscles: ['back', 'biceps', 'core'], tier: 4, unlock: earn(rec('db_row', 12), 48), cue: 'Hold the handles, body straight, pull your chest to your hands. Walk feet back to make it easier.' },
  { id: 'assisted_pull_up', name: 'Assisted pull-up', group: 'back', rank: 7, metric: 'reps', equipment: ['assisted_pullup'], muscles: ['back', 'biceps'], tier: 4, unlock: earn(rec('lat_pulldown', 12), 51), cue: 'Knees on the pad, pull chin over the bar, lower slowly. More assist weight = easier.' },
  { id: 'pull_up', name: 'Pull-up', group: 'back', rank: 8, metric: 'reps', equipment: ['pullup_bar'], muscles: ['back', 'biceps'], tier: 4, unlock: earn(oneOf(rec('assisted_pull_up', 8), both(rec('dead_hang', 30), rec('lat_pulldown', 12))), 64), cue: 'Hang with straight arms, pull chin over the bar, lower slowly.' },
  { id: 'deadlift', name: 'Deadlift', group: 'back', rank: 9, metric: 'weight_reps', equipment: ['barbell'], muscles: ['back', 'glutes', 'hamstrings'], tier: 5, unlock: earn(oneOf(rec('kb_deadlift', 12), rec('db_romanian_deadlift', 12)), 74), cue: 'Bar over mid-foot, flat back, push the floor away. Start light; learn form with a coach if you can.' },
  { id: 'muscle_up', name: 'Muscle-up', group: 'back', rank: 10, metric: 'reps', equipment: ['pullup_bar'], muscles: ['back', 'chest', 'triceps'], tier: 6, unlock: earn(rec('pull_up', 12), 96), cue: 'Advanced. Explosive pull-up, lean over the bar, press to straight arms.' },

  // ===== Shoulders =====
  { id: 'arm_circles', name: 'Arm circles', group: 'shoulders', rank: 1, metric: 'time', equipment: [], muscles: ['shoulders'], tier: 1, unlock: START, cue: 'Arms out to the sides, small slow circles, then switch direction.' },
  { id: 'knee_shoulder_tap', name: 'Knee plank shoulder tap', group: 'shoulders', rank: 2, metric: 'reps', equipment: [], muscles: ['shoulders', 'core'], tier: 1, unlock: START, cue: 'Hands under shoulders, knees down, hips still, tap one shoulder, switch. Count both.' },
  { id: 'shoulder_tap', name: 'Plank shoulder tap', group: 'shoulders', rank: 3, metric: 'reps', equipment: [], muscles: ['shoulders', 'core'], tier: 2, unlock: earn(rec('knee_shoulder_tap', 20), 11), cue: 'High plank, feet wide, tap one shoulder, switch. Count both.' },
  { id: 'pike_push_up', name: 'Pike push-up', group: 'shoulders', rank: 4, metric: 'reps', equipment: [], muscles: ['shoulders', 'triceps'], tier: 3, unlock: earn(oneOf(rec('push_up', 15), rec('shoulder_tap', 30)), 35), cue: 'Hips high like an upside-down V, lower your head slowly toward the floor, push.' },
  { id: 'elevated_pike_push_up', name: 'Feet-up pike push-up', group: 'shoulders', rank: 5, metric: 'reps', equipment: [], muscles: ['shoulders', 'triceps'], tier: 4, unlock: earn(rec('pike_push_up', 12), 54), cue: 'Feet on a sturdy chair against a wall, hips high, lower your head, push.' },
  { id: 'wall_handstand_hold', name: 'Wall handstand hold', group: 'shoulders', rank: 6, metric: 'time', equipment: [], muscles: ['shoulders', 'triceps', 'core'], tier: 5, unlock: earn(rec('elevated_pike_push_up', 10), 74), cue: 'Clear space. Chest to the wall, walk feet up, arms straight. Dizzy? Come down. Blood pressure or eye problems? Ask a doctor first.' },
  { id: 'handstand_push_up', name: 'Wall handstand push-up', group: 'shoulders', rank: 7, metric: 'reps', equipment: [], muscles: ['shoulders', 'triceps'], tier: 6, unlock: earn([rec('wall_handstand_hold', 30), rec('elevated_pike_push_up', 12)], 96), cue: 'Advanced. Wall handstand, lower head slowly to a soft pad, press up. High blood pressure or eye problems? Ask a doctor first.' },
  { id: 'band_pull_apart', name: 'Band pull-apart', group: 'shoulders', rank: 1, metric: 'reps', equipment: ['resistance_band'], muscles: ['rear shoulders', 'upper back'], tier: 1, unlock: START, cue: 'Arms straight in front, pull the band apart to your chest. Check the band for tears.' },
  { id: 'machine_shoulder_press', name: 'Machine shoulder press', group: 'shoulders', rank: 2, metric: 'weight_reps', equipment: ['shoulder_press_machine'], muscles: ['shoulders', 'triceps'], tier: 1, unlock: START, cue: 'Start light. Back on the pad, press up, lower to chin height.' },
  { id: 'db_lateral_raise', name: 'Dumbbell side raise', group: 'shoulders', rank: 3, metric: 'weight_reps', equipment: ['dumbbell'], muscles: ['side shoulders'], tier: 2, unlock: earn(oneOf(rec('band_pull_apart', 15), rec('machine_shoulder_press', 12), rec('prone_y_raise', 15)), 15), cue: 'Light dumbbells, raise arms out to shoulder height, lower slowly. No swinging.' },
  { id: 'db_press', name: 'Dumbbell shoulder press', group: 'shoulders', rank: 4, metric: 'weight_reps', equipment: ['dumbbell'], muscles: ['shoulders', 'triceps'], tier: 3, unlock: earn(oneOf(rec('db_lateral_raise', 12), rec('machine_shoulder_press', 12)), 34), cue: 'Start light. Start at shoulders, press straight up, do not arch your back.' },
  { id: 'cable_face_pull', name: 'Cable face pull', group: 'shoulders', rank: 5, metric: 'weight_reps', equipment: ['cable_machine'], muscles: ['rear shoulders', 'upper back'], tier: 3, unlock: earn(oneOf(rec('band_pull_apart', 20), rec('reverse_snow_angel', 15)), 46), cue: 'Start light. Rope at face height, pull to your eyes, elbows high.' },
  { id: 'overhead_press', name: 'Barbell overhead press', group: 'shoulders', rank: 6, metric: 'weight_reps', equipment: ['barbell', 'squat_rack'], muscles: ['shoulders', 'triceps', 'core'], tier: 5, unlock: earn(rec('db_press', 12), 70), cue: 'Start light. Set the bar up in a rack. Bar at collarbone, squeeze glutes, press straight up.' },

  // ===== Biceps =====
  { id: 'towel_curl_hold', name: 'Towel curl hold', group: 'biceps', rank: 1, metric: 'time', equipment: [], muscles: ['biceps', 'forearms'], tier: 1, unlock: START, cue: 'Stand on a towel, hold both ends, pull up with bent elbows, hold. Push smooth, breathe.' },
  { id: 'self_resist_curl', name: 'Self-resisted curl', group: 'biceps', rank: 2, metric: 'reps', equipment: [], muscles: ['biceps'], tier: 1, unlock: START, cue: 'Curl one arm while the other hand pushes down on the wrist. Count both.' },
  { id: 'door_frame_curl', name: 'Door frame curl', group: 'biceps', rank: 3, metric: 'reps', equipment: [], muscles: ['biceps', 'forearms'], tier: 2, unlock: earn(oneOf(rec('towel_curl_hold', 30), rec('self_resist_curl', 20)), 13), cue: 'Solid frame only. One hand palm-up on the frame, small lean back, curl yourself in. Count both.' },
  { id: 'band_curl', name: 'Band curl', group: 'biceps', rank: 1, metric: 'reps', equipment: ['resistance_band'], muscles: ['biceps'], tier: 1, unlock: START, cue: 'Stand on the band, elbows at your sides, curl up, lower slowly. Check the band for tears.' },
  { id: 'db_curl', name: 'Dumbbell curl', group: 'biceps', rank: 2, metric: 'weight_reps', equipment: ['dumbbell'], muscles: ['biceps'], tier: 1, unlock: START, cue: 'Elbows fixed at your sides. Lift, then lower slowly.' },
  { id: 'hammer_curl', name: 'Hammer curl', group: 'biceps', rank: 3, metric: 'weight_reps', equipment: ['dumbbell'], muscles: ['biceps', 'forearms'], tier: 3, unlock: earn(rec('db_curl', 12), 24), cue: 'Thumbs up, elbows at your sides, curl, lower slowly.' },
  { id: 'cable_curl', name: 'Cable curl', group: 'biceps', rank: 4, metric: 'weight_reps', equipment: ['cable_machine'], muscles: ['biceps'], tier: 3, unlock: earn(oneOf(rec('band_curl', 15), rec('db_curl', 12)), 37), cue: 'Start light. Stand tall, elbows still, curl the bar to your chest.' },
  { id: 'ez_bar_curl', name: 'EZ bar curl', group: 'biceps', rank: 5, metric: 'weight_reps', equipment: ['ez_bar'], muscles: ['biceps', 'forearms'], tier: 3, unlock: earn(rec('db_curl', 12), 50), cue: 'Hands on the angled grips, elbows still, curl, lower slowly. No swinging.' },
  { id: 'preacher_curl', name: 'Preacher curl', group: 'biceps', rank: 6, metric: 'weight_reps', equipment: ['preacher_bench', 'ez_bar'], muscles: ['biceps'], tier: 4, unlock: earn(rec('ez_bar_curl', 12), 70), cue: 'Start light. Arms on the pad, curl up, lower slowly but not to a hard lock.' },
  { id: 'chin_up', name: 'Chin-up', group: 'biceps', rank: 7, metric: 'reps', equipment: ['pullup_bar'], muscles: ['biceps', 'back'], tier: 4, unlock: earn(oneOf(rec('assisted_pull_up', 8), both(rec('dead_hang', 30), rec('db_curl', 12))), 61), cue: 'Palms toward you, pull chin over the bar, lower slowly.' },

  // ===== Triceps =====
  { id: 'close_wall_push_up', name: 'Close-hand wall push-up', group: 'triceps', rank: 1, metric: 'reps', equipment: [], muscles: ['triceps', 'chest'], tier: 1, unlock: START, cue: 'Hands close on a wall, elbows by your ribs, bend and push back.' },
  { id: 'close_incline_push_up', name: 'Close-hand incline push-up', group: 'triceps', rank: 2, metric: 'reps', equipment: [], muscles: ['triceps', 'chest'], tier: 1, unlock: START, cue: 'Hands close on a sturdy table that cannot slide, elbows by your ribs, lower and push.' },
  { id: 'chair_dip', name: 'Chair dip (knees bent)', group: 'triceps', rank: 3, metric: 'reps', equipment: [], muscles: ['triceps', 'shoulders'], tier: 3, unlock: earn(rec('close_incline_push_up', 15), 21), cue: 'Chair against a wall, hands behind you, knees bent, elbows to 90 degrees at most, push up. Stop if the shoulder hurts.' },
  { id: 'straight_leg_chair_dip', name: 'Chair dip (legs straight)', group: 'triceps', rank: 4, metric: 'reps', equipment: [], muscles: ['triceps', 'shoulders'], tier: 3, unlock: earn(rec('chair_dip', 15), 43), cue: 'Same as chair dip with legs straight out. Not deeper than 90 degrees.' },
  { id: 'diamond_push_up', name: 'Diamond push-up', group: 'triceps', rank: 5, metric: 'reps', equipment: [], muscles: ['triceps', 'chest'], tier: 4, unlock: earn(rec('push_up', 20), 48), cue: 'Hands together under your chest, elbows close to the body.' },
  { id: 'band_tricep_extension', name: 'Band overhead extension', group: 'triceps', rank: 1, metric: 'reps', equipment: ['resistance_band'], muscles: ['triceps'], tier: 1, unlock: START, cue: 'Stand on the band, hands behind your head, straighten arms up. Check the band for tears.' },
  { id: 'cable_pushdown', name: 'Cable pushdown', group: 'triceps', rank: 2, metric: 'weight_reps', equipment: ['cable_machine'], muscles: ['triceps'], tier: 1, unlock: START, cue: 'Start light. Elbows at your sides, push the bar down, return slowly.' },
  { id: 'db_kickback', name: 'Dumbbell kickback', group: 'triceps', rank: 3, metric: 'weight_reps', equipment: ['dumbbell'], muscles: ['triceps'], tier: 3, unlock: earn(oneOf(rec('band_tricep_extension', 15), rec('cable_pushdown', 12), rec('close_incline_push_up', 15)), 27), cue: 'Light weight, flat back. Lean forward, upper arm still, straighten your arm back.' },
  { id: 'db_overhead_extension', name: 'Dumbbell overhead extension', group: 'triceps', rank: 4, metric: 'weight_reps', equipment: ['dumbbell'], muscles: ['triceps'], tier: 3, unlock: earn(rec('db_kickback', 12), 46), cue: 'Start light. One dumbbell in both hands overhead, elbows forward, lower behind your head, press up.' },
  { id: 'assisted_dip', name: 'Assisted dip', group: 'triceps', rank: 5, metric: 'reps', equipment: ['assisted_pullup'], muscles: ['triceps', 'chest'], tier: 3, unlock: earn(oneOf(rec('cable_pushdown', 12), rec('chair_dip', 15)), 40), cue: 'Knees on the pad, lower to 90 degrees, press up. More assist = easier.' },
  { id: 'dips', name: 'Dips', group: 'triceps', rank: 6, metric: 'reps', equipment: ['dip_bars'], muscles: ['triceps', 'chest', 'shoulders'], tier: 4, unlock: earn(oneOf(rec('assisted_dip', 10), rec('straight_leg_chair_dip', 15)), 59), cue: 'Lower until elbows are at 90 degrees, push back up. Not too deep; stop if the shoulder hurts.' },
  { id: 'ez_skull_crusher', name: 'EZ bar skull crusher', group: 'triceps', rank: 7, metric: 'weight_reps', equipment: ['ez_bar', 'bench'], muscles: ['triceps'], tier: 4, unlock: earn(rec('db_overhead_extension', 12), 66), cue: 'Start light. Lie on the bench, lower the bar slowly to just above your forehead, press up.' },
  { id: 'close_grip_bench', name: 'Close-grip bench press', group: 'triceps', rank: 8, metric: 'weight_reps', equipment: ['barbell', 'bench'], muscles: ['triceps', 'chest'], tier: 5, unlock: earn(rec('bench_press', 8), 83), cue: 'Start light. Use a spotter. Hands shoulder-width, elbows close, bar to lower chest, press.' },

  // ===== Forearms & grip =====
  { id: 'towel_squeeze_hold', name: 'Towel squeeze hold', group: 'forearms_grip', rank: 1, metric: 'time', equipment: [], muscles: ['forearms', 'grip'], tier: 1, unlock: START, cue: 'Roll a towel, squeeze it as hard as you can, hold, breathe.' },
  { id: 'towel_wring', name: 'Towel wring', group: 'forearms_grip', rank: 2, metric: 'reps', equipment: [], muscles: ['forearms', 'grip'], tier: 1, unlock: START, cue: 'Twist a rolled towel like wringing it out, then twist the other way. Count both.' },
  { id: 'db_wrist_curl', name: 'Dumbbell wrist curl', group: 'forearms_grip', rank: 1, metric: 'weight_reps', equipment: ['dumbbell'], muscles: ['forearms'], tier: 1, unlock: START, cue: 'Very light weight. Forearm on your thigh, palm up, curl the wrist up, lower slowly.' },
  { id: 'farmer_carry', name: 'Farmer carry', group: 'forearms_grip', rank: 2, metric: 'time', equipment: ['dumbbell'], muscles: ['grip', 'forearms', 'core'], tier: 1, unlock: START, cue: 'Start light, clear path. A dumbbell in each hand, stand tall, walk slowly.' },
  { id: 'db_reverse_wrist_curl', name: 'Reverse wrist curl', group: 'forearms_grip', rank: 3, metric: 'weight_reps', equipment: ['dumbbell'], muscles: ['forearms'], tier: 2, unlock: earn(rec('db_wrist_curl', 12), 13), cue: 'Very light weight. Forearm on your thigh, palm down, lift the back of the hand.' },
  { id: 'dead_hang', name: 'Dead hang', group: 'forearms_grip', rank: 4, metric: 'time', equipment: ['pullup_bar'], muscles: ['grip', 'shoulders', 'back'], tier: 3, unlock: earn(oneOf(rec('farmer_carry', 45), rec('towel_squeeze_hold', 45)), 29), cue: 'Hang with straight arms, feet off the floor, breathe. Step down, do not drop.' },
  { id: 'plate_pinch', name: 'Plate pinch hold', group: 'forearms_grip', rank: 5, metric: 'time', equipment: ['barbell'], muscles: ['grip', 'fingers'], tier: 3, unlock: earn(rec('farmer_carry', 60), 43), cue: 'Pinch two small plates together, smooth sides out, hold at your side. Keep feet clear.' },
  { id: 'towel_hang', name: 'Towel hang', group: 'forearms_grip', rank: 6, metric: 'time', equipment: ['pullup_bar'], muscles: ['grip', 'forearms'], tier: 4, unlock: earn(rec('dead_hang', 45), 62), cue: 'Strong towels only, low bar first. Drape two towels over the bar, hold them, hang.' },

  // ===== Abs & core =====
  { id: 'knee_raise', name: 'Standing knee raise', group: 'core', rank: 1, metric: 'reps', equipment: [], muscles: ['core', 'hip flexors'], tier: 1, unlock: START, cue: 'Stand tall. Drive one knee to hip height, switch. Count both legs.' },
  { id: 'dead_bug', name: 'Dead bug', group: 'core', rank: 2, metric: 'reps', equipment: [], muscles: ['core'], tier: 1, unlock: START, cue: 'On your back, arms up, knees bent, low back on the floor. Lower opposite arm and leg slowly. Count both.' },
  // First unlock of the game: "2 days in a row" (Renz's example) or 3 sessions.
  { id: 'bird_dog', name: 'Bird dog', group: 'core', rank: 3, metric: 'reps', equipment: [], muscles: ['core', 'lower back', 'glutes'], tier: 2, unlock: earn(rec('dead_bug', 16), 3, 2), cue: 'On hands and knees, back flat, reach one arm and the opposite leg out, hold 5 s. Count both.' },
  { id: 'plank', name: 'Plank', group: 'core', rank: 4, metric: 'time', equipment: [], muscles: ['core', 'shoulders'], tier: 2, unlock: earn(oneOf(rec('dead_bug', 16), rec('bird_dog', 16)), 6), cue: 'Forearms down, body in one line. Squeeze glutes, breathe. Drop to your knees if your back sags.' },
  { id: 'side_plank', name: 'Side plank', group: 'core', rank: 5, metric: 'time', equipment: [], muscles: ['side core', 'shoulders'], tier: 3, unlock: earn(rec('plank', 30), 21), cue: 'On one forearm, body in a line, hips up. Knees bent is fine. Do both sides.' },
  { id: 'sit_up', name: 'Sit-up', group: 'core', rank: 6, metric: 'reps', equipment: [], muscles: ['core', 'hip flexors'], tier: 3, unlock: earn(oneOf(rec('dead_bug', 20), rec('plank', 30)), 26), cue: 'Knees bent, feet flat. Curl up slowly; do not pull your neck. If your low back hurts, skip it and talk to a doctor.' },
  { id: 'mountain_climber', name: 'Mountain climber', group: 'core', rank: 7, metric: 'reps', equipment: [], muscles: ['core', 'shoulders', 'heart'], tier: 3, unlock: earn(rec('plank', 45), 38), cue: 'High plank. Drive knees to chest fast. Count both legs.' },
  { id: 'bear_crawl', name: 'Bear crawl', group: 'core', rank: 8, metric: 'time', equipment: [], muscles: ['full body', 'core', 'shoulders'], tier: 0, unlock: SECRET, cue: 'Hands and feet, knees just off the floor. Crawl forward and back.' },
  { id: 'hollow_hold', name: 'Hollow body hold', group: 'core', rank: 9, metric: 'time', equipment: [], muscles: ['core'], tier: 4, unlock: earn(rec('plank', 60), 54), cue: 'On your back, low back pressed down, lift shoulders and legs, hold. Bend knees to make it easier. Stop if your back arches.' },
  { id: 'band_pallof_press', name: 'Band Pallof press', group: 'core', rank: 1, metric: 'reps', equipment: ['resistance_band'], muscles: ['core', 'obliques'], tier: 1, unlock: START, cue: 'Band on a solid anchor at your side, press hands straight out, do not twist. Count both sides.' },
  { id: 'suitcase_carry', name: 'Suitcase carry', group: 'core', rank: 2, metric: 'time', equipment: ['dumbbell'], muscles: ['side core', 'grip'], tier: 1, unlock: START, cue: 'Start light. One dumbbell in one hand, stand tall, do not lean, walk slowly. Switch hands.' },
  { id: 'cable_crunch', name: 'Kneeling cable crunch', group: 'core', rank: 3, metric: 'weight_reps', equipment: ['cable_machine'], muscles: ['core'], tier: 3, unlock: earn(oneOf(rec('sit_up', 15), rec('dead_bug', 20)), 30), cue: 'Start light. Kneel, rope by your head, curl your ribs slowly toward your hips.' },
  { id: 'med_ball_russian_twist', name: 'Medicine ball twist', group: 'core', rank: 4, metric: 'reps', equipment: ['medicine_ball'], muscles: ['obliques', 'core'], tier: 3, unlock: earn(rec('side_plank', 30), 40), cue: 'Sit, lean back a little, feet on the floor, turn the ball slowly side to side. Count both. Skip it if your back hurts.' },
  { id: 'cable_woodchop', name: 'Cable woodchop', group: 'core', rank: 5, metric: 'weight_reps', equipment: ['cable_machine'], muscles: ['obliques', 'core'], tier: 3, unlock: earn(oneOf(rec('band_pallof_press', 15), rec('side_plank', 30)), 35), cue: 'Start light. Pull the handle across your body, turn from hips and chest together.' },
  { id: 'ab_wheel_rollout', name: 'Ab wheel rollout (knees)', group: 'core', rank: 6, metric: 'reps', equipment: ['ab_wheel'], muscles: ['core', 'shoulders'], tier: 4, unlock: earn(rec('plank', 45), 48), cue: 'On your knees, roll out a short way, back flat, roll back. Stop if your low back sags.' },
  { id: 'hanging_knee_raise', name: 'Hanging knee raise', group: 'core', rank: 7, metric: 'reps', equipment: ['pullup_bar'], muscles: ['core', 'hip flexors', 'grip'], tier: 4, unlock: earn([rec('knee_raise', 30), rec('dead_hang', 20)], 45), cue: 'Hang still, lift knees to hip height, lower slowly. No swinging.' },
  { id: 'hanging_leg_raise', name: 'Hanging leg raise', group: 'core', rank: 8, metric: 'reps', equipment: ['pullup_bar'], muscles: ['core', 'hip flexors', 'grip'], tier: 5, unlock: earn(rec('hanging_knee_raise', 12), 67), cue: 'Hang still, raise straight legs to hip height, lower slowly. No swinging.' },

  // ===== Legs =====
  { id: 'chair_squat', name: 'Sit-to-stand', group: 'legs', rank: 1, metric: 'reps', equipment: [], muscles: ['quads', 'glutes'], tier: 1, unlock: START, cue: 'Chair against a wall. Sit, stand up without your hands, sit down slowly.' },
  { id: 'squat', name: 'Bodyweight squat', group: 'legs', rank: 2, metric: 'reps', equipment: [], muscles: ['quads', 'glutes'], tier: 1, unlock: START, cue: 'Feet shoulder-width. Sit back until thighs are level, chest up.' },
  { id: 'wall_sit', name: 'Wall sit', group: 'legs', rank: 3, metric: 'time', equipment: [], muscles: ['quads'], tier: 0, unlock: SECRET, cue: 'Back on the wall, thighs level, hold. Go higher if your knees hurt.' },
  { id: 'reverse_lunge', name: 'Reverse lunge', group: 'legs', rank: 4, metric: 'reps', equipment: [], muscles: ['quads', 'glutes', 'hamstrings'], tier: 2, unlock: earn(rec('squat', 15), 5), cue: 'Hold a wall at first. Step back, lower both knees, push up through the front foot. Count both legs.' },
  { id: 'lunge', name: 'Lunge', group: 'legs', rank: 5, metric: 'reps', equipment: [], muscles: ['quads', 'glutes'], tier: 3, unlock: earn(rec('reverse_lunge', 16), 20), cue: 'Long step, both knees to 90 degrees. Count both legs.' },
  { id: 'towel_leg_curl', name: 'Towel leg curl', group: 'legs', rank: 6, metric: 'reps', equipment: [], muscles: ['hamstrings', 'glutes'], tier: 3, unlock: earn(rec('glute_bridge', 20), 32), cue: 'Smooth floor only. Bridge up with heels on a towel, slide heels in and out.' },
  { id: 'jump_squat', name: 'Jump squat', group: 'legs', rank: 7, metric: 'reps', equipment: [], muscles: ['quads', 'glutes', 'heart'], tier: 4, unlock: earn(rec('squat', 30), 42), cue: 'Squat down, jump up, land soft with knees over toes, go straight into the next.' },
  { id: 'skater_jump', name: 'Skater jump', group: 'legs', rank: 8, metric: 'reps', equipment: [], muscles: ['legs', 'balance'], tier: 0, unlock: SECRET, cue: 'Clear space. Leap side to side, land soft on one foot. Count both sides.' },
  { id: 'split_squat_chair', name: 'Bulgarian split squat', group: 'legs', rank: 9, metric: 'reps', equipment: [], muscles: ['quads', 'glutes'], tier: 4, unlock: earn(rec('lunge', 20), 54), cue: 'Rear foot on a sturdy chair against a wall, lower straight down, push up. Count both legs.' },
  { id: 'pistol_squat', name: 'Pistol squat (assisted ok)', group: 'legs', rank: 10, metric: 'reps', equipment: [], muscles: ['quads', 'glutes', 'balance'], tier: 5, unlock: earn(oneOf(rec('split_squat_chair', 12), rec('jump_squat', 20)), 77), cue: 'One leg out in front, sit down slowly. Hold a door frame at first. Stop if the knee hurts.' },
  { id: 'leg_press', name: 'Leg press', group: 'legs', rank: 1, metric: 'weight_reps', equipment: ['leg_press'], muscles: ['quads', 'glutes'], tier: 1, unlock: START, cue: 'Start light, safety stops on. Feet mid-plate, lower until knees reach 90 degrees. Do not lock knees.' },
  { id: 'goblet_squat', name: 'Goblet squat', group: 'legs', rank: 2, metric: 'weight_reps', equipment: ['dumbbell'], muscles: ['quads', 'glutes'], tier: 1, unlock: START, cue: 'Start light. Hold one dumbbell at your chest. Squat deep, chest up.' },
  { id: 'leg_curl_machine', name: 'Machine leg curl', group: 'legs', rank: 3, metric: 'weight_reps', equipment: ['leg_curl'], muscles: ['hamstrings'], tier: 3, unlock: earn(oneOf(rec('leg_press', 12), rec('towel_leg_curl', 15)), 16), cue: 'Start light. Pad above your heels, curl down, return slowly.' },
  { id: 'leg_extension_machine', name: 'Machine leg extension', group: 'legs', rank: 4, metric: 'weight_reps', equipment: ['leg_extension'], muscles: ['quads'], tier: 3, unlock: earn(oneOf(rec('leg_press', 12), rec('goblet_squat', 12)), 24), cue: 'Start light. Pad on your shins, straighten your legs, lower slowly. Stop if the knee hurts.' },
  { id: 'box_step_up', name: 'Box step-up', group: 'legs', rank: 5, metric: 'reps', equipment: ['plyo_box'], muscles: ['quads', 'glutes'], tier: 3, unlock: earn(oneOf(rec('squat', 20), rec('goblet_squat', 12)), 34), cue: 'Low, stable box first. Whole foot on the box, step up tall, step down slowly. Count both legs.' },
  { id: 'db_romanian_deadlift', name: 'Dumbbell Romanian deadlift', group: 'legs', rank: 6, metric: 'weight_reps', equipment: ['dumbbell'], muscles: ['hamstrings', 'glutes', 'back'], tier: 3, unlock: earn([rec('goblet_squat', 12), rec('glute_bridge', 20)], 40), cue: 'Start light, flat back. Soft knees, push hips back, dumbbells slide down your thighs, stand up.' },
  { id: 'hack_squat_machine', name: 'Hack squat', group: 'legs', rank: 7, metric: 'weight_reps', equipment: ['hack_squat'], muscles: ['quads', 'glutes'], tier: 3, unlock: earn(oneOf(rec('leg_press', 12), rec('goblet_squat', 12)), 48), cue: 'Start light, safety stops on. Back on the pad, lower to 90 degrees, push up.' },
  { id: 'barbell_squat', name: 'Barbell back squat', group: 'legs', rank: 8, metric: 'weight_reps', equipment: ['barbell', 'squat_rack'], muscles: ['quads', 'glutes', 'back'], tier: 4, unlock: earn([rec('goblet_squat', 12), rec('squat', 25)], 58), cue: 'Start light, in a rack with safety bars. Bar on upper back, brace, sit down to parallel, stand up.' },

  // ===== Glutes =====
  { id: 'glute_bridge', name: 'Glute bridge', group: 'glutes', rank: 1, metric: 'reps', equipment: [], muscles: ['glutes', 'hamstrings'], tier: 1, unlock: START, cue: 'Lie on your back, push through heels, squeeze at the top.' },
  { id: 'clamshell', name: 'Clamshell', group: 'glutes', rank: 2, metric: 'reps', equipment: [], muscles: ['side glutes'], tier: 1, unlock: START, cue: 'Lie on your side, knees bent, feet together, open the top knee. Count both.' },
  { id: 'donkey_kick', name: 'Donkey kick', group: 'glutes', rank: 3, metric: 'reps', equipment: [], muscles: ['glutes'], tier: 2, unlock: earn(rec('clamshell', 20), 10), cue: 'On hands and knees, push one heel up to the ceiling. Do not arch your back. Count both.' },
  { id: 'couch_hip_thrust', name: 'Sofa hip thrust', group: 'glutes', rank: 4, metric: 'reps', equipment: [], muscles: ['glutes', 'hamstrings'], tier: 3, unlock: earn(rec('glute_bridge', 20), 22), cue: 'Sofa against a wall. Upper back on it, feet flat, push hips up, squeeze.' },
  { id: 'single_leg_glute_bridge', name: 'Single-leg glute bridge', group: 'glutes', rank: 5, metric: 'reps', equipment: [], muscles: ['glutes', 'hamstrings'], tier: 3, unlock: earn(rec('couch_hip_thrust', 20), 43), cue: 'One foot down, other leg up, push hips up. Count both.' },
  { id: 'single_leg_hip_thrust', name: 'Single-leg sofa hip thrust', group: 'glutes', rank: 6, metric: 'reps', equipment: [], muscles: ['glutes', 'hamstrings'], tier: 4, unlock: earn(rec('single_leg_glute_bridge', 15), 61), cue: 'Sofa against a wall. Upper back on it, one foot down, push hips up. Count both.' },
  { id: 'band_glute_bridge', name: 'Band glute bridge', group: 'glutes', rank: 1, metric: 'reps', equipment: ['resistance_band'], muscles: ['glutes'], tier: 1, unlock: START, cue: 'Band above your knees, push knees out, bridge up, squeeze.' },
  { id: 'band_lateral_walk', name: 'Band side walk', group: 'glutes', rank: 2, metric: 'reps', equipment: ['resistance_band'], muscles: ['side glutes'], tier: 1, unlock: START, cue: 'Band above your knees, knees soft, step sideways. Count both ways.' },
  { id: 'db_glute_bridge', name: 'Dumbbell glute bridge', group: 'glutes', rank: 3, metric: 'weight_reps', equipment: ['dumbbell'], muscles: ['glutes', 'hamstrings'], tier: 3, unlock: earn(oneOf(rec('glute_bridge', 20), rec('band_glute_bridge', 20)), 29), cue: 'Dumbbell on your hips, hold it with both hands, bridge up, squeeze.' },
  { id: 'cable_kickback', name: 'Cable kickback', group: 'glutes', rank: 4, metric: 'weight_reps', equipment: ['cable_machine'], muscles: ['glutes'], tier: 3, unlock: earn(rec('donkey_kick', 20), 42), cue: 'Start light, no back arch. Strap on your ankle, hold the frame, kick the leg back. Count both.' },
  { id: 'kb_swing', name: 'Kettlebell swing', group: 'glutes', rank: 5, metric: 'reps', equipment: ['kettlebell'], muscles: ['glutes', 'hamstrings', 'back'], tier: 4, unlock: earn(rec('kb_deadlift', 12), 64), cue: 'Start light. Hinge, swing the bell back, snap hips to float it to chest height. Hips do the work.' },
  { id: 'db_hip_thrust', name: 'Dumbbell hip thrust', group: 'glutes', rank: 6, metric: 'weight_reps', equipment: ['dumbbell', 'bench'], muscles: ['glutes', 'hamstrings'], tier: 3, unlock: earn(rec('db_glute_bridge', 12), 50), cue: 'Bench against a wall. Upper back on it, dumbbell on hips, push up, squeeze.' },
  { id: 'barbell_hip_thrust', name: 'Barbell hip thrust', group: 'glutes', rank: 7, metric: 'weight_reps', equipment: ['barbell', 'bench'], muscles: ['glutes', 'hamstrings'], tier: 4, unlock: earn(rec('db_hip_thrust', 12), 69), cue: 'Start light, pad the bar. Upper back on the bench, bar on hips, push up, squeeze.' },

  // ===== Calves =====
  { id: 'seated_calf_raise', name: 'Seated calf raise', group: 'calves', rank: 1, metric: 'reps', equipment: [], muscles: ['calves'], tier: 1, unlock: START, cue: 'Sit on a chair, feet flat, lift heels high, lower slowly.' },
  { id: 'calf_raise', name: 'Standing calf raise', group: 'calves', rank: 2, metric: 'reps', equipment: [], muscles: ['calves'], tier: 1, unlock: START, cue: 'Hold a wall, rise onto your toes, lower slowly.' },
  { id: 'step_calf_raise', name: 'Step calf raise', group: 'calves', rank: 3, metric: 'reps', equipment: [], muscles: ['calves'], tier: 2, unlock: earn(rec('calf_raise', 20), 15), cue: 'Bottom stair only, hold the rail. Balls of feet on the edge, heels down and up.' },
  { id: 'single_leg_calf_raise', name: 'Single-leg calf raise', group: 'calves', rank: 4, metric: 'reps', equipment: [], muscles: ['calves', 'balance'], tier: 3, unlock: earn(rec('calf_raise', 25), 34), cue: 'Hold a wall, one foot up, rise onto your toes. Count both legs.' },
  { id: 'single_leg_step_calf_raise', name: 'Single-leg step calf raise', group: 'calves', rank: 5, metric: 'reps', equipment: [], muscles: ['calves', 'balance'], tier: 4, unlock: earn(rec('single_leg_calf_raise', 15), 53), cue: 'Bottom stair only, hold the rail. One foot on the edge, heel down and up. Count both.' },
  { id: 'pogo_hop', name: 'Pogo hops', group: 'calves', rank: 6, metric: 'reps', equipment: [], muscles: ['calves', 'ankles'], tier: 4, unlock: earn(rec('single_leg_calf_raise', 15), 58), cue: 'Small quick hops on the balls of your feet, knees soft, land soft. Stop if your shins hurt.' },
  { id: 'band_calf_press', name: 'Band calf press', group: 'calves', rank: 1, metric: 'reps', equipment: ['resistance_band'], muscles: ['calves'], tier: 1, unlock: START, cue: 'Sit, legs straight, band around the ball of your foot, point your toes. Check the band for tears.' },
  { id: 'machine_calf_raise', name: 'Machine calf raise', group: 'calves', rank: 2, metric: 'weight_reps', equipment: ['calf_raise_machine'], muscles: ['calves'], tier: 1, unlock: START, cue: 'Start light. Shoulders under the pads, rise high, lower slowly.' },
  { id: 'db_calf_raise', name: 'Dumbbell calf raise', group: 'calves', rank: 3, metric: 'weight_reps', equipment: ['dumbbell'], muscles: ['calves'], tier: 3, unlock: earn(oneOf(rec('calf_raise', 20), rec('band_calf_press', 20)), 30), cue: 'Start light. A dumbbell in one hand, other hand on a wall, rise high.' },
  { id: 'leg_press_calf_raise', name: 'Leg press calf raise', group: 'calves', rank: 4, metric: 'weight_reps', equipment: ['leg_press'], muscles: ['calves'], tier: 3, unlock: earn(oneOf(rec('machine_calf_raise', 12), rec('db_calf_raise', 12)), 38), cue: 'Start light, safety stops on. Balls of feet on the plate edge, knees soft, push with your toes.' },
  { id: 'smith_calf_raise', name: 'Smith machine calf raise', group: 'calves', rank: 5, metric: 'weight_reps', equipment: ['smith_machine'], muscles: ['calves'], tier: 3, unlock: earn(oneOf(rec('machine_calf_raise', 12), rec('db_calf_raise', 12)), 51), cue: 'Start light, set the safety stops. Bar on upper back, rise high on your toes, lower slowly.' },
  { id: 'db_single_leg_calf_raise', name: 'Dumbbell single-leg calf raise', group: 'calves', rank: 6, metric: 'weight_reps', equipment: ['dumbbell'], muscles: ['calves', 'balance'], tier: 4, unlock: earn([rec('db_calf_raise', 12), rec('single_leg_calf_raise', 15)], 62), cue: 'Start light. Dumbbell in one hand, other hand on a wall, one foot up, rise high.' },

  // ===== Cardio =====
  { id: 'march_in_place', name: 'March in place', group: 'cardio', rank: 1, metric: 'time', equipment: [], muscles: ['legs', 'heart'], tier: 1, unlock: START, cue: 'Lift knees, swing arms, breathe steady.' },
  { id: 'run', name: 'Run / walk', group: 'cardio', rank: 2, metric: 'distance', equipment: [], muscles: ['legs', 'heart'], tier: 1, unlock: START, cue: 'Run when you can, walk when you must. Log the km at the end.' },
  { id: 'run_in_place', name: 'Run in place', group: 'cardio', rank: 3, metric: 'time', equipment: [], muscles: ['legs', 'heart'], tier: 2, unlock: earn(rec('march_in_place', 300), 12), cue: 'Light, quick steps on the balls of your feet. Arms swing.' },
  { id: 'stair_steps', name: 'Stair steps', group: 'cardio', rank: 4, metric: 'time', equipment: [], muscles: ['legs', 'heart'], tier: 3, unlock: earn(rec('march_in_place', 300), 26), cue: 'Hold the rail, good light. Walk up and down your stairs at a steady pace.' },
  { id: 'jumping_jack', name: 'Jumping jack', group: 'cardio', rank: 5, metric: 'reps', equipment: [], muscles: ['legs', 'shoulders', 'heart'], tier: 3, unlock: earn(rec('run_in_place', 180), 35), cue: 'Jump feet out and arms up, then back. Land soft. Step it out to go easy.' },
  { id: 'high_knees', name: 'High knees', group: 'cardio', rank: 6, metric: 'time', equipment: [], muscles: ['legs', 'core', 'heart'], tier: 3, unlock: earn(rec('run_in_place', 300), 45), cue: 'Run in place, knees to hip height, quick arms, land soft.' },
  { id: 'shadow_boxing', name: 'Shadow boxing', group: 'cardio', rank: 7, metric: 'time', equipment: [], muscles: ['shoulders', 'heart'], tier: 0, unlock: SECRET, cue: 'Guard up, light on your feet, throw fast straight punches. Do not lock your elbows.' },
  { id: 'burpee', name: 'Burpee', group: 'cardio', rank: 8, metric: 'reps', equipment: [], muscles: ['full body', 'heart'], tier: 4, unlock: earn([oneOf(rec('jumping_jack', 30), rec('squat', 20)), oneOf(rec('push_up', 10), rec('knee_push_up', 20))], 45), cue: 'Squat, step or jump feet back, push-up, feet in, jump up. Step back instead of jumping at first.' },
  { id: 'treadmill_run', name: 'Treadmill run', group: 'cardio', rank: 1, metric: 'distance', equipment: ['treadmill'], muscles: ['legs', 'heart'], tier: 1, unlock: START, cue: 'Clip the safety key on. Same as a run; walking is fine. Log the km from the screen.' },
  { id: 'bike', name: 'Stationary bike', group: 'cardio', rank: 2, metric: 'distance', equipment: ['stationary_bike'], muscles: ['legs', 'heart'], tier: 1, unlock: START, cue: 'Seat at hip height. Steady cadence. Log the km.' },
  { id: 'elliptical_session', name: 'Elliptical', group: 'cardio', rank: 3, metric: 'distance', equipment: ['elliptical'], muscles: ['legs', 'heart'], tier: 2, unlock: earn(oneOf(rec('bike', 3), rec('treadmill_run', 2)), 15), cue: 'Stand tall, smooth strides, hold the handles. Log the km.' },
  { id: 'rowing', name: 'Rowing machine', group: 'cardio', rank: 4, metric: 'distance', equipment: ['rowing_machine'], muscles: ['legs', 'back', 'heart'], tier: 3, unlock: earn(oneOf(rec('bike', 5), rec('treadmill_run', 3)), 37), cue: 'Flat back. Push with legs, then lean back, then pull arms. Reverse to return.' },
  { id: 'stair_climber_session', name: 'Stair climber', group: 'cardio', rank: 5, metric: 'time', equipment: ['stair_climber'], muscles: ['legs', 'glutes', 'heart'], tier: 3, unlock: earn(oneOf(rec('treadmill_run', 2), rec('stair_steps', 300)), 32), cue: 'Start slow. Steady steps, stand tall, light hands on the rails.' },
  { id: 'jump_rope', name: 'Jump rope', group: 'cardio', rank: 6, metric: 'time', equipment: ['jump_rope'], muscles: ['calves', 'heart'], tier: 3, unlock: earn(rec('run_in_place', 180), 42), cue: 'Small hops, wrists turn the rope, elbows close. Land soft; stop if your shins hurt.' },
  { id: 'battle_ropes_session', name: 'Battle ropes', group: 'cardio', rank: 7, metric: 'time', equipment: ['battle_ropes'], muscles: ['shoulders', 'arms', 'core', 'heart'], tier: 4, unlock: earn(oneOf(rec('jump_rope', 60), rec('high_knees', 300)), 59), cue: 'Short bursts, flat back. Soft knees, make fast waves with both arms.' },

  // ===== Stretching & mobility (all timed, gentle, no pain) =====
  { id: 'cat_cow', name: 'Cat-cow', group: 'mobility', rank: 1, metric: 'time', equipment: [], muscles: ['spine', 'back'], tier: 1, unlock: START, cue: 'On hands and knees, slowly round then arch your back. Small range if stiff. No pain.' },
  { id: 'childs_pose', name: "Child's pose", group: 'mobility', rank: 2, metric: 'time', equipment: [], muscles: ['back', 'hips', 'shoulders'], tier: 1, unlock: START, cue: 'Knees wide, sit back on your heels, arms forward, breathe. No pain.' },
  { id: 'doorway_chest_stretch', name: 'Doorway chest stretch', group: 'mobility', rank: 3, metric: 'time', equipment: [], muscles: ['chest', 'front shoulders'], tier: 2, unlock: earn(rec('childs_pose', 30), 8), cue: 'Forearm on a door frame, step through gently. Ease off if the arm tingles. No pain. Both sides.' },
  { id: 'towel_hamstring_stretch', name: 'Towel hamstring stretch', group: 'mobility', rank: 4, metric: 'time', equipment: [], muscles: ['hamstrings', 'calves'], tier: 3, unlock: earn(rec('childs_pose', 30), 24), cue: 'Lie on your back, towel around one foot, raise the straight leg gently. No pain. Both sides.' },
  { id: 'hip_flexor_stretch', name: 'Kneeling hip flexor stretch', group: 'mobility', rank: 5, metric: 'time', equipment: [], muscles: ['hip flexors', 'quads'], tier: 3, unlock: earn(rec('cat_cow', 30), 30), cue: 'Kneel on a folded towel, hold a chair, one foot forward, shift hips forward gently. No pain. Both sides.' },
  { id: 'worlds_greatest_stretch', name: 'Lunge with reach', group: 'mobility', rank: 6, metric: 'time', equipment: [], muscles: ['hips', 'upper back', 'hamstrings'], tier: 3, unlock: earn(rec('hip_flexor_stretch', 30), 46), cue: 'Lunge, hand inside the front foot, turn and reach the other arm up. Back knee down is fine. No pain.' },
  { id: 'deep_squat_hold', name: 'Deep squat hold', group: 'mobility', rank: 7, metric: 'time', equipment: [], muscles: ['hips', 'ankles', 'back'], tier: 4, unlock: earn([rec('hip_flexor_stretch', 30), rec('squat', 15)], 53), cue: 'Hold a door frame, sit into a deep squat, heels down if you can, stand up slowly. No pain.' },
  { id: 'band_hamstring_stretch', name: 'Band hamstring stretch', group: 'mobility', rank: 1, metric: 'time', equipment: ['resistance_band'], muscles: ['hamstrings', 'calves'], tier: 1, unlock: START, cue: 'Lie on your back, band around one foot, raise the straight leg gently. No pain. Both sides.' },
  { id: 'foam_roll_calves', name: 'Foam roll calves', group: 'mobility', rank: 2, metric: 'time', equipment: ['foam_roller'], muscles: ['calves'], tier: 1, unlock: START, cue: 'Calves on the roller, roll slowly from ankle to knee. Skip bruises. No pain.' },
  { id: 'foam_roll_quads', name: 'Foam roll quads', group: 'mobility', rank: 3, metric: 'time', equipment: ['foam_roller'], muscles: ['quads'], tier: 2, unlock: earn(rec('foam_roll_calves', 60), 12), cue: 'Face down, roller under your thighs, roll slowly hip to knee, not over the kneecap. No pain.' },
  { id: 'foam_roll_upper_back', name: 'Foam roll upper back', group: 'mobility', rank: 4, metric: 'time', equipment: ['foam_roller'], muscles: ['upper back'], tier: 3, unlock: earn(rec('foam_roll_calves', 60), 32), cue: 'Roller under your shoulder blades, hands behind head, roll slowly. Not the neck or low back. No pain.' },
  { id: 'band_pass_through', name: 'Band pass-through', group: 'mobility', rank: 5, metric: 'time', equipment: ['resistance_band'], muscles: ['shoulders', 'chest'], tier: 3, unlock: earn(rec('doorway_chest_stretch', 30), 38), cue: 'Wide grip on the band, straight arms, lift it over your head and back. Grip wider if it pinches.' },
  { id: 'kb_goblet_squat_hold', name: 'Goblet squat hold', group: 'mobility', rank: 6, metric: 'time', equipment: ['kettlebell'], muscles: ['hips', 'ankles', 'back'], tier: 4, unlock: earn(rec('deep_squat_hold', 30), 66), cue: 'Light bell at your chest, sit deep, elbows open the knees, stand up slowly. No pain.' },
];

export const EXERCISE_BY_ID: Record<string, Exercise> = Object.fromEntries(EXERCISES.map((e) => [e.id, e]));

/** Open from day 1 (equipment ones show only where the place has the equipment). */
export const STARTER_IDS = EXERCISES.filter((e) => e.unlock.type === 'start').map((e) => e.id);
export const SECRET_IDS = EXERCISES.filter((e) => e.unlock.type === 'secret').map((e) => e.id);

export function ladderOf(ex: Exercise): Ladder {
  return ex.equipment.length === 0 ? 'bodyweight' : 'equipment';
}

/**
 * The level of a move inside its ladder for display ("Lv 2/6"): its place among the NON-secret moves of the
 * same group and ladder, easiest first. `of` counts the whole library, so it never changes with the place.
 * Secret moves return null (show a "Secret" badge instead).
 */
export function ladderLevel(ex: Exercise): { level: number; of: number } | null {
  if (ex.tier === 0) return null;
  const ladder = EXERCISES.filter((e) => e.group === ex.group && e.tier !== 0 && ladderOf(e) === ladderOf(ex)).sort((a, b) => a.rank - b.rank);
  return { level: ladder.indexOf(ex) + 1, of: ladder.length };
}

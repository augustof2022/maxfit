// Scratch: the 2026-11-29 body-part ladder as data, checked against main's code. Not app code.
import { EXERCISES, EXERCISE_BY_ID } from '../../src/core/exercises.ts';
import { EQUIPMENT } from '../../src/core/equipment.ts';
import type { Exercise, UnlockRule, Measure, Beat } from '../../src/core/types.ts';

export type Group = 'chest' | 'back' | 'shoulders' | 'biceps' | 'triceps' | 'forearms_grip' | 'core' | 'legs' | 'glutes' | 'calves' | 'cardio' | 'mobility';
export const GROUPS: Group[] = ['chest', 'back', 'shoulders', 'biceps', 'triceps', 'forearms_grip', 'core', 'legs', 'glutes', 'calves', 'cardio', 'mobility'];

// Record rule with the proposed `loaded` flag (N4): only sets with weightKg > 0 count.
type R = UnlockRule | { type: 'record'; exerciseId: string; value: number; measure?: Measure; loaded?: boolean };
const start: R = { type: 'start' };
const rec = (exerciseId: string, value: number, measure?: Measure, loaded?: boolean): R => ({ type: 'record', exerciseId, value, ...(measure ? { measure } : {}), ...(loaded ? { loaded: true } : {}) });
const ses = (count: number): R => ({ type: 'sessions', count });
const lvl = (level: number): R => ({ type: 'level', level });
const all = (...rules: R[]): R => ({ type: 'all', rules: rules as UnlockRule[] });
const any = (...rules: R[]): R => ({ type: 'any', rules: rules as UnlockRule[] });
const main = (id: string): R => EXERCISE_BY_ID[id].unlock;
/** Keep main's rule as one branch so nobody's current unlock can be lost by the rule change (Q16). */
const orMain = (id: string, r: R): R => any(main(id), r);
const SAME_W_TIME: Beat = { kind: 'same', fixed: 'weight', beat: 'time' };

export interface Row {
  id: string;
  group: Group;
  rank: number;
  /** proposed unlock rule */
  rule: R;
  /** 'keep' | 'start' (promoted) | 'or' (main rule OR new path) | 'loaded' (N4 edit) | 'new' | 'cue' */
  change: 'keep' | 'start' | 'or' | 'loaded' | 'new';
  tier?: number; // proposed tier when it changes
  src: string;
  why?: string;
  cue?: string; // proposed new cue for an existing id
  ex?: Omit<Exercise, 'unlock' | 'tier'> & { tier: number }; // new moves only
}

const N = (e: Row['ex'] & {}, group: Group, rank: number, rule: R, src: string, why?: string): Row => ({ id: e.id, group, rank, rule, change: 'new', src, why, ex: e });
const K = (id: string, group: Group, rank: number, src: string, why?: string): Row => ({ id, group, rank, rule: main(id), change: 'keep', src, why });
const P = (id: string, group: Group, rank: number, src: string, why?: string): Row => ({ id, group, rank, rule: start, change: 'start', tier: 1, src, why });
const O = (id: string, group: Group, rank: number, r: R, src: string, why?: string): Row => ({ id, group, rank, rule: orMain(id, r), change: 'or', src, why });

const bw: string[] = [];
export const ROWS: Row[] = [
  // ---------------- CHEST ----------------
  K('incline_push_up', 'chest', 1, 'S9 (B), S7 (B)', 'Hands high = lightest push-up (~41% body mass on a 61 cm box)'),
  K('knee_push_up', 'chest', 2, 'S9 (B)', '~49% body mass'),
  K('push_up', 'chest', 3, 'S9, S7, S8 (B)', '~64% body mass. Stays a starter: Boss R already logs it'),
  K('wide_push_up', 'chest', 4, 'S31 (B), C', 'Same load as push-up, more shoulder; after 10 push-ups + 6 sessions'),
  K('decline_push_up', 'chest', 5, 'S9 (B)', '~70-74% body mass: the measured next step after the floor push-up'),
  K('archer_push_up', 'chest', 6, 'S9 (B), C', 'One-arm-biased; after 20 decline or 20 diamond'),
  N({ id: 'band_chest_press', name: 'Band chest press', measures: ['reps'], equipment: ['resistance_band'], muscles: ['chest', 'triceps', 'shoulders'], focus: ['chest', 'arms'], goals: ['muscle', 'lean'], tier: 1, cue: 'Band behind your back, under your arms. Press both hands forward to straight arms, return slowly. Check the band for tears.' }, 'chest', 1, start, 'S36 (A), S2 (A)', 'Elastic and free-weight training gave similar strength gains'),
  N({ id: 'db_floor_press', name: 'Dumbbell floor press', measures: ['weight', 'reps'], equipment: ['dumbbell'], muscles: ['chest', 'triceps', 'shoulders'], focus: ['chest', 'arms'], goals: ['muscle', 'strength', 'lean'], tier: 1, cue: 'Lie on the floor, knees bent. Press the dumbbells up; lower until your upper arms touch the floor. Start light.' }, 'chest', 2, start, 'S1 (A), C', 'Multi-joint press with load; the floor limits the range, so it is the safest first press'),
  N({ id: 'db_bench_press', name: 'Dumbbell bench press', measures: ['weight', 'reps'], equipment: ['dumbbell', 'bench'], muscles: ['chest', 'triceps', 'shoulders'], focus: ['chest', 'arms'], goals: ['muscle', 'strength', 'lean'], tier: 3, cue: 'Feet flat, back on the bench. Lower the dumbbells to chest level, press up. Start light.' }, 'chest', 3, all(any(rec('db_floor_press', 12, 'reps', true), rec('push_up', 15)), ses(6)), 'S1 (A), S7 (B); numbers [My suggestion]', 'Same press, full range'),
  O('bench_press', 'chest', 4, all(rec('db_bench_press', 10, 'reps', true), ses(15)), 'S7 (B), S2 (A)', 'Adds a dumbbell path; keeps push-up 15 + 15 sessions'),

  // ---------------- BACK ----------------
  N({ id: 'prone_y_raise', name: 'Floor Y raise', measures: ['reps'], equipment: [], muscles: ['upper back', 'rear shoulders'], focus: ['back', 'shoulders'], goals: ['muscle', 'stamina'], tier: 1, cue: 'Lie face down, arms in a Y, thumbs up. Lift your arms a little, squeeze your shoulder blades, lower slowly.' }, 'back', 1, start, 'C', 'Unloaded upper-back starter'),
  N({ id: 'door_frame_row', name: 'Door frame row', measures: ['reps'], equipment: [], muscles: ['back', 'biceps'], focus: ['back', 'arms'], goals: ['muscle', 'lean'], tier: 1, cue: 'Feet close to a solid door frame, hold both sides, lean back a little. Pull your chest in, lower slowly.' }, 'back', 2, start, 'C', 'The only no-equipment horizontal pull; small lean = easy'),
  N({ id: 'reverse_snow_angel', name: 'Reverse snow angel', measures: ['reps'], equipment: [], muscles: ['upper back', 'rear shoulders'], focus: ['back', 'shoulders'], goals: ['muscle', 'stamina'], tier: 2, cue: 'Lie face down, arms off the floor by your hips. Sweep them out and overhead, then back. Move slowly.' }, 'back', 3, all(rec('prone_y_raise', 15), ses(3)), 'C; numbers [My suggestion]', 'Longer lever than the Y raise'),
  K('superman_hold', 'back', 4, 'S17 (C)', 'Secret; requires bird_dog (unchanged)'),
  P('band_row', 'back', 1, 'S36 (A), C', 'Promoted: main had 7 sessions'),
  P('db_row', 'back', 2, 'S1 (A)', 'Promoted: main had 6 sessions'),
  K('lat_pulldown', 'back', 3, 'S2 (A)', 'Gym vertical pull; 12 sessions'),
  K('scapular_pull_up', 'back', 4, 'C', 'Dead hang 15 s'),
  K('inverted_row', 'back', 5, 'S16 (B)', '10 sessions'),
  K('negative_pull_up', 'back', 6, 'C', 'Dead hang 30 s (home-kit path to the pull-up, S2 fix)'),
  K('pull_up', 'back', 7, 'C', 'Negative pull-up 5 (no machine needed)'),
  { id: 'deadlift', group: 'back', rank: 8, change: 'loaded', src: 'S2 (A), C', why: 'N4: the RDL branch needs a loaded set', rule: all(lvl(10), any(rec('db_rdl', 10, 'reps', true), rec('single_leg_glute_bridge', 15))) },
  K('muscle_up', 'back', 9, 'C', 'Pull-up 12'),

  // ---------------- SHOULDERS ----------------
  P('high_plank', 'shoulders', 1, 'S24 (B), C', 'Promoted: main had plank 20 s. Straight-arm hold = shoulder base'),
  N({ id: 'incline_pike_push_up', name: 'Hands-up pike push-up', base: 'pike_push_up', measures: ['reps'], equipment: [], muscles: ['shoulders', 'triceps'], focus: ['shoulders', 'arms'], goals: ['muscle', 'strength'], tier: 1, cue: 'Hands on a sturdy chair against a wall, hips high. Bend your elbows, head toward the seat, push back up.' }, 'shoulders', 2, start, 'C (same idea as S9: hands higher = lighter)', 'Regression of the pike push-up'),
  O('plank_shoulder_tap', 'shoulders', 3, all(rec('high_plank', 30), ses(3)), 'C; numbers [My suggestion]', 'Adds a shoulder path'),
  O('pike_push_up', 'shoulders', 4, all(rec('incline_pike_push_up', 12), ses(4)), 'C; numbers [My suggestion]', 'Adds the regression path'),
  N({ id: 'elevated_pike_push_up', name: 'Feet-up pike push-up', base: 'pike_push_up', measures: ['reps'], equipment: [], muscles: ['shoulders', 'triceps'], focus: ['shoulders', 'arms'], goals: ['strength', 'muscle'], tier: 4, cue: 'Feet on a sturdy chair against a wall, hands on the floor, hips high. Lower your head toward the floor, push up.' }, 'shoulders', 5, all(rec('pike_push_up', 12), ses(8)), 'C; numbers [My suggestion]', 'More body weight on the hands'),
  N({ id: 'wall_handstand_hold', name: 'Wall handstand hold', base: 'handstand_push_up', measures: ['time'], equipment: [], muscles: ['shoulders', 'triceps', 'core'], focus: ['shoulders', 'core'], goals: ['strength'], tier: 5, cue: 'Clear wall, walk your feet up, arms straight, hold. Come down if dizzy. High blood pressure or eye problems: ask a doctor.' }, 'shoulders', 6, all(rec('elevated_pike_push_up', 10), ses(12)), 'S37 (B) for the warning; C for the order', 'Learn to get up and down before pressing upside down'),
  O('handstand_push_up', 'shoulders', 7, all(rec('wall_handstand_hold', 30), rec('elevated_pike_push_up', 12), ses(20)), 'S37 (B), C', 'Adds the hold path (main: level 20 + pike 15 stays)'),
  P('band_pull_apart', 'shoulders', 1, 'S36 (A), C', 'Promoted: main had band row 12'),
  P('db_press', 'shoulders', 2, 'S1 (A)', 'Promoted: main had 12 sessions. Cue already says do not arch'),
  N({ id: 'db_lateral_raise', name: 'Dumbbell side raise', measures: ['weight', 'reps'], equipment: ['dumbbell'], muscles: ['side shoulders'], focus: ['shoulders'], goals: ['muscle', 'lean'], tier: 2, cue: 'Light dumbbells at your sides. Raise your arms out to shoulder height, lower slowly. No swinging.' }, 'shoulders', 3, all(rec('db_press', 10, 'reps', true), ses(4)), 'S1 (A: multi-joint before single-joint); numbers [My suggestion]', 'Single-joint after the press'),
  { id: 'overhead_press', group: 'shoulders', rank: 4, change: 'loaded', src: 'S2 (A), C', why: 'N4: the dumbbell-press branch needs a loaded set', rule: all(lvl(12), any(rec('db_press', 8, 'reps', true), rec('pike_push_up', 10))) },

  // ---------------- BICEPS ----------------
  N({ id: 'towel_curl_hold', name: 'Towel curl hold', measures: ['time'], equipment: [], muscles: ['biceps', 'forearms'], focus: ['arms'], goals: ['strength', 'stamina'], tier: 1, cue: 'Stand on the middle of a towel, hold both ends, elbows bent. Pull up hard and hold. Keep breathing.' }, 'biceps', 1, start, 'C', 'Isometric; effort is self-set, so the record is a rough guide'),
  N({ id: 'door_frame_curl', name: 'Door frame curl', measures: ['reps'], equipment: [], muscles: ['biceps', 'forearms'], focus: ['arms'], goals: ['muscle'], tier: 1, cue: 'Stand close to a solid door frame, one hand grips it palm up, lean back a little. Curl yourself in. Count both arms.' }, 'biceps', 2, start, 'C', 'Body weight as the load; small lean = easy'),
  N({ id: 'band_curl', name: 'Band curl', measures: ['reps'], equipment: ['resistance_band'], muscles: ['biceps'], focus: ['arms'], goals: ['muscle', 'lean'], tier: 1, cue: 'Stand on the band, elbows at your sides. Curl up, lower slowly. Check the band for tears.' }, 'biceps', 1, start, 'S36 (A)', ''),
  P('db_curl', 'biceps', 2, 'S1 (A)', 'Promoted: main had 14 sessions'),
  N({ id: 'hammer_curl', name: 'Hammer curl', base: 'db_curl', measures: ['weight', 'reps'], equipment: ['dumbbell'], muscles: ['biceps', 'forearms'], focus: ['arms'], goals: ['muscle', 'strength'], tier: 2, cue: 'Thumbs up, elbows at your sides. Curl up, lower slowly. No swinging.' }, 'biceps', 3, all(rec('db_curl', 12, 'reps', true), ses(4)), 'C; numbers [My suggestion]', 'Variation'),
  K('chin_up', 'biceps', 4, 'S32 (B)', 'Negative pull-up 4 (home-kit path)'),

  // ---------------- TRICEPS ----------------
  N({ id: 'close_incline_push_up', name: 'Close-hand incline push-up', base: 'close_grip_push_up', measures: ['reps'], equipment: [], muscles: ['triceps', 'chest'], focus: ['arms', 'chest'], goals: ['muscle', 'lean'], tier: 1, cue: 'Hands close on a sturdy table or counter, elbows by your ribs. Lower your chest to the edge, push away.' }, 'triceps', 1, start, 'S9 (B: hands higher = lighter), S31 (B)', 'Regression of the close-grip push-up'),
  N({ id: 'table_triceps_extension', name: 'Table triceps extension', measures: ['reps'], equipment: [], muscles: ['triceps'], focus: ['arms'], goals: ['muscle'], tier: 1, cue: 'Hands on a sturdy table edge, body straight. Bend only your elbows, head toward the table, push back.' }, 'triceps', 2, start, 'C', 'Bodyweight triceps-only move; steeper body = easier'),
  O('close_grip_push_up', 'triceps', 3, all(rec('close_incline_push_up', 15), ses(4)), 'S31 (B); numbers [My suggestion]', 'Adds the regression path'),
  N({ id: 'chair_dip', name: 'Chair dip (knees bent)', measures: ['reps'], equipment: [], muscles: ['triceps', 'shoulders'], focus: ['arms'], goals: ['muscle', 'strength'], tier: 3, cue: 'Hands on a sturdy chair behind you, knees bent. Lower until elbows reach 90 degrees, push up. Stop if a shoulder hurts.' }, 'triceps', 4, all(any(rec('close_grip_push_up', 10), rec('table_triceps_extension', 15)), ses(6)), 'C; numbers [My suggestion]', 'Dip pattern at home; 90 degrees max'),
  O('diamond_push_up', 'triceps', 5, all(rec('close_grip_push_up', 15), ses(10)), 'C; numbers [My suggestion]', 'Adds a triceps path (main: push-up 25 stays)'),
  N({ id: 'band_triceps_extension', name: 'Band overhead extension', measures: ['reps'], equipment: ['resistance_band'], muscles: ['triceps'], focus: ['arms'], goals: ['muscle', 'lean'], tier: 1, cue: 'Stand on the band, hands behind your head, elbows up. Straighten your arms, lower slowly. Check the band for tears.' }, 'triceps', 1, start, 'S36 (A)', ''),
  N({ id: 'db_kickback', name: 'Dumbbell kickback', measures: ['weight', 'reps'], equipment: ['dumbbell'], muscles: ['triceps'], focus: ['arms'], goals: ['muscle'], tier: 1, cue: 'One hand on a chair, flat back. Upper arm still by your side, straighten the arm back. Light weight.' }, 'triceps', 2, start, 'C', 'Light single-joint starter'),
  N({ id: 'db_overhead_extension', name: 'Dumbbell overhead extension', measures: ['weight', 'reps'], equipment: ['dumbbell'], muscles: ['triceps'], focus: ['arms'], goals: ['muscle', 'strength'], tier: 3, cue: 'Hold one dumbbell overhead in both hands. Lower it behind your head, elbows forward, press up. Start light.' }, 'triceps', 3, all(any(rec('db_kickback', 12, 'reps', true), rec('band_triceps_extension', 15)), ses(6)), 'C; numbers [My suggestion]', ''),
  O('dips', 'triceps', 4, all(rec('chair_dip', 15), ses(12)), 'C; numbers [My suggestion]', 'Adds the chair-dip path (main: push-up 25 stays)'),

  // ---------------- FOREARMS & GRIP ----------------
  N({ id: 'towel_squeeze_hold', name: 'Towel squeeze hold', measures: ['time'], equipment: [], muscles: ['forearms', 'grip'], focus: ['arms'], goals: ['strength'], tier: 1, cue: 'Roll up a towel and squeeze it hard in one hand. Hold and keep breathing. Time one hand, then the other.' }, 'forearms_grip', 1, start, 'C', 'Effort is self-set; the record is a rough guide'),
  N({ id: 'towel_wring', name: 'Towel wring', measures: ['reps'], equipment: [], muscles: ['forearms', 'grip'], focus: ['arms'], goals: ['strength', 'stamina'], tier: 1, cue: 'Hold a rolled towel in both hands. Wring it hard one way, then the other. Count both ways.' }, 'forearms_grip', 2, start, 'C', ''),
  P('dead_hang', 'forearms_grip', 1, 'C', 'Promoted: main had 8 sessions. Feet may stay on the floor at first'),
  N({ id: 'farmer_carry', name: 'Farmer carry', measures: ['weight', 'time'], beat: SAME_W_TIME, equipment: ['dumbbell'], muscles: ['grip', 'forearms', 'core'], focus: ['arms', 'core'], goals: ['strength', 'stamina'], tier: 1, cue: 'A dumbbell in each hand, stand tall, walk slowly. Same weight to compare. Set them down, do not drop.' }, 'forearms_grip', 2, start, 'C (loaded carries: coaching practice)', 'Beat = same weight, longer time'),
  N({ id: 'db_wrist_curl', name: 'Dumbbell wrist curl', measures: ['weight', 'reps'], equipment: ['dumbbell'], muscles: ['forearms'], focus: ['arms'], goals: ['muscle'], tier: 2, cue: 'Forearm on your thigh, palm up, light dumbbell. Curl the wrist up, lower slowly.' }, 'forearms_grip', 3, all(rec('farmer_carry', 45, 'time', true), ses(4)), 'C; numbers [My suggestion]', ''),
  N({ id: 'towel_hang', name: 'Towel hang', base: 'dead_hang', measures: ['time'], equipment: ['pullup_bar'], muscles: ['grip', 'forearms', 'back'], focus: ['arms', 'back'], goals: ['strength'], tier: 4, cue: 'Hang two strong towels over the bar, hold them, hang with straight arms. Low bar first. Step down, do not drop.' }, 'forearms_grip', 4, all(rec('dead_hang', 45), ses(10)), 'C; numbers [My suggestion]', 'Thicker, less stable grip'),

  // ---------------- CORE (Abs & core) ----------------
  P('knee_raise', 'core', 1, 'S4 (B)', 'Promoted: main had 3 sessions. Boss R\'s abs ask'),
  P('dead_bug', 'core', 2, 'S17 (C), S4 (B)', 'Promoted: main had 5 sessions. Low spine load'),
  N({ id: 'curl_up', name: 'Curl-up', base: 'sit_up', measures: ['reps'], equipment: [], muscles: ['abs'], focus: ['core'], goals: ['stamina', 'muscle'], tier: 2, cue: 'On your back, one knee bent, hands under your low back. Lift head and shoulders a little, hold 2 s, lower.' }, 'core', 3, all(rec('dead_bug', 10), ses(2)), 'S17 (C: lower spine load than a sit-up); numbers [My suggestion]', 'The abs crunch before the sit-up'),
  K('bird_dog', 'core', 4, 'S17 (C)', 'Dead bug 10'),
  K('plank', 'core', 5, 'S4 (B), S17 (C)', 'Push-up 12 OR dead bug 12'),
  K('sit_up', 'core', 6, 'S17 (C)', '4-day streak OR 7 sessions (main; already loose)'),
  K('side_plank', 'core', 7, 'S17 (C)', 'Plank 30 s'),
  K('leg_raise', 'core', 8, 'S17 (C)', 'Dead bug 16'),
  K('mountain_climber', 'core', 9, 'S11 (A)', 'Plank 45 s'),
  K('hollow_hold', 'core', 10, 'C', 'Dead bug 20 + plank 30 s'),
  K('bear_crawl', 'core', 11, 'C', 'Secret; requires plank (unchanged)'),
  N({ id: 'band_pallof_press', name: 'Band Pallof press', measures: ['reps'], equipment: ['resistance_band'], muscles: ['core', 'obliques'], focus: ['core'], goals: ['strength', 'stamina'], tier: 1, cue: 'Band tied to something solid at chest height, at your side. Press your hands straight out; do not let it twist you.' }, 'core', 1, start, 'C (anti-rotation; S17 family)', 'Count both sides in the reps'),
  N({ id: 'suitcase_carry', name: 'Suitcase carry', measures: ['weight', 'time'], beat: SAME_W_TIME, equipment: ['dumbbell'], muscles: ['obliques', 'core', 'grip'], focus: ['core'], goals: ['strength', 'stamina'], tier: 1, cue: 'One dumbbell in one hand, stand tall, walk slowly without leaning. Switch hands. Same weight to compare.' }, 'core', 2, start, 'C (loaded carries)', 'Beat = same weight, longer time'),
  N({ id: 'hanging_knee_raise', name: 'Hanging knee raise', base: 'hanging_leg_raise', measures: ['reps'], equipment: ['pullup_bar'], muscles: ['abs', 'hip flexors', 'grip'], focus: ['core'], goals: ['strength', 'muscle'], tier: 3, cue: 'Hang still from the bar. Lift your knees to hip height, lower slowly. No swinging. Step down, do not drop.' }, 'core', 3, all(rec('dead_hang', 20), any(rec('knee_raise', 30), rec('leg_raise', 10)), ses(6)), 'C; numbers [My suggestion]', 'Regression of the hanging leg raise'),
  K('ab_rollout', 'core', 4, 'C', 'Plank 90 s (needs an ab wheel; not in the home kit)'),
  O('hanging_leg_raise', 'core', 5, all(rec('hanging_knee_raise', 12), ses(12)), 'C; numbers [My suggestion]', 'Adds the knee-raise path'),

  // ---------------- LEGS ----------------
  N({ id: 'chair_squat', name: 'Sit-to-stand', base: 'squat', measures: ['reps'], equipment: [], muscles: ['quads', 'glutes'], focus: ['legs'], goals: ['muscle', 'lean'], tier: 1, cue: 'Sit on a sturdy chair against a wall. Stand up without your hands, sit down slowly.' }, 'legs', 1, start, 'S38 (B: valid test of leg strength)', 'Regression of the squat'),
  P('squat', 'legs', 2, 'S1 (A)', 'Promoted: main had a 2-day streak'),
  K('sumo_squat', 'legs', 3, 'C', 'Squat 12 + 6 sessions'),
  K('split_squat', 'legs', 4, 'S22 (C)', 'Squat 15'),
  K('pause_squat', 'legs', 5, 'C', 'Squat 20 + 10 sessions'),
  K('reverse_lunge', 'legs', 6, 'S22 (C)', 'Split squat 8 + 8 sessions'),
  N({ id: 'towel_leg_curl', name: 'Towel leg curl', measures: ['reps'], equipment: [], muscles: ['hamstrings', 'glutes'], focus: ['legs'], goals: ['muscle', 'strength'], tier: 3, cue: 'On your back, heels on a towel on a smooth floor. Lift your hips, slide your heels in and out. Hips stay up.' }, 'legs', 7, all(rec('glute_bridge', 20), ses(6)), 'C; numbers [My suggestion]', 'Fills the gap: no bodyweight hamstring (knee-bend) move on main'),
  K('lunge', 'legs', 8, 'S22 (C)', 'Split squat 10 + (6-day streak OR 12 sessions)'),
  K('lateral_lunge', 'legs', 9, 'C', 'Lunge 12'),
  K('jump_squat', 'legs', 10, 'S18 (C)', 'Squat 30'),
  K('bulgarian_split_squat', 'legs', 11, 'S22 (C)', 'Split squat 16'),
  K('pistol_squat', 'legs', 12, 'S22 (C)', 'Bulgarian split squat 20'),
  K('wall_sit', 'legs', 13, 'C', 'Secret; requires squat (now a starter)'),
  K('skater_jump', 'legs', 14, 'S18 (C)', 'Secret; requires jumping_jack (Boss R, Q21)'),
  P('goblet_squat', 'legs', 1, 'S1 (A)', 'Promoted: main had squat 20'),
  P('leg_press', 'legs', 2, 'S2 (A)', 'Promoted: main had 16 sessions. Guided machine'),
  K('db_rdl', 'legs', 3, 'S1 (A), C', '10 sessions + glute bridge 15'),
  O('barbell_squat', 'legs', 4, all(rec('goblet_squat', 12, 'reps', true), ses(15)), 'S1 (A), S2 (A); numbers [My suggestion]', 'Adds the loaded-squat path'),

  // ---------------- GLUTES ----------------
  N({ id: 'clamshell', name: 'Clamshell', measures: ['reps'], equipment: [], muscles: ['side glutes'], focus: ['legs'], goals: ['muscle', 'lean'], tier: 1, cue: 'Lie on your side, knees bent, feet together. Open the top knee, hips still, lower slowly. Count both sides.' }, 'glutes', 1, start, 'S39 (B)', 'Side glute (gluteus medius) starter'),
  P('glute_bridge', 'glutes', 2, 'S1 (A)', 'Promoted: main had 8 sessions'),
  K('marching_glute_bridge', 'glutes', 3, 'C', 'Glute bridge 15'),
  K('hip_thrust', 'glutes', 4, 'S33 (B)', 'Glute bridge 20 + 12 sessions'),
  K('single_leg_glute_bridge', 'glutes', 5, 'S39 (B), C', 'Glute bridge 20'),
  N({ id: 'band_lateral_walk', name: 'Band side walk', measures: ['reps'], equipment: ['resistance_band'], muscles: ['side glutes'], focus: ['legs'], goals: ['muscle', 'lean'], tier: 1, cue: 'Band above your knees, knees soft, hips back a little. Step sideways, keep the band tight. Count steps both ways.' }, 'glutes', 1, start, 'S39 (B), S36 (A)', ''),
  N({ id: 'db_glute_bridge', name: 'Dumbbell glute bridge', measures: ['weight', 'reps'], equipment: ['dumbbell'], muscles: ['glutes', 'hamstrings'], focus: ['legs'], goals: ['muscle', 'strength', 'lean'], tier: 1, cue: 'On your back, hold a dumbbell on your hips with both hands. Push through your heels, squeeze, lower slowly.' }, 'glutes', 2, start, 'S1 (A), S33 (B)', 'Loaded bridge'),
  N({ id: 'barbell_hip_thrust', name: 'Barbell hip thrust', measures: ['weight', 'reps'], equipment: ['barbell', 'bench'], muscles: ['glutes', 'hamstrings'], focus: ['legs'], goals: ['muscle', 'strength'], tier: 4, cue: 'Upper back on a bench against a wall, padded bar on your hips. Push up to a straight line, lower slowly. Start light.' }, 'glutes', 3, all(any(rec('db_glute_bridge', 12, 'reps', true), rec('hip_thrust', 20)), ses(15)), 'S33 (B); numbers [My suggestion]', 'Heavy barbell: start light'),

  // ---------------- CALVES ----------------
  N({ id: 'calf_raise', name: 'Standing calf raise', measures: ['reps'], equipment: [], muscles: ['calves'], focus: ['legs'], goals: ['muscle', 'stamina'], tier: 1, cue: 'Hold a wall. Rise high onto your toes, lower slowly.' }, 'calves', 1, start, 'C', ''),
  N({ id: 'step_calf_raise', name: 'Step calf raise', base: 'calf_raise', measures: ['reps'], equipment: [], muscles: ['calves'], focus: ['legs'], goals: ['muscle', 'stamina'], tier: 1, cue: 'Balls of your feet on the bottom stair, hold the rail. Lower your heels a little, rise high.' }, 'calves', 2, start, 'C', 'Bigger range than the floor'),
  N({ id: 'single_leg_calf_raise', name: 'Single-leg calf raise', base: 'calf_raise', measures: ['reps'], equipment: [], muscles: ['calves'], focus: ['legs'], goals: ['muscle', 'strength'], tier: 2, cue: 'Hold a wall, one foot up. Rise high, lower slowly. Log one leg, then match it with the other.' }, 'calves', 3, all(any(rec('calf_raise', 25), rec('step_calf_raise', 20)), ses(4)), 'S40 (B) for the 20-rep mark later; parent numbers [My suggestion]', 'Reps are per leg'),
  N({ id: 'pogo_hop', name: 'Pogo hops', measures: ['reps'], equipment: [], muscles: ['calves', 'ankles'], focus: ['legs', 'cardio'], goals: ['stamina'], tier: 3, cue: 'Small quick hops on the balls of your feet, knees soft. Land quietly. Stop if your shins hurt.' }, 'calves', 4, all(rec('single_leg_calf_raise', 20), rec('jumping_jack', 60), ses(8)), 'S40 (B), S18 (C)', '20 per leg ~ healthy adult median; landings practised first'),
  N({ id: 'db_calf_raise', name: 'Dumbbell calf raise', measures: ['weight', 'reps'], equipment: ['dumbbell'], muscles: ['calves'], focus: ['legs'], goals: ['muscle', 'strength'], tier: 1, cue: 'Dumbbell in one hand, other hand on a wall. Rise high onto your toes, lower slowly. Start light.' }, 'calves', 1, start, 'S1 (A)', ''),
  N({ id: 'machine_calf_raise', name: 'Machine calf raise', measures: ['weight', 'reps'], equipment: ['calf_raise_machine'], muscles: ['calves'], focus: ['legs'], goals: ['muscle', 'strength'], tier: 1, cue: 'Shoulders under the pads, balls of your feet on the edge. Rise high, lower slowly. Start light.' }, 'calves', 2, start, 'S2 (A: machines vs free weights similar)', 'Gym starter'),
  N({ id: 'db_single_leg_calf_raise', name: 'Dumbbell single-leg calf raise', base: 'db_calf_raise', measures: ['weight', 'reps'], equipment: ['dumbbell'], muscles: ['calves'], focus: ['legs'], goals: ['muscle', 'strength'], tier: 3, cue: 'Dumbbell in one hand, other hand on a wall, one foot up. Rise high, lower slowly. Log one leg. Start light.' }, 'calves', 3, all(rec('single_leg_calf_raise', 20), rec('db_calf_raise', 15, 'reps', true), ses(8)), 'S40 (B); numbers [My suggestion]', ''),

  // ---------------- CARDIO ----------------
  K('run_in_place', 'cardio', 1, 'S23 (B)', 'Starter'),
  K('run', 'cardio', 2, 'S3 (A), S11 (A)', 'Starter'),
  K('jumping_jack', 'cardio', 3, 'S24 (B), S18 (C)', '4 sessions'),
  K('high_knees', 'cardio', 4, 'S11 (A), S18 (C)', 'Run in place 90 s'),
  K('half_burpee', 'cardio', 5, 'S24 (B)', 'Squat 12 + plank 20 s'),
  K('interval_run', 'cardio', 6, 'S25 (A), S10 (A)', 'Run 1 km + 8 sessions'),
  K('cooper_12min', 'cardio', 7, 'S28 (B)', 'Run 2 km'),
  K('run_1k_time_trial', 'cardio', 8, 'C, S3 (A)', 'Run 1.5 km + 6 sessions'),
  K('burpee', 'cardio', 9, 'S24 (B), S11 (A)', 'Level 5 + push-up 8 + squat 15'),
  K('sprint_100m', 'cardio', 10, 'S29 (B), S25 (A)', 'Run 3 km + 15 sessions'),
  K('run_5k_time_trial', 'cardio', 11, 'S26 (B)', 'Run 5 km + 20 sessions'),
  K('shadow_boxing', 'cardio', 12, 'C', 'Secret; requires run_in_place (unchanged)'),
  P('bike', 'cardio', 1, 'S3 (A), S10 (A)', 'Promoted: main had 11 sessions. No impact'),
  P('treadmill_run', 'cardio', 2, 'S3 (A), S10 (A)', 'Promoted: main had 9 sessions'),
  K('incline_treadmill_walk', 'cardio', 3, 'S23 (B)', 'Treadmill 1 km'),
  K('jump_rope', 'cardio', 4, 'S24 (B), S18 (C)', '10 sessions + jumping jack 60 s'),

  // ---------------- MOBILITY (Stretching & mobility) ----------------
  N({ id: 'cat_cow', name: 'Cat-cow', measures: ['time'], equipment: [], muscles: ['spine', 'back'], focus: ['back'], goals: [], tier: 1, cue: 'On hands and knees, slowly round your back, then let it dip a little. Move with your breath. No pain.' }, 'mobility', 1, start, 'S35 (A), C', ''),
  N({ id: 'childs_pose', name: "Child's pose", measures: ['time'], equipment: [], muscles: ['back', 'hips', 'shoulders'], focus: ['back'], goals: [], tier: 1, cue: 'Knees wide, sit back toward your heels, arms forward. Breathe slowly. No pain. A pillow under your hips helps.' }, 'mobility', 2, start, 'S35 (A)', ''),
  N({ id: 'hip_flexor_stretch', name: 'Kneeling hip flexor stretch', measures: ['time'], equipment: [], muscles: ['hip flexors', 'quads'], focus: ['legs'], goals: [], tier: 2, cue: 'Kneel on a folded towel, one foot forward. Tuck your hips, shift forward gently. No pain. Time each side.' }, 'mobility', 3, all(rec('childs_pose', 30), ses(2)), 'S35 (A: hold 10-30 s); sessions [My suggestion]', ''),
  N({ id: 'towel_hamstring_stretch', name: 'Towel hamstring stretch', measures: ['time'], equipment: [], muscles: ['hamstrings', 'calves'], focus: ['legs'], goals: [], tier: 2, cue: 'On your back, towel around one foot. Raise the straight leg until you feel a stretch. No pain. Time each side.' }, 'mobility', 4, all(rec('cat_cow', 30), ses(3)), 'S35 (A); sessions [My suggestion]', ''),
  N({ id: 'doorway_chest_stretch', name: 'Doorway chest stretch', measures: ['time'], equipment: [], muscles: ['chest', 'front shoulders'], focus: ['chest', 'shoulders'], goals: [], tier: 2, cue: 'Forearm on a door frame, elbow at shoulder height. Step through gently. No pain or tingling. Time each side.' }, 'mobility', 5, all(rec('childs_pose', 30), ses(3)), 'S35 (A); sessions [My suggestion]', ''),
  N({ id: 'worlds_greatest_stretch', name: 'Lunge with reach', measures: ['time'], equipment: [], muscles: ['hips', 'upper back', 'hamstrings'], focus: ['legs', 'back'], goals: [], tier: 3, cue: 'Long lunge, back knee down. Hand inside the front foot, turn and reach the other arm up. No pain. Both sides.' }, 'mobility', 6, all(rec('hip_flexor_stretch', 30), ses(6)), 'S35 (A), C', ''),
  N({ id: 'deep_squat_hold', name: 'Deep squat hold', measures: ['time'], equipment: [], muscles: ['hips', 'ankles', 'back'], focus: ['legs'], goals: [], tier: 3, cue: 'Hold a door frame, sit into a deep squat, heels down if you can. Stand up slowly. Stop if your knees hurt.' }, 'mobility', 7, all(rec('hip_flexor_stretch', 30), rec('squat', 15), ses(6)), 'S35 (A), C', ''),
  N({ id: 'band_pass_through', name: 'Band pass-through', measures: ['reps'], equipment: ['resistance_band'], muscles: ['shoulders', 'chest'], focus: ['shoulders'], goals: [], tier: 1, cue: 'Wide grip on a band, arms straight. Lift it over your head and behind you, then back. Grip wider if it pinches.' }, 'mobility', 1, start, 'C', 'Counted in passes'),
  N({ id: 'foam_roll_calves', name: 'Foam roll calves', measures: ['time'], equipment: ['foam_roller'], muscles: ['calves'], focus: ['legs'], goals: [], tier: 1, cue: 'Calves on the roller, hands behind you. Roll slowly from ankle to knee. No pain; skip sore or swollen spots.' }, 'mobility', 2, start, 'S41 (A)', ''),
  N({ id: 'foam_roll_upper_back', name: 'Foam roll upper back', measures: ['time'], equipment: ['foam_roller'], muscles: ['upper back'], focus: ['back'], goals: [], tier: 2, cue: 'Roller under your shoulder blades, hands behind your head. Roll slowly. Upper back only, not neck or low back.' }, 'mobility', 3, all(rec('foam_roll_calves', 60), ses(3)), 'S41 (A); numbers [My suggestion]', ''),
];
void bw;

/** Cue changes proposed for existing ids (safety lines). */
export const CUE_EDITS: Record<string, string> = {
  wall_sit: 'Back on the wall, slide down until your thighs are level, hold. Go higher if your knees hurt.',
  handstand_push_up: 'Handstand against a wall, lower head to a pad, press up. Spotter at first. High blood pressure or eye problems: ask a doctor.',
};

/** Promoted starters keep main's rule as their gear rule (counts toward gear only when that is met). */
export const GEAR_RULE: Record<string, R> = Object.fromEntries(ROWS.filter((r) => r.change === 'start').map((r) => [r.id, main(r.id)]));

// ------------------------------------------------------------------ checks
const errs: string[] = [];
const byId = new Map(ROWS.map((r) => [r.id, r]));
if (byId.size !== ROWS.length) errs.push('duplicate id in ROWS');
for (const e of EXERCISES) if (!byId.has(e.id)) errs.push(`main id missing: ${e.id}`);
const NEW = ROWS.filter((r) => r.change === 'new');
for (const r of NEW) if (EXERCISE_BY_ID[r.id]) errs.push(`new id clashes with main: ${r.id}`);
for (const r of ROWS) if (r.change !== 'new' && !EXERCISE_BY_ID[r.id]) errs.push(`not a main id: ${r.id}`);

export const exOf = (id: string) => (byId.get(id)?.ex ?? EXERCISE_BY_ID[id]) as Exercise & { tier: number };
export const equipOf = (id: string) => exOf(id).equipment;
export const ladderOf = (id: string) => (equipOf(id).length ? 'eq' : 'bw');
export const tierOf = (id: string) => byId.get(id)?.tier ?? exOf(id).tier;
export const isSecret = (id: string) => (byId.get(id)!.rule as any).type === 'secret';
const EQ = new Set(EQUIPMENT.map((e) => e.id));
for (const r of NEW) for (const q of r.ex!.equipment) if (!EQ.has(q)) errs.push(`${r.id}: unknown equipment ${q}`);
for (const r of NEW) if (r.ex!.cue.length > 130) errs.push(`${r.id}: cue ${r.ex!.cue.length} chars`);
for (const [id, c] of Object.entries(CUE_EDITS)) if (c.length > 130) errs.push(`${id}: cue edit ${c.length} chars`);
for (const r of NEW) if (r.ex!.base && !byId.has(r.ex!.base)) errs.push(`${r.id}: base ${r.ex!.base} missing`);

function records(rule: any, out: any[] = []): any[] {
  if (rule.type === 'record') out.push(rule);
  if (rule.rules) for (const x of rule.rules) records(x, out);
  return out;
}
for (const r of ROWS) {
  for (const x of records(r.rule)) {
    const p = byId.get(x.exerciseId);
    if (!p) { errs.push(`${r.id}: record on unknown ${x.exerciseId}`); continue; }
    const pm: Measure[] = exOf(x.exerciseId).measures;
    const m = x.measure ?? pm[0];
    if (!pm.includes(m)) errs.push(`${r.id}: ${x.exerciseId} has no measure ${m}`);
    if (pm.includes('weight') && pm[0] === 'weight' && m !== 'weight' && !x.loaded && r.change !== 'keep' && r.change !== 'or') errs.push(`${r.id}: weight-move parent ${x.exerciseId} without loaded`);
    if (x.loaded && !pm.includes('weight')) errs.push(`${r.id}: loaded on non-weight ${x.exerciseId}`);
    if (tierOf(x.exerciseId) > tierOf(r.id)) errs.push(`${r.id} (tier ${tierOf(r.id)}): parent ${x.exerciseId} has tier ${tierOf(x.exerciseId)}`);
    const same = p.group === r.group && ladderOf(p.id) === ladderOf(r.id);
    if (same && p.rank >= r.rank && !isSecret(r.id)) errs.push(`${r.id}: same-ladder parent ${x.exerciseId} rank ${p.rank} >= ${r.rank}`);
  }
}
// ranks 1..n per ladder
for (const g of GROUPS) for (const l of ['bw', 'eq']) {
  const rs = ROWS.filter((r) => r.group === g && ladderOf(r.id) === l).map((r) => r.rank).sort((a, b) => a - b);
  rs.forEach((v, i) => { if (v !== i + 1) errs.push(`${g}/${l}: ranks ${rs.join(',')}`); });
}
// never stricter for main ids
for (const r of ROWS) {
  if (r.change === 'new') continue;
  const m = JSON.stringify(main(r.id));
  const p = JSON.stringify(r.rule);
  const ok = r.change === 'keep' ? p === m : r.change === 'start' ? (r.rule as any).type === 'start' : r.change === 'or' ? (r.rule as any).rules[0] && JSON.stringify((r.rule as any).rules[0]) === m : r.change === 'loaded';
  if (!ok) errs.push(`${r.id}: change ${r.change} does not match main rule`);
}
// cycles (record graph)
const seen = new Map<string, number>();
const dfs = (id: string, path: string[]) => {
  if (seen.get(id) === 2) return;
  if (seen.get(id) === 1) { errs.push(`cycle: ${[...path, id].join(' -> ')}`); return; }
  seen.set(id, 1);
  for (const x of records(byId.get(id)!.rule)) dfs(x.exerciseId, [...path, id]);
  seen.set(id, 2);
};
ROWS.forEach((r) => dfs(r.id, []));

// reachability under a kit: rule satisfiable using only records of moves reachable with the kit
function satisfiable(rule: any, have: Set<string>): boolean {
  switch (rule.type) {
    case 'start': case 'streak': case 'sessions': case 'level': case 'totalMinutes': return true;
    case 'secret': return false;
    case 'record': return have.has(rule.exerciseId);
    case 'all': return rule.rules.every((x: any) => satisfiable(x, have));
    case 'any': return rule.rules.some((x: any) => satisfiable(x, have));
  }
  return false;
}
export function reach(kit: string[]) {
  const doable = ROWS.filter((r) => equipOf(r.id).every((q) => kit.includes(q)) && !isSecret(r.id));
  const have = new Set<string>();
  let grew = true;
  while (grew) { grew = false; for (const r of doable) if (!have.has(r.id) && satisfiable(r.rule, have)) { have.add(r.id); grew = true; } }
  return { doable: doable.map((r) => r.id), have, stuck: doable.filter((r) => !have.has(r.id)).map((r) => r.id) };
}
export const KITS: Record<string, string[]> = {
  none: [],
  homeKit: ['mat', 'pullup_bar', 'dumbbell', 'resistance_band'],
  homePreset: ['mat', 'resistance_band', 'jump_rope', 'dumbbell'],
  park: ['pullup_bar', 'dip_bars'],
  gym: EQUIPMENT.map((e) => e.id),
};
for (const [k, kit] of Object.entries(KITS)) { const x = reach(kit); if (x.stuck.length) errs.push(`kit ${k}: unreachable ${x.stuck.join(', ')}`); }
// the S2 rule, stricter: a home-kit move must be reachable WITHOUT any non-kit move (already the same as reach(homeKit)).

// starters per group
export const starters = (g: Group, l: string) => ROWS.filter((r) => r.group === g && ladderOf(r.id) === l && (r.rule as any).type === 'start').map((r) => r.id);
for (const g of GROUPS) {
  const b = starters(g, 'bw').length, e = starters(g, 'eq').length;
  if (b < 2 || e < 2) errs.push(`${g}: starters bw ${b} eq ${e}`);
}

if (process.argv[2] === 'check') {
  console.log(errs.length ? errs.join('\n') : 'ALL CHECKS PASS');
  console.log('rows', ROWS.length, 'main', EXERCISES.length, 'new', NEW.length);
  for (const g of GROUPS) console.log(g.padEnd(14), 'bw', ROWS.filter((r) => r.group === g && ladderOf(r.id) === 'bw').length, 'eq', ROWS.filter((r) => r.group === g && ladderOf(r.id) === 'eq').length, 'S', starters(g, 'bw').join('+'), '|', starters(g, 'eq').join('+'), 'new', NEW.filter((r) => r.group === g).length);
  for (const [k, kit] of Object.entries(KITS)) { const x = reach(kit); console.log('kit', k, 'doable', x.doable.length, 'reachable', x.have.size, 'day1', ROWS.filter((r) => (r.rule as any).type === 'start' && equipOf(r.id).every((q) => kit.includes(q))).length); }
  console.log('promoted', Object.keys(GEAR_RULE).join(', '));
}

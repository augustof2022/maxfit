// Core data types for MaxFit. Pure types only: no browser or database code here.

/** A built-in id (see EQUIPMENT in src/core/equipment.ts) or a custom one ("custom-<uuid>"). */
export type EquipmentId = string;

export type EquipmentCategory = 'basics' | 'free_weights' | 'bars_benches' | 'cardio' | 'machines';

/** One item in the equipment library. Built-ins live in code; custom items live in the database. */
export interface EquipmentItem {
  id: EquipmentId;
  name: string;
  category: EquipmentCategory;
  custom?: boolean;
  updatedAt?: number;
  deleted?: boolean;
}

/** How an exercise is measured. */
export type Metric =
  | 'reps' // count of reps in one set (push-ups)
  | 'time' // seconds held or done (plank)
  | 'weight_reps' // kg x reps (dumbbell curl)
  | 'distance'; // km + minutes, with run / walk / rest split (running)

export type UnlockRule =
  | { type: 'start' }
  | { type: 'streak'; days: number }
  | { type: 'sessions'; count: number }
  | { type: 'level'; level: number }
  | { type: 'totalMinutes'; minutes: number }
  /** Best single set of that exercise. For a `weight_reps` exercise the value is REPS in one set (any weight), because kg depends on the person. */
  | { type: 'record'; exerciseId: string; value: number }
  | { type: 'all'; rules: UnlockRule[] }
  | { type: 'any'; rules: UnlockRule[] }
  | { type: 'secret' }; // only from a mystery chest

/** The 12 body-part groups (Renz, 2026-11-29). Display names and order: BODY_PARTS in exercises.ts. */
export type BodyPart =
  | 'chest'
  | 'back'
  | 'shoulders'
  | 'biceps'
  | 'triceps'
  | 'forearms_grip'
  | 'core'
  | 'legs'
  | 'glutes'
  | 'calves'
  | 'cardio'
  | 'mobility';

/** Each group has two ladders: bodyweight (no equipment) and equipment. */
export type Ladder = 'bodyweight' | 'equipment';

export interface Exercise {
  id: string;
  name: string;
  metric: Metric;
  /** All of these must be at the location. Empty = bodyweight, works anywhere. */
  equipment: EquipmentId[];
  muscles: string[];
  /** Body-part group. */
  group: BodyPart;
  /** 1 = easiest in its ladder (bodyweight or equipment) inside its group. Secret moves keep a rank for ordering only. */
  rank: number;
  /** 0 = secret, 1 = starter ... 6 = legend */
  tier: number;
  unlock: UnlockRule;
  /** One-line form cue. */
  cue: string;
}

export interface Settings {
  restLimitSec: number;
  sound: boolean;
  vibrate: boolean;
  workoutReminder: { enabled: boolean; time: string; days: number[] }; // days: 0=Sun..6=Sat
  weighReminder: { enabled: boolean; time: string; day: number };
  /** "A week counts at N days" (1–7). Optional: old and synced profiles may lack it; read with weekGoal() (default 3). */
  weekGoalDays?: number;
}

export interface Challenge {
  exerciseId: string;
  target: number;
  xp: number;
}

export interface Profile {
  id: 'me';
  name: string;
  heightCm: number | null;
  /** Never re-lock. Merged as a union when syncing so no device loses an unlock. */
  unlocked: string[];
  cosmetics: string[];
  color: string;
  habitBaseMin: number;
  habitCapMin: number;
  settings: Settings;
  lastLocationId: string | null;
  challenge: Challenge | null;
  updatedAt: number;
}

export interface Location {
  id: string;
  name: string;
  kind: 'home' | 'gym' | 'outdoor' | 'other';
  equipment: EquipmentId[];
  updatedAt: number;
  deleted?: boolean;
}

export type LiveMode = 'idle' | 'exercise' | 'rest' | 'run' | 'walk';

export interface LiveState {
  mode: LiveMode;
  modeStartedAt: number;
  /** Seconds banked per mode before modeStartedAt. */
  banked: Record<LiveMode, number>;
  /** Cardio segment in progress (seconds per mode for the current run). */
  cardio: { exerciseId: string; banked: Record<LiveMode, number> } | null;
}

export interface Session {
  id: string;
  startedAt: number;
  endedAt: number | null;
  locationId: string | null;
  status: 'active' | 'done';
  activeSec: number;
  restSec: number;
  xpEarned: number;
  prs: number;
  live: LiveState | null;
  updatedAt: number;
  deleted?: boolean;
}

export interface WorkSet {
  id: string;
  sessionId: string;
  exerciseId: string;
  at: number;
  reps?: number;
  seconds?: number;
  weightKg?: number;
  distanceKm?: number;
  /** cardio: total minutes, and the split */
  durationSec?: number;
  runSec?: number;
  walkSec?: number;
  restSec?: number;
  isPR: boolean;
  updatedAt: number;
  deleted?: boolean;
}

export interface WeightEntry {
  id: string;
  date: string; // YYYY-MM-DD
  kg: number;
  updatedAt: number;
  deleted?: boolean;
}

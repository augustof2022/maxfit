// Week streak and month calendar. Pure functions only (clock passed in), unit-tested in TZ=Asia/Manila.
// Weeks run Sunday to Saturday on the same dayKey() day boundary as the day streak.
// Display only: nothing here feeds XP, unlocks or chests.

import { addDays, dayKey, daysBetween, doneSessions } from './rules';
import type { Session } from './types';

export const WEEK_GOAL_DEFAULT = 3;

/** The "a week counts at N days" setting, read safely: old or synced profiles without it read as 3. */
export function weekGoal(s: { weekGoalDays?: number | null } | undefined | null): number {
  // null/undefined first: Number(null) is 0, which would clamp to 1 (review N2).
  if (s?.weekGoalDays == null) return WEEK_GOAL_DEFAULT;
  const n = Math.round(Number(s.weekGoalDays));
  if (!Number.isFinite(n)) return WEEK_GOAL_DEFAULT;
  return Math.min(7, Math.max(1, n));
}

/** 0 = Sunday ... 6 = Saturday, for a YYYY-MM-DD day key. */
export function weekday(key: string): number {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

/** The Sunday on or before this day. */
export function weekStart(key: string): string {
  return addDays(key, -weekday(key));
}

/** Days with at least one finished, not-deleted session. Uses doneSessions(), so a deleted session
 *  stops counting at once and the streak is recomputed (Q16). */
export function workoutDays(sessions: Session[]): Set<string> {
  return new Set(doneSessions(sessions).map((s) => dayKey(s.startedAt)));
}

export type WeekState = 'counted' | 'in_progress' | 'missed' | 'future' | 'before_start';

export interface WeekInfo {
  start: string; // Sunday, YYYY-MM-DD
  days: number; // workout days in this week
  need: number; // days needed to count (lower for the first-ever week)
  counted: boolean;
  state: WeekState;
}

export interface WeekStreak {
  current: number;
  best: number;
  goal: number;
  firstDay: string | null;
  today: string;
  days: Set<string>;
  thisWeek: WeekInfo & { daysLeft: number; trainedToday: boolean };
  week(start: string): WeekInfo;
}

export function weekStreak(sessions: Session[], now: number, goal: number): WeekStreak {
  const days = workoutDays(sessions);
  const today = dayKey(now);
  const thisStart = weekStart(today);
  const sorted = [...days].sort();
  const firstDay = sorted[0] ?? null;
  const firstStart = firstDay ? weekStart(firstDay) : null;

  const week = (start: string): WeekInfo => {
    const end = addDays(start, 6);
    let n = 0;
    for (let i = 0; i < 7; i++) if (days.has(addDays(start, i))) n++;
    // First week: only the days from the first workout to Saturday are possible.
    const need = start === firstStart && firstDay ? Math.min(goal, daysBetween(firstDay, end) + 1) : goal;
    const counted = !!firstDay && start >= (firstStart as string) && start <= thisStart && n >= need;
    let state: WeekState;
    if (start > thisStart) state = 'future';
    else if (!firstDay || end < firstDay) state = 'before_start';
    else if (counted) state = 'counted';
    else state = start === thisStart ? 'in_progress' : 'missed';
    return { start, days: n, need, counted, state };
  };

  let current = 0;
  let best = 0;
  if (firstStart) {
    // Past full weeks, newest first, until one is missed or we pass the first week.
    for (let s = addDays(thisStart, -7); s >= firstStart; s = addDays(s, -7)) {
      if (!week(s).counted) break;
      current++;
    }
    let run = 0;
    for (let s = firstStart; s <= thisStart; s = addDays(s, 7)) {
      run = week(s).counted ? run + 1 : 0;
      best = Math.max(best, run);
    }
  }
  const tw = week(thisStart);
  if (tw.counted) current++;

  return {
    current,
    best,
    goal,
    firstDay,
    today,
    days,
    thisWeek: { ...tw, daysLeft: daysBetween(today, addDays(thisStart, 6)) + 1, trainedToday: days.has(today) },
    week,
  };
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
export const weeksText = (n: number) => plural(n, 'week', 'weeks');

/** The one-line status under the week strip or month grid (spec 1.5). */
export function weekStatusText(ws: WeekStreak): string {
  const { days: d, need: t, daysLeft, trainedToday } = ws.thisWeek;
  if (!ws.firstDay) return `Train ${ws.goal} ${ws.goal === 1 ? 'day' : 'days'} this week to start your week streak.`;
  if (d > t) return `${d} days this week. Week counted! Extra days are a bonus.`;
  if (d === t) return `${d}/${t} this week. Week counted!`;
  // Days still open: today counts only if not trained yet (one workout day per day).
  const open = daysLeft - (trainedToday ? 1 : 0);
  if (t - d > open) return `${d}/${t} this week. Every workout still builds the habit. New week starts Sunday.`;
  return `${d}/${t} this week — ${plural(t - d, 'more day', 'more days')}${trainedToday ? ' · Today done' : ''}`;
}

/** Shown under the big number when the streak is 0 but there was one before. Null otherwise. */
export function freshStartText(ws: WeekStreak): string | null {
  return ws.current === 0 && ws.best > 0 ? `Fresh start. Your best is still ${weeksText(ws.best)}.` : null;
}

// ---------- month grid ----------

/** "YYYY-MM" for a day key. */
export const monthOf = (key: string) => key.slice(0, 7);

export function addMonths(month: string, n: number): string {
  const [y, m] = month.split('-').map(Number);
  const t = new Date(Date.UTC(y, m - 1 + n, 1));
  return `${t.getUTCFullYear()}-${String(t.getUTCMonth() + 1).padStart(2, '0')}`;
}

export interface GridDay {
  key: string;
  inMonth: boolean;
}

/** Full Sunday-first weeks covering the month (4 to 6 rows). Days of other months are flagged. */
export function monthGrid(month: string): GridDay[][] {
  const first = `${month}-01`;
  const last = addDays(`${addMonths(month, 1)}-01`, -1);
  const rows: GridDay[][] = [];
  for (let s = weekStart(first); s <= last; s = addDays(s, 7)) {
    rows.push(Array.from({ length: 7 }, (_, i) => {
      const key = addDays(s, i);
      return { key, inMonth: monthOf(key) === month };
    }));
  }
  return rows;
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export function monthName(month: string): string {
  const [y, m] = month.split('-').map(Number);
  return `${MONTHS[m - 1]} ${y}`;
}

/** "Sunday 23 November" for screen readers. */
export function dayLabel(key: string): string {
  const [, m, d] = key.split('-').map(Number);
  return `${WEEKDAYS[weekday(key)]} ${d} ${MONTHS[m - 1]}`;
}

/** Milliseconds from `now` to the next local midnight (the dayKey() boundary). Used to refresh "today". */
export function msToNextDay(now: number): number {
  const d = new Date(now);
  d.setHours(24, 0, 0, 0);
  return d.getTime() - now;
}

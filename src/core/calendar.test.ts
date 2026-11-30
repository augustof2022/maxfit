import { describe, expect, it } from 'vitest';
import { addMonths, dayLabel, msToNextDay, freshStartText, monthGrid, weekGoal, weekStart, weekStatusText, weekStreak, weekday } from './calendar';
import type { Session } from './types';

// Run with TZ=Asia/Manila (GMT+8), Renz's day boundary. Local-time helpers below follow the TZ.
const inManila = new Date(2026, 10, 1).getTimezoneOffset() === -480;

let n = 0;
/** A session at local time on a YYYY-MM-DD day. */
function at(key: string, hh = 18, mm = 0, extra: Partial<Session> = {}): Session {
  const [y, m, d] = key.split('-').map(Number);
  const t = new Date(y, m - 1, d, hh, mm).getTime();
  return { id: `c${n++}`, startedAt: t, endedAt: t + 900_000, locationId: null, status: 'done', activeSec: 600, restSec: 300, xpEarned: 0, prs: 0, live: null, updatedAt: 0, ...extra };
}
const now = (key: string, hh = 12) => at(key, hh).startedAt;
/** Workout on each listed day. */
const on = (...keys: string[]) => keys.map((k) => at(k));

describe('dates', () => {
  it('weekStart is the Sunday on or before', () => {
    expect(weekStart('2026-11-29')).toBe('2026-11-29'); // Sunday
    expect(weekStart('2026-11-28')).toBe('2026-11-22'); // Saturday
    expect(weekStart('2026-12-02')).toBe('2026-11-29');
    expect(weekStart('2027-01-01')).toBe('2026-12-27'); // across a year
    expect(weekday('2026-11-28')).toBe(6);
  });

  it('dayLabel reads well', () => {
    expect(dayLabel('2026-11-23')).toBe('Monday 23 November');
  });
});

describe('weekGoal (setting read safely)', () => {
  it('old profiles without the field read as 3', () => {
    expect(weekGoal({})).toBe(3);
    expect(weekGoal(undefined)).toBe(3);
    expect(weekGoal({ weekGoalDays: undefined })).toBe(3);
    expect(weekGoal({ weekGoalDays: null })).toBe(3); // review N2: Number(null) is 0, must not read as 1
  });
  it('clamps to 1–7 and rounds', () => {
    expect(weekGoal({ weekGoalDays: 0 })).toBe(1);
    expect(weekGoal({ weekGoalDays: 9 })).toBe(7);
    expect(weekGoal({ weekGoalDays: 4.4 })).toBe(4);
    expect(weekGoal({ weekGoalDays: NaN })).toBe(3);
  });
});

describe('weekStreak', () => {
  // Weeks (Sun start): 1 Nov, 8 Nov, 15 Nov, 22 Nov, 29 Nov (current; today = 29 Nov is a Sunday).
  it('no sessions: 0/0 and the starter copy', () => {
    const ws = weekStreak([], now('2026-11-29'), 3);
    expect(ws.current).toBe(0);
    expect(ws.best).toBe(0);
    expect(ws.thisWeek.state).toBe('before_start');
    expect(weekStatusText(ws)).toBe('Train 3 days this week to start your week streak.');
    expect(freshStartText(ws)).toBeNull();
  });

  const threeCounted = on('2026-11-02', '2026-11-03', '2026-11-04', '2026-11-09', '2026-11-10', '2026-11-11', '2026-11-16', '2026-11-17', '2026-11-18');

  it('3 counted weeks, then a missed week, then current counted → current 1, best 3', () => {
    const s = [...threeCounted, ...on('2026-11-23'), ...on('2026-11-29', '2026-11-30', '2026-12-01')];
    const ws = weekStreak(s, now('2026-12-01'), 3);
    expect(ws.current).toBe(1);
    expect(ws.best).toBe(3);
    expect(ws.week('2026-11-22').state).toBe('missed');
    expect(freshStartText(ws)).toBeNull();
    expect(weekStatusText(ws)).toBe('3/3 this week. Week counted!');
  });

  it('missed week resets to 0 but best is kept', () => {
    const s = [...threeCounted, ...on('2026-11-23')];
    const ws = weekStreak(s, now('2026-11-29'), 3);
    expect(ws.current).toBe(0);
    expect(ws.best).toBe(3);
    expect(freshStartText(ws)).toBe('Fresh start. Your best is still 3 weeks.');
    expect(weekStatusText(ws)).toBe('0/3 this week — 3 more days');
  });

  it('current week in progress does not break the streak', () => {
    const s = [...threeCounted, ...on('2026-11-23', '2026-11-24', '2026-11-25'), ...on('2026-11-30')];
    const ws = weekStreak(s, now('2026-11-30'), 3);
    expect(ws.current).toBe(4);
    expect(ws.thisWeek.state).toBe('in_progress');
    expect(weekStatusText(ws)).toBe('1/3 this week — 2 more days · Today done');
  });

  it('current week reaching N adds +1, extra days are a bonus', () => {
    const s = [...threeCounted, ...on('2026-11-29', '2026-11-30', '2026-12-01', '2026-12-02')];
    const ws = weekStreak(s, now('2026-12-02'), 3);
    expect(ws.current).toBe(1); // 22 Nov week missed
    expect(ws.best).toBe(3);
    expect(weekStatusText(ws)).toBe('4 days this week. Week counted! Extra days are a bonus.');
  });

  it('first partial week needs only the days left from the first workout', () => {
    // First workout Friday 27 Nov: only Fri + Sat left, so the week needs min(3, 2) = 2.
    const s = on('2026-11-27', '2026-11-28');
    const ws = weekStreak(s, now('2026-11-29'), 3);
    expect(ws.week('2026-11-22').need).toBe(2);
    expect(ws.week('2026-11-22').counted).toBe(true);
    expect(ws.current).toBe(1);
    expect(ws.thisWeek.need).toBe(3);
    expect(ws.week('2026-11-15').state).toBe('before_start');
  });

  it('first week that is the current week also gets the lower need', () => {
    const s = on('2026-12-04'); // Friday, first ever; Fri+Sat left → need 2
    const ws = weekStreak(s, now('2026-12-04'), 3);
    expect(ws.thisWeek.need).toBe(2);
    expect(weekStatusText(ws)).toBe('1/2 this week — 1 more day · Today done');
  });

  it('says when the goal is no longer possible this week (no shaming)', () => {
    const s = [...threeCounted, ...on('2026-11-28')]; // Saturday, 1 day, need 3
    const ws = weekStreak(s, now('2026-11-28'), 3);
    expect(weekStatusText(ws)).toBe('1/3 this week. Every workout still builds the habit. New week starts Sunday.');
    // Trained today on the last day with 1 more needed: also not possible.
    const s2 = [...threeCounted, ...on('2026-11-27', '2026-11-28')];
    expect(weekStatusText(weekStreak(s2, now('2026-11-28'), 3))).toContain('New week starts Sunday.');
  });

  it('N=1: any workout day counts the week', () => {
    const s = on('2026-11-02', '2026-11-12', '2026-11-20', '2026-11-23'); // one per week; current week empty
    const ws = weekStreak(s, now('2026-11-29'), 1);
    expect(ws.current).toBe(4);
    expect(ws.best).toBe(4);
  });

  it('N=7: needs every day (first week from its first day)', () => {
    const full = (start: string) => Array.from({ length: 7 }, (_, i) => at(`2026-11-${String(Number(start) + i).padStart(2, '0')}`));
    const s = [...full('01'), ...full('08').slice(0, 6)];
    const ws = weekStreak(s, now('2026-11-16'), 7);
    expect(ws.week('2026-11-01').counted).toBe(true);
    expect(ws.week('2026-11-08').counted).toBe(false);
    expect(ws.current).toBe(0);
    expect(ws.best).toBe(1);
  });

  it('changing N re-checks past weeks', () => {
    const s = [...threeCounted];
    expect(weekStreak(s, now('2026-11-22'), 3).current).toBe(3);
    expect(weekStreak(s, now('2026-11-22'), 4).current).toBe(0);
    expect(weekStreak(s, now('2026-11-22'), 2).current).toBe(3);
  });

  it('ignores deleted and active sessions', () => {
    const s = [at('2026-11-29', 8, 0, { deleted: true }), at('2026-11-29', 9, 0, { status: 'active', endedAt: null })];
    const ws = weekStreak(s, now('2026-11-29'), 1);
    expect(ws.firstDay).toBeNull();
    expect(ws.current).toBe(0);
  });

  it('deleting a session recomputes the week (Q16)', () => {
    const s = [...threeCounted];
    expect(weekStreak(s, now('2026-11-22'), 3).current).toBe(3);
    const gone = s.map((x, i) => (i === 4 ? { ...x, deleted: true } : x)); // one day of the 8 Nov week
    const ws = weekStreak(gone, now('2026-11-22'), 3);
    expect(ws.week('2026-11-08').days).toBe(2);
    expect(ws.current).toBe(1);
    expect(ws.best).toBe(1);
  });

  it('two sessions on one day count as one workout day', () => {
    const ws = weekStreak([at('2026-11-29', 7), at('2026-11-29', 19)], now('2026-11-29', 20), 2);
    expect(ws.thisWeek.days).toBe(1);
  });
});

describe.skipIf(!inManila)('Manila day boundary (needs TZ=Asia/Manila)', () => {
  const utc = (y: number, mo: number, d: number, h: number, mi: number) => Date.UTC(y, mo - 1, d, h, mi);
  const s = (t: number): Session => ({ ...at('2026-11-01'), startedAt: t, endedAt: t + 60_000 });

  it('23:59 and 00:01 Manila land on two days', () => {
    const a = s(utc(2026, 11, 24, 15, 59)); // Tue 24 Nov 23:59 GMT+8
    const b = s(utc(2026, 11, 24, 16, 1)); // Wed 25 Nov 00:01 GMT+8
    const ws = weekStreak([a, b], utc(2026, 11, 25, 4, 0), 2);
    expect([...ws.days].sort()).toEqual(['2026-11-24', '2026-11-25']);
    expect(ws.thisWeek.days).toBe(2);
  });

  it('msToNextDay points at the next Manila midnight', () => {
    const t = utc(2026, 11, 24, 15, 59); // 23:59 GMT+8
    expect(msToNextDay(t)).toBe(60_000);
    expect(msToNextDay(utc(2026, 11, 24, 16, 0))).toBe(86_400_000); // exactly midnight → the next one
  });

  it('Saturday 23:59 counts for the week ending that Saturday; Sunday 00:01 starts the next', () => {
    const sat = s(utc(2026, 11, 28, 15, 59)); // Sat 28 Nov 23:59 GMT+8
    const sun = s(utc(2026, 11, 28, 16, 1)); // Sun 29 Nov 00:01 GMT+8
    const ws = weekStreak([sat, sun], utc(2026, 11, 29, 4, 0), 1);
    expect(ws.week('2026-11-22').days).toBe(1);
    expect(ws.thisWeek.start).toBe('2026-11-29');
    expect(ws.thisWeek.days).toBe(1);
    expect(ws.current).toBe(2);
  });
});

describe('monthGrid', () => {
  it('month starting on Sunday (Nov 2026): 5 rows, first cell is 1 Nov', () => {
    const g = monthGrid('2026-11');
    expect(g.length).toBe(5);
    expect(g[0][0]).toEqual({ key: '2026-11-01', inMonth: true });
    expect(g[4][1]).toEqual({ key: '2026-11-30', inMonth: true });
    expect(g[4][2]).toEqual({ key: '2026-12-01', inMonth: false });
  });

  it('February 2026 starts Sunday and has 28 days: exactly 4 rows', () => {
    const g = monthGrid('2026-02');
    expect(g.length).toBe(4);
    expect(g.flat().every((d) => d.inMonth)).toBe(true);
  });

  it('month starting on Saturday (Aug 2026): 6 rows, 6 leading days from July', () => {
    const g = monthGrid('2026-08');
    expect(g.length).toBe(6);
    expect(g[0].filter((d) => !d.inMonth).length).toBe(6);
    expect(g[0][6]).toEqual({ key: '2026-08-01', inMonth: true });
    expect(g[5][1]).toEqual({ key: '2026-08-31', inMonth: true });
    expect(g.every((r) => weekday(r[0].key) === 0)).toBe(true);
  });

  it('addMonths crosses years', () => {
    expect(addMonths('2026-12', 1)).toBe('2027-01');
    expect(addMonths('2026-01', -1)).toBe('2025-12');
  });
});

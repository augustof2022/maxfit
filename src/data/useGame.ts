import { useLiveQuery } from 'dexie-react-hooks';
import { useEffect, useMemo, useState } from 'react';
import { availableExercises, dayKey, deriveGame, fitsEquipment, gearCount, gearFor, habitTarget, levelProgress, avatarStage, dailyTotals, ownedEquipment, visibleUnlocks } from '../core/rules';
import type { Exercise } from '../core/types';
import { db } from './db';
import { planLastUsed } from '../core/plans';
import { msToNextDay, weekGoal, weekStreak } from '../core/calendar';

/** Today's day key, kept fresh: re-read when the app comes back to the front and at each local midnight,
 *  so day-based values (week streak, today's totals) never go stale while the app stays open (review S4). */
export function useToday(): string {
  const [today, setToday] = useState(() => dayKey(Date.now()));
  useEffect(() => {
    let timer = 0;
    const refresh = () => {
      setToday(dayKey(Date.now())); // same string = no re-render
      window.clearTimeout(timer);
      // +1 s so the timer never fires a hair before midnight.
      timer = window.setTimeout(refresh, msToNextDay(Date.now()) + 1000);
    };
    const onVisible = () => document.visibilityState === 'visible' && refresh();
    refresh();
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('focus', refresh);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('focus', refresh);
    };
  }, []);
  return today;
}

/** Everything the screens need, live from the local database. */
export function useGame() {
  const profile = useLiveQuery(() => db.profile.get('me'), []);
  const sessions = useLiveQuery(() => db.sessions.toArray(), []) ?? [];
  const sets = useLiveQuery(() => db.sets.toArray(), []) ?? [];
  const locations = (useLiveQuery(() => db.locations.toArray(), []) ?? []).filter((l) => !l.deleted);
  const weights = (useLiveQuery(() => db.weights.orderBy('date').toArray(), []) ?? []).filter((w) => !w.deleted);
  const customEquipment = useLiveQuery(() => db.equipment.toArray(), []) ?? [];
  const plans = (useLiveQuery(() => db.plans.toArray(), []) ?? []).filter((x) => !x.deleted);
  // Last viewed: this device only (meta). Last used: from the sessions started from the plan.
  const viewedRows = useLiveQuery(() => db.meta.where('key').startsWith('planViewed:').toArray(), []) ?? [];
  const planViewed = useMemo(() => new Map(viewedRows.map((r) => [r.key.slice('planViewed:'.length), Number(r.value)])), [viewedRows]);
  const planUsed = useMemo(() => planLastUsed(sessions), [sessions]);
  const today = useToday();

  const derived = useMemo(() => {
    if (!profile) return null;
    const now = Date.now();
    const liveSets = sets.filter((s) => !s.deleted);
    const { xp, stats, unlocked: unlockedAll, measuresOf, beatOf } = deriveGame(profile, sessions, liveSets, now);
    // Only moves the user can do with equipment from any of their places are shown (Renz, 2026-11-18).
    // Others stay hidden until that equipment is added to a place.
    const owned = ownedEquipment(locations);
    const canDo = (e: Exercise) => fitsEquipment(e, owned);
    const unlocked = visibleUnlocks(unlockedAll, canDo, profile.revealed);
    const lp = levelProgress(xp);
    const active = sessions.find((s) => s.status === 'active' && !s.deleted) ?? null;
    const location = locations.find((l) => l.id === (active?.locationId ?? profile.lastLocationId)) ?? locations[0] ?? null;
    return {
      stats,
      level: lp.level,
      xpInto: lp.into,
      xpNeed: lp.need,
      stage: avatarStage(lp.level),
      // New starters do not count; moves made starters count once their old rule is met (2026-11-30).
      gear: gearFor(gearCount(unlocked, stats)),
      unlocked,
      unlockedAll,
      owned,
      canDo,
      measuresOf,
      beatOf,
      xp,
      goalMin: habitTarget(sessions, profile.habitBaseMin, profile.habitCapMin),
      week: dailyTotals(sessions, 7, now),
      active,
      location,
      available: availableExercises(unlocked, location?.equipment ?? []),
      liveSets,
      weekStreak: weekStreak(sessions, now, weekGoal(profile.settings)),
    };
    // `today` is not read inside, but a new day must recompute everything that uses `now` (review S4).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile, sessions, sets, locations, today]);

  return { profile, sessions, sets, locations, weights, customEquipment, plans, planUsed, planViewed, d: derived };
}

export type Game = ReturnType<typeof useGame>;

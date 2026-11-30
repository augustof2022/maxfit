// Body-part browsing (spec docs/specs/2026-11-30-body-parts-on-main.md, option B): a 2-column index of the
// 12 groups, then one group's two ladders (bodyweight / with equipment) with a nameless "Next surprise".
// Used by the plan picker (rows) and the running session (exercise cards) through `renderExercise`.
//
// Surprise rule (Renz, 2026-11-18): a locked exercise is nameless. LockedTeaser reads only `ladder`,
// `current`, `needed` and `text` of NextInGroup, never `next.exercise`.

import { useEffect, useRef, type ReactNode } from 'react';
import { ladderNeeds, needsText } from '../core/picker';
import { ladderOf, type BodyPartView, type Ladder, type NextInGroup } from '../core/rules';
import type { BodyPart, EquipmentId, Exercise } from '../core/types';
import { ChevronLeft, Lock } from './Icon';
import { Bar } from './ui';

const LADDER_NAME: Record<Ladder, string> = { bodyweight: 'Bodyweight', equipment: 'With equipment' };

/** "Lv 2/10" on screen, "Level 2 of 10" for a screen reader. Nothing when the ladder has no moves here. */
export function RankText({ level, of }: { level: number; of: number }) {
  if (of === 0) return null;
  return (
    <span className="rank num">
      <span aria-hidden>
        Lv {level}/{of}
      </span>
      <span className="vh">
        Level {level} of {of}
      </span>
    </span>
  );
}

export function SafetyLine() {
  return <p className="small muted safety">Pain? Stop and talk to a doctor.</p>;
}

/**
 * The 12 group tiles, always all of them, in Renz's order. `focusId` = the tile to focus (coming back).
 * Focus is a one-time event: `onFocused` tells the parent to clear it, so a re-mount (the search cleared)
 * never steals focus from the search box.
 */
export function BodyPartIndex({ groups, count, onPick, focusId, onFocused }: { groups: BodyPartView[]; count: (g: BodyPartView) => number; onPick: (id: BodyPart) => void; focusId?: BodyPart | null; onFocused?: () => void }) {
  const refs = useRef(new Map<BodyPart, HTMLButtonElement>());
  useEffect(() => {
    if (!focusId) return;
    refs.current.get(focusId)?.focus();
    onFocused?.();
  }, [focusId]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <ul className="bp-grid" aria-label="Body parts">
      {groups.map((g) => {
        const n = count(g);
        return (
          <li key={g.id}>
            <button
              ref={(el) => {
                if (el) refs.current.set(g.id, el);
                else refs.current.delete(g.id);
              }}
              className={`bp-tile ${n === 0 ? 'zero' : ''}`}
              onClick={() => onPick(g.id)}
            >
              <span className="t">
                {g.name}
                <span className="vh">,</span>
              </span>
              <span className="n">
                {n === 0 ? (
                  'Nothing here yet'
                ) : (
                  <>
                    {n}
                    <span className="vh"> exercises</span> open
                  </>
                )}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

/**
 * "‹ Body parts   Abs & core   2 open". The title takes focus once when the group is opened from a tile;
 * `onFocused` clears the request (see BodyPartIndex).
 */
export function BodyPartHead({ name, count, onBack, focus, onFocused }: { name: string; count: number; onBack: () => void; focus: boolean; onFocused?: () => void }) {
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (!focus) return;
    title.current?.focus({ preventScroll: true });
    onFocused?.();
  }, [focus]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="bp-head">
      <button className="btn secondary sm" onClick={onBack} aria-label="Back to body parts">
        <ChevronLeft size={18} aria-hidden /> Body parts
      </button>
      <h3 id="bp-title" ref={title} tabIndex={-1} className="grow clamp1">
        {name}
      </h3>
      <span className="small faint num">{count} open</span>
    </div>
  );
}

/** Nameless: a lock, "Next surprise", what it needs and how far. Not a button. */
export function LockedTeaser({ next }: { next: NextInGroup }) {
  const current = Math.floor(next.current);
  // Screen readers in browse mode skip aria-label on a plain <li>, so the sentence is real (hidden) text.
  return (
    <li className="row-item locked">
      <span className="vh">
        Next surprise. Needs {next.text}. {current} of {next.needed}.
      </span>
      <span className="ico" aria-hidden>
        <Lock size={20} strokeWidth={2} />
      </span>
      <span className="meta" aria-hidden>
        <b className="name">Next surprise</b>
        <span className="sub">Needs: {next.text}</span>
        <span className="teaser-bar">
          <Bar value={current} max={next.needed} label="Progress to the next surprise" />
          <span className="small num">
            {current}/{next.needed}
          </span>
        </span>
      </span>
    </li>
  );
}

/** "Nothing here yet · needs a resistance band or dumbbells" + where to add it. */
export function EquipmentNeeded({ ids }: { ids: EquipmentId[] }) {
  return (
    <li className="bp-empty">
      <p className="small muted">{ids.length ? `Nothing here yet · needs ${needsText(ids)}` : 'Nothing here yet.'}</p>
      {ids.length > 0 && <p className="small muted">Got one? Add it in Settings → My places.</p>}
    </li>
  );
}

/**
 * One group's ladders. `ladders` = which sections to show (the picker's kit filter); `exclude` = moves shown
 * elsewhere (the session's plan cards). Ends with the safety line.
 */
export function BodyPartGroup({ group, equipment, ladders = ['bodyweight', 'equipment'], exclude, renderExercise, listClass = 'list' }: { group: BodyPartView; equipment: EquipmentId[]; ladders?: Ladder[]; exclude?: Set<string>; renderExercise: (ex: Exercise) => ReactNode; listClass?: string }) {
  return (
    <section className="bp-group" aria-labelledby="bp-title">
      {ladders.map((ladder) => {
        const all = group.open.filter((e) => ladderOf(e) === ladder);
        const rows = exclude ? all.filter((e) => !exclude.has(e.id)) : all;
        const teaser = group.next && group.next.ladder === ladder ? group.next : null;
        const lv = group.levels[ladder];
        return (
          <div key={ladder} className="bp-ladder">
            <h4 className="ladder-head">
              <span>{LADDER_NAME[ladder]}</span>
              <RankText level={lv.level} of={lv.of} />
            </h4>
            <ul className={listClass} aria-label={`${group.name}, ${LADDER_NAME[ladder].toLowerCase()}`}>
              {rows.map((ex) => renderExercise(ex))}
              {all.length > 0 && rows.length === 0 && (
                <li className="bp-empty">
                  <p className="small muted">All in your plan above.</p>
                </li>
              )}
              {teaser && <LockedTeaser next={teaser} />}
              {all.length === 0 && !teaser && <EquipmentNeeded ids={ladder === 'equipment' ? ladderNeeds(group.id, equipment) : []} />}
            </ul>
          </div>
        );
      })}
      <SafetyLine />
    </section>
  );
}

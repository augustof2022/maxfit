import { useState, type ReactNode } from 'react';
import { ladderLevel } from '../core/exercises';
import type { BodyPartGroup, NextUnlock } from '../core/rules';
import { groupStatus, parseOpenGroups } from '../core/trainList';
import type { BodyPart, Exercise } from '../core/types';
import { Bar } from './ui';

/** Rank dots + "Lv r/of" (spec 2.4). The text carries the meaning; the dots are hidden from screen readers. */
export function RankDots({ ex }: { ex: Exercise }) {
  const lv = ladderLevel(ex);
  if (!lv) return <span className="badge">Secret</span>;
  return (
    <span className="lv">
      <span className="dots" aria-hidden="true">
        {Array.from({ length: lv.of }, (_, i) => (
          <i key={i} className={i < lv.level ? 'on' : undefined} />
        ))}
      </span>
      <span aria-hidden="true">
        Lv {lv.level}/{lv.of}
      </span>
      <span className="sr-only">
        Level {lv.level} of {lv.of}
      </span>
    </span>
  );
}

/** "Lv r/of" as plain text, for places with no room for dots. */
export function lvText(ex: Exercise): string {
  const lv = ladderLevel(ex);
  return lv ? `Lv ${lv.level}/${lv.of}` : 'Secret';
}

/** One locked move per group: name, what it needs, and a progress bar (spec 2.4). */
export function LockedTeaser({ next }: { next: NextUnlock }) {
  const lv = ladderLevel(next.exercise);
  const cur = Math.min(next.current, next.needed);
  return (
    <div className="teaser stack" data-testid="locked-teaser">
      <div className="row between">
        <span className="muted">
          <span aria-hidden="true">🔒 </span>
          <span className="sr-only">Locked: </span>
          {next.exercise.name}
        </span>
        {lv && (
          <span className="lvtxt">
            <span aria-hidden="true">
              Lv {lv.level}/{lv.of}
            </span>
            <span className="sr-only">
              , level {lv.level} of {lv.of}.
            </span>
          </span>
        )}
      </div>
      <span className="small muted">{next.ready ? 'Ready: it opens when you finish a session.' : `Needs: ${next.text}`}</span>
      {!next.ready && (
        <div className="row" style={{ gap: 8 }}>
          <div className="grow">
            <Bar value={cur} max={next.needed} />
          </div>
          <span className="lvtxt num">
            {cur}
            <span aria-hidden="true">/</span>
            <span className="sr-only"> of </span>
            {next.needed}
          </span>
        </div>
      )}
    </div>
  );
}

function readOpen(key: string): BodyPart[] {
  try {
    return parseOpenGroups(localStorage.getItem(key));
  } catch {
    return [];
  }
}

function saveOpen(key: string, ids: BodyPart[]) {
  try {
    localStorage.setItem(key, JSON.stringify(ids));
  } catch {
    // private window or blocked storage: the list still works, it just forgets.
  }
}

interface Props {
  title: ReactNode;
  groups: BodyPartGroup[];
  renderExercise: (e: Exercise) => ReactNode;
  equipmentName: (id: string) => string;
  storageKey?: string;
}

/** Collapsible body-part sections, all closed by default (spec 2.3). Several can be open at once. */
export function BodyPartList({ title, groups, renderExercise, equipmentName, storageKey = 'maxfit.train.openGroups' }: Props) {
  const [openIds, setOpenIds] = useState<BodyPart[]>(() => readOpen(storageKey));
  const set = (ids: BodyPart[]) => {
    setOpenIds(ids);
    saveOpen(storageKey, ids);
  };
  const allOpen = groups.length > 0 && groups.every((g) => openIds.includes(g.part));
  const toggle = (id: BodyPart) => set(openIds.includes(id) ? openIds.filter((x) => x !== id) : [...openIds, id]);

  return (
    <section className="card stack" style={{ gap: 8 }}>
      <div className="row between">
        <h2>{title}</h2>
        <button type="button" className="btn ghost" onClick={() => set(allOpen ? [] : groups.map((g) => g.part))}>
          {allOpen ? 'Close all' : 'Open all'}
        </button>
      </div>
      <p className="small muted">Tap a body part to see its moves.</p>
      <p className="small muted">Pain? Stop and talk to a doctor.</p>
      <div className="bp-list">
        {groups.map((g) => {
          const isOpen = openIds.includes(g.part);
          const s = groupStatus(g);
          const empty = g.open.length === 0;
          return (
            <div key={g.part} className="bp">
              <h3>
                <button type="button" className={`bp-head ${empty ? 'muted' : ''}`} aria-expanded={isOpen} aria-controls={`bp-${g.part}`} onClick={() => toggle(g.part)}>
                  <span className="grow">
                    <b>{g.name}</b>
                    <span className="sr-only">, </span>
                    <br />
                    <span className="small muted">
                      {s.kind === 'next' && (
                        <>
                          Next: {s.name}
                          <span className="sr-only">, </span>
                          <span aria-hidden="true"> · </span>
                          {s.ready ? (
                            'ready'
                          ) : (
                            <span className="num">
                              {s.current}
                              <span aria-hidden="true">/</span>
                              <span className="sr-only"> of </span>
                              {s.needed}
                            </span>
                          )}
                        </>
                      )}
                      {s.kind === 'all_open' && 'All moves here are open'}
                      {s.kind === 'needs' && `Nothing here yet · needs ${s.equipment.map(equipmentName).join(', ')}`}
                      {s.kind === 'none' && 'Nothing here yet'}
                    </span>
                  </span>
                  <span className="sr-only">, </span>
                  <span className="badge num">{g.open.length} open</span>
                  <svg className="chev" aria-hidden="true" focusable="false" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="9 6 15 12 9 18" />
                  </svg>
                </button>
              </h3>
              <div id={`bp-${g.part}`} className="bp-body stack" hidden={!isOpen}>
                {isOpen && (
                  <>
                    {g.open.map((e) => renderExercise(e))}
                    {g.next && <LockedTeaser next={g.next} />}
                    {g.open.length === 0 && !g.next && <p className="small muted">No moves for this place yet.</p>}
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

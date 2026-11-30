import { useState } from 'react';
import { addDays } from '../core/rules';
import { addMonths, dayLabel, freshStartText, monthGrid, monthName, monthOf, weekStart, weekStatusText, weeksText, WEEKDAYS, type WeekInfo, type WeekStreak } from '../core/calendar';
import { Check, ChevronDown, ChevronLeft, ChevronRight, ChevronUp, CircleCheck, Ico } from './Icon';

// Week streak on Home (spec 2026-11-29 §1, adapted to the round-5 design system: group + one panel,
// Lucide icons instead of glyphs). Display only: the numbers come from core/calendar.ts.

const VIEW_KEY = 'maxfit.home.calendarView';
const LETTERS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

type View = 'week' | 'month';

function readView(): View {
  try {
    return localStorage.getItem(VIEW_KEY) === 'month' ? 'month' : 'week';
  } catch {
    return 'week';
  }
}

function saveView(v: View) {
  try {
    localStorage.setItem(VIEW_KEY, v);
  } catch {
    /* private mode or blocked storage: the view is a convenience only */
  }
}

/** CSS classes for one day disc (spec 1.3 table). */
function dayClass(key: string, ws: WeekStreak, inMonth = true): string {
  const c = ['d'];
  if (ws.days.has(key)) c.push(inMonth ? 'on' : 'ring');
  else if (key > ws.today || !inMonth) c.push('fut');
  if (key === ws.today) c.push('today');
  return c.join(' ');
}

export function WeekStreakCard({ ws }: { ws: WeekStreak }) {
  const [view, setView] = useState<View>(readView);
  const thisMonth = monthOf(ws.today);
  const [picked, setMonth] = useState(thisMonth);
  // Never show a month after this one, even if "today" moved on while the grid was open.
  const month = picked > thisMonth ? thisMonth : picked;
  const fresh = freshStartText(ws);

  const toggle = () => {
    const v: View = view === 'week' ? 'month' : 'week';
    setView(v);
    saveView(v);
    setMonth(thisMonth);
  };

  return (
    <section className="group" aria-labelledby="ws-title" data-testid="week-streak">
      <div className="group-head">
        <h2 id="ws-title">Week streak</h2>
        {ws.best > 0 && <span className="goal-num">Best {weeksText(ws.best)}</span>}
      </div>
      <div className="card ws">
        <div>
          <p className="ws-big">
            <b className="num">{ws.current}</b> {ws.current === 1 ? 'week' : 'weeks'} in a row
          </p>
          {fresh && <p className="note">{fresh}</p>}
        </div>

        <div id="ws-cal">
          {view === 'week' ? (
            <WeekStrip ws={ws} />
          ) : (
            <MonthGrid ws={ws} month={month} onMonth={setMonth} minMonth={ws.firstDay ? monthOf(ws.firstDay) : thisMonth} maxMonth={thisMonth} />
          )}
        </div>

        <p className={`ws-status${ws.thisWeek.counted ? ' done' : ''}`} aria-live="polite" data-testid="week-status">
          {ws.thisWeek.counted && <Ico as={CircleCheck} size={18} />}
          <span>{weekStatusText(ws)}</span>
        </p>
        <button type="button" className="btn secondary" aria-expanded={view === 'month'} aria-controls="ws-cal" onClick={toggle}>
          {view === 'week' ? 'Show month' : 'Show this week'}
          <Ico as={view === 'week' ? ChevronDown : ChevronUp} size={18} />
        </button>
      </div>
    </section>
  );
}

function WeekStrip({ ws }: { ws: WeekStreak }) {
  const start = weekStart(ws.today);
  return (
    <ol className="strip" aria-label="This week, Sunday to Saturday">
      {LETTERS.map((letter, i) => {
        const key = addDays(start, i);
        const done = ws.days.has(key);
        const isToday = key === ws.today;
        const sr = `${dayLabel(key)}${isToday ? ', today' : ''}: ${done ? 'workout' : isToday ? 'no workout yet' : key > ws.today ? 'coming up' : 'no workout'}`;
        return (
          <li key={key}>
            <span className="wd" aria-hidden="true">
              {letter}
            </span>
            <span className={dayClass(key, ws)} aria-hidden="true" data-day={key}>
              {Number(key.slice(8))}
            </span>
            <span className="vh">{sr}</span>
          </li>
        );
      })}
    </ol>
  );
}

/** Week-status cell: visible short text + screen-reader text (spec 1.3, 1.7). No red, no cross (no shaming). */
function weekCell(w: WeekInfo): { text: string; cls: string; sr: string; tick?: boolean } {
  switch (w.state) {
    case 'counted':
      return { text: `${Math.min(w.days, w.need)}/${w.need}`, cls: 'wk good', sr: `${w.days} workout ${w.days === 1 ? 'day' : 'days'}, week counted`, tick: true };
    case 'in_progress':
      return { text: `${w.days}/${w.need}`, cls: 'wk now', sr: `${w.days} of ${w.need} ${w.need === 1 ? 'day' : 'days'} so far` };
    case 'missed':
      return { text: `${w.days}/${w.need}`, cls: 'wk', sr: `${w.days} of ${w.need} ${w.need === 1 ? 'day' : 'days'}` };
    default:
      return { text: '', cls: 'wk', sr: '' };
  }
}

function MonthGrid({ ws, month, onMonth, minMonth, maxMonth }: { ws: WeekStreak; month: string; onMonth: (m: string) => void; minMonth: string; maxMonth: string }) {
  const prev = addMonths(month, -1);
  const next = addMonths(month, 1);
  const thisStart = weekStart(ws.today);
  const noPrev = month <= minMonth;
  const noNext = month >= maxMonth;
  return (
    <div className="stack" style={{ gap: 'var(--s2)' }}>
      <div className="cal-head">
        {/* aria-disabled + no-op keeps focus on the arrow at the first/last month (review N3). */}
        <button type="button" className="btn secondary" aria-label={`Previous month, ${monthName(prev)}`} aria-disabled={noPrev || undefined} onClick={() => !noPrev && onMonth(prev)}>
          <Ico as={ChevronLeft} />
        </button>
        <h3 aria-live="polite">{monthName(month)}</h3>
        <button type="button" className="btn secondary" aria-label={`Next month, ${monthName(next)}`} aria-disabled={noNext || undefined} onClick={() => !noNext && onMonth(next)}>
          <Ico as={ChevronRight} />
        </button>
      </div>
      <table className="cal">
        <caption className="vh">
          {monthName(month)}. Week streak {weeksText(ws.current)}. A week counts at {ws.goal} workout {ws.goal === 1 ? 'day' : 'days'}.
        </caption>
        <colgroup>
          {LETTERS.map((_, i) => (
            <col key={i} />
          ))}
          <col className="wkc" />
        </colgroup>
        <thead>
          <tr>
            {LETTERS.map((l, i) => (
              <th key={i} scope="col">
                <abbr title={WEEKDAYS[i]}>{l}</abbr>
              </th>
            ))}
            <th scope="col">
              <span className="vh">Week</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {monthGrid(month).map((row) => {
            const cell = weekCell(ws.week(row[0].key));
            return (
              <tr key={row[0].key} className={row[0].key === thisStart ? 'now' : undefined}>
                {row.map(({ key, inMonth }) => (
                  <td key={key}>
                    <span className={dayClass(key, ws, inMonth)} data-day={key}>
                      {Number(key.slice(8))}
                    </span>
                    <span className="vh">
                      {ws.days.has(key) ? ', workout' : ''}
                      {key === ws.today ? ', today' : ''}
                      {!inMonth ? `, ${monthName(monthOf(key)).split(' ')[0]}` : ''}
                    </span>
                  </td>
                ))}
                <td className={cell.cls} data-testid="week-cell">
                  <span aria-hidden="true">
                    {cell.tick && <Ico as={Check} size={14} />}
                    {cell.text}
                  </span>
                  {cell.sr && <span className="vh">{cell.sr}</span>}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {month !== maxMonth && (
        <button type="button" className="btn secondary" onClick={() => onMonth(maxMonth)}>
          Back to this month
        </button>
      )}
    </div>
  );
}

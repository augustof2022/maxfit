import { useState } from 'react';
import { addDays } from '../core/rules';
import { addMonths, dayLabel, freshStartText, monthGrid, monthName, monthOf, weekStart, weekStatusText, weeksText, type WeekInfo, type WeekStreak } from '../core/calendar';

const VIEW_KEY = 'maxfit.home.calendarView';
const LETTERS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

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
  const done = ws.days.has(key);
  const c = ['d'];
  if (done) c.push(inMonth ? 'on' : 'ring');
  else if (key > ws.today) c.push('fut');
  else if (!inMonth) c.push('out');
  if (key === ws.today) c.push('today');
  return c.join(' ');
}

export function WeekStreakCard({ ws }: { ws: WeekStreak }) {
  const [view, setView] = useState<View>(readView);
  const thisMonth = monthOf(ws.today);
  const [month, setMonth] = useState(thisMonth);
  const fresh = freshStartText(ws);

  const toggle = () => {
    const v: View = view === 'week' ? 'month' : 'week';
    setView(v);
    saveView(v);
    setMonth(thisMonth);
  };

  return (
    <section className="card stack" aria-labelledby="ws-title" data-testid="week-streak">
      <div className="row between">
        <h2 id="ws-title">Week streak</h2>
        {ws.best > 0 && <span className="small muted">Best {weeksText(ws.best)}</span>}
      </div>
      <div>
        <p className="ws-big">
          <b className="num">{ws.current}</b>
          {ws.current === 1 ? 'week' : 'weeks'} in a row
        </p>
        {fresh && <p className="small muted">{fresh}</p>}
      </div>

      <div id="ws-cal">
        {view === 'week' ? (
          <WeekStrip ws={ws} />
        ) : (
          <MonthGrid ws={ws} month={month} onMonth={setMonth} minMonth={ws.firstDay ? monthOf(ws.firstDay) : thisMonth} maxMonth={thisMonth} />
        )}
      </div>

      <p className="small" aria-live="polite" data-testid="week-status">
        {weekStatusText(ws)}
      </p>
      <button type="button" className="btn ghost" style={{ width: '100%' }} aria-expanded={view === 'month'} aria-controls="ws-cal" onClick={toggle}>
        {view === 'week' ? 'Show month ▾' : 'Show this week ▴'}
      </button>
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
            <span className="small muted" aria-hidden="true">
              {letter}
            </span>
            <span className={dayClass(key, ws)} aria-hidden="true" data-day={key}>
              {Number(key.slice(8))}
            </span>
            <span className="sr-only">{sr}</span>
          </li>
        );
      })}
    </ol>
  );
}

/** Week-status cell: visible short text + screen-reader text (spec 1.3, 1.7). */
function weekCell(w: WeekInfo): { text: string; cls: string; sr: string } {
  switch (w.state) {
    case 'counted':
      return { text: `✓ ${Math.min(w.days, w.need)}/${w.need}`, cls: 'wk good', sr: `${w.days} workout ${w.days === 1 ? 'day' : 'days'}, week counted` };
    case 'in_progress':
      return { text: `${w.days}/${w.need}`, cls: 'wk now', sr: `${w.days} of ${w.need} days so far` };
    case 'missed':
      return { text: `${w.days}/${w.need}`, cls: 'wk muted', sr: `${w.days} of ${w.need} days` };
    default:
      return { text: '', cls: 'wk', sr: '' };
  }
}

function MonthGrid({ ws, month, onMonth, minMonth, maxMonth }: { ws: WeekStreak; month: string; onMonth: (m: string) => void; minMonth: string; maxMonth: string }) {
  const prev = addMonths(month, -1);
  const next = addMonths(month, 1);
  const thisStart = weekStart(ws.today);
  return (
    <div className="stack" style={{ gap: 8 }}>
      <div className="cal-head">
        <button type="button" className="btn ghost" aria-label={`Previous month, ${monthName(prev)}`} disabled={month <= minMonth} onClick={() => onMonth(prev)}>
          ‹
        </button>
        <h3 aria-live="polite">{monthName(month)}</h3>
        <button type="button" className="btn ghost" aria-label={`Next month, ${monthName(next)}`} disabled={month >= maxMonth} onClick={() => onMonth(next)}>
          ›
        </button>
      </div>
      <table className="cal">
        <caption className="sr-only">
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
                <abbr title={DAY_NAMES[i]}>{l}</abbr>
              </th>
            ))}
            <th scope="col">
              <span className="sr-only">Week</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {monthGrid(month).map((row) => {
            const w = ws.week(row[0].key);
            const cell = weekCell(w);
            return (
              <tr key={row[0].key} className={row[0].key === thisStart ? 'now' : undefined}>
                {row.map(({ key, inMonth }) => (
                  <td key={key}>
                    <span className={dayClass(key, ws, inMonth)} data-day={key}>
                      {Number(key.slice(8))}
                    </span>
                    <span className="sr-only">
                      {ws.days.has(key) ? ', workout' : ''}
                      {key === ws.today ? ', today' : ''}
                      {!inMonth ? `, ${monthName(monthOf(key)).split(' ')[0]}` : ''}
                    </span>
                  </td>
                ))}
                <td className={cell.cls} data-testid="week-cell">
                  <span aria-hidden="true">{cell.text}</span>
                  {cell.sr && <span className="sr-only">{cell.sr}</span>}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {month !== maxMonth && (
        <button type="button" className="btn ghost" onClick={() => onMonth(maxMonth)}>
          Back to this month
        </button>
      )}
    </div>
  );
}

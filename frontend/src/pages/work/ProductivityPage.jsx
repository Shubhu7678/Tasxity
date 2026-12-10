import { useEffect, useState } from 'react';
import { Target } from 'lucide-react';
import api, { errMsg } from '../../api';

const day = (date, options) => new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', ...options }).format(new Date(`${date}T12:00:00Z`));
const duration = (minutes) => (minutes < 60 ? `${minutes}m` : `${Math.floor(minutes / 60)}h${minutes % 60 ? ` ${minutes % 60}m` : ''}`);

// One series per chart: the title names it, so no legend. The best day is labelled; the rest show on hover.
function WeekBars({ title, total, rows, format, tone, empty }) {
  const max = Math.max(...rows.map((row) => row.value), 0);
  const best = rows.findIndex((row) => row.value === max);
  return (
    <section className="rp-card">
      <header><h2>{title}</h2><p>{total}</p></header>
      {max === 0 ? <div className="rp-none">{empty}</div> : (
        <ul className={`rp-bars ${tone}`}>
          {rows.map((row, i) => (
            <li key={row.date} tabIndex={0} aria-label={`${day(row.date, { weekday: 'long' })}: ${format(row.value)}`}>
              <div className="rp-plot">
                <div className="rp-bar" style={{ height: `${(row.value / max) * 100}%` }}>
                  <span className={i === best ? 'rp-value on' : 'rp-value'}>{format(row.value)}</span>
                </div>
              </div>
              <small className={i === rows.length - 1 ? 'today' : ''}>{i === rows.length - 1 ? 'Today' : day(row.date, { weekday: 'short' })}</small>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function ProductivityPage({ timezone, tasks, focusRevision = 0, onOpenFocus }) {
  const [data, setData] = useState(null);
  const [focus, setFocus] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    Promise.all([
      api.get('/tasks/summary', { params: { timezone } }),
      api.get('/focus/summary', { params: { timezone } }),
    ]).then(([summary, focusSummary]) => {
      if (active) { setData(summary.data); setFocus(focusSummary.data); setError(''); }
    }).catch((e) => { if (active) setError(errMsg(e)); });
    return () => { active = false; };
  }, [timezone, tasks, focusRevision]);
  if (error) return <p className="error">{error}</p>;
  if (!data) return <div className="phase-skeleton" aria-label="Loading reports" />;

  const open = data.total - data.completed;
  const stats = [
    ['Completed', data.completedLast7Days, 'in the last 7 days'],
    ['Open', open, `${data.inProgress} in progress`],
    ['Overdue', data.overdue, `${data.dueToday} due today`, data.overdue > 0 ? 'bad' : ''],
    ['Focus time', duration(focus?.weekMinutes || 0), `${duration(focus?.todayMinutes || 0)} today`],
  ];
  const projects = [...(focus?.byProject || [])].sort((a, b) => b.minutes - a.minutes);
  const top = Math.max(1, ...projects.map((p) => p.minutes));
  const focusButton = onOpenFocus && <button type="button" className="rp-start" onClick={onOpenFocus}><Target size={13} /> Start a focus session</button>;

  return (
    <section className="rp-page">
      <header className="md-head">
        <div><h1>Reports</h1><p>How your last 7 days went</p></div>
      </header>

      <dl className="rp-stats">
        {stats.map(([label, value, note, tone]) => (
          <div key={label}><dt>{label}</dt><dd className={tone}>{value}</dd><small>{note}</small></div>
        ))}
      </dl>

      <section className="rp-card rp-total">
        <header><h2>Overall progress</h2><p>{data.completed} of {data.total} tasks done · {data.completionPercent}%</p></header>
        <div className="rp-meter" role="progressbar" aria-label="Overall progress" aria-valuenow={data.completionPercent} aria-valuemin={0} aria-valuemax={100}><i style={{ width: `${data.completionPercent}%` }} /></div>
      </section>

      <div className="rp-grid">
        <WeekBars title="Tasks completed" total={`${data.completedLast7Days} this week`} tone="done" format={(v) => String(v)}
          rows={data.weekly.map((d) => ({ date: d.date, value: d.count }))} empty="Tick off a task and it shows up here." />
        {focus && <WeekBars title="Focus time" total={`${duration(focus.weekMinutes)} this week`} tone="time" format={duration}
          rows={focus.byDay.map((d) => ({ date: d.date, value: d.minutes }))}
          empty={<><p>No focus time yet. Pick a task and start a timer.</p>{focusButton}</>} />}
      </div>

      {focus && <section className="rp-card">
        <header><h2>Where your focus went</h2><p>{focus.completedSessions} {focus.completedSessions === 1 ? 'session' : 'sessions'} completed in total</p></header>
        {projects.length ? <ul className="rp-projects">
          {projects.map((p) => (
            <li key={p.project}><span title={p.project}>{p.project}</span><div><i style={{ width: `${(p.minutes / top) * 100}%` }} /></div><b>{duration(p.minutes)}</b></li>
          ))}
        </ul> : <div className="rp-none">Focus time per project appears after your first session.</div>}
      </section>}
    </section>
  );
}

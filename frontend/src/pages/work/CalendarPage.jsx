import { useState } from 'react';
import { Check, ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { dateKey, taskDate } from './shared';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function CalendarPage({ tasks, projects, timezone, preferences, onPreferenceChange, onUpdate, onOpen, onAdd, onQuickAdd }) {
  const [cursor, setCursor] = useState(() => new Date());
  const [selected, setSelected] = useState(() => dateKey(new Date(), timezone));
  const [project, setProject] = useState('all');
  const [priority, setPriority] = useState('all');
  const [title, setTitle] = useState('');
  const [saving, setSaving] = useState(false);
  const [dropKey, setDropKey] = useState('');
  const view = preferences.calendarView || 'month';
  const weekStart = preferences.weekStartsOn || 0;
  const today = dateKey(new Date(), timezone);

  const monthStart = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
  const lead = (monthStart.getDay() - weekStart + 7) % 7;
  const daysInMonth = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 0).getDate();
  const firstDay = view === 'week'
    ? new Date(cursor.getFullYear(), cursor.getMonth(), cursor.getDate() - ((cursor.getDay() - weekStart + 7) % 7))
    : new Date(cursor.getFullYear(), cursor.getMonth(), 1 - lead);
  // Only as many weeks as the month actually needs.
  const count = view === 'week' ? 7 : Math.ceil((lead + daysInMonth) / 7) * 7;
  const cells = Array.from({ length: count }, (_, i) => new Date(firstDay.getFullYear(), firstDay.getMonth(), firstDay.getDate() + i));

  const colors = Object.fromEntries(projects.map((p) => [p._id, p.color]));
  const filtered = tasks.filter((t) => (project === 'all' || t.projectId === project) && (priority === 'all' || t.priority === priority));
  const forDate = (key) => filtered.filter((t) => taskDate(t) === key || t.plannedDate === key)
    .sort((a, b) => (a.status === 'done') - (b.status === 'done'));
  const selectedTasks = forDate(selected);

  const move = (step) => setCursor((d) => view === 'week'
    ? new Date(d.getFullYear(), d.getMonth(), d.getDate() + step * 7)
    : new Date(d.getFullYear(), d.getMonth() + step, 1));
  const goToday = () => { setCursor(new Date()); setSelected(today); };
  const dayName = (key, options) => new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', ...options }).format(new Date(`${key}T12:00:00Z`));
  const heading = view === 'week'
    ? `${cells[0].toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} – ${cells[6].toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`
    : cursor.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  const drop = (event, key) => {
    event.preventDefault();
    setDropKey('');
    const [id, from] = event.dataTransfer.getData('text/plain').split('|');
    const task = tasks.find((t) => t._id === id);
    if (!task || from === key) return;
    // Move whichever date put the task on the day it was dragged from.
    onUpdate(id, taskDate(task) === from ? { dueDate: key } : { plannedDate: key });
  };
  const submit = async (event) => {
    event.preventDefault();
    if (!title.trim() || saving) return;
    setSaving(true);
    const space = projects.find((p) => p._id === project);
    if (await onAdd({ title: title.trim(), dueDate: selected, projectId: space?._id, project: space?.name || 'Personal' })) setTitle('');
    setSaving(false);
  };

  return (
    <section className="cal-page">
      <header className="cal-head">
        <h1>{heading}</h1>
        <div className="cal-nav">
          <button type="button" onClick={() => move(-1)} aria-label="Previous"><ChevronLeft size={16} /></button>
          <button type="button" onClick={goToday}>Today</button>
          <button type="button" onClick={() => move(1)} aria-label="Next"><ChevronRight size={16} /></button>
        </div>
        <div className="cal-tools">
          <div className="cal-views">
            {['month', 'week'].map((v) => <button key={v} type="button" aria-pressed={view === v} onClick={() => onPreferenceChange({ calendarView: v })}>{v === 'month' ? 'Month' : 'Week'}</button>)}
          </div>
          <select className="select" aria-label="Project" value={project} onChange={(e) => setProject(e.target.value)}>
            <option value="all">All projects</option>{projects.map((p) => <option value={p._id} key={p._id}>{p.name}</option>)}
          </select>
          <select className="select" aria-label="Priority" value={priority} onChange={(e) => setPriority(e.target.value)}>
            <option value="all">All priorities</option><option value="high">High</option><option value="medium">Medium</option><option value="low">Low</option>
          </select>
        </div>
      </header>

      <div className="cal-layout">
        <div className={`cal-month ${view}`}>
          {WEEKDAYS.map((_, i) => <b key={WEEKDAYS[(i + weekStart) % 7]}>{WEEKDAYS[(i + weekStart) % 7]}</b>)}
          {cells.map((date) => {
            const key = dateKey(date, timezone), items = forDate(key);
            const limit = view === 'week' ? items.length : items.length > 3 ? 2 : 3;
            return (
              <div key={key} onClick={() => setSelected(key)}
                className={`cal-day ${view === 'month' && date.getMonth() !== cursor.getMonth() ? 'outside' : ''} ${key === selected ? 'selected' : ''} ${key === today ? 'today' : ''} ${key === dropKey ? 'drop' : ''}`}
                onDragOver={(e) => { e.preventDefault(); setDropKey(key); }} onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setDropKey(''); }} onDrop={(e) => drop(e, key)}>
                <button type="button" className="cal-num" aria-pressed={key === selected} aria-label={`${dayName(key, { month: 'long', day: 'numeric' })}, ${items.length} tasks`}>{date.getDate()}</button>
                {items.slice(0, limit).map((task) => (
                  <button key={task._id} type="button" draggable className={`cal-chip ${task.status === 'done' ? 'done' : ''}`} title={`${task.title} · drag to another day to move it`}
                    style={{ '--chip': colors[task.projectId] || 'var(--accent)' }}
                    onDragStart={(e) => e.dataTransfer.setData('text/plain', `${task._id}|${key}`)} onDragEnd={() => setDropKey('')}
                    onClick={(e) => { e.stopPropagation(); onOpen(task); }}>{task.title}</button>
                ))}
                {items.length > limit && <small>+{items.length - limit} more</small>}
              </div>
            );
          })}
        </div>

        <aside className="cal-side">
          <header>
            <h2>{dayName(selected, { weekday: 'long' })}</h2>
            <p>{dayName(selected, { month: 'long', day: 'numeric' })}{selected === today ? ' · Today' : ''}</p>
          </header>
          <form className="md-add" onSubmit={submit}>
            <Plus size={15} />
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Add a task for this day" aria-label="Add a task for the selected day" maxLength={200} />
            {title.trim() && <button type="submit" className="md-add-save" disabled={saving}>{saving ? '…' : 'Add'}</button>}
          </form>
          {selectedTasks.length ? <ul>{selectedTasks.map((task) => {
            const done = task.status === 'done';
            return (
              <li key={task._id} className={`md-row ${done ? 'done' : ''}`}>
                <button type="button" className="md-check" onClick={() => onUpdate(task._id, { status: done ? 'todo' : 'done' })} aria-label={`${done ? 'Reopen' : 'Complete'} ${task.title}`}>{done && <Check size={11} />}</button>
                <button type="button" className="md-main" onClick={() => onOpen(task)}>
                  <b>{task.title}</b>
                  <small>{task.project || 'Personal'}{task.priority === 'high' && <span className="md-high">High priority</span>}</small>
                </button>
              </li>
            );
          })}</ul> : <p className="cal-none">Nothing scheduled. Type above, or drag a task here from the calendar.</p>}
          <button type="button" className="cal-more" onClick={() => onQuickAdd('todo', selected)}>More options</button>
        </aside>
      </div>
    </section>
  );
}

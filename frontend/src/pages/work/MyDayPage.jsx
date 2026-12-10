import { useState } from 'react';
import { Check, ChevronRight, CircleHelp, ArrowLeftToLine, Plus, Star, X } from 'lucide-react';
import { dateKey, dayLabel, taskDate } from './shared';

const GUIDE_KEY = 'tasxity_myday_guide_hidden';
const STEPS = ['Add a task for today', 'Star your top 3', 'Tick them off'];

const readGuide = () => {
  try { return localStorage.getItem(GUIDE_KEY) !== '1'; } catch { return true; }
};

const shortDate = (key) => new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }).format(new Date(`${key}T12:00:00Z`));

export function MyDayPage({ tasks, projects = [], timezone, onUpdate, onOpen, onAdd, onQuickAdd }) {
  const today = dateKey(new Date(), timezone);
  const [guide, setGuide] = useState(readGuide);
  const [title, setTitle] = useState('');
  const [saving, setSaving] = useState(false);
  const [tab, setTab] = useState('overdue');

  const open = tasks.filter((t) => t.status !== 'done');
  const focused = tasks.filter((t) => t.focusDate === today);
  const isToday = (t) => t.plannedDate === today || t.focusDate === today || taskDate(t) === today;
  const rest = open.filter((t) => isToday(t) && t.focusDate !== today);
  const overdue = open.filter((t) => !isToday(t) && taskDate(t) && taskDate(t) < today);
  const suggestions = open.filter((t) => !isToday(t) && !overdue.includes(t));
  const completed = tasks.filter((t) => t.status === 'done' && t.completedAt && dateKey(new Date(t.completedAt), timezone) === today);
  const total = open.filter(isToday).length + completed.length;
  const colors = Object.fromEntries(projects.map((p) => [p._id, p.color]));
  const lists = [['overdue', 'Overdue', overdue], ['later', 'Your list', suggestions]].filter(([, , items]) => items.length);
  const [activeTab, , activeItems] = lists.find(([key]) => key === tab) || lists[0] || [];
  const progress = total ? Math.round((completed.length / total) * 100) : 0;

  const showGuide = (show) => {
    setGuide(show);
    try { localStorage.setItem(GUIDE_KEY, show ? '0' : '1'); } catch { /* storage may be unavailable */ }
  };
  const submit = async (event) => {
    event.preventDefault();
    if (!title.trim() || saving) return;
    setSaving(true);
    if (await onAdd(title.trim(), today)) setTitle('');
    setSaving(false);
  };
  const plan = (task) => onUpdate(task._id, { plannedDate: today });
  // Only clear what put the task on today; a due date stays as it is.
  const unplan = (task) => onUpdate(task._id, {
    ...(task.plannedDate === today && { plannedDate: null }),
    ...(task.focusDate === today && { focusDate: null }),
  });

  const row = (task, { actions = true } = {}) => {
    const done = task.status === 'done';
    const starred = task.focusDate === today;
    const due = taskDate(task);
    return (
      <li key={task._id} className={`md-row ${done ? 'done' : ''}`}>
        <button type="button" className="md-check" onClick={() => onUpdate(task._id, { status: done ? 'todo' : 'done' })} aria-label={`${done ? 'Reopen' : 'Complete'} ${task.title}`}>
          {done && <Check size={12} />}
        </button>
        <button type="button" className="md-main" onClick={() => onOpen(task)}>
          <b>{task.title}</b>
          <small>
            {task.project || 'Personal'}
            {task.priority === 'high' && <span className="md-high">High priority</span>}
            {due && !done && <span className={due < today ? 'md-late' : ''}>{due === today ? 'Due today' : `Due ${shortDate(due)}`}</span>}
          </small>
        </button>
        {actions && !done && <>
          <button type="button" className={`md-icon md-star ${starred ? 'on' : ''}`} aria-pressed={starred} disabled={!starred && focused.length >= 3}
            title={starred ? 'Remove from top 3' : focused.length >= 3 ? 'You already have 3 starred tasks' : 'Add to top 3'} aria-label={`Top 3: ${task.title}`}
            onClick={() => onUpdate(task._id, { focusDate: starred ? null : today })}><Star size={15} /></button>
          {(task.plannedDate === today || (starred && due !== today))
            ? <button type="button" className="md-icon" title="Remove from today" aria-label={`Remove ${task.title} from today`} onClick={() => unplan(task)}><X size={15} /></button>
            : <span className="md-icon" />}
        </>}
      </li>
    );
  };

  return (
    <section className="md-page">
      <header className="md-head">
        <div>
          <h1>My Day</h1>
          <p>{dayLabel(today, timezone)}</p>
        </div>
        <div className="md-head-side">
          {total > 0 && <div className="md-progress">
            <div role="progressbar" aria-label="Today’s progress" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}><i style={{ width: `${progress}%` }} /></div>
            <span>{`${completed.length} of ${total} done`}</span>
          </div>}
          {!guide && <button type="button" className="md-help" onClick={() => showGuide(true)}><CircleHelp size={14} /> How it works</button>}
        </div>
      </header>

      {guide && <div className="md-guide">
        <ol>{STEPS.map((step, i) => <li key={step}><i>{i + 1}</i>{step}</li>)}</ol>
        <button type="button" onClick={() => showGuide(false)} aria-label="Hide guide" title="Hide guide"><X size={14} /></button>
      </div>}

      <form className="md-add" onSubmit={submit}>
        <Plus size={16} />
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="What will you do today? (due today)" aria-label="Add a task for today" maxLength={200} />
        {title.trim()
          ? <button type="submit" className="md-add-save" disabled={saving}>{saving ? 'Adding…' : 'Add'}</button>
          : <button type="button" className="md-add-more" onClick={() => onQuickAdd('todo', today)}>More options</button>}
      </form>

      <div className={`md-columns ${overdue.length || suggestions.length ? '' : 'single'}`}>
      <div>
      <div className="md-block">
        <h2><Star size={14} /> Top 3 <span>{focused.length}/3</span></h2>
        {focused.length ? <ul className="md-list">{focused.map((t) => row(t))}</ul>
          : <p className="md-empty">Press the star on a task to put it here.</p>}
      </div>

      <div className="md-block">
        <h2>Also today <span>{rest.length}</span></h2>
        {rest.length ? <ul className="md-list">{rest.map((t) => row(t))}</ul>
          : <p className="md-empty">{focused.length ? 'Nothing else planned.' : 'Nothing planned yet. Type a task above.'}</p>}
      </div>

      {completed.length > 0 && <details className="md-block md-more">
        <summary><ChevronRight size={14} /> Completed today <span>{completed.length}</span></summary>
        <ul className="md-list">{completed.map((t) => row(t))}</ul>
      </details>}
      </div>

      {lists.length > 0 && <aside className="md-pull">
        <div className="md-tabs" role="tablist" aria-label="Tasks you can bring into today">
          {lists.map(([key, label, items]) => (
            <button key={key} type="button" role="tab" aria-selected={activeTab === key} className={key} onClick={() => setTab(key)}>{label} <span>{items.length}</span></button>
          ))}
        </div>
        <ul className="md-pull-list">{activeItems.map((t) => (
          <li key={t._id}>
            <button type="button" className="md-pull-main" onClick={() => onOpen(t)} title={`${t.title} · ${t.project || 'Personal'}`}>
              <i style={colors[t.projectId] ? { background: colors[t.projectId] } : undefined} />
              <span>{t.title}</span>
              {activeTab === 'overdue' && <small>{shortDate(taskDate(t))}</small>}
            </button>
            <button type="button" className="md-pull-add" onClick={() => plan(t)} title="Move to today" aria-label={`Do ${t.title} today`}><ArrowLeftToLine size={13} /> Today</button>
          </li>
        ))}</ul>
      </aside>}
      </div>
    </section>
  );
}

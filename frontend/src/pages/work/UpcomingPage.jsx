import { useState } from 'react';
import { CalendarDays, Check, ChevronRight, ClipboardPaste, ListChecks, Plus } from 'lucide-react';
import { dateKey, addDays, taskDate } from './shared';

const FILTERS = [['all', 'All'], ['overdue', 'Overdue'], ['week', 'This week'], ['none', 'No date']];

const shortDate = (key) => new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }).format(new Date(`${key}T12:00:00Z`));

export function UpcomingPage({ tasks, projects = [], timezone, onUpdate, onOpen, onAdd, selectionMode = false, selectedTaskIds = new Set(), onToggleSelection, onToggleSelectionMode, onImport }) {
  const today = dateKey(new Date(), timezone);
  const tomorrow = addDays(today, 1), nextWeek = addDays(today, 7);
  const [filter, setFilter] = useState('all');
  const [title, setTitle] = useState('');
  const [saving, setSaving] = useState(false);

  const open = tasks.filter((task) => task.status !== 'done');
  const matches = {
    all: () => true,
    overdue: (t) => taskDate(t) && taskDate(t) < today,
    week: (t) => taskDate(t) >= today && taskDate(t) <= nextWeek,
    none: (t) => !taskDate(t),
  };
  // Selecting always covers every open task, so show them all while selecting.
  const active = selectionMode ? 'all' : filter;
  const shown = open.filter(matches[active]);
  const groups = [
    ['Overdue', (d) => d && d < today],
    ['Today', (d) => d === today],
    ['Tomorrow', (d) => d === tomorrow],
    ['Next 7 days', (d) => d > tomorrow && d <= nextWeek],
    ['Later', (d) => d > nextWeek],
    ['No date', (d) => !d],
  ].map(([label, test]) => [label, shown.filter((t) => test(taskDate(t))).sort((a, b) => taskDate(a).localeCompare(taskDate(b)))])
    .filter(([, items]) => items.length);
  const colors = Object.fromEntries(projects.map((p) => [p._id, p.color]));

  const [due, setDue] = useState('');
  const submit = async (event) => {
    event.preventDefault();
    if (!title.trim() || saving) return;
    setSaving(true);
    if (await onAdd(title.trim(), due)) setTitle('');
    setSaving(false);
  };

  return (
    <section className="md-page">
      <header className="md-head">
        <div>
          <h1>My Tasks</h1>
          <p>{open.length} open, sorted by due date</p>
        </div>
        <div className="md-head-side">
          <button type="button" className="md-help" onClick={onImport}><ClipboardPaste size={14} /> Paste tasks</button>
          <button type="button" className="md-help" onClick={onToggleSelectionMode}><ListChecks size={14} /> {selectionMode ? 'Done selecting' : 'Select'}</button>
        </div>
      </header>

      <form className="md-add" onSubmit={submit}>
        <Plus size={16} />
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Add a task, then press Enter" aria-label="Add a task" maxLength={200} />
        <input type="date" className="md-add-date" required value={due} onChange={(e) => setDue(e.target.value)} aria-label="Due date (required)" title="Due date (required)" />
        {title.trim() && <button type="submit" className="md-add-save" disabled={saving}>{saving ? 'Adding…' : 'Add'}</button>}
      </form>

      {!selectionMode && <div className="mt-filters" role="tablist" aria-label="Filter tasks">
        {FILTERS.map(([key, label]) => (
          <button key={key} type="button" role="tab" aria-selected={filter === key} onClick={() => setFilter(key)}>{label} <span>{open.filter(matches[key]).length}</span></button>
        ))}
      </div>}

      {!groups.length && <p className="md-empty mt-empty">{open.length ? 'No tasks match this filter.' : 'No open tasks. Type one above to get started.'}</p>}

      {groups.map(([label, items]) => (
        <details key={label} className="md-block md-more" open>
          <summary className={label === 'Overdue' ? 'md-late' : ''}><ChevronRight size={14} /> {label} <span>{items.length}</span></summary>
          <ul className="md-list">{items.map((task) => {
            const due = taskDate(task);
            return (
              <li key={task._id} className="md-row mt-row">
                {selectionMode && <input className="task-select-checkbox" type="checkbox" checked={selectedTaskIds.has(task._id)} aria-label={`Select ${task.title}`} onChange={() => onToggleSelection(task._id)} />}
                <button type="button" className="md-check" onClick={() => onUpdate(task._id, { status: 'done' })} aria-label={`Complete ${task.title}`}><Check size={11} /></button>
                <button type="button" className="mt-title" onClick={() => onOpen(task)} title={task.title}>{task.title}</button>
                {task.priority === 'high' && <span className="mt-high">High</span>}
                <span className="mt-project"><i style={colors[task.projectId] ? { background: colors[task.projectId] } : undefined} /><span>{task.project || 'Personal'}</span></span>
                <label className={`mt-date ${due && due < today ? 'late' : ''} ${due ? '' : 'empty'}`}>
                  <CalendarDays size={12} /> {due ? shortDate(due) : 'Set date'}
                  <input type="date" value={due} aria-label={`Due date for ${task.title}`} onClick={(e) => e.currentTarget.showPicker?.()} onChange={(e) => onUpdate(task._id, { dueDate: e.target.value || null })} />
                </label>
              </li>
            );
          })}</ul>
        </details>
      ))}
    </section>
  );
}

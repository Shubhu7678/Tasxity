import { useState } from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  CalendarDays, Plus, ChevronLeft, ChevronRight, Check, Trash2, ArrowRight, Repeat,
} from 'lucide-react';
import { COLUMNS } from './constants';
import { fmt } from './helpers';
import { TaskTags } from './tags';

const DONE_PREVIEW = 5;

export function KanbanColumn({ column, index, tasks, total, onUpdate, onDelete, onAdd, onQuickAdd, onOpen, dragDisabled, timezone, selectionMode, selectedTaskIds, onToggleSelection, showProject = true, projectColors = {}, phoneActive = false }) {
  const { setNodeRef, isOver } = useDroppable({ id: `column:${column.key}` });
  const [draft, setDraft] = useState(null);
  const [saving, setSaving] = useState(false);
  const [due, setDue] = useState('');
  const [showAll, setShowAll] = useState(false);
  // Done only grows, so show the latest completions first and tuck the rest away.
  const ordered = column.key === 'done' ? [...tasks].sort((a, b) => String(b.completedAt || '').localeCompare(String(a.completedAt || ''))) : tasks;
  const shown = column.key === 'done' && !showAll ? ordered.slice(0, DONE_PREVIEW) : ordered;
  const hidden = ordered.length - DONE_PREVIEW;

  const submit = async (event) => {
    event.preventDefault();
    const title = draft.trim();
    if (!title || saving) return;
    setSaving(true);
    // Keep the text if saving fails; stay open after success so several tasks can be typed in a row.
    if (await onQuickAdd(title, due)) setDraft('');
    setSaving(false);
  };

  return (
    <div ref={setNodeRef} className={`col ${column.key} ${isOver ? 'drop-target' : ''} ${phoneActive ? 'phone-active' : ''}`}>
      <div className="col-head"><b>{column.label}</b><span>{total}</span>
        <button type="button" className="col-add" onClick={() => (onQuickAdd ? setDraft('') : onAdd())} aria-label={`Add task to ${column.label}`} title="Add task"><Plus size={15} /></button>
      </div>
      {draft !== null && onQuickAdd && <form className="quick-add" onSubmit={submit}
        onKeyDown={(e) => { if (e.key === 'Escape') setDraft(null); }}
        onBlur={(e) => { if (!draft.trim() && !e.currentTarget.contains(e.relatedTarget)) setDraft(null); }}>
        <input autoFocus value={draft} placeholder="Task name, then Enter" aria-label={`New task in ${column.label}`} maxLength={200}
          onChange={(e) => setDraft(e.target.value)} />
        <label className="quick-due">Due<input type="date" required value={due} onChange={(e) => setDue(e.target.value)} /></label>
        <div><small>Esc to close</small><button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => { setDraft(null); onAdd(); }}>More options</button></div>
      </form>}
      <div className="col-body">
      <SortableContext items={shown.map((task) => `task:${task._id}`)} strategy={verticalListSortingStrategy}>
        {shown.map((task) => (
          <KanbanTask key={task._id} task={task} index={index} timezone={timezone} onUpdate={onUpdate}
            onDelete={onDelete} onOpen={onOpen} disabled={dragDisabled} selectionMode={selectionMode}
            selected={selectedTaskIds.has(task._id)} onToggleSelection={onToggleSelection} showProject={showProject} projectColor={projectColors[task.projectId]} />
        ))}
      </SortableContext>
      {!tasks.length && <div className="col-empty">{dragDisabled ? 'No tasks here' : 'Drop a task here'}</div>}
      {column.key === 'done' && hidden > 0 && <button type="button" className="col-more" onClick={() => setShowAll((v) => !v)}>{showAll ? 'Show less' : `Show ${hidden} more`}</button>}
      </div>
    </div>
  );
}

// Phone-only column switcher. Each tab is also a drop target, so a card can be dragged onto another column's tab.
export function BoardTab({ column, count, active, onSelect, dragging }) {
  const { setNodeRef, isOver } = useDroppable({ id: `tab:${column.key}` });
  return (
    <button ref={setNodeRef} type="button" role="tab" aria-selected={active} onClick={onSelect}
      className={`board-tab ${column.key} ${active ? 'on' : ''} ${isOver ? 'drop-target' : ''} ${dragging && !active ? 'drop-hint' : ''}`}>
      {column.label}<span>{count}</span>
    </button>
  );
}

export function KanbanTask({ task, index, timezone, onUpdate, onDelete, onOpen, disabled, selectionMode, selected, onToggleSelection, showProject = true, projectColor }) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({
    id: `task:${task._id}`,
    disabled,
  });
  const todayKey = new Intl.DateTimeFormat('en-CA', { timeZone: timezone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
  const taskDue = task.dueDate ? new Date(task.dueDate).toISOString().slice(0, 10) : '';
  const dayDistance = taskDue ? (Date.parse(`${taskDue}T00:00:00Z`) - Date.parse(`${todayKey}T00:00:00Z`)) / 86400000 : null;
  const style = { transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.3 : 1 };
  return (
    <div ref={(node) => { setNodeRef(node); setActivatorNodeRef(node); }} style={style}
      className={`task ${disabled ? '' : 'draggable'} ${task.status === 'done' ? 'done' : ''} ${taskDue && taskDue < todayKey && task.status !== 'done' ? 'overdue' : ''}`}
      {...attributes} {...listeners} aria-label={`${task.title}. Press space to move, or click to open.`} title={disabled ? undefined : 'Drag to move · click to open'}
      onClick={() => onOpen(task)}>
      <span className="drag-handle" aria-hidden="true">⠿</span>
      {selectionMode && <input className="task-select-checkbox" type="checkbox" checked={selected} aria-label={`Select ${task.title}`}
        onPointerDown={(event) => event.stopPropagation()} onClick={(event) => event.stopPropagation()}
        onChange={() => onToggleSelection(task._id)} />}
      <button className="check" disabled={disabled} title={task.status === 'done' ? 'Mark as not done' : 'Mark as done'} aria-label={task.status === 'done' ? 'Mark as not done' : 'Mark as done'} onClick={(e) => { e.stopPropagation(); onUpdate(task._id, { status: task.status === 'done' ? 'todo' : 'done' }); }}>
        {task.status === 'done' && <Check size={12} />}
      </button>
      <div className="task-body">
        <p>{task.title}</p>
        <div className="task-meta">
        <div className="tags">{showProject && task.project && <span className="proj"><i style={projectColor ? { background: projectColor } : undefined} />{task.project}</span>}<TaskTags priority={task.priority} tag={task.tag} hideMedium />{task.recurrenceSeriesId&&task.recurrence?.active!==false&&<span title="Recurring task"><Repeat size={11}/></span>}</div>
        {task.dueDate && <small className={task.status === 'done' ? '' : dayDistance < 0 ? 'due-overdue' : dayDistance === 0 ? 'due-today' : dayDistance <= 3 ? 'due-soon' : ''}><CalendarDays size={12} /> {dayDistance === 0 && task.status !== 'done' ? 'Due today · ' : ''}{fmt(task.dueDate)}</small>}
        {task.subtasks?.length > 0 && <small>{task.subtasks.filter((s) => s.completed).length}/{task.subtasks.length} subtasks</small>}
        </div>
      </div>
      <div className="task-actions" onClick={(e) => e.stopPropagation()}>
        {index < 3 && <button disabled={disabled} title="Move forward" onClick={() => onUpdate(task._id, { status: COLUMNS[index + 1].key })}><ArrowRight size={13} /></button>}
        <button disabled={disabled} title="Delete" onClick={() => onDelete(task._id)}><Trash2 size={13} /></button>
      </div>
    </div>
  );
}

export function MiniCalendar({ tasks, weekStartsOn = 0, onOpenCalendar }) {
  const [cur, setCur] = useState(() => new Date());
  const y = cur.getFullYear(), m = cur.getMonth();
  const offset = (new Date(y, m, 1).getDay() - weekStartsOn + 7) % 7;
  const length = Math.ceil((offset + new Date(y, m + 1, 0).getDate()) / 7) * 7;
  const cells = Array.from({ length }, (_, i) => new Date(y, m, i - offset + 1));
  const due = {};
  tasks.forEach((t) => {
    if (!t.dueDate || t.status === 'done') return;
    const key = new Date(t.dueDate).toDateString();
    due[key] = (due[key] || 0) + 1;
  });
  const now = new Date();
  const today = now.toDateString();
  const away = y !== now.getFullYear() || m !== now.getMonth();
  const names = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
  return (
    <div className="panel">
      <div className="panel-head">
        <h4>{cur.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</h4>
        <div className="ov-nav">
          {away && <button type="button" onClick={() => setCur(new Date())}>Today</button>}
          <button type="button" aria-label="Previous month" onClick={() => setCur(new Date(y, m - 1, 1))}><ChevronLeft size={15} /></button>
          <button type="button" aria-label="Next month" onClick={() => setCur(new Date(y, m + 1, 1))}><ChevronRight size={15} /></button>
        </div>
      </div>
      <div className="cal">
        {names.map((_, i) => <b key={i}>{names[(i + weekStartsOn) % 7]}</b>)}
        {cells.map((d) => {
          if (d.getMonth() !== m) return <span key={d.toISOString()} />;
          const count = due[d.toDateString()];
          return (
            <button type="button" key={d.toISOString()} onClick={onOpenCalendar}
              title={count ? `${count} due · open calendar` : 'Open calendar'}
              className={`${d.toDateString() === today ? 'today' : ''} ${count ? 'has' : ''}`}>
              {d.getDate()}
            </button>
          );
        })}
      </div>
    </div>
  );
}

import { useState } from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  CalendarDays, Plus, ChevronLeft, ChevronRight, Check, Trash2, ArrowRight, Repeat,
} from 'lucide-react';
import { COLUMNS } from './constants';
import { fmt } from './helpers';

export function KanbanColumn({ column, index, tasks, total, onUpdate, onDelete, onAdd, onOpen, dragDisabled, timezone, selectionMode, selectedTaskIds, onToggleSelection, showProject = true, phoneActive = false }) {
  const { setNodeRef, isOver } = useDroppable({ id: `column:${column.key}` });
  return (
    <div ref={setNodeRef} className={`col ${column.key} ${isOver ? 'drop-target' : ''} ${phoneActive ? 'phone-active' : ''}`}>
      <div className="col-head"><b>{column.label}</b><span>{total}</span></div>
      <SortableContext items={tasks.map((task) => `task:${task._id}`)} strategy={verticalListSortingStrategy}>
        {tasks.map((task) => (
          <KanbanTask key={task._id} task={task} index={index} timezone={timezone} onUpdate={onUpdate}
            onDelete={onDelete} onOpen={onOpen} disabled={dragDisabled} selectionMode={selectionMode}
            selected={selectedTaskIds.has(task._id)} onToggleSelection={onToggleSelection} showProject={showProject} />
        ))}
      </SortableContext>
      {!tasks.length && <div className="col-empty">{dragDisabled ? 'No tasks here' : 'Drop a task here'}</div>}
      <button className="add" onClick={onAdd}><Plus size={14} /> Add task</button>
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

export function KanbanTask({ task, index, timezone, onUpdate, onDelete, onOpen, disabled, selectionMode, selected, onToggleSelection, showProject = true }) {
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
        <div className="tags">{showProject && task.project && <span>{task.project}</span>}<span className={`priority-pill ${task.priority || 'medium'}`}>{task.priority || 'medium'}</span>{task.recurrenceSeriesId&&task.recurrence?.active!==false&&<span title="Recurring task"><Repeat size={11}/></span>}{task.tag && <span className="tag">{task.tag}</span>}</div>
        {task.dueDate && <small className={task.status === 'done' ? '' : dayDistance < 0 ? 'due-overdue' : dayDistance === 0 ? 'due-today' : dayDistance <= 3 ? 'due-soon' : ''}><CalendarDays size={12} /> {dayDistance === 0 && task.status !== 'done' ? 'Due today · ' : ''}{fmt(task.dueDate)}</small>}
        {task.subtasks?.length > 0 && <small>{task.subtasks.filter((s) => s.completed).length}/{task.subtasks.length} subtasks</small>}
      </div>
      <div className="task-actions" onClick={(e) => e.stopPropagation()}>
        {index < 3 && <button disabled={disabled} title="Move forward" onClick={() => onUpdate(task._id, { status: COLUMNS[index + 1].key })}><ArrowRight size={13} /></button>}
        <button disabled={disabled} title="Delete" onClick={() => onDelete(task._id)}><Trash2 size={13} /></button>
      </div>
    </div>
  );
}

export function MiniCalendar({ tasks }) {
  const [cur, setCur] = useState(() => new Date());
  const y = cur.getFullYear(), m = cur.getMonth();
  const first = new Date(y, m, 1).getDay();
  const cells = Array.from({ length: 42 }, (_, i) => new Date(y, m, i - first + 1));
  const due = new Set(tasks.filter((t) => t.dueDate).map((t) => new Date(t.dueDate).toDateString()));
  const today = new Date().toDateString();
  return (
    <div className="panel">
      <div className="panel-head">
        <h4>{cur.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</h4>
        <div>
          <button className="icon-btn" onClick={() => setCur(new Date(y, m - 1, 1))}><ChevronLeft size={16} /></button>
          <button className="icon-btn" onClick={() => setCur(new Date(y, m + 1, 1))}><ChevronRight size={16} /></button>
        </div>
      </div>
      <div className="cal">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => <b key={d}>{d}</b>)}
        {cells.map((d) => (
          <span key={d.toISOString()}
            className={`${d.getMonth() !== m ? 'dim' : ''} ${d.toDateString() === today ? 'today' : ''} ${due.has(d.toDateString()) ? 'has' : ''}`}>
            {d.getDate()}
          </span>
        ))}
      </div>
    </div>
  );
}

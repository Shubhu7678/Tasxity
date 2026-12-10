import { useEffect, useRef, useState } from 'react';
import { Plus, ChevronsUpDown, UserRound, ArrowUpToLine } from 'lucide-react';
import { DndContext, PointerSensor, closestCenter, useSensor, useSensors } from '@dnd-kit/core';
import { SortableContext, arrayMove, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import Logo from '../../components/Logo';
import { NAV, NAV_HINT, ACCOUNT_NAV } from './constants';

// Drag to set priority order. Keyboard: Alt + arrow keys.
function ProjectItem({ project, active, first, onOpen, onMove, onTop }) {
  const { listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: project._id });
  return (
    <div ref={setNodeRef} className={`ws-row ${isDragging ? 'dragging' : ''}`}
      style={{ transform: transform ? `translate3d(0, ${transform.y}px, 0)` : undefined, transition }}>
      <button type="button" className={`side-item ${active ? 'active' : ''}`} aria-current={active ? 'page' : undefined}
        title={`${project.name} · drag to reorder`} {...listeners} onClick={onOpen}
        onKeyDown={(e) => {
          if (!e.altKey || (e.key !== 'ArrowUp' && e.key !== 'ArrowDown')) return;
          e.preventDefault();
          onMove(e.key === 'ArrowUp' ? -1 : 1);
        }}>
        <i style={{ background: project.color }} /><span>{project.name}</span>
      </button>
      {!first && <button type="button" className="ws-top" onClick={onTop} title="Move to top" aria-label={`Move ${project.name} to top`}><ArrowUpToLine size={13} /></button>}
    </div>
  );
}

export function Sidebar({ user, initials, activePage, tasks, projects, projectFilter, onNavigate, onOpenWorkspace, onShowProjects, onReorderProjects }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const account = useRef(null);
  const spaces = projects.filter((p) => !p.archived);
  const openCount = tasks.filter((t) => t.status !== 'done').length;
  const onBoard = activePage === 'Overview';
  // A small movement threshold keeps a plain click opening the project.
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));
  const ids = spaces.map((p) => p._id);
  const move = (from, to) => { if (to >= 0 && to < ids.length && from !== to) onReorderProjects(arrayMove(ids, from, to)); };

  useEffect(() => {
    if (!menuOpen) return;
    const close = (event) => {
      if (event.type === 'keydown' ? event.key === 'Escape' : !account.current?.contains(event.target)) setMenuOpen(false);
    };
    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('pointerdown', close);
      document.removeEventListener('keydown', close);
    };
  }, [menuOpen]);

  const item = (key, active, onClick, children, title) => (
    <button key={key} type="button" className={`side-item ${active ? 'active' : ''}`} aria-current={active ? 'page' : undefined} onClick={onClick} title={title}>
      {children}
    </button>
  );

  return (
    <aside className="sidebar">
      <Logo />
      <div className="sidebar-scroll">
        <nav data-tour="nav">
          {NAV.map(([name, Icon]) => item(
            name,
            name === 'Overview' ? onBoard && projectFilter === 'all' : activePage === name,
            () => (name === 'Overview' ? onOpenWorkspace('all') : onNavigate(name)),
            <><Icon size={17} /> {name}{name === 'My Tasks' && openCount > 0 && <em>{openCount}</em>}</>,
            NAV_HINT[name],
          ))}
        </nav>
        <div className="sidebar-workspaces" data-tour="spaces">
          <div className="ws-head">
            <button type="button" className={`ws-title ${activePage === 'Projects' ? 'active' : ''}`} onClick={onShowProjects}>Projects</button>
            <button type="button" className="ws-add" onClick={onShowProjects} aria-label="Add or manage projects" title="Add or manage projects"><Plus size={15} /></button>
          </div>
          <DndContext sensors={sensors} collisionDetection={closestCenter}
            onDragEnd={({ active, over }) => { if (over) move(ids.indexOf(active.id), ids.indexOf(over.id)); }}>
            <SortableContext items={ids} strategy={verticalListSortingStrategy}>
              {spaces.map((p, i) => (
                <ProjectItem key={p._id} project={p} active={onBoard && projectFilter === p._id} first={i === 0}
                  onOpen={() => onOpenWorkspace(p._id)} onMove={(step) => move(i, i + step)} onTop={() => move(i, 0)} />
              ))}
            </SortableContext>
          </DndContext>
          {!spaces.length && item('empty', false, onShowProjects, <><Plus size={14} /> New project</>)}
        </div>
      </div>
      <div className="sidebar-footer" ref={account}>
        {menuOpen && <div className="account-menu">
          {[['Profile', UserRound], ...ACCOUNT_NAV].map(([name, Icon]) => item(
            name,
            activePage === name,
            () => { setMenuOpen(false); onNavigate(name); },
            <><Icon size={16} /> {name}</>,
            NAV_HINT[name],
          ))}
        </div>}
        <button type="button" data-tour="reports" className="sidebar-account" aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)}>
          <span className="sidebar-account-avatar">{initials}</span>
          <span className="sidebar-account-copy"><b>{user.name}</b>{user.isGuest && <small>Guest</small>}</span>
          <ChevronsUpDown size={14} />
        </button>
      </div>
    </aside>
  );
}

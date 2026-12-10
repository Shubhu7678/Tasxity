import { useState } from 'react';
import {
  FolderKanban, Plus, Trash2, Archive, ArchiveRestore, Pencil, Check, X,
} from 'lucide-react';
import api, { errMsg } from '../../api';
import { modalKeys } from './helpers';

const COLORS = ['#7c7ff8', '#b455e8', '#ec6a9c', '#f0716a', '#e0a24e', '#5fc98a', '#4bb8c9', '#8b8f98'];

export function ProjectsPage({ projects, setProjects, tasks, timezone, archived, setArchived, onError, onSelect, onRemoved }) {
  const [form, setForm] = useState(null);
  const [busy, setBusy] = useState(false);
  const visible = projects.filter((p) => p.archived === archived);
  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const { data } = form._id
        ? await api.put(`/projects/${form._id}`, form)
        : await api.post('/projects', form);
      setProjects((list) => form._id ? list.map((p) => p._id === data._id ? data : p) : [data, ...list]);
      setForm(null);
    } catch (e) { onError(errMsg(e)); }
    finally { setBusy(false); }
  };
  const change = async (p, patch) => {
    try {
      const { data } = await api.put(`/projects/${p._id}`, patch);
      setProjects((list) => list.map((item) => item._id === p._id ? data : item));
    } catch (e) { onError(errMsg(e)); }
  };
  const remove = async (p) => {
    try {
      await api.delete(`/projects/${p._id}`);
      setProjects((list) => list.filter((item) => item._id !== p._id));
      onRemoved(p._id);
    } catch (e) { onError(errMsg(e)); }
  };
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: timezone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
  const stats = (id) => {
    const list = tasks.filter((t) => t.projectId === id);
    const done = list.filter((t) => t.status === 'done').length;
    const overdue = list.filter((t) => t.status !== 'done' && t.dueDate && t.dueDate.slice(0, 10) < today).length;
    return { total: list.length, done, open: list.length - done, overdue };
  };
  const startNew = () => setForm({ name: '', description: '', color: COLORS[0] });
  const confirmRemove = (p, total) => {
    const warning = total ? ` Its ${total} ${total === 1 ? 'task' : 'tasks'} will be deleted too.` : '';
    if (window.confirm(`Delete “${p.name}”?${warning} This cannot be undone.`)) remove(p);
  };
  const activeCount = projects.filter((p) => !p.archived).length;
  const archivedCount = projects.length - activeCount;
  return (
    <section className="projects-page">
      <header className="pj-head">
        <h1>Projects</h1>
        <div className="pj-tabs">
          <button type="button" aria-pressed={!archived} onClick={() => { setArchived(false); setForm(null); }}>Active <span>{activeCount}</span></button>
          <button type="button" aria-pressed={archived} onClick={() => { setArchived(true); setForm(null); }}>Archived <span>{archivedCount}</span></button>
        </div>
        {!archived && <button className="btn btn-primary" onClick={startNew}><Plus size={15} /> New project</button>}
      </header>
      {form && <div className="overlay" onClick={() => setForm(null)}>
        <form className="modal task-create-modal pj-modal" onClick={(e) => e.stopPropagation()} onSubmit={save} onKeyDown={(e) => modalKeys(e, () => setForm(null))}>
          <div className="panel-head"><h4>{form._id ? 'Edit project' : 'New project'}</h4><button type="button" className="icon-btn" aria-label="Close" onClick={() => setForm(null)}><X size={16} /></button></div>
          <div className="tf-text">
            <label className="phase-date-label">Name<input className="input task-title-input" autoFocus placeholder="e.g. Website redesign" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
            <label className="phase-date-label">Description (optional)<input className="input" placeholder="What are you working on?" value={form.description || ''} onChange={(e) => setForm({ ...form, description: e.target.value })} /></label>
          </div>
          <p className="pj-color-label">Color</p>
          <div className="pj-colors" role="group" aria-label="Project color">
            {COLORS.map((c) => <button type="button" key={c} aria-label={`Color ${c}`} aria-pressed={form.color === c} style={{ background: c }} onClick={() => setForm({ ...form, color: c })}>{form.color === c && <Check size={13} />}</button>)}
            <label className="pj-custom" title="Custom color" style={COLORS.includes(form.color) ? undefined : { background: form.color }}>
              {COLORS.includes(form.color) ? <Plus size={13} /> : <Check size={13} />}
              <input type="color" aria-label="Custom color" value={form.color} onChange={(e) => setForm({ ...form, color: e.target.value })} />
            </label>
          </div>
          <div className="task-detail-actions"><button type="button" className="btn btn-ghost btn-delete" onClick={() => setForm(null)}>Cancel</button><button className="btn btn-primary" disabled={busy}>{busy ? 'Saving…' : form._id ? 'Save changes' : 'Create project'}</button></div>
        </form>
      </div>}
      {visible.length ? <div className="pj-grid">{visible.map((p) => {
        const { total, done, open, overdue } = stats(p._id);
        return (
          <article className="pj-card" key={p._id} style={{ '--pj': p.color }}>
            <div className="pj-top">
              <span className="pj-icon"><FolderKanban size={16} /></span>
              <h3><button type="button" onClick={() => onSelect(p)}>{p.name}</button></h3>
              <div className="pj-actions">
                <button type="button" title="Edit" aria-label={`Edit ${p.name}`} onClick={() => setForm(p)}><Pencil size={14} /></button>
                <button type="button" title={archived ? 'Restore' : 'Archive'} aria-label={`${archived ? 'Restore' : 'Archive'} ${p.name}`} onClick={() => change(p, { archived: !archived })}>{archived ? <ArchiveRestore size={14} /> : <Archive size={14} />}</button>
                <button type="button" className="danger" title="Delete" aria-label={`Delete ${p.name}`} onClick={() => confirmRemove(p, total)}><Trash2 size={14} /></button>
              </div>
            </div>
            <p className="pj-desc">{p.description}</p>
            <div className="pj-bar" role="progressbar" aria-label={`${p.name} progress`} aria-valuemin={0} aria-valuemax={total} aria-valuenow={done}><i style={{ width: total ? `${(done / total) * 100}%` : 0 }} /></div>
            <div className="pj-foot">
              <span>{total ? `${done} of ${total} done` : 'No tasks yet'}</span>
              {overdue > 0 ? <span className="late">{overdue} overdue</span> : total > 0 && <span>{open ? `${open} left` : 'All done'}</span>}
            </div>
          </article>
        );
      })}</div> : <div className="projects-empty"><div className="empty-icon"><FolderKanban size={26} /></div><h3>{archived ? 'No archived projects' : 'No projects yet'}</h3><p>{archived ? 'Projects you archive will be kept here.' : 'Create your first project to give related tasks a home.'}</p>{!archived && <button className="btn btn-primary" onClick={startNew}><Plus size={15} /> Create your first project</button>}</div>}
    </section>
  );
}

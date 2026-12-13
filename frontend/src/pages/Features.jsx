import { useState } from 'react';
import {
  Activity, Bell, Check, ClipboardPaste, Command, FolderKanban, LayoutGrid, List, CalendarDays,
  Pause, Repeat, Search, Sparkles, Timer,
} from 'lucide-react';
import { COLUMNS } from './dashboard/constants';
import './features.css';

/* Cursor-following spotlight on cards. */
function spotlight(e) {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`);
}

/* Sample data for the previews. */
const tasks = [
  { title: 'Plan sprint goals', col: 'todo', pri: 'high', project: 'Website', color: '#7c7ff8', due: 'Today', day: 2 },
  { title: 'Write launch brief', col: 'todo', pri: 'low', project: 'Marketing', color: '#5fd38a', due: 'Fri', day: 4 },
  { title: 'Design review', col: 'in_progress', pri: 'medium', project: 'Website', color: '#7c7ff8', due: 'Today', day: 2 },
  { title: 'API documentation', col: 'in_progress', pri: 'low', project: 'Mobile app', color: '#eab308', due: 'Thu', day: 3 },
  { title: 'Landing page copy', col: 'review', pri: 'medium', project: 'Marketing', color: '#5fd38a', due: 'Today', day: 2 },
  { title: 'Set up repository', col: 'done', pri: 'low', project: 'Mobile app', color: '#eab308', due: 'Mon', day: 0 },
];
const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
const views = [['board', 'Board', LayoutGrid], ['list', 'List', List], ['calendar', 'Calendar', CalendarDays]];
const label = (key) => COLUMNS.find((c) => c.key === key).label;

const Priority = ({ level }) => <span className={`ft-pri ${level}`}>{level}</span>;
const Project = ({ task }) => <span className="ft-proj"><i style={{ background: task.color }} />{task.project}</span>;

function Card({ icon: Icon, title, text, className = '', delay, children }) {
  return (
    <article className={`ft-card rv ${className}`} style={{ '--d': delay }} onPointerMove={spotlight}>
      <header>
        <span className="ft-ico"><Icon size={17} /></span>
        <h3>{title}</h3>
        <p>{text}</p>
      </header>
      {children}
    </article>
  );
}

function Views() {
  const [view, setView] = useState('board');
  return (
    <article className="ft-card ft-views rv" onPointerMove={spotlight}>
      <header>
        <span className="ft-ico"><LayoutGrid size={17} /></span>
        <h3>One set of tasks, three ways to see it</h3>
        <p>Drag cards across your board, scan a list sorted by date, or plan the week on a calendar.</p>
        <div className="ft-switch" role="group" aria-label="Preview a view">
          {views.map(([key, name, Icon]) => (
            <button type="button" key={key} aria-pressed={view === key} onClick={() => setView(key)}><Icon size={14} />{name}</button>
          ))}
        </div>
      </header>

      <div className="ft-screen" key={view}>
        {view === 'board' && (
          <div className="ft-board">
            {COLUMNS.map((c) => {
              const list = tasks.filter((t) => t.col === c.key);
              return (
                <div className={`ft-col ${c.key}`} key={c.key}>
                  <b>{c.label}<span>{list.length}</span></b>
                  {list.map((t) => (
                    <div className="ft-task" key={t.title}>
                      <strong>{t.title}</strong>
                      <div><Project task={t} /><Priority level={t.pri} /></div>
                      <small><CalendarDays size={11} />{t.due}</small>
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        )}
        {view === 'list' && (
          <ul className="ft-list">
            {[...tasks].sort((a, b) => a.day - b.day).map((t) => (
              <li key={t.title} className={t.col}>
                <i className="ft-check">{t.col === 'done' && <Check size={11} />}</i>
                <strong>{t.title}</strong>
                <Project task={t} /><Priority level={t.pri} />
                <span className="ft-status">{label(t.col)}</span>
                <small>{t.due}</small>
              </li>
            ))}
          </ul>
        )}
        {view === 'calendar' && (
          <div className="ft-week">
            {days.map((d, i) => (
              <div key={d} className={i === 2 ? 'today' : ''}>
                <b>{d}</b>
                {tasks.filter((t) => t.day === i).map((t) => <span key={t.title} style={{ '--c': t.color }}>{t.title}</span>)}
              </div>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}

export default function Features() {
  return (
    <section id="features" className="lp-section">
      <div className="ft-head">
        <div>
          <p className="lp-eyebrow rv"><Sparkles size={13} /> Features</p>
          <h2 className="lp-h2 rv">Everything you need to stay productive</h2>
        </div>
        <p className="lp-lead rv">From the first messy note to the weekly review, it all happens in one workspace.</p>
      </div>

      <div className="ft-grid">
        <Views />

        <Card icon={ClipboardPaste} title="Smart Paste" text="Paste a messy list. Review it, then import up to 100 tasks.">
          <div className="ft-paste">
            <code><span>1. Book venue</span><span>- [ ] Send invites</span><span>• Order catering</span></code>
            <ul>
              {['Book venue', 'Send invites', 'Order catering'].map((t, i) => (
                <li key={t} style={{ '--i': i }}><i className="ft-check on"><Check size={11} /></i>{t}</li>
              ))}
            </ul>
          </div>
        </Card>

        <Card icon={Timer} title="Focus mode" text="Run a timed session on one task, with short and long breaks." delay="80ms">
          <div className="ft-focus">
            <div className="ft-ring">
              <svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52" /><circle className="arc" cx="60" cy="60" r="52" pathLength="100" /></svg>
              <b>18:42</b>
            </div>
            <span>Design review</span>
            <div className="ft-btns"><span><Pause size={12} />Pause</span><span className="solid"><Check size={12} />Finish</span></div>
          </div>
        </Card>

        <Card icon={Bell} title="Reminders" text="Snooze or dismiss, with browser notifications if you turn them on." delay="160ms">
          <div className="ft-notes">
            {[['Send weekly report', 'Due now'], ['Team stand-up', 'In 10 min'], ['Renew domain', 'Tomorrow']].map(([t, when], i) => (
              <div key={t} style={{ '--i': i }}>
                <Bell size={14} />
                <span><strong>{t}</strong><small>{when}</small></span>
                {i === 0 && <em>Snooze</em>}
              </div>
            ))}
          </div>
        </Card>

        <Card icon={Activity} title="See how your week went" text="Completed tasks and focus time, day by day." className="span2">
          <div className="ft-report">
            <dl>
              {[['Completed', '18'], ['Focus time', '6h 40m'], ['Best day', 'Thu']].map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
            </dl>
            <div className="ft-bars">
              {[['Mon', 2], ['Tue', 4], ['Wed', 3], ['Thu', 6], ['Fri', 3], ['Sat', 0], ['Sun', 0]].map(([d, n], i) => (
                <div key={d}><span>{n}</span><i style={{ '--h': n / 6, '--i': i }} /><small>{d}</small></div>
              ))}
            </div>
          </div>
        </Card>

        <Card icon={Repeat} title="Recurring tasks" text="Finish one and the next is created, up to your end date or limit." delay="80ms">
          <ol className="ft-repeat">
            <li className="done"><i className="ft-check on"><Check size={11} /></i>Weekly report<small>Dec 4</small></li>
            <li><i className="ft-check" />Weekly report<small>Dec 11</small></li>
            <li className="next"><i className="ft-check" />Weekly report<small>Dec 18</small></li>
          </ol>
        </Card>

        <Card icon={FolderKanban} title="Projects" text="Color-coded spaces you can archive when the work is done.">
          <div className="ft-projects">
            {[['Website', '#7c7ff8', 8, 12], ['Marketing', '#5fd38a', 5, 6], ['Mobile app', '#eab308', 3, 10]].map(([n, c, done, all]) => (
              <div key={n} style={{ '--c': c, '--w': done / all }}>
                <span><i />{n}<small>{done}/{all}</small></span>
                <u />
              </div>
            ))}
          </div>
        </Card>

        <Card icon={Command} title="Command palette" text="Press ⌘K or Ctrl+K to search, create and jump anywhere." className="span2" delay="80ms">
          <div className="ft-palette">
            <div className="ft-query"><Search size={14} />Search tasks, projects, or commands…<kbd>ESC</kbd></div>
            {[['Create a new task', 'N'], ['Go to My Day'], ['Go to Calendar'], ['Complete: Design review']].map(([t, k], i) => (
              <div key={t} className="ft-cmd" style={{ '--i': i }}><Command size={13} />{t}{k && <kbd>{k}</kbd>}</div>
            ))}
          </div>
        </Card>
      </div>
    </section>
  );
}

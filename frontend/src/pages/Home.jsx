import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight, ArrowUp, Play, LayoutGrid, FolderKanban, CalendarDays, Repeat, Bell, ClipboardPaste,
  Command, Activity, Check, Keyboard, Timer, Plus, Zap, Search,
} from 'lucide-react';
import Logo from '../components/Logo';
import Features from './Features';
import Intro from './Intro';
import Shortcuts from './Shortcuts';
import { useAuth } from '../context/AuthContext';
import './home.css';

/* Adds .in to any .rv element once it scrolls into view. */
function useReveal() {
  useEffect(() => {
    const els = document.querySelectorAll('.rv');
    if (!('IntersectionObserver' in window)) { els.forEach((el) => el.classList.add('in')); return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.15, rootMargin: '0px 0px -6% 0px' });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
}

const marquee = [
  [LayoutGrid, 'Kanban board'], [CalendarDays, 'Calendar view'], [Repeat, 'Recurring tasks'], [Timer, 'Focus timer'],
  [ClipboardPaste, 'Smart Paste'], [Bell, 'Reminders'], [Command, 'Command palette'], [Activity, 'Productivity stats'],
  [FolderKanban, 'Projects'], [Keyboard, 'Keyboard shortcuts'],
];

const steps = [
  { n: '01', title: 'Capture anything', text: 'Type a task, press N, or paste a whole list. Tasxity turns messy notes into clean tasks in seconds.' },
  { n: '02', title: 'Plan your day', text: 'Drag work across the board, set due dates and priorities, and pick the few things that matter today.' },
  { n: '03', title: 'Focus and finish', text: 'Start a focus session, let reminders nudge you, and watch your weekly progress climb.' },
];

const faqs = [
  ['Is Tasxity free to use?', 'Yes. Create an account and start organizing right away. You can also try the dashboard as a guest without signing up.'],
  ['What is Smart Paste?', 'Paste a numbered list, bullets, checkboxes, or Markdown headings and Tasxity detects each line as a task. You review and select what to import, up to 100 tasks at once, into any project.'],
  ['How do recurring tasks work?', 'Set a repeat with an end date or an occurrence limit. When you complete a task, the next occurrence is created for you automatically.'],
  ['Will reminders reach me if the app is closed?', 'Reminders are saved with your account and delivered while Tasxity is open in your browser, with optional browser notifications. They are not sent while the browser is closed.'],
  ['Can I move my existing task list in?', 'Yes. Paste it with Smart Paste, and export any project back out as plain text, a Markdown checklist, or a detailed list.'],
];

export default function Home() {
  const { user, continueAsGuest } = useAuth();
  const navigate = useNavigate();
  const [demoBusy, setDemoBusy] = useState(false);
  const [demoError, setDemoError] = useState('');
  const tryDemo = async () => {
    setDemoBusy(true); setDemoError('');
    try { await continueAsGuest(); navigate('/dashboard'); }
    catch { setDemoError('Could not open the demo right now. Please try again.'); setDemoBusy(false); }
  };
  const [scrolled, setScrolled] = useState(false);
  useReveal();

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 12);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);

  const cta = user ? (
    <Link to="/dashboard" className="btn btn-primary">Dashboard <ArrowRight size={16} /></Link>
  ) : (
    <>
      <Link to="/login" className="link">Sign in</Link>
      <Link to="/signup" className="btn btn-primary">Get Started <ArrowRight size={16} /></Link>
    </>
  );

  return (
    <div className="lp">
      <div className="lp-aurora" aria-hidden="true"><i /><i /><i /></div>
      <div className="lp-grid" aria-hidden="true" />

      <header className={`lp-nav ${scrolled ? 'scrolled' : ''}`}>
        <Logo />
        <nav className="lp-links">
          <a href="#features">Features</a>
          <a href="#how">How it works</a>
          <a href="#shortcuts">Shortcuts</a>
          <a href="#faq">FAQ</a>
        </nav>
        <div className="lp-cta">{cta}</div>
      </header>

      {/* HERO */}
      <section className="lp-hero">
        <span className="lp-pill lp-fade" style={{ '--d': '0ms' }}><b>New</b> Smart Paste, focus timer and recurring tasks <ArrowRight size={12} /></span>
        <h1 className="lp-h1">
          {['Plan.', 'Track.', 'Deliver.'].map((w, i) => (
            <span className="lp-word" key={w} style={{ '--d': `${120 + i * 110}ms` }}>{w}</span>
          ))}
          <br />
          <span className="lp-word lp-grad" style={{ '--d': '520ms' }}>Your work, finally calm.</span>
        </h1>
        <p className="lp-sub lp-fade" style={{ '--d': '640ms' }}>
          Tasxity is a task and project manager for people who want less clutter and more finished work.
          Board, list and calendar views, a focus timer, reminders and recurring tasks, all in one fast, keyboard-friendly workspace.
        </p>
        <div className="lp-actions lp-fade" style={{ '--d': '760ms' }}>
          <Link to="/signup" className="btn btn-primary lp-btn-lg">Get Started Free <ArrowRight size={16} /></Link>
          {!user && <button type="button" className="btn btn-ghost lp-btn-lg" onClick={tryDemo} disabled={demoBusy}><Play size={14} /> {demoBusy ? 'Opening demo…' : 'Try live demo'}</button>}
        </div>
        {!user && <p className="lp-note lp-fade" style={{ '--d': '840ms' }}>{demoError || 'No sign-up needed. Open a private demo workspace in one click.'}</p>}

        <div className="lp-stage lp-fade" style={{ '--d': '900ms' }}>
          <div className="lp-float lp-float-a"><span className="ok"><Check size={13} /></span> Task completed<small>Design review</small></div>
          <div className="lp-float lp-float-b"><Bell size={14} /> Reminder in 10 min<small>Send weekly report</small></div>
          <div className="lp-float lp-float-c"><Timer size={14} /> Focus 24:59</div>

          <div className="lp-window">
            <div className="lp-chrome"><i /><i /><i /><span>tasxity.app/dashboard</span></div>
            <div className="lp-app">
              <aside className="lp-side">
                {[['Overview', LayoutGrid], ['My Tasks', Check], ['Projects', FolderKanban], ['Calendar', CalendarDays], ['Productivity', Activity]].map(([n, Icon], i) => (
                  <span key={n} className={i === 0 ? 'on' : ''}><Icon size={13} />{n}</span>
                ))}
              </aside>
              <div className="lp-main">
                <div className="lp-top">
                  <div><small>Good morning</small><h4>Let’s make <em>progress</em> today.</h4></div>
                  <span className="lp-search"><Search size={12} /> Search <kbd>/</kbd></span>
                </div>
                <div className="lp-tiles">
                  {[['Open', '12'], ['Due today', '4'], ['Done this week', '18'], ['Focus', '3h 20m']].map(([l, v]) => (
                    <div key={l}><small>{l}</small><b>{v}</b></div>
                  ))}
                </div>
                <div className="lp-cols">
                  <div><b>To Do</b><i className="c p-high"><u />Plan sprint</i><i className="c"><u />Write brief</i></div>
                  <div><b>In Progress</b>
                    <i className="c p-med lp-move"><u />Design review</i>
                    <i className="c p-low"><u />API docs</i>
                  </div>
                  <div><b>Review</b><i className="c p-med"><u />Landing copy</i></div>
                  <div><b>Done</b><i className="c done"><u />Set up repo</i><i className="c done"><u />Kickoff</i></div>
                </div>
                <div className="lp-progress"><span>Weekly progress</span><div><i /></div><em>72%</em></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* MARQUEE */}
      <section className="lp-marquee" aria-label="Capabilities">
        <div className="lp-track">
          {[...marquee, ...marquee].map(([Icon, label], i) => (
            <span key={i}><Icon size={15} />{label}</span>
          ))}
        </div>
      </section>

      <Intro />

      <Features />

      {/* HOW */}
      <section id="how" className="lp-section">
        <p className="lp-eyebrow rv"><Zap size={13} /> How it works</p>
        <h2 className="lp-h2 rv">From scattered to shipped in three steps</h2>
        <div className="lp-steps">
          {steps.map((s, i) => (
            <div className="lp-step rv" key={s.n} style={{ '--d': `${i * 120}ms` }}>
              <span>{s.n}</span>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </div>
          ))}
        </div>
      </section>

      <Shortcuts />

      {/* FAQ */}
      <section id="faq" className="lp-section lp-faq">
        <div className="lp-faq-head rv">
          <h2 className="lp-h2">Questions, answered</h2>
          <p>What people usually want to know before moving their tasks over.</p>
          {!user && <button type="button" className="lp-final-demo" onClick={tryDemo} disabled={demoBusy}>{demoBusy ? 'Opening demo…' : 'Or try it yourself in the demo'}</button>}
        </div>
        <div className="lp-faq-list rv">
          {faqs.map(([q, a], i) => (
            <details key={q} name="faq" open={i === 0}>
              <summary>{q}<Plus size={18} /></summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="lp-final rv">
        <div>
          <h2 className="lp-h2">Start with one task</h2>
          <p>{user ? 'Your workspace is where you left it.' : 'Create a free account, or look around a demo workspace without signing up.'}</p>
          <div className="lp-final-actions">
            <Link to={user ? '/dashboard' : '/signup'} className="btn btn-primary">{user ? 'Open dashboard' : 'Create free account'}</Link>
            {!user && <button type="button" className="lp-final-demo" onClick={tryDemo} disabled={demoBusy}>{demoBusy ? 'Opening demo…' : 'Try the live demo'}</button>}
          </div>
          {demoError && <p className="lp-final-error" role="alert">{demoError}</p>}
        </div>
        <div className="lp-first">
          <div className="lp-first-head"><span>Getting started</span><small>{user ? '1 of 3' : '0 of 3'}</small></div>
          <ol>
            <li className={user ? 'done' : 'now'}><i>{user && <Check size={12} />}</i>Create your account</li>
            <li className={user ? 'now' : ''}><i />Add your first project</li>
            <li><i />Pick what matters in My Day</li>
          </ol>
        </div>
      </section>

      <footer className="lp-footer">
        <div className="lp-foot-top">
          <div className="lp-foot-brand">
            <Logo size={40} />
            <p>Plan, track and deliver in one calm, keyboard-friendly workspace.</p>
            <div className="lp-foot-tiles" aria-hidden="true">
              {Array.from({ length: 14 }, (_, i) => <i key={i} style={{ '--i': i }} />)}
            </div>
          </div>
          <nav aria-label="Product">
            <h3>Product</h3>
            <a href="#features">Features</a>
            <a href="#how">How it works</a>
            <a href="#shortcuts">Shortcuts</a>
            <a href="#faq">FAQ</a>
          </nav>
          <nav aria-label="Get started">
            <h3>Get started</h3>
            {user ? <Link to="/dashboard">Open dashboard</Link> : (
              <>
                <Link to="/signup">Create account</Link>
                <Link to="/login">Sign in</Link>
                <button type="button" onClick={tryDemo} disabled={demoBusy}>{demoBusy ? 'Opening demo…' : 'Try live demo'}</button>
                {demoError && <span role="alert">{demoError}</span>}
              </>
            )}
          </nav>
        </div>
        <div className="lp-foot-word" aria-hidden="true">Tasxity</div>
        <div className="lp-foot-bottom">
          <span>© {new Date().getFullYear()} Tasxity. All rights reserved.</span>
          <button type="button" onClick={() => window.scrollTo({ top: 0 })}>Back to top <ArrowUp size={14} /></button>
        </div>
      </footer>
    </div>
  );
}

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, User, ArrowRight, ArrowLeft, Check, LayoutGrid, Timer, ClipboardPaste } from 'lucide-react';
import Logo from './Logo';
import GoogleButton from './GoogleButton';
import { useAuth } from '../context/AuthContext';
import { errMsg } from '../api';
import './auth.css';

const BENEFITS = [
  [LayoutGrid, 'Board, list and calendar', 'See your work the way that suits you'],
  [ClipboardPaste, 'Smart Paste', 'Turn messy notes into clean tasks'],
  [Timer, 'Focus timer and reminders', 'Stay on track without the noise'],
];


export default function AuthShell({ mode }) {
  const signup = mode === 'signup';
  const { login, signup: doSignup, googleLogin } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await (signup ? doSignup(form) : login(form));
      navigate('/dashboard');
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  const signInWithGoogle = async (credential) => {
    setError('');
    setBusy(true);
    try {
      await googleLogin(credential);
      navigate('/dashboard');
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth">
      <div className="auth-art">
        <div className="auth-aurora" aria-hidden="true"><i /><i /><i /></div>
        <div className="auth-gridbg" aria-hidden="true" />
        <Link to="/" className="auth-logo"><Logo /></Link>
        <div className="auth-tag">
          <h2>Plan.<br />Track.<br /><span>Deliver.</span></h2>
          <p>{signup ? 'Join Tasxity and turn your tasks into progress.' : 'Pick up right where you left off.'}</p>
          <ul className="auth-benefits">
            {BENEFITS.map(([Icon, title, text], i) => (
              <li key={title} style={{ '--i': i }}><span><Icon size={16} /></span><div><b>{title}</b><small>{text}</small></div></li>
            ))}
          </ul>
        </div>
        <div className="auth-preview" aria-hidden="true">
          <div className="auth-preview-head"><b>This week</b><span>72%</span></div>
          <div className="auth-preview-bar"><i /></div>
          <div className="auth-preview-row"><span className="ok"><Check size={11} /></span>Design review<em>Done</em></div>
          <div className="auth-preview-row"><span />Send weekly report<em className="warn">Today</em></div>
        </div>
      </div>
      <div className="auth-panel">
        <Link to="/" className="auth-back"><ArrowLeft size={14} /> Back to home</Link>
        <form className="auth-card" onSubmit={submit}>
          <header className="auth-head">
            <h3>{signup ? 'Create your account' : 'Welcome back'}</h3>
            <p className="muted">{signup ? 'Start managing your work with Tasxity' : 'Sign in to your Tasxity account'}</p>
          </header>
          <GoogleButton onCredential={signInWithGoogle} onError={setError} />
          <div className="divider"><span>or use email</span></div>
          {signup && (
            <div className="group">
              <label htmlFor="auth-name">Name</label>
              <div className="field"><User size={16} />
                <input id="auth-name" autoComplete="name" placeholder="Your full name" value={form.name} onChange={set('name')} required />
              </div>
            </div>
          )}
          <div className="group">
            <label htmlFor="auth-email">Email</label>
            <div className="field"><Mail size={16} />
              <input id="auth-email" type="email" autoComplete="email" placeholder="you@example.com" value={form.email} onChange={set('email')} required />
            </div>
          </div>
          <div className="group">
            <label htmlFor="auth-password">Password</label>
            <div className="field"><Lock size={16} />
              <input id="auth-password" type={show ? 'text' : 'password'} autoComplete={signup ? 'new-password' : 'current-password'}
                placeholder={signup ? 'Create a password' : 'Your password'} minLength={6}
                value={form.password} onChange={set('password')} required />
              <button type="button" className="eye" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'}>
                {show ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {signup && <small>Use at least 6 characters.</small>}
          </div>
          {!signup && (
            <div className="row">
              <label className="check"><input type="checkbox" /> Remember me</label>
              <a className="link-gold" href="#">Forgot password?</a>
            </div>
          )}
          {error && <div className="error">{error}</div>}
          <button className="btn btn-primary full" disabled={busy}>
            {busy ? 'Please wait…' : signup ? 'Create Account' : 'Sign In'}
          </button>
          <p className="switch">
            {signup ? 'Already have an account?' : "Don't have an account?"}{' '}
            <Link to={signup ? '/login' : '/signup'} className="link-gold">
              {signup ? 'Sign in' : 'Create one'} <ArrowRight size={12} />
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}

import { useEffect, useRef, useState } from 'react';
import { Check, Keyboard } from 'lucide-react';
import { errMsg } from '../../api';

const ZONES = typeof Intl.supportedValuesOf === 'function'
  ? Intl.supportedValuesOf('timeZone')
  : ['Asia/Kolkata', 'America/Los_Angeles', 'America/New_York', 'Europe/London', 'Europe/Paris'];

function Row({ id, title, hint, children }) {
  return (
    <div className="st-row">
      <div><label htmlFor={id}>{title}</label>{hint && <p id={`${id}-hint`}>{hint}</p>}</div>
      <div className="st-control">{children}</div>
    </div>
  );
}

const Choice = ({ label, value, options, onChange }) => (
  <div className="st-choice" role="group" aria-label={label}>
    {options.map(([key, text]) => <button key={key} type="button" aria-pressed={value === key} onClick={() => value !== key && onChange(key)}>{text}</button>)}
  </div>
);

// Saves when you leave the field or press Enter, so half-typed numbers are never sent.
function Minutes({ id, value, max, onCommit }) {
  const [draft, setDraft] = useState(String(value));
  useEffect(() => setDraft(String(value)), [value]);
  const commit = () => {
    const next = Math.min(max, Math.max(1, Math.round(Number(draft)) || value));
    setDraft(String(next));
    if (next !== value) onCommit(next);
  };
  return (
    <span className="st-number">
      <input id={id} type="number" min="1" max={max} value={draft} onChange={(e) => setDraft(e.target.value)} onBlur={commit} onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur(); }} />
      min
    </span>
  );
}

const Switch = ({ id, checked, onChange }) => (
  <button id={id} type="button" role="switch" aria-checked={checked} className="st-switch" onClick={() => onChange(!checked)}><i /></button>
);

export function SettingsPage({ preferences, onSave, onShowShortcuts }) {
  const [form, setForm] = useState(preferences);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');
  const timer = useRef();
  useEffect(() => setForm(preferences), [preferences]);
  useEffect(() => () => clearTimeout(timer.current), []);

  // Every change saves by itself; only the changed setting is sent.
  const save = async (key, value) => {
    const previous = form[key];
    setForm((f) => ({ ...f, [key]: value }));
    setError('');
    try {
      await onSave({ [key]: value });
      setSaved(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setSaved(false), 2000);
    } catch (e) {
      setForm((f) => ({ ...f, [key]: previous }));
      setError(errMsg(e));
    }
  };
  const setBrowser = async (enabled) => {
    setError('');
    if (enabled) {
      if (!('Notification' in window)) { setError('This browser does not support desktop notifications.'); return; }
      try {
        if (await Notification.requestPermission() !== 'granted') { setError('Browser permission was not granted. In-app reminders will still work.'); return; }
      } catch { setError('Could not request browser notification permission. In-app reminders will still work.'); return; }
    }
    save('browserNotifications', enabled);
  };
  const zones = [...new Set([form.timezone, 'UTC', ...ZONES].filter(Boolean))];

  return (
    <section className="st-page">
      <header className="md-head">
        <div><h1>Settings</h1><p>Changes save automatically</p></div>
        <span className={`st-saved ${saved ? 'on' : ''}`} role="status">{saved && <><Check size={13} /> Saved</>}</span>
      </header>
      {error && <p className="error" role="alert">{error}</p>}

      <div className="st-grid">
        <div className="st-column">
          <section className="st-card">
            <h2>Dates and calendar</h2>
            <Row id="st-zone" title="Timezone" hint="Used for “today” and due dates">
              <select id="st-zone" className="input" value={form.timezone} onChange={(e) => save('timezone', e.target.value)}>
                {zones.map((zone) => <option key={zone} value={zone}>{zone.replaceAll('_', ' ')}</option>)}
              </select>
            </Row>
            <Row title="Week starts on">
              <Choice label="Week starts on" value={form.weekStartsOn ?? 0} options={[[0, 'Sunday'], [1, 'Monday']]} onChange={(v) => save('weekStartsOn', v)} />
            </Row>
            <Row title="Calendar opens in">
              <Choice label="Calendar opens in" value={form.calendarView || 'month'} options={[['month', 'Month'], ['week', 'Week']]} onChange={(v) => save('calendarView', v)} />
            </Row>
          </section>

          <section className="st-card">
            <h2>New task defaults</h2>
            <Row id="st-reminder" title="Reminder" hint="Needs a due date on the task">
              <select id="st-reminder" className="input" value={form.reminderDefault || 'none'} onChange={(e) => save('reminderDefault', e.target.value)}>
                <option value="none">None</option><option value="due">At due time</option><option value="10m">10 minutes before</option><option value="30m">30 minutes before</option><option value="1h">1 hour before</option><option value="1d">1 day before</option>
              </select>
            </Row>
            <Row id="st-repeat" title="Repeat">
              <select id="st-repeat" className="input" value={form.recurrenceDefault || 'none'} onChange={(e) => save('recurrenceDefault', e.target.value)}>
                <option value="none">Does not repeat</option><option value="daily">Daily</option><option value="weekdays">Every weekday</option><option value="weekly">Weekly</option><option value="monthly">Monthly</option>
              </select>
            </Row>
          </section>
        </div>

        <div className="st-column">
          <section className="st-card">
            <h2>Focus timer</h2>
            <Row id="st-focus" title="Focus session"><Minutes id="st-focus" value={form.focusMinutes || 25} max={240} onCommit={(v) => save('focusMinutes', v)} /></Row>
            <Row id="st-short" title="Short break"><Minutes id="st-short" value={form.shortBreakMinutes || 5} max={60} onCommit={(v) => save('shortBreakMinutes', v)} /></Row>
            <Row id="st-long" title="Long break"><Minutes id="st-long" value={form.longBreakMinutes || 15} max={120} onCommit={(v) => save('longBreakMinutes', v)} /></Row>
          </section>

          <section className="st-card">
            <h2>Notifications</h2>
            <Row id="st-browser" title="Browser notifications" hint="Only while Tasxity is open"><Switch id="st-browser" checked={!!form.browserNotifications} onChange={setBrowser} /></Row>
            <Row id="st-sound" title="Sound" hint="Play a sound with reminders"><Switch id="st-sound" checked={!!form.soundNotifications} onChange={(v) => save('soundNotifications', v)} /></Row>
          </section>

          <button type="button" className="st-shortcuts" onClick={onShowShortcuts}><Keyboard size={15} /> View keyboard shortcuts</button>
        </div>
      </div>
    </section>
  );
}

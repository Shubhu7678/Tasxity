import { useState } from 'react';
import './shortcuts.css';

const shortcuts = [
  { label: 'Command palette', keys: ['⌘', 'K'], how: 'Hold ⌘ and press K. Use Ctrl on Windows.' },
  { label: 'New task', keys: ['N'], how: 'Press N anywhere outside a text field.' },
  { label: 'Search', keys: ['/'], how: 'Press / to start searching.' },
  { label: 'Go to My Tasks', keys: ['G', 'M'], how: 'Press G, then M.' },
  { label: 'Go to Calendar', keys: ['G', 'C'], how: 'Press G, then C.' },
  { label: 'Paste tasks', keys: ['⌘', '⇧', 'V'], how: 'Hold ⌘ and Shift, then press V. Use Ctrl on Windows.' },
];

const rows = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['⇧', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', '/'],
  ['ctrl', 'alt', '⌘', 'space', '⌘ ', 'alt '],
];

export default function Shortcuts() {
  const [active, setActive] = useState(0);
  const { keys, how } = shortcuts[active];
  return (
    <section id="shortcuts" className="lp-section">
      <div className="sc-head">
        <h2 className="lp-h2 rv">Fast enough to keep up with your thoughts</h2>
        <p className="lp-lead rv">Jump anywhere, add a task or paste a list without reaching for the mouse. Pick a shortcut to see its keys.</p>
      </div>

      <div className="sc-panel rv">
        <ul className="sc-list">
          {shortcuts.map((s, i) => (
            <li key={s.label}>
              <button type="button" aria-pressed={i === active} onClick={() => setActive(i)} onPointerEnter={() => setActive(i)} onFocus={() => setActive(i)}>
                {s.label}
                <span>{s.keys.map((k) => <kbd key={k}>{k}</kbd>)}</span>
              </button>
            </li>
          ))}
        </ul>
        <div className="sc-board">
          <div className="sc-keys" aria-hidden="true">
            {rows.map((row) => (
              <div key={row[0]}>
                {row.map((k) => (
                  <i key={k} className={`${keys.includes(k) ? 'lit' : ''} ${k === 'space' ? 'space' : ''} ${k === '⇧' || k === 'ctrl' ? 'wide' : ''}`}>{k === 'space' ? '' : k}</i>
                ))}
              </div>
            ))}
          </div>
          <p aria-live="polite">{how}</p>
        </div>
      </div>
    </section>
  );
}

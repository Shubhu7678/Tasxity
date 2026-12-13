import { Check } from 'lucide-react';
import './features.css';

const notes = [
  ['Sticky note', 'call the printer!!'],
  ['Chat', 'can you send the deck?'],
  ['Email', 'invoice due friday'],
  ['Notebook', '- book venue??'],
];
const tidy = [
  ['Call the printer', 'Today'],
  ['Send the deck', 'Today'],
  ['Pay invoice', 'Fri'],
  ['Book venue', 'Mon'],
];

export default function Intro() {
  return (
    <section className="lp-section ft-intro">
      <div className="ft-intro-copy">
        <p className="lp-eyebrow rv">What is Tasxity</p>
        <h2 className="lp-h2 rv">One place for every task, project and plan, <span className="lp-muted">without the bloat.</span></h2>
        <p className="lp-lead rv">
          Most task apps either do too little or bury you in settings. Tasxity keeps the essentials sharp: capture fast,
          organize into projects, and stay on track with reminders and a built-in focus timer.
        </p>
      </div>

      <div className="ft-merge rv" role="img" aria-label="Scattered notes typed or pasted into Tasxity become one tidy task list">
        <div className="ft-scraps">
          {notes.map(([from, text], i) => (
            <div key={from} style={{ '--i': i }}><small>{from}</small>{text}</div>
          ))}
        </div>
        <div className="ft-hub"><i /><img src="/logo-mark.svg" alt="" /><i /></div>
        <ul className="ft-tidy">
          {tidy.map(([title, due], i) => (
            <li key={title} style={{ '--i': i }}>
              <span className="ft-check on"><Check size={11} /></span>{title}<small>{due}</small>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

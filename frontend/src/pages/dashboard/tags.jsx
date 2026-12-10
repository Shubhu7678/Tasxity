import { useState } from 'react';
import { Check, Plus } from 'lucide-react';

// High, Medium and Low are stored as the task's priority. Every other tag is the task's `tag`.
const LEVELS = [['high', 'High', '#ff5c5c'], ['medium', 'Medium', '#ffb224'], ['low', 'Low', '#3dd68c']];
const BUILT_IN = ['Priority', 'Important'];
const FIXED = { priority: '#8b8dff', important: '#f261b5' };
const PALETTE = ['#38bdf8', '#c084fc', '#2dd4bf', '#60a5fa', '#a3e635', '#fb923c'];

const tagColor = (name) => FIXED[name.toLowerCase()]
  || PALETTE[[...name.toLowerCase()].reduce((sum, c) => sum + c.charCodeAt(0), 0) % PALETTE.length];

export function TaskTags({ priority = 'medium', tag, hideMedium = false }) {
  const level = LEVELS.find(([key]) => key === priority);
  return (
    <>
      {level && !(hideMedium && priority === 'medium') && <span className="tg" style={{ '--tg': level[2] }}>{level[1]}</span>}
      {tag && <span className="tg" style={{ '--tg': tagColor(tag) }}>{tag}</span>}
    </>
  );
}

export function TagPicker({ priority = 'medium', tag = '', knownTags = [], onChange }) {
  const [draft, setDraft] = useState(null);
  const names = [...BUILT_IN];
  [...knownTags, tag].forEach((name) => {
    if (name && !names.some((n) => n.toLowerCase() === name.toLowerCase())) names.push(name);
  });
  const same = (name) => name.toLowerCase() === tag.toLowerCase();
  const add = () => {
    const name = (draft || '').trim();
    setDraft(null);
    if (!name) return;
    // Typing the name of an existing tag selects it instead of making a second copy.
    const level = LEVELS.find(([key]) => key === name.toLowerCase());
    if (level) onChange({ priority: level[0] });
    else onChange({ tag: names.find((n) => n.toLowerCase() === name.toLowerCase()) || name });
  };
  const chip = (key, label, color, on, pick) => (
    <button type="button" key={key} className="tg-chip" style={{ '--tg': color }} aria-pressed={on} onClick={pick}>
      {on ? <Check size={12} /> : <i />}{label}
    </button>
  );
  return (
    <div className="tg-picker" role="group" aria-label="Tags">
      <p>Tags</p>
      <div>
        {LEVELS.map(([key, label, color]) => chip(key, label, color, priority === key, () => onChange({ priority: key })))}
        <span className="tg-split" />
        {names.map((name) => chip(`tag-${name}`, name, tagColor(name), !!tag && same(name), () => onChange({ tag: same(name) ? '' : name })))}
        {draft === null
          ? <button type="button" className="tg-chip tg-new" onClick={() => setDraft('')}><Plus size={12} />New tag</button>
          : <input className="tg-input" autoFocus value={draft} maxLength={24} placeholder="Tag name, then Enter" aria-label="New tag name"
              onChange={(e) => setDraft(e.target.value)} onBlur={add}
              onKeyDown={(e) => {
                // Keep Enter and Escape from saving or closing the whole form.
                if (e.key === 'Enter' && !e.nativeEvent.isComposing) { e.preventDefault(); e.stopPropagation(); add(); }
                if (e.key === 'Escape') { e.stopPropagation(); setDraft(null); }
              }} />}
      </div>
    </div>
  );
}

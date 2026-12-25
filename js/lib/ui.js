// Small helpers every station can use. Text is always set as text, never as HTML.
import { GLOSSARY } from './glossary.js';

export function h(tag, attrs = {}, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'text') el.textContent = v;
    else if (k === 'style') el.style.cssText = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const c of children.flat(3)) if (c != null && c !== false) el.append(c);
  return el;
}
// "**bold** and [[term]] or [[term|shown words]]" becomes elements. Terms open a plain explanation. "GPT-2" never breaks over two lines.
export function rich(text) {
  return text.replaceAll('GPT-2', 'GPT-\u20602').split(/(\*\*[^*]+\*\*|\[\[[^\]]+\]\][.,!?]?)/g).filter(Boolean).map((p) => {
    if (p.startsWith('**')) return h('b', { text: p.slice(2, -2) });
    if (!p.startsWith('[[')) return p;
    const [, key, shown, end] = p.match(/^\[\[([^|\]]+)\|?([^\]]*)\]\](.?)$/), t = term(key.toLowerCase(), shown || key);
    return end ? h('span', { style: 'white-space:nowrap' }, t, end) : t;      // a full stop never starts a line
  });
}
export function term(key, shown) {
  if (!GLOSSARY[key]) throw new Error(`no glossary entry: ${key}`);
  return h('button', { type: 'button', class: 'term', 'data-term': key, 'aria-label': `${shown || GLOSSARY[key][0]}: what does it mean?`, text: shown || GLOSSARY[key][0] });
}
export const P = (text, cls) => ticks(h('p', { class: cls }, rich(text)));
// turns `this` into code, everywhere inside el
export const ticks = (el, cls = '') => { for (const t of [...el.childNodes]) { if (t.nodeType !== 3) { ticks(t, cls); continue; } if (!t.data.includes('`')) continue; const f = document.createDocumentFragment(); t.data.split(/`([^`]+)`/).forEach((x, i) => { if (x) f.append(i % 2 ? h('code', { class: cls, text: x }) : x); }); t.replaceWith(f); } return el; };
export const btn = (text, onclick, cls = '') => h('button', { type: 'button', class: `btn ${cls}`, text, onclick });
export const block = (title, lead, ...kids) => h('section', { class: 'block' }, h('h2', { text: title }), lead && P(lead), ...kids);
export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const shuffle = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
export const percent = (v) => (v >= 0.1 ? `${v.toFixed(1)}%` : v >= 0.01 ? `${v.toFixed(2)}%` : 'under 0.01%');

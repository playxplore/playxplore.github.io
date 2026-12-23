// Real programs and what they really printed (data/kitchen.json, made by tools/kitchen_runs.py). Python or TypeScript: the choice counts for the whole course.
import { h, btn, calm } from '../lib/ui.js';
import { play } from '../lib/sound.js';

const KEY = 'edulater-kitchen-language', LANGS = [['py', 'Python'], ['ts', 'TypeScript']], follow = new Set();
let lang = 'py'; try { if (localStorage.getItem(KEY) === 'ts') lang = 'ts'; } catch { /* private window */ }
// calls f whenever the visitor changes the language, as long as el is on the page
export const onLanguage = (el, f) => { const g = () => { if (el.isConnected) f(); else follow.delete(g); }; follow.add(g); };
export const tabs = () => { const all = LANGS.map(([l, name]) => h('button', { type: 'button', class: 'kn-tab', text: name, onclick: () => choose(l) })), box = h('div', { class: 'kn-tabs', role: 'group', 'aria-label': 'Language' }, all), show = () => all.forEach((t, i) => t.setAttribute('aria-pressed', String(LANGS[i][0] === lang))); show(); onLanguage(box, show); return box; };
const choose = (l) => { lang = l; try { localStorage.setItem(KEY, l); } catch { /* ignore */ } for (const f of [...follow]) f(); };
export const language = () => lang;

const WORDS = { py: /^(import|from|def|async|await|for|in|with|try|except|finally|raise|return|if|else|elif|while|as|class|pass|not|and|or|None|True|False|is|break|continue|lambda)$/, ts: /^(import|from|const|let|function|async|await|for|of|in|try|catch|finally|throw|return|if|else|while|new|class|type|interface|export|null|undefined|true|false|using|break|continue|extends)$/ };
// colours for a line of code. Everything is set as text
const paint = (line, l) => (line.match(/#.*$|\/\/.*$|f?"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|[A-Za-z_]\w*|\d[\d_.]*|\s+|./g) || []).map((x) => { const c = (l === 'py' ? /^#/ : /^\/\//).test(x) ? 'c' : /^(f?"|'|`)/.test(x) ? 's' : WORDS[l].test(x) ? (x === 'await' ? 'k a' : 'k') : /^\d/.test(x) ? 'n' : null; return c ? h('span', { class: c, text: x }) : x === '(' ? [x, h('wbr')] : x; });
export const code = (text, l = lang, mark) => h('pre', { class: 'kn-code no-voice', tabindex: 0, 'aria-label': `${l === 'py' ? 'Python' : 'TypeScript'} code` }, h('code', {}, text.split('\n').map((line) => h('span', { class: mark?.test(line) ? 'ln on' : 'ln' }, line ? paint(line, l) : ' '))));

// programs side by side, and a race between them with the real times. list: [[title, name of the files, which lines matter], …]
export function race(data, list) {
  const place = h('div', { class: 'kn-race' }), note = h('p', { class: 'small', role: 'status' }); let run = 0;
  const label = list.length > 1 ? (list.length > 2 ? 'Run all' : 'Run both') : 'Run it', go = btn(label, () => start(), 'go'), sides = [];
  const draw = () => {
    run++; sides.length = 0; go.disabled = false; go.textContent = label;
    place.replaceChildren(...list.map(([title, file, mark]) => { const r = data.runs[`${file}.${lang}`], out = h('pre', { class: 'kn-out no-voice' }, h('span', { class: 'dim', text: `$ ${lang === 'py' ? 'python' : 'node'} ${file}.${lang}` })), clock = h('b', { class: 'kn-clock', text: '0.0 s' }); sides.push({ r, out, clock }); return h('figure', {}, h('figcaption', {}, h('b', { text: title }), clock), code(r.code, lang, mark), out); }));
    note.textContent = `We ran ${list.length > 1 ? 'these programs' : 'this program'} for real, with ${lang === 'py' ? `Python ${data.with.python}` : `Node ${data.with.node}`}. You see what ${list.length > 1 ? 'they' : 'it'} printed, at the real speed.`;
  };
  const start = () => {
    draw(); const mine = ++run, t0 = performance.now(), quick = calm(); go.disabled = true; go.textContent = 'Running …'; play('good');
    const frame = () => { if (mine !== run || !place.isConnected) return; const t = quick ? 1e9 : (performance.now() - t0) / 1000; let open = false; for (const s of sides) { const end = s.r.out.at(-1)[0]; s.n ||= 0; while (s.n < s.r.out.length && s.r.out[s.n][0] <= t) s.out.append(h('span', { class: s.n === s.r.out.length - 1 ? 'end' : null, text: `${s.r.out[s.n][2] ? '' : '\n'}${s.r.out[s.n++][1]}` })); s.clock.textContent = `${Math.min(t, end).toFixed(1)} s`; s.clock.classList.toggle('done', t >= end); if (t < end) open = true; } if (open) return requestAnimationFrame(frame); go.disabled = false; go.textContent = `${label} again`; play('good'); }; requestAnimationFrame(frame);
  };
  const again = () => { if (box.isConnected) draw(); else follow.delete(again); }; const box = h('div', { class: 'kn-run' }, h('div', { class: 'kn-bar-top' }, tabs(), go), place, note); draw(); follow.add(again); return box;
}

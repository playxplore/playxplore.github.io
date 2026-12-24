// How APIs and MCP work, level 7: every app to every tool, or one agreed way for all. The tracks are drawn by yard.js.
import '../words.js';
import { h, P, block } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { pic, at, text, note, arrow, station, picks, flow, words, sheet, opening, chips, cinema } from '../kit.js';
import { vista, field } from '../scene.js';
import { mast } from '../aitool/page.js';
import { yard, all, APPS, TOOLS } from './yard.js';
import { connect } from './connect.js';

const web = (n, m, hub) => { const y = (i, k) => 22 + 126 * (k === 1 ? 0.5 : i / (k - 1)), dot = (x, yy, c) => `<rect x="${x - 15}" y="${yy - 11}" width="30" height="22" rx="3" fill="${c}" stroke="#16130d" stroke-width="3"/>`, L = (x0, y0, x1, y1) => `<path stroke="#1d2b3f" stroke-width="5" fill="none" d="M${x0} ${y0}C${(x0 + x1) / 2} ${y0} ${(x0 + x1) / 2} ${y1} ${x1} ${y1}"/>`, A = [...Array(n).keys()], B = [...Array(m).keys()];
  return (hub ? A.map((i) => L(50, y(i, n), 160, 85)).join('') + B.map((j) => L(160, 85, 270, y(j, m))).join('') : A.map((i) => B.map((j) => L(50, y(i, n), 270, y(j, m))).join('')).join('')) + A.map((i) => dot(50, y(i, n), '#f5c431')).join('') + B.map((j) => dot(270, y(j, m), '#b03a2b')).join('') + (hub ? `<circle cx="160" cy="85" r="27" fill="#fffaf0" stroke="#16130d" stroke-width="4"/>${text(160, 90, 'MCP')}` : ''); };

export async function build(root) {
  root.append(top(), sheet(
    cinema('standard', 'Why MCP?', 32),
    words('mcp', 'standard', 'tool'),
    block('One plug for everything', 'Every company builds its [[tool|tools]] a little differently. So every AI app has to learn every tool one by one. [[mcp|MCP]] is an agreement on how an AI app asks for tools, and how it uses them. Whoever keeps to it fits together with all the others.', h('div', { class: 'rw-three' }, picks([
      ['A new app', 'It learns MCP once. Then it can use every tool that speaks MCP, also those made next year.', pic('One app, and all tools', web(1, 4, true))], ['A new tool', 'Somebody builds it once. Then it works in every app that speaks MCP.', pic('One tool, and all apps', web(4, 1, true))], ['A tool changes', 'Its maker changes it in one place. The apps ask again what it can do, and carry on.', pic('One place in the middle', web(3, 3, true))],
    ]))),
    h('div', { class: 'block' }, connect()),
    block('The API is still there', 'MCP doesn’t replace APIs. Behind most MCP tools there’s a normal API, like the one of the railway. MCP is the part that an AI app can understand without anybody writing extra code for it.', flow('From the AI app to the railway', [
      ['The AI app speaks MCP …', pic('An AI app', at(90, 94, mast) + arrow(140, 94, 80) + note(236, 56, 'MCP', 74))], ['… with a small program, the MCP server …', pic('A small program in the middle', note(66, 56, 'MCP', 74) + '<rect x="112" y="66" width="96" height="64" rx="5" fill="#f5c431" stroke="#16130d" stroke-width="4"/><path stroke="#16130d" stroke-width="5" d="M126 84h44M126 98h66M126 112h34"/>' + note(254, 56, 'API', 74) + arrow(36, 98, 64) + arrow(220, 98, 64))], ['… and that one calls the API.', pic('The railway’s program', note(66, 56, 'API', 74) + arrow(44, 98, 90) + at(230, 92, station))],
    ])),
    block('Three quick questions', null, questions('standard', [
      { q: '4 apps and 5 tools, each connected to each. How many connections?', a: 2, pic: pic('Every app with every tool', web(4, 5, false)), o: ['5', '9', '20'], why: '4 times 5. Every new app brings 5 more, and every new tool 4 more.' },
      { q: 'And with one standard: how many parts have to be built?', a: 1, pic: pic('Everything through the middle', web(4, 5, true)), o: ['5', '9', '20'], why: '4 plus 5. Each app and each tool learns the standard once.' },
      { q: 'What is MCP?', a: 0, pic: pic('A sign: MCP', note(160, 84, 'MCP', 110)), o: ['An agreement on how AI apps and tools talk', 'A clever AI', 'A shop for tools'], why: 'It’s a description of messages: who asks what, and how the answer looks. Everybody can read it and build with it.' },
    ])),
    P('Real life isn’t this tidy: apps don’t support every part of MCP, and tools still have mistakes. But the sum holds: many times many becomes many plus many.', 'source')));
}

/* the yard: how many tracks do you need? */
function top() {
  const s = { apps: 3, tools: 4, hub: false }, y = yard(), big = h('b', { class: 'rw-bignum' }), says = h('p', { class: 'rw-sum' }), more = P('', 'rw-more');
  const scene = vista((c) => field(c, () => c.deck - 2), { sky: 'morning', cls: 'yard', deckAt: [112, 80], peak: [0.6, 0.32], after: () => y.draw() }); scene.place.append(y.el);
  const step = (name, key, max) => { const n = h('b', { text: String(s[key]) }), b = (d, t) => h('button', { type: 'button', class: 'rw-step', 'aria-label': `${d > 0 ? 'One more' : 'One less'}: ${name}`, text: t, onclick: () => { s[key] = Math.max(1, Math.min(max, s[key] + d)); n.textContent = String(s[key]); show(); } }); return h('div', { class: 'rw-stepper', role: 'group', 'aria-label': name }, h('span', { text: name }), b(-1, '−'), n, b(1, '+')); };
  const show = () => { const { apps, tools, hub } = s, n = hub ? apps + tools : apps * tools; big.textContent = String(n); says.textContent = hub ? `parts: each app and each tool learns the standard once (${apps} + ${tools})` : `connections, each one built by hand (${apps} × ${tools})`; more.textContent = hub ? `Without the standard you’d need ${apps * tools}.` : 'Now press “One standard”.'; y.draw({ ...s, lines: all(apps, tools, hub) }); };
  const tabs = chips('How are they connected?', ['Each to each', 'One standard'], 0, (i) => { s.hub = !!i; show(); }); show();
  return opening({ title: 'Why MCP?', lede: 'Three AI apps want to use four tools. Every track here is a piece of work for somebody. How many do you need?', scene, desk: [tabs, h('div', { class: 'rw-steppers' }, step('AI apps', 'apps', APPS.length), step('Tools', 'tools', TOOLS.length)), h('div', { class: 'rw-count-up', role: 'status' }, big, says), more] });
}

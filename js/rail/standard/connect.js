// The game of level 7: connect everything by hand, then with the standard. Then count what a change costs, and clear up what MCP is not.
import { h, P, btn } from '../../lib/ui.js';
import { game } from '../../lib/game.js';
import { frame } from '../kit.js';
import { yard, all, APPS, TOOLS } from './yard.js';

const A = 3, T = 4;
// [question, answers, which one is right, why, what the yard shows]
const SUMS = [
  ['Each to each. A fourth app arrives. How many new connections?', ['1', '4', '12'], 1, 'The new app has to learn each of the 4 tools.', { apps: 4, tools: 4, hub: false }],
  ['With the standard. A fourth app arrives. How many new parts?', ['1', '4', '8'], 0, 'It learns MCP once, and has all 4 tools.', { apps: 4, tools: 4, hub: true }],
  ['Each to each. The train tool now wants to be asked differently. Who has to change something?', ['Only the train tool', 'All three apps', 'Nobody'], 1, 'Every app has its own connection to it, and now all three are broken.', { apps: 3, tools: 4, hub: false }],
  ['With the standard: 5 apps and 6 tools. How many parts in all?', ['11', '30', '6'], 0, '5 + 6. Each to each it would be 30.', { apps: 5, tools: 6, hub: true }],
];
const MYTHS = [
  ['A tool built for MCP works in every app that speaks MCP.', 1, 'That’s the whole idea. (An app may still ask you first, or not support every part.)'], ['MCP replaces APIs.', 0, 'Behind most MCP tools there’s still an API doing the work.'],
  ['MCP makes the AI cleverer.', 0, 'It’s the same AI. It can only reach more things now.'], ['If it speaks MCP, I can trust it.', 0, 'MCP says how they talk, and not if the tool is honest. Level 12 is about that.'],
];
export const connect = () => game({
  id: 'standard-connect', title: 'Lay the tracks', how: 'Connect three apps with four tools, first by hand and then with the standard. After that, things change.',
  start(g) {
    const f = frame(g, 3); one();
    function one() {
      f.part(1, 'Every app wants every tool. Tap an app, then a tool.'); const lines = []; let on = null, helped = false; const said = h('div', { class: 'rw-said', role: 'status' });
      const y = yard({ ground: true, tap: (side, i) => { if (lines.length === A * T) return; if (side === 'a') { on = i; show(); return f.say(`${APPS[i]}: and now a tool.`); } if (on === null) return f.say('First tap an app on the left.'); if (lines.some(([a, b]) => a === on && b === i)) return f.say('These two are connected already.'); lines.push([on, i]); f.say(`${APPS[on]} can use ${TOOLS[i]} now, and only ${TOOLS[i]}. Next one.`); if (T === lines.filter(([a]) => a === on).length) on = null; show(); } });
      const show = () => { f.tell(`${lines.length} of ${A * T} tracks`); y.draw({ apps: A, tools: T, hub: false, lines, on: on === null ? '' : `a${on}` }); if (lines.length === A * T) done(); else if (lines.length > 3 && !helped) { helped = true; f.row(btn(`Lay the other ${A * T - lines.length} for me`, () => { for (const l of all(A, T, false)) if (!lines.some(([a, b]) => a === l[0] && b === l[1])) lines.push(l); on = null; show(); })); } };
      const done = () => { f.win('12 tracks. Every one is a separate piece of code that somebody has to look after.'); f.next('Now with the standard', two); };
      f.fresh(); f.show(y.el, said); requestAnimationFrame(show); show();
    }
    function two() {
      f.say('Now there’s an agreed way in the middle. Tap every app and every tool once.'); f.row(); const lines = []; const y = yard({ ground: true, tap: (side, i) => { const kind = side === 'a' ? 'app' : 'tool'; if (lines.some(([a, b]) => a === kind && b === i)) return; lines.push([kind, i]); f.say(side === 'a' ? `${APPS[i]} speaks MCP now.` : `${TOOLS[i]} speaks MCP now: every app that does so too can use it.`); show(); } });
      const show = () => { f.tell(`${lines.length} of ${A + T} parts`); y.draw({ apps: A, tools: T, hub: true, lines }); if (lines.length === A + T) { f.fresh(); f.win('7 parts instead of 12 tracks, and everybody reaches everything.'); f.next('On to part 2', () => sums(0)); } }; f.show(y.el); requestAnimationFrame(show); show();
    }
    function sums(i) {
      const [q, opts, good, why, s] = SUMS[i]; if (!i) f.part(2, q); else f.say(q); f.tell(`Change ${i + 1} of ${SUMS.length}`); f.row(); const said = h('div', { class: 'rw-said', role: 'status' }), y = yard({ ground: true }); y.el.classList.add('low');
      f.show(f.ask(opts.map((t, j) => [t, j === good]), (ok) => { said.replaceChildren(P(`**${ok ? 'Right.' : 'Not quite.'}** ${why}`), y.el); y.draw({ ...s, lines: all(s.apps, s.tools, s.hub) }); f.next(i + 1 < SUMS.length ? 'Next change' : 'On to part 3', () => (i + 1 < SUMS.length ? sums(i + 1) : myths(0))); }, 'three'), said);
    }
    function myths(i) {
      const [t, yes, why] = MYTHS[i]; if (!i) f.part(3, 'People say many things about MCP. Is this true?'); f.tell(`Sentence ${i + 1} of ${MYTHS.length}`); f.row(); const said = h('div', { class: 'rw-said', role: 'status' });
      f.show(h('p', { class: 'rw-wish' }, h('small', { text: 'Somebody says' }), h('b', { text: t })), f.ask([['True', !!yes], ['Not true', !yes]], (ok) => { said.replaceChildren(P(`**${ok ? 'Right.' : yes ? 'It is true.' : 'It isn’t true.'}** ${why}`)); f.next(i + 1 < MYTHS.length ? 'Next sentence' : 'See your result', () => (i + 1 < MYTHS.length ? myths(i + 1) : end())); }, 'half'), said);
    }
    const end = () => f.end(10, 'Everything is connected', 'The trains are running', 'Without a standard, M apps and N tools need M times N connections. With MCP, it’s M plus N. That’s why a shared standard is worth it.');
  },
});

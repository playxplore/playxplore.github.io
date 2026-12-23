// The game of level 8: who is it, where does it run, and which servers does one job really need?
import { h, P, btn } from '../../lib/ui.js';
import { game } from '../../lib/game.js';
import { frame } from '../kit.js';

const WHO = ['Host', 'Client', 'Server'], CARDS = [
  ['The chat app you’re typing in', 0, 'The app with the AI in it is the host.'], ['A small program that can look up trains', 2, 'It offers a tool, so it’s a server.'], ['The part of the app that only talks to the calendar', 1, 'One client for one server.'], ['It asks you before a message goes out', 0, 'Permission is the job of the host.'], ['It sees one call, and never your conversation', 2, 'A server only gets what it needs for its job.'], ['The app has four of these, because it’s connected to four servers', 1, 'Always one for each server.'],
];
const WHERE = [['Read the notes on your laptop', 0, 'The files are here, so the server runs here too.'], ['Tell thousands of people when trains leave', 1, 'One server far away for everybody. Nobody has to install it.'], ['Try out a server you wrote five minutes ago', 0, 'Start it on your own computer and test it in peace.'], ['The calendar of a whole company', 1, 'Everybody needs the same one, so it runs in one place.']];
const JOBS = [['Tell Mira how late her train is.', [1, 1, 0, 0], 'One to look it up, one to write to Mira.'], ['Which of my notes is about Norrholm?', [0, 0, 1, 0], 'It’s only about your files.'], ['Will it rain when I arrive in Norrholm with the 21:40?', [1, 0, 0, 1], 'The train tells you when, the weather tells you if.']], SERVERS = ['Trains', 'Messages', 'Files', 'Weather'];
export const setup = () => game({
  id: 'roles-setup', title: 'Set up the app', how: 'First find out who is who. Then decide where a server should run, and connect only what a job really needs.',
  start(g) {
    const f = frame(g, 3), card = (small, t) => h('p', { class: 'rw-wish' }, h('small', { text: small }), h('b', { text: t })), says = () => h('div', { class: 'rw-said', role: 'status' }); one(0);
    function one(i) { const [t, good, why] = CARDS[i], said = says(); if (!i) f.part(1, 'Host, client or server: who is this?'); f.tell(`Card ${i + 1} of ${CARDS.length}`); f.row(); f.show(card('Who is it?', t), f.ask(WHO.map((x, j) => [x, j === good]), (ok) => { said.replaceChildren(P(`**${ok ? 'Right.' : `No, that’s the ${WHO[good].toLowerCase()}.`}** ${why}`)); f.next(i + 1 < CARDS.length ? 'Next card' : 'On to part 2', () => (i + 1 < CARDS.length ? one(i + 1) : two(0))); }, 'three'), said); }
    function two(i) { const [t, good, why] = WHERE[i], said = says(); if (!i) f.part(2, 'Where should this server run?'); f.tell(`Server ${i + 1} of ${WHERE.length}`); f.row(); f.show(card('Its job', t), f.ask(['On my own computer (stdio)', 'Far away (Streamable HTTP)'].map((x, j) => [x, j === good]), (ok) => { said.replaceChildren(P(`**${ok ? 'Right.' : 'Better not.'}** ${why}`)); f.next(i + 1 < WHERE.length ? 'Next server' : 'On to part 3', () => (i + 1 < WHERE.length ? two(i + 1) : three(0))); }, 'half'), said); }
    function three(i) {
      const [t, need, why] = JOBS[i], on = [0, 0, 0, 0], said = says(); let done = false; if (!i) f.part(3, 'Which servers does the app need for this job? Connect these, and no others.'); f.tell(`Job ${i + 1} of ${JOBS.length}`); f.row(); f.fresh();
      const sets = SERVERS.map((s, j) => h('button', { type: 'button', class: 'rw-switch', 'aria-pressed': 'false', onclick: () => { if (done) return; on[j] = 1 - on[j]; sets[j].setAttribute('aria-pressed', String(!!on[j])); go.disabled = !on.some(Boolean); } }, h('i'), s));
      const go = btn('Connect', () => { const short = need.findIndex((n, j) => n && !on[j]), extra = need.findIndex((n, j) => !n && on[j]), sum = on.reduce((a, b) => a + b);
        if (short >= 0) { f.lose('The AI can’t do the job yet.'); said.replaceChildren(P(`**Something is missing.** Think about what it has to find out${i ? '' : ', and what it has to do'}.`)); } else if (extra >= 0) { f.lose('It works, but there’s one too many.'); said.replaceChildren(P(`**What does it need ${SERVERS[extra]} for?** Every server more can go wrong, and the AI has more to mix up.`)); }
        else { done = true; go.disabled = true; f.win(`Right. ${sum === 1 ? 'One server, so one client.' : 'Two servers, so two clients.'}`); said.replaceChildren(P(why)); f.next(i + 1 < JOBS.length ? 'Next job' : 'See your result', () => (i + 1 < JOBS.length ? three(i + 1) : end())); } }, 'go'); go.disabled = true;
      f.show(card('The job', t), h('div', { class: 'rw-two' }, h('div', {}, sets, h('div', { class: 'row' }, go)), said));
    }
    const end = () => f.end(13, 'Everybody in the right place', 'The app is set up', 'One host in charge, one client for each server, and each server knows only its own job. Connect what you need, and nothing more.');
  },
});

// Station 12: a practice interview. New questions every time, from easy to hard, each with a link to its lesson.
import '../../lib/words.js';
import { h, P } from '../../lib/ui.js';
import { guide } from '../../transformer/art.js';
import { interview } from '../../lib/interview.js';
import { STATIONS } from '../../stations.js';
import raunak from './raunak.js';
import ghanshyam from './ghanshyam.js';

const BANK = [...raunak, ...ghanshyam];
export function build(root) {
  const covered = STATIONS.filter((s) => BANK.some((q) => q.from === s.id)), missing = STATIONS.filter((s) => !covered.includes(s) && !['machine', 'interview'].includes(s.id));
  const art = h('div', { class: 'guide' }); art.innerHTML = guide;      // our own drawing
  root.append(h('section', { class: 'first-guess' }, h('div', { class: 'prompt' }, art, h('h1', { text: 'Your job interview' }), P('Imagine you’re applying to a team that builds language models. Eight questions, from easy to hard, and new ones each time. If one goes wrong, we show you which station to visit again.'))),
    h('div', { class: 'block' }, interview({ bank: BANK, stations: STATIONS, course: 'transformer', id: 'interview', boss: 'boss' })),
    P(`The questions cover: ${covered.map((s) => s.name).join(', ')}.${missing.length ? ` Still to come: ${missing.map((s) => s.name).join(', ')}.` : ''}`, 'source'));
}

// How AWS, Azure and Google Cloud work, the final boss, on its own page. Shut until the interview went perfectly (js/boss/gate.js). The game is in the boss/ folder.
import './words.js';
import { h, P } from '../lib/ui.js';
import { gate } from '../boss/gate.js';
import { opening, sheet, panel, real } from './kit.js';
export const ready = true;
const own = true; export { own as opening };      // this page has its own title
const DAYS = [['Day 1', 'an empty account'], ['Day 12', 'the plan is written as code'], ['Day 20', 'the first visitor'], ['Day 30, 12:00', 'the sale begins'], ['Day 30, 13:00', 'a zone fails']];
export function build(root) {
  const place = h('div', { hidden: true }), rooms = () => import('../cloud/boss/rooms.js');      // written this way so that tools/loads.py doesn't load the game early
  const boss = async () => { const { fight } = await rooms(); return { fight: async () => { fight(place); place.hidden = false; door.hidden = true; place.scrollIntoView({ block: 'start' }); } }; };
  const door = gate({ course: 'cloud', interview: 'cloudtalk', id: 'cloudtalk-boss', key: 'cloud-boss', img: 'film/cloud-boss.jpg', text: 'Put the bakery online in five steps. Then get it through the busiest day.', boss });
  root.append(opening({ title: 'The final boss', lede: 'A small bakery wants to sell its cakes on the internet. You get an empty account and 30 days. Then comes the sale, with five times as many customers as ever before.', side: panel('Your calendar', '', h('ol', { class: 'cl-tips' }, DAYS.map(([a, b]) => h('li', {}, h('b', { text: a }), P(b))))) }),
    sheet(h('div', { class: 'block' }, door, place), real('The bakery is made up. The busiest day is really computed, in steps of 5 minutes: 20 requests a second for each server, 10 cents an hour for a server and 50 for a database. These are example values.')));
}

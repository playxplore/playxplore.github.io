// How AWS, Azure and Google Cloud work, level 1: renting computers, what you can rent, buying or renting, and the five signs of a cloud
import '../words.js';
import { questions } from '../../lib/questions.js';
import { game } from '../../lib/game.js';
import { play } from '../../lib/sound.js';
import { h, P, btn, calm, CLOUDS, cloud, onCloud, opening, sheet, words, cinema, block, terminal, clouds, frame, real, pic, at, text, drawn, server, database, bucket, lambda, network, house, person, arrow } from '../kit.js';
import { SHOP, VIDEO, H, DAYS, SERVES, RENT, OWN, needed, lostAt, buy, mix, cheapest } from './shop.js';

/* ---------- the first computer: rent it, look at the bill, give it back ---------- */
const AMI = 'resolve:ssm:/aws/service/ami-amazon-linux-latest/al2023-ami-kernel-default-x86_64';
const LINES = {
  aws: (id) => [['Rent a computer', `aws ec2 run-instances --instance-type t3.micro --image-id ${AMI}`], ['Show what’s there', 'aws ec2 describe-instances'], ['Delete it', `aws ec2 terminate-instances --instance-ids ${id || 'i-…'}`]],
  azure: (id) => [['Rent a computer', 'az vm create --resource-group demo --name web --image Ubuntu2204 --size Standard_B1s --generate-ssh-keys'], ['Show what’s there', 'az vm list --output table'], ['Delete it', `az vm delete --resource-group demo --name ${id || 'web'} --yes`]],
  gcp: (id) => [['Rent a computer', 'gcloud compute instances create web --zone=us-central1-a --machine-type=e2-micro'], ['Show what’s there', 'gcloud compute instances list'], ['Delete it', `gcloud compute instances delete ${id || 'web'} --zone=us-central1-a --quiet`]],
};
const first = () => { let made = false; return terminal({
  ideas: (c, api) => LINES[c](api.alive().at(-1)?.[c === 'aws' ? 'id' : 'name']),
  start: (api) => { made = false; api.say(`This is a real command of ${CLOUDS[cloud()].name}. Press **Run**, and you rent your first computer. One second here is ten minutes.`); },
  after: (r, api) => {
    if (r.bad) return api.say('That didn’t work. Read what the terminal says, or tap one of the commands above.');
    if (r.done === 'create') { made = true; const [, , del] = LINES[cloud()](r.vm[cloud() === 'aws' ? 'id' : 'name']); api.put(del[1]); return api.say('It runs, and the bill has started. It’s only about one cent an hour, but it goes on day and night until you delete the computer. The command for that is ready: press **Run** again.'); }
    if (r.done === 'list') return api.say(api.cloud.alive().length ? 'That’s everything you have at the moment. In a real account, this is a good question to ask every evening.' : 'Nothing is running at the moment.');
    if (r.done === 'delete') return api.say(made && !api.cloud.alive().length ? '**The bill has stopped.** You got a computer, used it, and gave it back. That’s the whole idea of the cloud: **on demand**, and **pay as you go**.' : 'Deleted. The bill for this one has stopped.');
  },
}); };

/* ---------- what you can rent ---------- */
const THINGS = [
  ['Virtual machine', () => at(0, 6, server()), 'A whole computer with its own operating system. You can install what you want on it.', ['Amazon EC2', 'Azure Virtual Machines', 'Compute Engine']],
  ['Object storage', () => at(0, 0, bucket()), 'A place for files of any kind: photos, backups, videos. It’s never full, and you pay for each gigabyte.', ['Amazon S3', 'Azure Blob Storage', 'Cloud Storage']],
  ['Managed database', () => at(0, 0, database()), 'A database that’s already installed. The provider makes backups and installs updates.', ['Amazon RDS', 'Azure SQL Database', 'Cloud SQL']],
  ['Function', () => at(0, 14, lambda()), 'A small piece of code. It runs when something happens, and costs nothing while nobody needs it.', ['AWS Lambda', 'Azure Functions', 'Cloud Run functions']],
  ['Virtual network', () => at(0, 6, network(), 0.82), 'Your own private network inside the cloud. It decides which of your machines can talk to each other.', ['Amazon VPC', 'Azure Virtual Network', 'Virtual Private Cloud (VPC)']],
];
function shelf() {
  const out = h('div', { class: 'cl-what', 'aria-live': 'polite' }), all = THINGS.map(([name, art], i) => { const b = h('button', { type: 'button', class: 'cl-thing', onclick: () => { play('tap'); show(i); } }, drawn('', `<svg viewBox="-70 -64 140 140" aria-hidden="true">${art()}</svg>`), h('span', { text: name })); return b; }); let on = 0;
  const show = (i) => { on = i; const [name, , what, names] = THINGS[i]; all.forEach((b, j) => b.setAttribute('aria-pressed', String(i === j))); out.replaceChildren(h('h3', { text: name }), P(what), h('dl', { class: 'cl-names' }, Object.entries(CLOUDS).map(([id, c], j) => h('div', { class: id === cloud() ? 'on' : '' }, h('dt', { text: c.name }), h('dd', { text: names[j] }))))); };
  show(0); return onCloud(h('div', { class: 'cl-shelf' }, clouds(), h('div', { class: 'cl-things no-voice', role: 'group', 'aria-label': 'What you can rent' }, all), out), () => show(on));
}

/* ---------- is it a cloud? The five signs from the definition of NIST ---------- */
const SIGNS = [['On-demand self-service', 'You get it yourself, at any time, without asking a person.'], ['Broad network access', 'You reach it over the network, from any kind of device.'], ['Resource pooling', 'Many customers or teams share the same big pool of machines.'], ['Rapid elasticity', 'It grows and shrinks quickly, as much as you need.'], ['Measured service', 'What you use is measured, and you can see it.']];
const OFFERS = [
  ['A virtual machine at AWS, Azure or Google Cloud', [1, 1, 1, 1, 1], 'All five are there. That’s cloud computing.'],
  ['A server at a hosting company, ordered by phone, for one year', [0, 1, 0, 0, 0], 'It’s rented, and you reach it over the internet. But you wait for a person, the machine is yours alone, and you pay the same every month. Renting alone doesn’t make a cloud.'],
  ['One server in the basement of your company', [0, 1, 0, 0, 0], 'You can log in over the network, and that’s all. If you need a second one, somebody has to buy it.'],
  ['The data center of a big company, where every team starts machines by itself', [1, 1, 1, 1, 1], 'All five are there, too, but only for this one company. That’s called a private cloud.'],
];
function signs() {
  const say = h('p', { class: 'cl-tell', role: 'status' }), list = h('ol', { class: 'cl-signs' }, SIGNS.map(([a, b]) => h('li', {}, h('i', { 'aria-hidden': 'true' }), h('div', {}, h('b', { text: a }), h('span', { text: b })), h('em', {})))), press = OFFERS.map(([t], i) => h('button', { type: 'button', class: 'cl-idea', text: t, onclick: () => { play('tap'); show(i); } }));
  const show = (i) => { const [, has, why] = OFFERS[i]; press.forEach((b, j) => b.setAttribute('aria-pressed', String(i === j))); [...list.children].forEach((li, j) => { li.className = has[j] ? 'yes' : 'no'; li.lastChild.textContent = has[j] ? 'Yes' : 'No'; }); say.textContent = why; };
  show(0); return h('div', { class: 'cl-check' }, h('div', { class: 'cl-ideas tall no-voice', role: 'group', 'aria-label': 'What do you want to check?' }, press), h('div', {}, list, say));
}

const table = (heads, rows) => h('div', { class: 'cl-table' }, h('table', {}, h('thead', {}, h('tr', {}, heads.map((t) => h('th', { scope: 'col', text: t })))), h('tbody', {}, rows.map(([a, ...r]) => h('tr', {}, h('th', { scope: 'row', text: a }), r.map((t, i) => h('td', { 'data-n': heads[i + 1] }, h('span', { text: t }))))))));
const cards = (...all) => h('div', { class: 'cl-cards' }, all.map(([name, t, art]) => h('article', {}, drawn('', art), h('div', {}, h('h3', { text: name }), P(t)))));

export async function build(root) {
  root.append(opening({ title: 'What is the cloud?', lede: 'You need a computer that runs day and night. You could buy one. Or you rent one this minute, and give it back when you’re done.', side: first() }), sheet(
    words('provider', 'data center', 'on demand', 'pay as you go', 'elasticity', 'capex'),
    cinema('whatcloud', 'What is the cloud?', 39),
    block('What you can rent', 'The cloud isn’t in the sky. It’s real buildings full of computers, called **data centers**. AWS, Azure and Google Cloud each rent out hundreds of services. Nearly every app uses some of these five. The names are different, the idea is the same.', shelf()),
    block('Buying or renting', 'With your own servers, you pay first and hope that you guessed right. In the cloud, you pay afterwards for what you used.', table(['', 'Your own servers', 'The cloud'], [
      ['When you pay', 'Before you start. That’s called capital expenditure (CapEx)', 'While you use it. That’s called operational expenditure (OpEx)'],
      ['Until it runs', 'Often weeks: order, deliver, set up', 'Usually a few minutes or less'],
      ['More visitors', 'You buy more servers, and keep them afterwards', 'You add capacity, and remove it again: elasticity'],
      ['A disk breaks', 'Somebody from your team has to replace it', 'The provider replaces it'],
      ['Always the same high load', 'Can be the cheaper way', 'Cheaper with a commitment for one or three years'],
      ['The danger', 'Too many servers, or too few', 'A bill that grows because somebody forgot something'],
    ])),
    block('Five signs of a cloud', 'Not everything on the internet is a cloud. NIST, the American institute for standards, wrote down five signs in 2011, and people still use them. Choose an offer, and see which signs it has.', signs()),
    block('Public, private or hybrid?', 'Who may use the cloud? That’s the **deployment model**. When people just say “the cloud”, they mean the first one.', cards(
      ['Public cloud', 'Open to everybody, and run by a provider: AWS, Azure, Google Cloud. This course is about it.', pic('Three people use the same data center', at(214, 82, house('#8a93a8')) + [[44, 48, '#c8541f'], [44, 128, '#1f7a68'], [100, 88, '#e0912a']].map(([x, y, c]) => at(x, y, person(c), 0.95)).join('') + arrow(66, 50, 142, 72) + arrow(66, 122, 142, 104) + arrow(122, 86, 142, 87))],
      ['Private cloud', 'Works the same way, but for one organization only. A bank may want that for its data.', pic('A data center behind a fence, with one person inside', at(204, 80, house('#5f6f94')) + at(66, 92, person('#1f7a68'), 1.1) + '<path fill="none" stroke="#17203a" stroke-width="3" d="M22 146H298M22 134H298"/>' + Array.from({ length: 15 }, (_, i) => `<path fill="#17203a" d="M${22 + i * 19.5} 152v-26l3 -5 3 5v26z"/>`).join(''))],
      ['Hybrid cloud', 'Both together, and connected. The customer data stays at home, the web shop runs in the public cloud.', pic('Two data centers with a connection between them', at(82, 104, house('#5f6f94'), 0.82) + at(236, 78, house('#8a93a8'), 0.82) + '<path fill="none" stroke="#e8641b" stroke-width="5" stroke-dasharray="10 7" d="M116 58C140 22 178 20 204 38"/>')],
    )),
    h('div', { class: 'block' }, week()),
    block('Three quick questions', null, questions('whatcloud', [
      { q: 'What do you pay for a rented computer that runs all night, while nobody uses it?', a: 2, pic: pic('A running server at night', '<path fill="#17203a" d="M0 0H320V180H0z"/>' + [[40, 30], [90, 58], [250, 26], [286, 70], [58, 92]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.500" fill="#f4efe6"/>`).join('') + '<path fill="#f0d9a8" d="M262 34a19 19 0 1 0 17 27a15 15 0 0 1 -17 -27z"/>' + at(156, 102, server(true, '#46659a'), 0.88)), o: ['Nothing, nobody uses it', 'Only the electricity', 'The normal price, because it’s running'], why: 'You pay as long as it runs, whether somebody uses it or not. That’s why you delete or stop what you don’t need.' },
      { q: 'A shop has ten times more visitors on two days a year. What helps most?', a: 0, pic: pic('Three small bars, then a very high one', [0, 1, 2, 3, 4, 5].map((i) => { const g = i === 4 ? 122 : 14 + (i % 2) * 5; return `<path fill="${i === 4 ? '#e8641b' : '#2f4b73'}" d="M${38 + i * 42} ${152 - g}h30v${g}h-30z"/>`; }).join('') + '<path stroke="#17203a" stroke-width="3" d="M24 153H300"/>'), o: ['Elasticity: more machines on these two days', 'A private cloud', 'Buying enough servers for these two days'], why: 'Rented machines come for two days and go again. Bought ones would do nothing for the rest of the year.' },
      { q: 'Which of these is a public cloud?', a: 1, pic: pic('A data center that three people use', at(204, 84, house('#8a93a8'), 1.1) + at(48, 60, person('#c8541f')) + at(48, 134, person('#1f7a68')) + at(100, 98, person('#e0912a'))), o: ['The server in the cellar of a school', 'Microsoft Azure', 'A bank’s data center, only for the bank'], why: 'Everybody can open an account at Azure and rent machines. The bank’s data center may be a private cloud.' },
    ])),
    real('The practice cloud is a simulation. Its commands are real, its answers are shortened, and it counts with $0.0104 an hour. That was the list price of a t3.micro (AWS, us-east-1) and a Standard_B1s (Azure, East US) with Linux on 26 December 2026. The shop, its visitors and the prices in the game are made up. The five signs are from “The NIST Definition of Cloud Computing” (SP 800-145).')));
}

/* ---------- the game: a week with a sale ---------- */
const TOP = 3300, X = (i) => (i * 840) / H, Y = (v) => 250 - (v / TOP) * 236, money = (v) => `$${Math.round(v).toLocaleString('en-US')}`, percent = (v) => (v > 0 && v < 0.01 ? 'less than 1%' : `${Math.round(v * 100)}%`);
// the picture of a week. set(servers, upto): how many servers there are in every hour, and up to which hour the week has passed
function chart(load, name) {
  const el = drawn('cl-week', `<svg viewBox="0 0 840 252" preserveAspectRatio="none" role="img" aria-label="${name}">${DAYS.map((_, i) => `<path d="M${X(i * 24)} 0V250" stroke="#17203a" stroke-opacity=".14" stroke-width="1.500" vector-effect="non-scaling-stroke"/>`).join('')}<path class="free"/><path class="served"/><path class="lost"/><path class="soon"/><path class="cap"/><path class="now"/></svg>`), $ = (c, d) => el.querySelector(`.${c}`).setAttribute('d', d); el.append(h('div', { class: 'days', 'aria-hidden': 'true' }, DAYS.map((d) => h('span', { text: d }))));
  $('soon', load.map((v, i) => `${i ? 'L' : 'M'}${X(i + 0.5).toFixed(1)} ${Y(v).toFixed(1)}`).join(''));
  el.set = (servers, upto) => {
    let a = '', b = '', c = '', d = ''; for (let i = 0; i < upto; i++) { const cap = Math.min(TOP, servers[i] * SERVES), v = load[i], x = X(i).toFixed(1), w = X(1).toFixed(2), y = (t) => Y(t).toFixed(1); if (cap > 0) a += `M${x} ${y(cap)}h${w}V250h-${w}z`; b += `M${x} ${y(Math.min(v, cap))}h${w}V250h-${w}z`; if (v > cap) c += `M${x} ${y(v)}h${w}V${y(cap)}h-${w}z`; d += `${i ? 'L' : 'M'}${x} ${y(cap)}h${w}`; }
    $('free', a); $('served', b); $('lost', c); $('cap', d); $('now', upto > 0 && upto < H ? `M${X(upto).toFixed(1)} 0V250` : '');
  }; return el;
}
const key = (free = true) => h('ul', { class: 'cl-key no-voice' }, [['soon', 'Visitors we expect'], ['served', 'Visitors served'], ['lost', 'Turned away'], free && ['free', 'Servers with nothing to do']].filter(Boolean).map(([c, t]) => h('li', {}, h('i', { class: c, 'aria-hidden': 'true' }), t)));
const facts = (...all) => h('dl', { class: 'cl-facts' }, all.map(([a, b, bad]) => h('div', { class: bad ? 'bad' : '' }, h('dt', { text: a }), h('dd', { text: b }))));
const slide = (name, { min = 0, max, value, unit = 'servers' }, change) => { const out = h('b', { text: String(value) }), input = h('input', { type: 'range', min, max, step: 1, value, 'aria-label': name, oninput: () => { out.textContent = input.value; change(+input.value); } }); return Object.assign(h('label', { class: 'cl-slide' }, h('span', {}, name), h('span', { class: 'n' }, out, ` ${unit}`), input), { input }); };

function week() {
  return game({ id: 'whatcloud-week', title: 'Buy or rent?', how: 'You run a small web shop. On Friday and Saturday there’s a sale, and ten times more visitors come. First you buy servers. Then you rent them and feel elasticity in your own hands. At the end, you look for the cheapest mix.', start(api) {
    const f = frame(api, 3); let bought = 0, rented = 0;
    /* part 1: the number of servers is fixed for the whole week */
    const one = () => {
      f.part(1, `**Buying.** One server can handle ${SERVES} visitors at the same time, and costs $${OWN} a week, busy or not. New ones take weeks to arrive, so you have to decide before the week begins. Nobody should be turned away.`);
      let n = 6, busy = false; const c = chart(SHOP, 'The visitors of one week, with a sale on Friday and Saturday'), out = h('div', { class: 'cl-out' }), s = slide('How many servers do you buy?', { min: 1, max: 34, value: n }, (v) => { n = v; c.set(Array(H).fill(n), 0); out.replaceChildren(facts(['Price for the week', money(n * OWN)])); }), press = btn('Open the shop', () => run(), 'go');
      const run = () => { if (busy) return; busy = true; press.disabled = s.input.disabled = true; const all = Array(H).fill(n), from = performance.now(), step = () => { if (!c.isConnected) return; const at = calm() ? H : Math.min(H, Math.round((performance.now() - from) / 22)); c.set(all, at); if (at < H) return requestAnimationFrame(step); done(); }; step(); };
      const done = () => { const r = buy(SHOP, n); busy = false; out.replaceChildren(facts(['You paid', money(r.cost)], ['Turned away', percent(r.lost), r.lost > 0], ['Your servers were busy', percent(r.used)])); if (r.lost > 0) { press.disabled = s.input.disabled = false; press.textContent = 'Try the week again'; return f.lose(`With ${n} servers, ${percent(r.lost)} of the visitors saw an error page, nearly all of them during the sale. Buy more, and try again.`); } bought = r.cost; f.win(`Nobody was turned away. But on average, your servers were only ${percent(r.used)} busy, and you paid for all of them, all week. That’s what buying for the busiest day means.`); f.next('Now rent them', two); };
      f.show(c, key(), s, h('div', { class: 'row' }, press), out); s.input.dispatchEvent(new Event('input'));
    };
    /* part 2: change the number while the week is running */
    const two = () => {
      f.part(2, `**Renting.** Now a server costs $${RENT.toFixed(2)} for every hour it runs, and it’s there within minutes. Add and remove servers while the week goes by. Turn away 5% of the visitors at most, and spend no more than $450.`);
      let n = 3, i = 0, on = false, last = 0, timer = 0, over = false; const used = Array(H).fill(0), c = chart(SHOP, 'The week, hour by hour'), num = h('b', {}), out = h('div', { class: 'cl-out no-voice' }), live = h('p', { class: 'cl-hide', role: 'status' });
      const set = (d) => { if (over) return; n = Math.max(0, Math.min(34, n + d)); num.textContent = String(n); play('tap'); note(); }, sums = () => { let cost = 0, lost = 0, all = 0; for (let k = 0; k < i; k++) { cost += used[k] * RENT; lost += lostAt(SHOP[k], used[k]); all += SHOP[k]; } return { cost, lost: all ? lost / all : 0 }; };
      const note = () => { const r = sums(), v = SHOP[Math.min(i, H - 1)]; out.replaceChildren(facts(['Now', i < H ? `${DAYS[Math.floor(i / 24)]} ${String(i % 24).padStart(2, '0')}:00` : 'Sunday night'], ['Visitors', String(v), i < H && v > n * SERVES], ['You paid', money(r.cost), r.cost > 450], ['Turned away', percent(r.lost), r.lost > 0.05])); };
      const hour = () => { used[i++] = n; c.set(used, i); note(); if (i % 24 === 0 && i < H) live.textContent = `${DAYS[i / 24]}. ${n} servers are running.`; if (i >= H) finish(); }, tick = () => { if (!c.isConnected || !on) return; const t = performance.now(); while (on && t - last > 210) { last += 210; hour(); } timer = requestAnimationFrame(tick); };
      const go = btn('Start the week', () => { on = !on; go.textContent = on ? 'Pause' : 'Go on'; one_.hidden = on; last = performance.now(); if (on) tick(); }, 'go'), one_ = btn('Only one hour', () => { if (!on && !over) hour(); }); one_.hidden = !calm();
      const pad = h('div', { class: 'cl-pad', role: 'group', 'aria-label': 'Rented servers' }, btn('−5', () => set(-5)), btn('−1', () => set(-1)), h('p', {}, num, h('span', { text: 'servers rented' })), btn('+1', () => set(1)), btn('+5', () => set(5)));
      ['Remove five servers', 'Remove one server', '', 'Add one server', 'Add five servers'].forEach((t, k) => t && pad.children[k].setAttribute('aria-label', t));
      const finish = () => { on = false; over = true; cancelAnimationFrame(timer); go.disabled = true; one_.hidden = true; const r = sums(); pad.querySelectorAll('button').forEach((b) => { b.disabled = true; }); if (r.lost > 0.05 || r.cost > 450) { f.lose(r.lost > 0.05 ? `${percent(r.lost)} of the visitors were turned away. The dotted line shows what’s coming, so add servers a little earlier.` : `You spent ${money(r.cost)}. Take servers away sooner when the visitors leave: every hour costs money.`); return f.next('Try the week again', two); } rented = r.cost; f.win(`You paid ${money(r.cost)} instead of ${money(bought)}. The capacity followed the visitors, and that’s **elasticity**. In a real cloud, a rule does this for you: it’s called autoscaling, and it has a level of its own.`); f.next('And the cheapest mix?', three); };
      const box = h('div', { class: 'cl-live' }, c, key(), pad, h('div', { class: 'row' }, go, one_), out, live); box.addEventListener('keydown', (e) => { const d = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: 5, PageDown: -5 }[e.key]; if (d) { e.preventDefault(); set(d); } });
      f.show(box); num.textContent = String(n); note(); c.set(used, 0);
    };
    /* part 3: some of your own, the rest rented */
    const three = () => {
      f.part(3, ''); const jobs = [[SHOP, 'the shop', 'The shop again. Some servers can be your own, and when they aren’t enough, you rent the rest by the hour. **Find the cheapest mix.**'], [VIDEO, 'the video company', 'Now a company that converts videos, day and night, always about 20 servers. **Find the cheapest mix for it.**']]; let k = 0;
      const round = () => {
        const [load, , say] = jobs[k], best = cheapest(load), low = mix(load, best).cost; f.say(say); f.clear(); let n = k ? 0 : 12; const c = chart(load, 'The visitors, and which part of them your own servers can handle'), bars = h('div', { class: 'cl-bars no-voice' }), press = btn('This is the cheapest', () => check(), 'go');
        const show = () => { const m = mix(load, n), w = (v) => `width:${((v / 1040) * 100).toFixed(1)}%`; c.set(Array(H).fill(n), H); bars.replaceChildren(h('div', { class: 'bar' }, h('i', { class: 'own', style: w(m.own) }), h('i', { class: 'rent', style: w(m.rent) })), h('p', {}, h('b', { text: money(m.cost) }), ` for the week: ${money(m.own)} for your own servers, ${money(m.rent)} for rented ones`)); };
        const s = slide('Servers of your own', { max: 30, value: n }, (v) => { n = v; show(); });
        const check = () => { const m = mix(load, n); if (m.cost > low * 1.02) return f.lose(m.cost > low * 1.3 ? 'There’s a much cheaper mix. Move the slider slowly, and watch the price.' : 'You’re close. Try the numbers next to it.'); press.disabled = s.input.disabled = true;
          if (!k) { f.win(`Right. ${n} of your own for the visitors who are always there, and rented ones for the rest: ${money(m.cost)}. Only renting would cost ${money(mix(load, 0).cost)}, only buying ${money(bought || buy(SHOP, 30).cost)}.`); f.next('The video company', () => { k = 1; round(); }); }
          else { f.win(`Right. This load never changes, so your own servers are busy all the time: ${money(m.cost)} instead of ${money(mix(load, 0).cost)}. The cloud isn’t always the cheaper way. With a commitment for one or three years, providers lower their price for such a load.`); f.next('See what you’ve learned', () => f.end('You know when renting is worth it', 'In the cloud, the capacity follows the load, and you pay for what you use: that’s elasticity and pay as you go. It’s worth most when the load changes a lot. If it’s high and always the same, your own servers or a long commitment can be cheaper.')); } };
        f.show(c, h('ul', { class: 'cl-key no-voice' }, [['served', 'Served by your own servers'], ['lost', 'Served by rented servers'], ['free', 'Your own servers with nothing to do']].map(([x, t]) => h('li', {}, h('i', { class: x, 'aria-hidden': 'true' }), t))), s, bars, h('div', { class: 'row' }, press)); c.classList.add('mixed'); show();
      }; round();
    };
    one();
  } });
}

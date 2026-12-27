// The game of level 1: collect examples that show the new job, find out how many are needed, and see what the model has lost
import { h, btn } from '../../lib/ui.js';
import { game } from '../../lib/game.js';
import { play } from '../../lib/sound.js';
import { ask } from '../model.js';
import { frame } from '../kit.js';
import { lab, bars, slider } from '../trial.js';

const mix = (l) => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const k = Math.floor(Math.random() * (i + 1)); [a[i], a[k]] = [a[k], a[i]]; } return a; };
const GOOD = [['my lamp is broken', 'broken : lamp'], ['hi the ring is too small', 'small : ring'], ['my clock is late', 'late : clock'], ['this vase is the wrong one', 'wrong : vase'], ['the bag is not for me', 'unwanted : bag'], ['my mug has a crack', 'broken : mug']];
const BAD = [['my plate is broken', 'we are so sorry about your plate . we will help you .', 'That’s the old, polite answer. It shows the old job.'], ['the book is late', 'arr ! yer book be late , matey !', 'Pirate talk isn’t what the workshop needs.'], ['my chair has a crack', 'late : chair', 'The form is right, but the problem isn’t: a crack means broken.'], ['the scarf is too small', 'small', 'The thing is missing.']];
export function newjob() {
  return game({ id: 'whatsft-newjob', title: 'A new job for a trained model', how: 'Fine-tuning learns from examples. Collect the right ones, find out how many you need, and then test what the model can do afterwards. Every training is real.', start(api) {
    const f = frame(api, 3);
    const one = () => {
      f.part(1, 'The workshop wants tickets like **broken: lamp**. Tap all examples that show exactly this, and nothing else. Then train with them.');
      const cards = mix([...GOOD, ...BAD]), on = new Set(), box = lab(f, { steps: 60 }), list = cards.map((c, i) => h('button', { type: 'button', class: 'ft-card', 'aria-pressed': 'false', onclick: () => { play('tap'); on.has(i) ? on.delete(i) : on.add(i); list[i].setAttribute('aria-pressed', String(on.has(i))); list[i].classList.remove('no'); } }, h('small', { text: 'Message' }), c[0], h('small', { text: 'Answer' }), h('b', { text: c[1].replace(/ ([.!:,])/g, '$1') })));
      const go = btn('Train with these', async () => {
        const wrong = [...on].filter((i) => cards[i][2]), missing = cards.filter((c, i) => !c[2] && !on.has(i)).length; if (!on.size) { f.say('Tap a few examples first.'); return; } go.disabled = true;
        const r = await box.run({ data: { list: [...on].map((i) => cards[i].slice(0, 2)) }, steps: 60, show: ['my table is broken'] }); go.disabled = false; if (!r) return; const saw = `To “my table is broken” it answers: \`${r.said[0] || '(nothing)'}\`.`;
        if (wrong.length) { wrong.forEach((i) => list[i].classList.add('no')); return f.lose(`${saw} ${cards[wrong[0]][2]} A model copies everything in its examples, the mistakes too.`); }
        if (missing) return f.lose(`${saw} All of these are right, but ${missing === 1 ? 'one good example is' : `${missing} good examples are`} still lying there.`);
        f.win(`${saw} It has understood the form. But only **${r.right} of 100** new tickets are right, because six examples don’t show enough things and problems.`); f.next('Next part', two); go.hidden = true;
      }, 'go'); f.stage.replaceChildren(h('div', { class: 'ft-grid no-voice' }, list), h('div', { class: 'ft-cols' }, h('div', { class: 'row' }, go), box.el));
    };
    const two = () => {
      f.part(2, 'Somebody has to write every example by hand, and each one takes a minute. Get at least **85 of 100** right with as few examples as possible.');
      const N = [5, 10, 20, 40, 80, 200], tried = new Map(), box = lab(f), out = bars(), s = slider('Examples', N, (n) => `${n}, so ${n} minutes of work`, undefined, 1); let won = false;
      const go = btn('Train', async () => {
        go.disabled = true; s.lock(true); const n = s.value, r = await box.run({ data: { n } }); go.disabled = false; s.lock(false); if (!r) return; tried.set(n, r.right); out.put([...tried].sort((a, b) => a[0] - b[0]).map(([k, v]) => ({ name: `${k} examples`, n: v, ok: v >= 85 }))); if (won) return;
        const best = Math.min(...[...tried].filter(([, v]) => v >= 85).map(([k]) => k), 999), i = N.indexOf(best); if (best === 999) return f.lose(`Only ${r.right} of 100. With ${n} examples, it learns these by heart, but it can’t use them for new messages.`);
        if (i === 0 || tried.has(N[i - 1])) { won = true; f.win(`**${best}** examples are enough here: ${tried.get(best)} of 100. With ${N[i - 1]}, it was only ${tried.get(N[i - 1])}. A big model needs a different number, but you find it in the same way: start small, measure, and add more.`); f.next('Next part', three); } else f.say(`${tried.get(best)} of 100 with ${best} examples. Would fewer do it, too?`, 'yes');
      }, 'go'); f.stage.replaceChildren(h('div', { class: 'ft-shrink no-voice' }, h('div', {}, s.el, h('div', { class: 'row' }, go)), box.el), out.el);
    };
    const three = () => {
      f.part(3, 'The new model is trained on tickets only. Find **two messages** where the new model writes nonsense, because there’s no problem to report. Tap a message to send it to both models.');
      const LIST = mix([['good morning', 1], ['thank you', 1], ['what color is the lamp ?', 1], ['my table is broken', 0], ['the wallet is late', 0], ['is the garden green ?', 1], ['my umbrella has a crack', 0]]), found = new Set(), out = h('div', { class: 'ft-panel', role: 'status' }, h('p', { class: 'soft', text: 'The new model is being trained …' })); let ready = false;
      const list = LIST.map(([t, odd], i) => h('button', { type: 'button', class: 'ft-card', disabled: true, onclick: async () => {
        if (!ready) return; ready = false; play('tap'); out.replaceChildren(h('h3', { text: `“${t}”` }), h('p', { class: 'soft', text: 'Both models are answering …' })); try { const a = await ask('switch', { on: true, list: [t], job: 'short' }), b = await ask('switch', { on: false, list: [t], job: 'short' }); if (!out.isConnected) return; const show = (x) => x.said[0] || '(nothing)'; out.replaceChildren(h('h3', { text: `“${t}”` }), h('p', {}, h('b', { text: 'Before: ' }), show(b)), h('p', {}, h('b', { text: 'After: ' }), show(a))); ready = true;
          if (!odd) { f.say('Here, a ticket is exactly right.', ''); return; } found.add(i); list[i].classList.add('yes'); if (found.size < 2) f.say('Nobody has a problem here, but the new model writes something strange. That’s one. Find another.', 'yes'); else if (found.size === 2) { f.win('It has only seen messages with a problem, so it doesn’t know what to do with others. Real training data also has messages like these, with the right answer to them.'); f.next('Finish', () => f.end('A new job, from examples', 'Fine-tuning trains a finished model further on examples of a task. Its weights change, and it copies the behaviour in the examples, with their mistakes and gaps. So you measure it with new messages, and also with some that are unlike the examples.')); }
        } catch { f.say('The model didn’t load. Please reload the page.'); } } }, t));
      f.stage.replaceChildren(h('div', { class: 'ft-cols no-voice' }, h('div', { class: 'ft-grid' }, list), out)); ask('train', { steps: 100, data: { n: 200 } }).then((r) => { if (r.stopped || !out.isConnected) return; ready = true; list.forEach((b) => { b.disabled = false; }); out.replaceChildren(h('p', { class: 'soft', text: `Trained: ${r.right} of 100 tickets right. Now send it a message.` })); }).catch(() => f.say('The model didn’t load. Please reload the page.'));
    };
    one();
  } });
}

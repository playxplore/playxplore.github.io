// The first thing to try in the level "LoRA": a real training of the tiny model, with a LoRA or in full
import { h, btn } from '../../lib/ui.js';
import { play } from '../../lib/sound.js';
import { ask, kb, many } from '../model.js';
import { T, curve, picks } from '../kit.js';

const LIST = ['hello my lamp is broken please help', 'hi the ring is too small what now ?'], STEPS = 100, FULL = 116288;
const TASKS = ['Our tiny model answers customers politely. Now it should write short tickets for the workshop. Press **Train**.', 'It has learned the new job. Now switch the LoRA **off**, and look at the answers.', 'The old job is back, because the old weights never changed. Now choose **Full fine-tuning**, and train again.', 'It learns the job, too. But every number of the model has changed, so there’s nothing to switch off. And the file is 14 times as big.'];
export function bench() {
  let how = 'lora', task = 0, busy = false, done = {};
  const says = h('div', { class: 'ft-task', 'aria-live': 'polite' }), line = curve({ steps: STEPS, top: 12 }), out = LIST.map(() => h('p', { class: 'ft-answer' }, '…')), status = h('span', { class: 'ft-status', role: 'status' }, 'Not trained yet');
  const go = (n) => { if (n !== undefined && n > task) task = n; says.replaceChildren(h('small', {}, task < 3 ? `${task + 1} of 3` : 'Done'), T(TASKS[task])); };
  const fact = (name) => { const b = h('b', {}, '–'), bar = h('i', {}); return { b, bar, el: h('div', {}, h('dt', { text: name }), h('dd', {}, b, h('span', { class: 'ft-meter', 'aria-hidden': 'true' }, bar))) }; }, F = { trained: fact('Numbers it trains'), file: fact('File you save'), job: fact('New job: tickets'), old: fact('Old job: polite answers') };
  const put = (f, text, part) => { f.b.textContent = text; f.bar.style.width = `${100 * part}%`; }, plan = () => { const n = how === 'lora' ? 8192 : FULL; put(F.trained, `${many(n)} of ${many(FULL)}`, n / FULL); put(F.file, kb(n), n / FULL); };
  const scores = (r, old) => { put(F.job, `${r} of 100 right`, r / 100); put(F.old, `${old} of 100 right`, old / 100); }, answers = (list) => list.forEach((t, i) => { if (out[i].textContent !== t) out[i].textContent = t || '(nothing)'; });
  const toggle = h('button', { type: 'button', class: 'ft-switch', role: 'switch', 'aria-checked': 'true', disabled: true, onclick: async () => { if (busy) return; const on = toggle.getAttribute('aria-checked') !== 'true'; play('tap'); toggle.setAttribute('aria-checked', String(on)); busy = true; try { const r = await ask('switch', { on, list: LIST, job: 'short' }); answers(r.said); scores(r.right, r.old); status.textContent = on ? 'LoRA on' : 'LoRA off'; if (!on) go(2); } catch { lost(); } busy = false; } }, h('span', { text: 'LoRA' }));
  const lost = () => { status.textContent = 'The model didn’t load. Please reload the page.'; train.disabled = false; ways.lock(false); };
  const train = btn('Train', async () => {
    if (busy) return; busy = true; play('tap'); train.disabled = true; ways.lock(true); toggle.disabled = true; toggle.setAttribute('aria-checked', 'true'); line.clear(); status.textContent = 'Training …'; put(F.job, '…', 0); put(F.old, '…', 0);
    try { const r = await ask('train', { how, rank: 4, steps: STEPS, job: 'short', show: LIST }, (x) => { line.add(x.step, x.loss); status.textContent = `Step ${x.step} of ${STEPS}`; if (x.said) answers(x.said); }); if (!r.stopped) { answers(r.said); scores(r.right, r.old); status.textContent = `Trained in ${(r.ms / 1000).toFixed(0)} seconds`; done[how] = r; toggle.disabled = how !== 'lora'; if (how === 'lora') go(1); else if (done.lora && task >= 2) go(3); play('good'); } else status.textContent = 'Stopped'; } catch { lost(); }
    busy = false; train.disabled = false; train.textContent = 'Train again'; ways.lock(false);
  }, 'go');
  const fresh = async () => { busy = true; try { await ask('reset'); const said = await ask('say', { list: LIST }); answers(said); put(F.job, '0 of 100 right', 0); put(F.old, '100 of 100 right', 1); } catch { lost(); } busy = false; };
  const ways = picks('How to train', ['LoRA', 'Full fine-tuning'], (i) => { how = ['lora', 'full'][i]; plan(); toggle.disabled = true; toggle.hidden = how === 'full'; status.textContent = 'Not trained yet'; train.textContent = 'Train'; fresh(); });
  go(); plan(); fresh();
  return h('div', { class: 'ft-bench no-voice' }, says, h('div', { class: 'ft-ctl' }, ways, train), h('div', { class: 'ft-chat' }, LIST.map((t, i) => h('div', {}, h('p', { class: 'ft-ask', text: t }), out[i]))), h('div', { class: 'ft-run' }, h('div', { class: 'ft-cap' }, h('b', { text: 'Loss: how wrong it still is' }), status), line.el), h('dl', { class: 'ft-facts' }, Object.values(F).map((f) => f.el)), h('div', { class: 'ft-plug' }, toggle, h('span', { text: 'After the training, you can switch the LoRA on and off.' })));
}

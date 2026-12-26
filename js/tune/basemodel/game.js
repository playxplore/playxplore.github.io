// The game of level 3: three jobs, a shelf of models. Test them, and pay for what you choose
import { h, btn } from '../../lib/ui.js';
import { game } from '../../lib/game.js';
import { play } from '../../lib/sound.js';
import { frame } from '../kit.js';

// name, billions, licence, languages, kind, context in tokens, right with a good prompt (of 50) in each job
const M = [['Pebble', 0.5, 'Free for everything', 'English', 'instruct', 8, [21, 9, 14]], ['Brook', 3, 'Free for everything', 'English, Hindi, German', 'instruct', 32, [41, 38, 22]], ['Brook base', 3, 'Free for everything', 'English, Hindi, German', 'base', 32, [6, 5, 4]], ['Heron', 4, 'Research only', '40 languages', 'instruct', 128, [45, 43, 31]], ['Granite', 8, 'Free for everything', 'English, German', 'instruct', 128, [46, 20, 40]], ['Summit', 70, 'Free for everything', '100 languages', 'instruct', 128, [49, 48, 47]]];
const JOBS = [
  { t: 'A shop wants its messages turned into tickets, in **English**. It’s a **product** that they sell. The card has **12 GB**.', card: 12, langs: ['English'], tokens: 2, best: 1 },
  { t: 'Now answers for farmers, in **Hindi**. It’s a **product**, too. The card has **24 GB**.', card: 24, langs: ['Hindi'], tokens: 4, best: 1 },
  { t: 'A law office wants summaries in **German**. Each contract has **60,000 tokens**. The card has **24 GB**.', card: 24, langs: ['German'], tokens: 60, best: 4 },
];
const need = (m) => m[1] * 2 * 1.4, speaks = (m, l) => /\d+ languages/.test(m[3]) || m[3].includes(l);
export function shelf() {
  return game({ id: 'basemodel-shelf', title: 'The shelf of models', how: 'Three jobs, and six models that you could fine-tune with LoRA. Read the labels, run a quick test with a prompt, and take the smallest model that can really do the job. The models are made up.', start(api) {
    const f = frame(api, 3), round = (n) => {
      const j = JOBS[n]; f.part(n + 1, j.t); let pick = -1, tests = 0; const seen = new Set(), out = h('p', { class: 'ft-verdict', role: 'status' }, 'Choose a model.');
      const cards = M.map((m, i) => { const res = h('small', { class: 'ft-res' }); return Object.assign(h('button', { type: 'button', class: 'ft-card', 'aria-pressed': 'false', onclick: () => { pick = i; play('tap'); cards.forEach((c, k) => c.setAttribute('aria-pressed', String(k === i))); out.textContent = seen.has(i) ? `${m[0]}: ${m[6][n]} of 50 with a good prompt.` : `${m[0]} isn’t tested yet.`; } }, h('b', { text: m[0] }), h('small', { text: `${m[1]} billion parameters, ${m[4]}` }), h('small', { text: `LoRA training: about ${need(m) < 10 ? need(m).toFixed(1) : Math.round(need(m))} GB` }), h('small', { text: m[3] }), h('small', { text: `Reads ${m[5]},000 tokens` }), h('small', { text: `Licence: ${m[2].toLowerCase()}` }), res), { res }); });
      const test = btn('Test it with a prompt', () => { if (pick < 0) { f.say('Tap a model first.'); return; } const m = M[pick]; if (seen.has(pick)) return; tests++; seen.add(pick); play('tap'); const long = m[5] < j.tokens, big = m[1] * 2 * 1.2 > j.card; cards[pick].res.textContent = big ? 'Test: it doesn’t load' : long ? 'Test: the text is too long' : `Test: ${m[6][n]} of 50 right`; out.textContent = big ? `${m[0]} doesn’t even fit into ${j.card} GB for the test.` : long ? `${m[0]} can only read ${m[5]},000 tokens.` : `${m[0]}: ${m[6][n]} of 50 with a good prompt.`; });
      const take = btn('Fine-tune this one', () => {
        if (pick < 0) { f.say('Tap a model first.'); return; } const m = M[pick], no = (t) => { cards[pick].classList.add('no'); f.lose(t); };
        if (need(m) > j.card) return no(`The training needs about ${Math.round(need(m))} GB, and the card has ${j.card}. It stops with “out of memory”.`); if (m[2] !== 'Free for everything' && n < 3) return no(`${m[0]} does well in the test. But its licence allows only research, and this isn’t research. Fine-tuning doesn’t change that.`); if (!speaks(m, j.langs[0])) return no(`${m[0]} wasn’t trained on ${j.langs[0]}. A few hundred examples can’t teach it a whole language.`); if (m[5] < j.tokens) return no(`A contract has 60,000 tokens, and ${m[0]} can read only ${m[5]},000. The rest would be cut off.`); if (m[4] === 'base') return no('A base model only continues texts. The instruct version of the same size already knows how to answer.'); if (m[6][n] < 30) return no(`Only ${m[6][n]} of 50 with a good prompt. That gap is very big for a fine-tuning. Start from a model that nearly does the job.`);
        cards[pick].classList.add('yes'); cards.forEach((c) => { c.disabled = true; }); test.disabled = take.disabled = true; f.win(['**Brook** is the smallest one that nearly does the job, and it fits. Heron was a little better in the test, but its licence doesn’t allow a product.', '**Brook** again. Granite is bigger, but it was never trained on Hindi. Size doesn’t replace the right language.', '**Granite** reads the whole contract, knows German, and its training fits into 24 GB. Here, the context length decided.'][n]); f.next(n < 2 ? 'Next part' : 'Finish', () => (n < 2 ? round(n + 1) : f.end('The right model to start from', 'I start from the smallest instruct model that nearly does the job with a good prompt. Before the training, I check the licence, the language, the context length and the memory, because fine-tuning can’t repair any of these.')));
      }, 'go'); f.stage.replaceChildren(h('div', { class: 'ft-grid ft-shelf no-voice' }, cards), h('div', { class: 'row' }, test, take), out);
    }; round(0);
  } });
}

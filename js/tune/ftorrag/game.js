// The game of level 2: a workshop for apps. Every app shows what goes wrong, and each repair costs days
import { h, btn } from '../../lib/ui.js';
import { game } from '../../lib/game.js';
import { play } from '../../lib/sound.js';
import { frame } from '../kit.js';

const TOOLS = { prompt: ['Better prompt', 1], rag: ['RAG', 5], ft: ['Fine-tuning', 10] };
// need: what really repairs it. say: what the app answers with these tools in place. eval: how many of 20 test cases are right
const APPS = [
  [{ name: 'Mail helper', ask: 'Answer this mail.', want: 'Two sentences, friendly', need: ['prompt'], bad: 'Dear Sir or Madam, with reference to your message, I would like to explain in detail …', good: 'Thanks for writing! Your parcel arrives on Friday.', rag: 'Dear Sir or Madam, according to our 14 help pages, I would like to explain in detail …', why: 'Nobody had told it to be short. One sentence in the prompt was enough.' },
    { name: 'Rental desk', ask: 'What does the big drill cost a day?', want: 'The price from our list', need: ['rag'], bad: 'A drill usually costs about 30 euros a day.', good: 'The big drill costs 18 euros a day (price list, page 2).', prompt: 'I’m not sure what the big drill costs.', why: 'The price list was missing. With RAG, the right line of it is in the prompt.' }],
  [{ name: 'Report writer', ask: 'Write the report for patient room 4.', want: 'The clinic’s own short style', need: ['ft'], bad: 'Room 4 was cleaned today, and everything seems to be fine.', good: 'R4 · cl 08:10 · ok · nxt 16:00', prompt: 'R4, cleaned at 08:10. Status ok. The next one is at 16:00.', rag: 'Room 4 was cleaned today. The style guide has 60 pages about reports.', why: 'The prompt came close, but 60 pages of style rules don’t fit into a prompt well. 500 old reports as examples did it.' },
    { name: 'Travel chat', ask: 'Is the pool open?', want: 'Today’s hours, in one sentence', need: ['prompt', 'rag'], bad: 'Many hotels have a pool! Here are ten tips for swimming …', good: 'Yes, today until 9 p.m.', prompt: 'I don’t know the hours of the pool.', rag: 'The pool is open from 7 a.m. to 9 p.m. today. It has two lanes. Towels are at the desk. Children …', why: 'Two things were missing: the hours, and the rule to answer in one sentence.' }],
  [{ name: 'Law search', ask: 'Which form do I need?', want: 'The office’s tone, and the newest form', need: ['ft', 'rag'], bad: 'There are various forms for this.', good: 'Form 12-B (version of June). Please hand it in twice.', prompt: 'Please ask the office about the form.', rag: 'Form 12-B (version of June) hey, just fill it in :)', ft: 'Form 12-A. Please hand it in twice.', why: 'Fine-tuning gave it the tone. But the form changes, so the newest one has to come from RAG.' },
    { name: 'Call notes', ask: 'Sort 1 million calls a month.', want: 'As good as now, but ten times cheaper', need: ['ft'], bad: 'Right, but it needs a big model and a prompt with 4,000 words.', good: 'Right, with a small model and a prompt of 40 words.', prompt: 'With a short prompt, the big model gets 6 of 20 wrong.', rag: 'Right, but the prompt is even longer now.', why: 'It already worked. Only the price was wrong. A small, fine-tuned model does this one task for much less.' }],
];
export function repair() {
  return game({ id: 'ftorrag-repair', title: 'Repair the answer', how: 'Six apps give bad answers. Switch on a better prompt, RAG or fine-tuning, and run the eval. Each one costs days of work, so find the cheapest repair that really works.', start(api) {
    const f = frame(api, 3), round = (n) => {
      f.part(n + 1, ['Two apps are waiting. Repair each of them with as few days as you can.', 'Now it’s harder. An app can need more than one repair, and the cheapest one isn’t always enough.', 'The last two. Look at **what they want**, and at what goes wrong.'][n]); let left = 2;
      const desk = (app) => {
        const on = new Set(), out = h('p', { class: 'ft-answer' }, app.bad), cost = h('b', {}, '0 days'), score = h('p', { class: 'ft-verdict', role: 'status' }, 'Not tested yet'); let done = false, spent = 0; const built = new Set();
        const answer = () => { const has = app.need.every((x) => on.has(x)); if (has) return app.good; const one = [...on].filter((x) => app[x]); return one.length ? app[one.at(-1)] : app.bad; }, days = () => [...on].reduce((a, x) => a + TOOLS[x][1], 0);
        const sw = Object.entries(TOOLS).map(([id, [name, d]]) => h('button', { type: 'button', class: 'ft-switch', role: 'switch', 'aria-checked': 'false', onclick: (e) => { if (done) return; play('tap'); on.has(id) ? on.delete(id) : on.add(id); e.currentTarget.setAttribute('aria-checked', String(on.has(id))); cost.textContent = `${days()} ${days() === 1 ? 'day' : 'days'}`; out.textContent = '…'; score.textContent = 'Not tested yet'; score.className = 'ft-verdict'; } }, h('span', {}, name, h('small', { text: `${d} ${d === 1 ? 'day' : 'days'}` }))));
        const run = btn('Run the eval', () => {
          if (done) return; const has = app.need.every((x) => on.has(x)), more = [...on].some((x) => !app.need.includes(x)); out.textContent = answer(); [...on].forEach((x) => built.add(x)); spent = Math.max(spent, days());
          if (!has) { const some = app.need.some((x) => on.has(x)); score.textContent = some ? '12 of 20 right' : '5 of 20 right'; score.className = 'ft-verdict no'; return f.lose(on.size ? (some ? 'It’s better, but something is still missing. Compare the answer with what they want.' : 'That doesn’t repair it. Is it an instruction, knowledge or the behaviour that’s missing?') : 'Nothing is switched on yet, so it answers as before.'); }
          score.textContent = '19 of 20 right'; score.className = 'ft-verdict yes'; if (more) return f.lose('It works. But one of these repairs isn’t needed. Switch it off, and test again: does it still work?');
          done = true; box.classList.add('yes'); sw.forEach((b) => { b.disabled = true; }); run.disabled = true; left--; if (left) { f.say(`${app.why} ${days()} ${days() === 1 ? 'day' : 'days'} of work. Now the other app.`, 'yes'); play('good'); } else { f.win(app.why); f.next(n < 2 ? 'Next part' : 'Finish', () => (n < 2 ? round(n + 1) : f.end('Instruction, knowledge or behaviour', 'I start with a better prompt and an eval. If knowledge is missing or changes often, I add RAG. If the behaviour is wrong, or a long prompt gets too expensive, I fine-tune. Often I use two of them together, and I leave out what doesn’t improve the eval.'))); }
        }); const box = h('section', { class: 'ft-panel ft-app' }, h('h3', { text: app.name }), h('p', {}, h('b', { text: 'They want: ' }), app.want), h('p', { class: 'ft-ask', text: app.ask }), out, h('div', { class: 'ft-toggles' }, sw), h('div', { class: 'ft-sum' }, cost, run), score); return box;
      };
      f.stage.replaceChildren(h('div', { class: 'ft-cols no-voice' }, APPS[n].map(desk)));
    }; round(0);
  } });
}

// Context engineering, level 3: more text can make answers worse. Our own test: tools/context_long.py. The published one: Chroma, "Context rot" (2025).
import { h, P, top, sheet, newWords, movie, block, props, table, questions, source, stage, mark, load, calm } from '../parts.js';
import { play3 } from './game.js';
import { svg, sign, robot, thing } from '../draw.js';

export async function build(root) {
  root.append(top('toomuch', { lede: 'Some models can read whole books at once. So why not simply put everything in, just in case?', inside: tryit() }), sheet(
    movie('toomuch', 'Context rot', 47),
    newWords('context rot', 'distractor', 'signal and noise', 'context token'),
    block('What we measured', ['We asked Llama 3.1 (8B) 20 questions about a made-up theatre. Each question has one note that answers it. Then we added more text, in two ways. Each number says how many of the 20 answers were right.'], table(['In the context', 'Tokens', 'Right answers'], [
      ['**Only the right note**', 'about 65', '20 of 20'], ['The same, plus 150 reports about something else', 'about 4,400', '20 of 20'], ['The same, plus 2 similar notes that don’t answer the question', 'about 100', '20 of 20'], ['2 similar notes **and** 150 reports', 'about 4,450', '**14 of 20**'], ['The right note, plus **4 similar notes**', 'about 130', '**11 of 20**'],
    ]), P('So in this small test, length alone did no harm, and similar text did a lot. In a long context, even two similar notes were enough. That’s one model and 20 easy questions. It isn’t a law for all models.')),
    block('What others found', ['In 2025, the company Chroma tested 18 models with much longer inputs. All of them became less reliable as the input grew, even with simple tasks. Similar text that doesn’t answer the question made it worse. They called it **context rot**. Why it happens isn’t fully explained yet.', 'That’s the reason why a window of a million tokens isn’t an invitation to fill it. You can put a lot in, and you should still choose.']),
    block('Three kinds of distractors', ['You’ll find these three in almost every company. For a person they’re easy to tell apart. For a model, they’re text that fits the question very well.'], props('Kinds of distractors', [
      ['oldscroll', 'Outdated', 'It was right once. The old version is still in the folder, next to the new one.', 'Until last year, moving a ticket cost 5 euros.'],
      ['sheet', 'For somebody else', 'The same question, but for another group, product or country.', 'For school classes, it costs 12 euros.'],
      ['script', 'Never came true', 'Drafts, ideas and discussions, for example from emails and meetings.', 'A plan to charge 7 euros was turned down.'],
    ])),
    block('What you can do about it', null, table(['Step', 'For example'], [
      ['**Choose instead of collect**', 'Only the five best search results, not fifty'],
      ['**Remove what’s outdated**', 'Filter by date and version before the call'],
      ['**Say what a text is**', '“Valid since 1 December 2026, for single tickets”'],
      ['**Measure it**', 'The same 20 questions with more and with less context. That’s the only way to know'],
    ])),
    play3(),
    block('Three quick questions', null, questions('toomuch', [
      { q: 'Your model has a window of a million tokens. Should you put all documents in?', pic: svg('The machine next to piles of books', robot(64, 164, 142, 'puzzled'), thing('bigbook', 170, 164, 84, 130), thing('bigbook', 252, 150, 84, 130), thing('bigbook', 206, 104, 78, 120)), o: ['Yes, more context is always better', 'No, choose what the step needs', 'Only if they’re in alphabetical order'], a: 1, why: 'Quality can drop as the input grows, and long inputs cost more and take longer. Room isn’t the same as usefulness.' },
      { q: 'Which note does the most harm to the question “What does a ticket cost today?”', pic: svg('Three notes on the stage', thing('oldscroll', 60, 160, 84), thing('drawer', 160, 160, 78), thing('sheet', 262, 160, 84), sign(160, 46, 'Which one?', 128)), o: ['A report about broken lamps', 'The menu of the bar', 'Last year’s price list'], a: 2, why: 'It looks exactly like an answer, but it’s outdated. That’s a distractor.' },
      { q: 'How do you find out whether your app suffers from context rot?', pic: svg('The machine reads, next to it a sign with 20 questions', robot(80, 164, 150, 'read'), sign(218, 84, '20 questions', 150, false)), o: ['Run the same test questions with less and with more context', 'Ask the model whether it’s confused', 'Count the pages'], a: 0, why: 'Compare the results. Models differ, and so do tasks, so only your own test tells you.' },
    ])),
    source('Llama 3.1 with 8 billion parameters, 20 questions for each setting, temperature 0, December 2026. A small program checked the numbers in the answers. The published test: “Context Rot” by Chroma, 2025. The pictures were painted with an AI, Nano Banana.')));
}

/* something to try at once: three contexts, 20 questions each */
function tryit() {
  const S = stage(), dots = h('div', { class: 'ce-dots', role: 'img' }), head = h('p', { class: 'ce-room', role: 'status' }), hint = h('p', { class: 'ce-hint' }), ways = [['0|0', 'Only the right note', 'One note, one answer.', []], ['0|150', '+ 150 other reports', 'Lamps, rehearsals, paint: a lot of text, but none of it looks like an answer.', ['bigbook', 'drawer', 'script']], ['4|0', '+ 4 similar notes', 'An old value, another group, another play, a plan that was turned down.', ['oldscroll', 'oldscroll', 'oldscroll', 'oldscroll']]]; let mine = 0;
  const tabs = ways.map(([, name], i) => h('button', { type: 'button', class: 'ce-way', 'aria-pressed': 'false', text: name, onclick: () => pick(i) }));
  const pick = async (i, quick) => { const me = ++mine, [key, , text, pics] = ways[i]; tabs.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i))); try { const [n, marks] = (await load('toomuch')).grid[key]; if (me !== mine) return; S.clear(); S.put('right', true, { pic: 'sheet', name: 'Right note', place: 1 }); [0, 2, 3, 5].forEach((place, k) => { if (pics[k]) S.put(`x${k}`, true, { pic: pics[k], name: i === 2 ? ['Old value', 'Old plan', 'Other group', 'Other play'][k] : ['Reports', 'Stock', 'Rehearsals'][k], place }); }); S.count(`${n.toLocaleString('en')} tokens`); S.pose('read'); hint.textContent = text; const k = [...marks].filter((x) => x === '1').length; dots.setAttribute('aria-label', `${k} of 20 answers are right`); dots.replaceChildren(); head.textContent = 'The model answers …'; head.className = 'ce-room'; for (const x of marks) { dots.append(mark(x === '1' ? 'r' : 'w')); if (!quick && !calm()) { await new Promise((ok) => setTimeout(ok, 55)); if (me !== mine) return; } } head.textContent = `${k} of 20 answers are right`; head.className = `ce-room ${k < 16 ? 'bad' : ''}`; S.pose(k < 16 ? 'puzzled' : 'speak'); } catch (e) { console.warn('answers', e); head.textContent = 'The answers didn’t load. Please reload the page.'; } };
  pick(0, true); return [S, h('div', { class: 'ce-panel' }, h('p', { class: 'ce-lead', text: 'The same 20 questions, with three different contexts:' }), h('div', { class: 'ce-ways no-voice' }, h('div', {}, tabs)), hint, h('div', { class: 'ce-talk' }, h('small', { text: '20 questions' }), dots, head))];
}

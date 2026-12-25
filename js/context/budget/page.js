// Context engineering, level 2: the window has a limit, and everything shares it. The facts are from the Claude documentation (context windows, token counting), read on 26 December 2026.
import { h, P, top, sheet, newWords, movie, block, props, table, code, questions, source, stage, letter, slider, load, meter } from '../parts.js';
import { play2 } from './game.js';
import { svg, sign, robot, thing } from '../draw.js';

export async function build(root) {
  root.append(top('budget', { lede: 'A model can take in a lot of text at once, but not endlessly much. And its own answer needs room as well.', inside: tryit() }), sheet(
    movie('budget', 'The context window and its budget', 45),
    newWords('context window', 'context token', 'max tokens', 'reasoning tokens', 'tool definition'),
    block('What takes up room?', ['Everything in the request counts, and the answer counts too. These are the biggest parts in most apps:'], props('What takes up room in the context window', [
      ['seal', 'System prompt', 'Usually small, but it’s there in every single call.', 'Often a few hundred to a few thousand tokens'],
      ['desk', 'Tool definitions', 'Name, description and parameters of every tool, whether the model uses it or not.', 'Five common services can need about 55,000 tokens'],
      ['bigbook', 'Retrieved data', 'Documents, search results, database rows. That’s where most of the text comes from.', 'A long PDF fills a small window all by itself'],
      ['script', 'Message history', 'It grows with every message, because all earlier ones are sent again.', 'Message 20 brings the 19 before it along'],
      ['drawer', 'Tool results', 'What tools returned. Raw data is long, and often only one line of it matters.', 'A log file with 10,000 lines'],
      ['sheet', 'The answer', 'It’s written into the same window. With reasoning models, the thinking counts as well.', 'max_tokens limits its length'],
    ])),
    block('What happens when it’s full?', ['Windows have become big: many models have 200,000 tokens, and most Claude models a million. But long conversations and agents fill them faster than you’d think. Then one of three things happens:'], table(['', 'What you see', 'What you do'], [
      ['**The input is too long**', 'The API refuses the request: “prompt is too long”', 'Count before you send, and shorten something'],
      ['**The answer reaches the limit**', 'It stops in the middle of a sentence. The response says why: the stop reason', 'Check the stop reason, and keep more room for the answer'],
      ['**The app drops old messages**', 'Many chat apps throw out the oldest messages without saying so. The model “forgets” the beginning', 'Decide yourself what goes, and save important facts elsewhere'],
    ])),
    block('Count before you send', ['Don’t guess, count. Every provider has a tokenizer or a function for it, and the numbers differ from model to model. Here, the program reserves room for the answer first, and shortens the history until the rest fits.'], code({ py: PY, ts: TS }, 'A budget in code'), P('`count_tokens` is the function of Anthropic. With OpenAI models, you can count with the library `tiktoken`. Both are estimates, so plan a little reserve.')),
    play2(),
    block('Three quick questions', null, questions('budget', [
      { q: 'An answer stops in the middle of a sentence. What do you check first?', pic: svg('The machine speaks, and its sheet is cut off', robot(96, 164, 150, 'speak'), thing('sheet', 226, 150, 84), sign(226, 46, 'So you have t…', 140)), o: ['The stop reason and how full the window is', 'Whether the question was polite', 'The internet connection'], a: 0, why: 'The response says why the model stopped. If a token limit was the reason, the answer needs more room.' },
      { q: 'Your input has 195,000 tokens, and the window has 200,000. How long can the answer be?', pic: svg('A big book takes up almost the whole stage', robot(70, 164, 140, 'stand'), thing('bigbook', 210, 164, 128, 190)), o: ['200,000 tokens', 'As long as it likes', 'At most 5,000 tokens'], a: 2, why: 'The answer is written into the same window. Some models also have a separate limit for the output.' },
      { q: 'Your agent has 40 tools, but it uses two of them today. How many definitions take up room?', pic: svg('Many tables with tools on the stage', robot(60, 164, 140, 'puzzled'), thing('desk', 150, 150, 58), thing('desk', 210, 164, 62), thing('desk', 270, 150, 58)), o: ['Two', 'All 40, if you send them all', 'None, tools are free'], a: 1, why: 'Every definition that’s in the request counts. So load only the tools that this task needs.' },
    ])),
    source('Llama 3.1 with 8 billion parameters, December 2026. All token numbers in parts 1 and 2 of the game come from its own tokenizer. We made its window small on purpose: 1,000 tokens instead of 128,000. The numbers in part 3 are made up. The pictures were painted with an AI, Nano Banana.')));
}

/* something to try at once: how much room does the answer get? */
function tryit() {
  const S = stage(), M = meter(400, 'A tiny window'), says = h('p', { class: 'ce-says' }), hint = h('p', { class: 'ce-hint', role: 'status' }), user = h('div'); let d = null;
  const set = (room) => { if (!d) return; const [, pieces] = d.one['0|part|0'], used = 400 - room, n = Math.min(room, pieces.length); M.set([['sys', 'Everything the model reads', used]]); S.count(`${used} of 400 tokens`); S.pose(room < pieces.length ? 'puzzled' : 'speak'); says.replaceChildren(pieces.slice(0, n).join('').trim(), room < pieces.length ? h('b', { class: 'ce-cut', text: ' ✂' }) : ''); hint.textContent = room < pieces.length ? `The window is full after ${room} tokens. The answer stops in the middle.` : `The answer needs ${pieces.length} tokens, and it has ${room}. It’s complete.`; };
  const dial = slider('Room for the answer', 20, 220, 5, 60, (v) => `${v} tokens`, set); S.put('part', true, { pic: 'sheet', name: 'Notes', place: 1 });
  load('budget').then((x) => { d = x; user.append(letter('Mira Sand', x.task)); set(60); }).catch((e) => { console.warn('answers', e); hint.textContent = 'The answers didn’t load. Please reload the page.'; });
  return [S, h('div', { class: 'ce-panel' }, user, dial, M, h('div', { class: 'ce-talk' }, h('small', { text: 'The AI model answers' }), says), hint)];
}

const PY = `WINDOW = 200_000
ANSWER = 8_000                       # keep this much room for the answer
RESERVE = 2_000                      # counting is an estimate

def fits(system, tools, messages):
    count = client.messages.count_tokens(
        model=MODEL, system=system, tools=tools, messages=messages)
    return count.input_tokens + ANSWER + RESERVE <= WINDOW

while not fits(system, tools, messages):
    messages = shorten(messages)     # for example: remove old tool results

answer = client.messages.create(
    model=MODEL, max_tokens=ANSWER, system=system, tools=tools, messages=messages)

if answer.stop_reason in ("max_tokens", "model_context_window_exceeded"):
    print("The answer isn't complete.")`;
const TS = `const WINDOW = 200_000;
const ANSWER = 8_000;                // keep this much room for the answer
const RESERVE = 2_000;               // counting is an estimate

async function fits(system, tools, messages) {
  const count = await client.messages.countTokens({
    model: MODEL, system, tools, messages });
  return count.input_tokens + ANSWER + RESERVE <= WINDOW;
}

while (!(await fits(system, tools, messages))) {
  messages = shorten(messages);      // for example: remove old tool results
}

const answer = await client.messages.create({
  model: MODEL, max_tokens: ANSWER, system, tools, messages });

if (["max_tokens", "model_context_window_exceeded"].includes(answer.stop_reason)) {
  console.log("The answer isn't complete.");
}`;

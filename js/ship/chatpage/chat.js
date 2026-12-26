// A small chat page that talks to the real FastAPI in here. features: a Set with what the page can do: 'sign', 'stream', 'stop', 'error', 'examples', 'keep'
import { h, calm } from '../../lib/ui.js';
import { play } from '../../lib/sound.js';
import { start, ask, wake } from '../kit.js';

export const SERVER = 'from fastapi import FastAPI\nfrom fastapi.sse import EventSourceResponse, ServerSentEvent\nfrom provider import Client, ProviderError\n\napp = FastAPI()\nclient = Client()\n\n@app.post("/ask", response_class=EventSourceResponse)\nasync def ask(question: dict):\n    try:\n        async for piece in client.stream([{"role": "user", "content": question["text"]}]):\n            yield {"text": piece}\n        yield ServerSentEvent(event="done", data={})\n    except ProviderError:\n        yield ServerSentEvent(event="error", data={})\n';
export const QUESTIONS = ['Give me three ideas for a rainy Sunday.', 'What should I pack for a week in Kerala in July?', 'How long do I boil spaghetti?'];
let count = 0;
export function chat(features, { mood = () => ['ok'], change = () => {} } = {}) {
  const key = `chat${++count}`, list = h('div', { class: 'sh-talk no-voice', role: 'log', 'aria-label': 'The conversation', tabindex: 0 }), box = h('input', { type: 'text', 'aria-label': 'Your question', placeholder: 'Ask something', autocomplete: 'off' }), send = h('button', { type: 'submit', class: 'btn', text: 'Send' }); let state = 'empty', turn = 0, up = null, last = '', bubble = null;
  const has = (x) => features.has(x), set = (s) => { state = s; el.dataset.state = s; send.textContent = has('stop') && (s === 'waiting' || s === 'streaming') ? 'Stop' : 'Send'; change(s, api); };
  const say = (t, who) => { const b = h('p', { class: who }, t); list.append(b); list.scrollTop = list.scrollHeight; return b; };
  const empty = () => { list.replaceChildren(...(has('examples') ? [h('p', { class: 'hint', text: 'I answer questions. For example:' }), ...QUESTIONS.map((q) => h('button', { type: 'button', text: q, onclick: () => go(q) }))] : [])); };
  async function go(text, again = false) {
    if (!text || state === 'waiting' || state === 'streaming') return; const mine = ++turn; if (state === 'empty') list.replaceChildren(); last = text; list.querySelectorAll('.fail').forEach((x) => x.remove()); if (!again) say(text, 'me'); box.value = ''; bubble = null; let got = ''; set('waiting'); play('tap');
    const sign = has('sign') ? say(h('span', { class: 'sh-dots', role: 'status', 'aria-label': 'The assistant is thinking' }, h('i', {}), h('i', {}), h('i', {})), 'bot') : null; await wake(); up ||= start(key, SERVER); await up; if (mine !== turn) return;
    const show = (t) => { sign?.remove(); bubble ||= say('', 'bot'); const low = list.scrollHeight - list.scrollTop - list.clientHeight < 60; bubble.textContent = t; if (low) list.scrollTop = list.scrollHeight; };
    let end = ''; const m = mood(); await ask(key, 'POST', '/ask', { text }, { mood: m }, (x) => { if (mine !== turn || !x.part) return; const e = x.part[1]; if (e.startsWith('event:')) { end = e.match(/^event: ?(\w+)/)[1]; return; } try { got += JSON.parse(e.match(/^data: ?(.*)$/m)[1]).text; } catch { return; } if (has('stream')) { if (state === 'waiting') set('streaming'); show(got); } });
    if (mine !== turn || !el.isConnected) return; sign?.remove(); if (end === 'done') { show(got); set('done'); play('good'); return; }
    if (got && has('stream')) show(got); else if (!has('stream')) got = ''; set('failed'); if (has('error')) { list.append(h('p', { class: 'fail', role: 'alert' }, h('span', { text: got ? 'The answer broke off. ' : 'The assistant can’t be reached right now. ' }), h('button', { type: 'button', text: 'Try again', onclick: () => { bubble?.remove(); go(last, true); } }))); list.scrollTop = list.scrollHeight; play('bad'); }
  }
  const stop = () => { turn++; list.querySelector('.sh-dots')?.parentElement.remove(); say('You stopped this answer.', 'hint'); set('stopped'); };
  const form = h('form', { onsubmit: (e) => { e.preventDefault(); if (send.textContent === 'Stop') stop(); else go(box.value.trim()); } }, box, send);
  const el = h('div', { class: 'sh-phone', 'data-state': 'empty' }, h('div', { class: 'sh-bartop' }, h('b', { text: 'Assistant' })), list, form); const api = { el, go, stop, get state() { return state; }, reset() { turn++; set('empty'); empty(); }, refresh() { if (state === 'empty') empty(); set(state); } }; empty(); return api;
}
// what the page looks like in a certain state, without a server
export const still = (state) => {
  const ME = 'Three ideas for a rainy Sunday?', IN = { empty: [h('p', { class: 'hint', text: 'I answer questions. For example:' }), h('span', { class: 'ex', text: 'Three ideas for a rainy Sunday' }), h('span', { class: 'ex', text: 'What to pack for Kerala' })], waiting: [h('p', { class: 'me', text: ME }), h('p', { class: 'bot' }, h('span', { class: 'sh-dots' }, h('i', {}), h('i', {}), h('i', {})))], streaming: [h('p', { class: 'me', text: ME }), h('p', { class: 'bot' }, 'Watch a movie marathon, bake', h('i', { class: 'sh-caret' }))], done: [h('p', { class: 'me', text: ME }), h('p', { class: 'bot', text: 'Watch a movie marathon, bake some cookies, and read a book.' })], stopped: [h('p', { class: 'me', text: ME }), h('p', { class: 'bot', text: 'Watch a movie marathon, bake' }), h('p', { class: 'hint', text: 'You stopped this answer.' })], failed: [h('p', { class: 'me', text: ME }), h('p', { class: 'bot', text: 'Watch a movie marathon, bake' }), h('p', { class: 'fail' }, 'The answer broke off. ', h('span', { class: 'ex', text: 'Try again' }))] }[state];
  return h('div', { class: 'sh-phone still', role: 'img', 'aria-label': `The chat page in the state ${state}` }, h('div', { class: 'sh-bartop' }, h('b', { text: 'Assistant' })), h('div', { class: 'sh-talk' }, IN), h('div', { class: 'form' }, h('span', { text: 'Ask something' }), h('b', { class: 'btn', text: state === 'waiting' || state === 'streaming' ? 'Stop' : 'Send' })));
};
export { calm };

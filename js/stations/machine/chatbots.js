// Encoder and decoder, and what today's chatbots add to a model like GPT-2.
import { h, P, block, btn, shuffle } from '../../lib/ui.js';
import { game } from '../../lib/game.js';
import { load } from '../../lib/data.js';
import { addWords } from '../../lib/glossary.js';

addWords({
  encoder: ['Encoder', 'A Transformer that reads a whole text at once. Every word may look at every other word, before and after it.', 'Like reading a letter to the end before you say what it’s about.'],
  decoder: ['Decoder', 'A Transformer that writes. Every word may only look at the words before it, because the next one doesn’t exist yet.', 'Like telling a story out loud: you can’t look at what you haven’t said.'],
  'fine-tuning': ['Fine-tuning', 'More training for a model that has already learned from lots of text, this time with examples of exactly what it should do.', 'Like a cook who knows every ingredient, and now practises the dishes of one restaurant.'],
});

// ---------- who may look at whom ----------
const IN = ['The', 'cat', 'sleeps'], OUT = ['Le', 'chat', 'dort'], OURS = ['it', 'was', 'too', 'scared'];
const KINDS = [
  { name: 'Both halves', rows: [['Encoder reads', IN], ['Decoder writes', OUT]], start: [1, 1], sees: (r, i, R, I) => (r === 0 ? R === 0 && I !== i : R === 0 || I < i),
    text: 'The first Transformer, from 2017, was made for translating. Its [[encoder]] reads the whole sentence. Its [[decoder]] writes the translation word by word. It looks back at its own words, and at everything the encoder has read.' },
  { name: 'Encoder only', rows: [['Encoder reads', IN]], start: [0, 1], sees: (r, i, R, I) => I !== i,
    text: 'BERT, from 2018, is only an [[encoder]]. Every word looks both ways. That’s good for understanding a text: sorting it, searching it, or filling a gap in the middle. It isn’t made for writing long texts.' },
  { name: 'Decoder only', rows: [['Decoder writes', OURS]], start: [0, 2], sees: (r, i, R, I) => I < i,
    text: 'GPT-2, from 2019, is only a [[decoder]]. A word sees only what came before it. That’s what writing needs, and most chatbots today are built this way.' },
];
function halves() {
  const say = h('p', { class: 'say', role: 'status' }), about = h('div', { class: 'fx-about' }), stage = h('div', { class: 'fx-rows' }); let kind = KINDS[0], at = kind.start;
  const draw = () => {
    const words = [];
    stage.replaceChildren(...kind.rows.map(([name, row], R) => h('div', {}, h('small', { text: name }), h('div', { class: 'swaps thread' }, row.map((w, I) => {
      const me = R === at[0] && I === at[1], sees = !me && kind.sees(at[0], at[1], R, I); if (sees) words.push(w);
      return h('button', { type: 'button', class: `chip fx-bead ${me ? 'on' : sees ? 'end' : 'light'}`, 'aria-pressed': String(me), 'aria-label': `${w}${me ? ', picked' : sees ? ', can be seen' : ', can’t be seen'}`, text: w, onclick: () => { at = [R, I]; draw(); stage.querySelector('[aria-pressed=true]').focus({ preventScroll: true }); } });
    })))));
    const w = kind.rows[at[0]][1][at[1]]; say.textContent = words.length ? `Besides itself, “${w}” may look at: ${words.map((x) => `“${x}”`).join(', ')}.` : `“${w}” can only look at itself: nothing comes before it.`;
  };
  const picks = KINDS.map((k) => h('button', { type: 'button', class: 'key', style: '--c:#d42f4a', text: k.name, onclick: () => choose(k) }));
  const choose = (k) => { kind = k; at = [...k.start]; picks.forEach((b, i) => b.setAttribute('aria-pressed', String(KINDS[i] === k))); about.replaceChildren(P(k.text)); draw(); };
  choose(KINDS[0]);
  return h('div', { class: 'panel' }, h('div', { class: 'row' }, picks), about, stage, say, P('Tap a word. Gold words are the ones it may look at.', 'small'));
}

// ---------- plain GPT-2, asked a question ----------
function asked(items) {
  const says = h('p', { class: 'fx-says' }), note = h('div');
  const NOTE = ['It knows the answer. But it was never taught to stop, so it says it again and again.', 'It starts to help, and then it asks itself the next question. It’s continuing a text, not talking to you.', 'It doesn’t write a card. It writes what often follows a question like this.'];
  const picks = items.map((x, i) => h('button', { type: 'button', class: 'key', style: '--c:#2b6fd6', text: x.q, onclick: () => pick(i) }));
  const pick = (i) => { picks.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i))); says.textContent = `${items[i].says.trim().replace(/\n+/g, '\n')} …`; note.replaceChildren(P(NOTE[i])); };
  pick(0); return h('div', { class: 'panel' }, h('div', { class: 'row' }, picks), h('p', { class: 'small fx-about', text: 'GPT-2 writes:' }), says, note);
}

// ---------- what gets added ----------
const ADDS = [
  ['more', 'Much more', 'Far more text to learn from, and far more numbers to store it in. The parts stay the same kind of parts.'],
  ['practice', 'Practice in answering', 'People write good conversations, and the model trains on them. That’s [[fine-tuning]]. It learns to answer, and to stop.'],
  ['feedback', 'Feedback', 'The model writes several answers, and people say which one is better. It’s then trained to write more of the kind they prefer.'],
  ['chat', 'The whole chat', 'Every time, the model gets the whole conversation so far, often with instructions from the makers on top. The model itself remembers nothing between runs.'],
  ['tools', 'Tools', 'Some chatbots can search the web or use a calculator. What they find is put into the text, and the model reads it like any other text.'],
];
const CASES = [
  ['more', 'It mixes up the simplest facts about nearly every subject, and loses the thread after two sentences.', 'A small model has read less and can store less. Size alone doesn’t make it right, but it helps a lot.'],
  ['practice', 'You ask: “What’s a good name for a cat?” It writes: “What’s a good name for a dog? What’s a good name for a fish?”', 'It continues your list of questions, because that’s likely text. It hasn’t practised answering yet.'],
  ['feedback', 'It can write two answers. Both are correct, but one is rude. It picks either one.', 'Nothing in its training said which one people prefer. That’s what their feedback adds.'],
  ['chat', 'You write: “Now make it shorter.” It asks: “Make what shorter?”', 'It only got your last message. With the whole chat in front of it, “it” is clear.'],
  ['tools', 'You ask who won yesterday’s match. Its training ended a year ago.', 'No training text can know yesterday. It has to look it up, or it may make something up.'],
];
const missing = () => game({
  id: 'machine-missing', title: 'What’s missing?',
  how: 'Five chatbots with a problem. Which addition would help each one most? We made up these five.',
  start({ body, right, wrong, finish }) {
    const order = shuffle(CASES); let at = 0, hits = 0;
    const play = () => {
      const [id, story, why] = order[at], out = h('div', { class: 'after', role: 'status' });
      const opts = ADDS.map(([key, name]) => h('button', { type: 'button', class: 'opt', text: name, onclick: (e) => {
        const ok = key === id; if (ok) hits++; (ok ? right : wrong)(); at++;
        opts.forEach((b, i) => { b.disabled = true; if (ADDS[i][0] === id) b.classList.add('right'); }); if (!ok) e.currentTarget.classList.add('wrong');
        const go = btn(at < order.length ? 'Next chatbot' : 'See how you did', () => (at < order.length ? play() : finish(hits === 5 ? 3 : hits >= 3 ? 2 : 1, `${hits} of 5 fixed`, 'Under all of it is still the machine you built: it guesses the next piece, again and again.')), 'go');
        out.replaceChildren(P(`**${ok ? 'Yes.' : `Better: ${ADDS.find((a) => a[0] === id)[1].toLowerCase()}.`}** ${why}`), go); go.focus({ preventScroll: true });
      } }));
      body.replaceChildren(h('p', { class: 'hud', text: `Chatbot ${at + 1} of ${order.length} · ${hits} fixed` }), h('p', { class: 'fx-case', text: story }), h('div', { class: 'opts four' }, opts), out);
    };
    play();
  },
});

export async function build(root) {
  const d = await load('broken');
  root.append(
    block('Encoder and decoder', 'You built a machine that writes. The first Transformer had a second half as well, one that only reads.', halves()),
    block('From GPT-2 to a chatbot', 'What if you just ask GPT-2 a question? These are its real answers. It always took its favourite next piece, and we stopped it after 45.', asked(d.ask)),
    block('What today’s chatbots add', 'The exact recipe is different for every chatbot, and companies don’t tell everything. But these five things are common.',
      h('ol', { class: 'fx-adds' }, ADDS.map(([, name, text]) => h('li', {}, h('h3', { text: name }), P(text))))),
    h('div', { class: 'block' }, missing()));
}

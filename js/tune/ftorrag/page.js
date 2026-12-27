// Level 2: Prompt, RAG or fine-tuning? Three ways to repair an answer, and which one to try first
import '../words.js';
import { h } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { opening, sheet, words, cinema, block, table, two, T, real, pic, slab, label } from '../kit.js';
import { answers } from './bench.js';
import { repair } from './game.js';

const PY = `from openai import OpenAI

client = OpenAI(
    base_url="http://localhost:11434/v1", api_key="none"
)

rules = "At most two sentences."       # prompt
page = search("Can I send it back?")   # RAG
model = "qwen2.5:7b"                   # or your fine-tuned one

answer = client.chat.completions.create(
    model=model,
    messages=[
        {"role": "system", "content": f"{rules}\\n{page}"},
        {"role": "user", "content": "Can I send it back?"},
    ],
)`;
const TS = `import OpenAI from "openai";

const client = new OpenAI({
  baseURL: "http://localhost:11434/v1", apiKey: "none",
});

const rules = "At most two sentences.";             // prompt
const page = await search("Can I send it back?");   // RAG
const model = "qwen2.5:7b";                         // or your fine-tuned one

const answer = await client.chat.completions.create({
  model,
  messages: [
    { role: "system", content: \`\${rules}\\n\${page}\` },
    { role: "user", content: "Can I send it back?" },
  ],
});`;
export async function build(root) {
  root.append(opening({ title: 'Prompt, RAG or fine-tuning?', lede: 'A model gives a bad answer. What’s missing: an instruction, knowledge, or a different behaviour?', desk: answers() }), sheet(
    words('prompt', 'rag', 'finetuning', 'eval'),
    cinema('ftorrag', 'Prompt, RAG or fine-tuning?', 36),
    block('What each of them changes', 'They don’t compete with each other. Each repairs something different.', table('Prompt, RAG and fine-tuning compared', ['', 'Prompt', 'RAG', 'Fine-tuning'], [['It gives the model', 'Instructions', 'Knowledge', 'A new behaviour'], ['What changes', 'The text that you send', 'The text that you send: found passages are added', 'The weights of the model'], ['How fast you can change it', 'In minutes', 'As soon as the document is changed', 'With a new training'], ['Good for', 'Trying things out, simple rules', 'Private or changing facts, with a source', 'A fixed format or tone, narrow tasks, shorter prompts'], ['What it can’t do', 'Give the model facts that it doesn’t have, unless you write them into the prompt', 'Make the model follow a style', 'Keep facts up to date']])),
    block('The order', 'Start with the cheapest thing, and measure after each step. You need an **eval** for that: a fixed set of test cases with the right answers.', h('ol', { class: 'ft-steps' }, [['Write a clear prompt', 'With the rules, the format and two or three examples.'], ['Measure', 'Which cases are still wrong, and why?'], ['Knowledge is missing? Add RAG', 'The right passage goes into the prompt.'], ['The behaviour is still wrong? Fine-tune', 'Or fine-tune when the prompt works, but it’s too long, too slow or too expensive.'], ['Measure again', 'Compare with the best prompt, not with your first one.']].map(([a, b]) => h('li', {}, h('b', { text: a }), h('span', { text: b }))))),
    block('Where each one sits in the code', 'The request is the same every time. A prompt and RAG change the messages, and fine-tuning changes the name of the model.', two(['Python', PY], ['TypeScript', TS, true]), T('`search` stands for your own search in the help pages.')),
    h('div', { class: 'block' }, repair()),
    block('Three quick questions', null, questions('ftorrag', [
      { q: 'The model doesn’t know your return policy. What helps?', a: 1, pic: pic('A question, and a page with the rules beside it', slab(34, 60, 110, 'Return it?', '#fffaf0') + slab(176, 34, 110, 'Our rules', '#f3cdb6', '#26301f', 104)), o: ['Fine-tuning', 'RAG', 'A higher temperature'], why: 'That’s knowledge, and it can change. RAG puts the current page into the prompt, and you can show the source.' },
      { q: 'Your prompt with 3,000 words of style rules works well, but it’s slow and expensive. What can you try?', a: 0, pic: pic('A very long prompt and a short one', slab(60, 26, 70, 'prompt', '#fffaf0', '#26301f', 128) + label(160, 98, '→', 30) + slab(190, 78, 70, 'prompt', '#f3cdb6')), o: ['Fine-tune on good answers', 'Add RAG', 'Make the prompt longer'], why: 'After fine-tuning, the style is in the weights. The prompt can be short, or a smaller model can do the job.' },
      { q: 'What do you try first?', a: 2, pic: pic('Three steps, from low to high', slab(40, 120, 72, '1', '#f3cdb6') + slab(124, 80, 72, '2', '#e9c2a8', '#26301f', 80) + slab(208, 40, 72, '3', '#b4471d', '#fff', 120)), o: ['Fine-tuning', 'RAG and fine-tuning together', 'A better prompt'], why: 'A prompt costs minutes. Very often, it’s enough. If it isn’t, your eval shows what’s missing.' },
    ])), real('The answers on the desk were really written by the open model Qwen2.5 7B, on a computer of ours, and saved. The shop and its rules are made up. In the game, the apps, their answers and the days of work are made up, too.')));
}

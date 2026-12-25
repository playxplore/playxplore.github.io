// What happens in each film of "LangChain & LangGraph" (the words are in films/paper.json): one clear picture for every line, always with the real terms. The parts are in films/diagram.js.
import { film } from '../diagram.js';
const row = (n, w, gap) => Array.from({ length: n }, (_, i) => 960 + (i - (n - 1) / 2) * (w + gap));      // n boxes side by side

export default {
  needit: film(({ at, box, arrow, ball, head, say, P }) => {
    const X = row(4, 350, 90), chain = (t, o = {}) => { ['look up', 'write', 'ask the\neditor', 'send'].forEach((s, i) => box(s, X[i], 500, t, { w: 350, h: 170, a: o.a ? o.a + i * 0.28 : -9, on: o.on?.[i] || [], done: o.done?.[i] ?? 1e9 })); [0, 1, 2].forEach((i) => arrow(P(X[i] + 180, 500, X[i + 1] - 184, 500), t, { a: o.a ? o.a + 0.3 + i * 0.28 : -9 })); };
    return [
      (t) => { box('text', 330, 540, t, { w: 280, a: at(0, 0.45) }); arrow(P(480, 540, 730, 540), t, { a: at(0, 0.5) }); box('language\nmodel', 960, 540, t, { w: 440, h: 230, red: true, size: 66, a: at(0) - 0.2 }); arrow(P(1190, 540, 1440, 540), t, { a: at(0, 0.75) }); box('text', 1590, 540, t, { w: 280, a: at(0, 0.85) }); },
      (t) => { head('A real app', t, at(1) - 0.2); [['looks\nthings up', 0.38], ['follows\nsteps', 0.58], ['doesn’t lose\nits work', 0.8]].forEach(([s, f], i) => box(s, [400, 960, 1520][i], 560, t, { w: 460, h: 260, size: 66, a: at(1, f) })); },
      (t) => { head('LangChain', t, at(2) - 0.2); ['models', 'tools', 'middleware'].forEach((s, i) => box(s, [400, 960, 1520][i], 400, t, { w: 420, a: at(2, 0.25 + i * 0.1) })); box('agent', 960, 720, t, { w: 560, h: 220, size: 96, red: true, a: at(2, 0.85) }); say('a library of ready-made parts', 940, t, { a: at(2, 0.3) }); },
      (t) => { head('LangChain: an agent', t); box('model', 500, 520, t, { w: 420, h: 200, red: true, size: 72, on: [[at(3), at(3, 0.35)], [at(3, 0.75)]] }); box('your\nfunctions', 1420, 520, t, { w: 420, h: 200, size: 62, on: [[at(3, 0.4), at(3, 0.7)]] }); const go = 'M560 410C760 250 1160 250 1360 404', back = 'M1360 636C1160 780 760 780 560 636'; arrow(go, t, { a: at(3, 0.15), text: '“please search”', tx: 960, ty: 312 }); arrow(back, t, { a: at(3, 0.45), text: 'result', tx: 960, ty: 742 }); for (let i = 0; i < 6; i++) { ball(go, t, at(3, 0.35) + i * 1.9, 0.8); ball(back, t, at(3, 0.35) + 0.95 + i * 1.9, 0.8); } box('answer', 500, 890, t, { w: 420, h: 120, a: at(3, 0.95) }); arrow(P(500, 624, 500, 824), t, { a: at(3, 0.9) }); },
      (t) => { head('LangGraph', t, at(4) - 0.2); chain(t, { a: at(4, 0.3) }); say('you decide which step comes next', 820, t, { a: at(4, 0.65) }); },
      (t) => { head('LangGraph', t); const d = [at(5, 0.1), at(5, 0.3), at(5, 0.98)]; chain(t, { done: d, on: [[], [[at(5, 0.1), at(5, 0.3)]], [[at(5, 0.5), at(5, 0.98)]], [[at(5, 0.98)]]] }); say('saved', 660, t, { x: X[0], size: 50, a: d[0] }); say('saved', 660, t, { x: X[1], size: 50, a: d[1] }); say('waits for a person', 660, t, { x: X[2], size: 44, red: true, a: at(5, 0.6) }); },
      (t) => { box('LangChain', 510, 400, t, { w: 700, h: 200, size: 96, red: true, a: at(6, 0.2) }); say('the model decides', 640, t, { x: 510, size: 70, a: at(6, 0.12) }); box('LangGraph', 1410, 400, t, { w: 700, h: 200, size: 96, red: true, a: at(6, 0.8) }); say('you decide the steps', 640, t, { x: 1410, size: 70, a: at(6, 0.6) }); },
    ];
  }, { tears: [1, 2, 4, 6], cues: [[5, 0.1, 'click'], [5, 0.3, 'click'], [5, 0.98, 'chime']] }),

  writers: film(({ at, box, arrow, head, say, msg, code, P }) => {
    const S = ['system', 'Answer in two short sentences.'], U = ['user', 'When was the harbour clock repaired?'], A = ['assistant', 'It was repaired on 12 May.'], N = ['user', 'And who paid for it?'], X = 640;
    return [
      (t) => { head('One line decides which model', t, at(0) - 0.2); const swap = at(0, 0.72); code(['model = init_chat_model(', t < swap ? '    "ollama:llama3.1"' : '    "openai:gpt-…"', ')', '', 'answer = model.invoke(messages)'], 960, 560, 62, t, { a: at(0, 0.1), w: 1360, mark: ['"ollama', '"openai'] }); },
      (t) => { head('A list of messages', t, at(1) - 0.2); msg(...S, X, 330, t, { w: 1060, a: at(1, 0.55) }); msg(...U, X, 470, t, { w: 1060, a: at(1, 0.8) }); arrow(P(1200, 400, 1380, 400), t, { a: at(1, 0.85) }); box('model', 1600, 400, t, { w: 380, h: 220, size: 76, red: true, a: at(1, 0.1) }); },
      (t) => { head('A list of messages', t); msg(...S, X, 330, t, { w: 1060, dim: [[at(2, 0.52)]] }); msg(...U, X, 470, t, { w: 1060, dim: [[0, at(2, 0.52)]] }); arrow(P(1200, 400, 1380, 400), t); box('model', 1600, 400, t, { w: 380, h: 220, size: 76, red: true }); say('system: your rules', 700, t, { x: X, a: at(2, 0.1) }); say('user: the question', 820, t, { x: X, a: at(2, 0.6) }); },
      (t) => { head('A list of messages', t); msg(...S, X, 330, t, { w: 1060 }); msg(...U, X, 470, t, { w: 1060 }); arrow(P(1200, 400, 1380, 400), t); box('model', 1600, 400, t, { w: 380, h: 220, size: 76, red: true, on: [[at(3), at(3, 0.7)]] }); msg(...A, X, 610, t, { w: 1060, a: at(3, 0.75) }); arrow('M1600 520C1600 610 1500 610 1196 610', t, { a: at(3, 0.65) }); },
      (t) => { head('No memory', t, at(4) - 0.1); msg(...S, X, 330, t, { w: 1060, dim: [[at(4, 0.3)]] }); msg(...U, X, 470, t, { w: 1060, dim: [[at(4, 0.3)]] }); msg(...A, X, 610, t, { w: 1060, dim: [[at(4, 0.3)]] }); box('model', 1600, 400, t, { w: 380, h: 220, size: 76, red: true, sub: t > at(4, 0.3) ? 'knows nothing' : '' }); },
      (t) => { head('Send everything again', t, at(5) - 0.1); [S, U, A].forEach((m, i) => msg(...m, X, 330 + i * 140, t, { w: 1060, a: at(5, 0.35 + i * 0.12) })); msg(...N, X, 750, t, { w: 1060, a: at(5, 0.12) }); arrow(P(1200, 540, 1380, 540), t, { a: at(5, 0.8) }); box('model', 1600, 540, t, { w: 380, h: 220, size: 76, red: true, on: [[at(5, 0.9)]] }); },
      (t) => { head('The list keeps growing', t, at(6) - 0.1); for (let i = 0; i < 7; i++) { const k = t - at(6, 0.1 + i * 0.12); if (k < 0) continue; box('', 380 + i * 190, 860 - (i + 1) * 40, t, { w: 140, h: (i + 1) * 80, red: i > 4, a: at(6, 0.1 + i * 0.12) }); } say('more text, more cost, more time', 960, t, { a: at(6, 0.5) }); },
    ];
  }, { tears: [1, 4, 6] }),

  labels: film(({ at, box, arrow, ball, head, say, code, record, P }) => {
    const go = 'M700 450C860 330 1060 330 1200 440', back = 'M1200 660C1060 780 860 780 700 660', M = (t, o) => box('model', 480, 550, t, { w: 420, h: 230, size: 78, red: true, ...o }), F = (t, o) => box('your app', 1440, 550, t, { w: 460, h: 230, size: 72, sub: 'search_archive()', ...o });
    return [
      (t) => { M(t, { a: at(0) - 0.2 }); box('your\ndatabase', 1440, 550, t, { w: 460, h: 230, size: 66, a: at(0, 0.6) }); arrow(P(710, 550, 1190, 550), t, { a: at(0, 0.62), dash: true }); if (t > at(0, 0.75)) say('no way in', 420, t, { red: true, a: at(0, 0.75) }); },
      (t) => { head('A tool is one of your functions', t, at(1, 0.55)); M(t); F(t, { a: at(1, 0.25) }); arrow(go, t, { a: at(1, 0.35), text: '“please …”', tx: 955, ty: 330 }); },
      (t) => { head('What the model sees', t, at(2) - 0.1); record('Tool', [['name', [[at(2, 0.3), 'search_archive']]], ['description', [[at(2, 0.42), 'Searches old articles']]], ['inputs', [[at(2, 0.55), 'query: text']]]], 700, 540, t, { a: at(2) - 0.1, w: 1040, size: 52, mid: 0.36 }); box('your code', 1570, 540, t, { w: 440, h: 220, size: 66, dark: true, sub: 'the model never sees it', a: at(2, 0.78) }); },
      (t) => { M(t, { on: [[at(3), at(3, 0.5)]] }); F(t); arrow(go, t, { text: 'search_archive("harbour clock")', tx: 955, ty: 320, size: 46, a: at(3, 0.3) }); ball(go, t, at(3, 0.75), 0.9); },
      (t) => { M(t, { on: [[at(4, 0.95)]] }); F(t, { on: [[at(4), at(4, 0.5)]] }); arrow(go, t, { dim: [[0]] }); arrow(back, t, { a: at(4, 0.5), text: 'result: “… repaired on 12 May”', tx: 955, ty: 790, size: 46 }); ball(back, t, at(4, 0.8), 0.9); },
      (t) => { M(t, { on: [[at(5) - 0.4]] }); F(t); arrow(back, t, { dim: [[0]] }); say('“It was repaired on 12 May.”', 850, t, { size: 78, a: at(5, 0.25) }); },
      (t) => { head('The description decides', t, at(6) - 0.1); code(['Useful tool.'], 960, 380, 62, t, { a: at(6, 0.1), w: 1240 }); code(['Searches old articles. Use it for', 'things that happened before today.'], 960, 680, 62, t, { a: at(6, 0.35), w: 1400 }); if (t > at(6, 0.2)) box('✗', 210, 380, t, { w: 120, h: 120, size: 80, red: true, a: at(6, 0.2) }); if (t > at(6, 0.5)) box('✓', 140, 680, t, { w: 120, h: 120, size: 80, a: at(6, 0.5) }); },
    ];
  }, { tears: [2, 3, 6], cues: [[0, 0.75, 'error', 0.25], [5, 0.25, 'chime', 0.3]] }),

  puppet: film(({ at, box, arrow, ball, head, say, code, P }) => {
    const go = 'M560 410C760 250 1160 250 1360 404', back = 'M1360 676C1160 820 760 820 560 676', M = (t, o) => box('model', 500, 540, t, { w: 420, h: 240, size: 80, red: true, ...o }), F = (t, o) => box('tools', 1420, 540, t, { w: 420, h: 240, size: 80, ...o }), LOOP = (t, o = {}) => { arrow(go, t, { text: 'use a tool', tx: 960, ty: 312, ...o }); arrow(back, t, { text: 'result', tx: 960, ty: 782, ...o }); };
    return [
      (t) => { head('An agent', t, at(0) - 0.2); M(t, { a: at(0, 0.35) }); F(t, { a: at(0, 0.55) }); LOOP(t, { a: at(0, 0.8) }); },
      (t) => { head('1. The model decides', t, at(1) - 0.1); M(t, { on: [[at(1)]] }); F(t); LOOP(t, { dim: [[0]] }); say('a tool, or an answer?', 960, t, { a: at(1, 0.35), size: 72 }); },
      (t) => { head('2. Your app runs the tool', t, at(2) - 0.1); M(t); F(t, { on: [[at(2, 0.3), at(2, 0.75)]] }); LOOP(t); ball(go, t, at(2, 0.05), 0.9); ball(back, t, at(2, 0.75), 1); },
      (t) => { head('3. The model decides again', t, at(3) - 0.1); M(t, { on: [[at(3)]] }); F(t); LOOP(t); },
      (t) => { head('Again and again', t, at(4) - 0.1); M(t); F(t); LOOP(t); for (let i = 0; i < 2; i++) { ball(go, t, at(4, 0.02) + i * 1.5, 0.7); ball(back, t, at(4, 0.02) + 0.75 + i * 1.5, 0.7); } box('answer', 500, 920, t, { w: 420, h: 120, a: at(4, 0.42) }); arrow(P(500, 664, 500, 856), t, { a: at(4, 0.36) }); box('limit', 1420, 920, t, { w: 420, h: 120, dark: true, a: at(4, 0.85) }); },
      (t) => { head('create_agent', t, at(5) - 0.1); code(['agent = create_agent(', '    model="ollama:llama3.1",', '    tools=[search_archive],', '    system_prompt="You answer readers.",', ')'], 960, 580, 62, t, { a: at(5, 0.2), w: 1560, cps: 46, mark: ['model=', 'tools=', 'system_prompt='] }); },
      (t) => { box('normal program', 500, 400, t, { w: 700, h: 180, size: 72, a: at(6) - 0.2 }); say('your code decides', 620, t, { x: 500, size: 66, a: at(6, 0.25) }); box('agent', 1420, 400, t, { w: 700, h: 180, size: 84, red: true, a: at(6, 0.6) }); say('the model decides', 620, t, { x: 1420, size: 66, a: at(6, 0.78) }); },
    ];
  }, { tears: [5, 6] }),

  frame: film(({ at, box, arrow, head, say, code, record, P }) => {
    const TEXT = ['It was around eleven,', 'near the harbour, I think.'], R = (t, list, o) => record('Fields', [['time', list[0]], ['place', list[1]], ['sure', list[2]]], 1330, 560, t, { w: 900, size: 58, mid: 0.36, ...o });
    return [
      (t) => { code(TEXT, 960, 460, 78, t, { a: at(0) - 0.1, w: 1240, title: 'The model writes', cps: 40 }); box('program', 960, 830, t, { w: 460, h: 160, size: 64, dark: true, a: at(0, 0.6) }); if (t > at(0, 0.72)) say('???', 830, t, { x: 1380, red: true, size: 90, a: at(0, 0.72) }); },
      (t) => { head('A program needs fields', t, at(1) - 0.1); R(t, [[[at(1, 0.55), '22:55']], [[at(1, 0.72), 'Harbour']], [[at(1, 0.9), '2 of 5']]], { a: at(1, 0.15) }); code(TEXT, 440, 560, 44, t, { w: 720 }); },
      (t) => { head('The schema', t, at(2, 0.1)); record('What’s allowed', [['time', [[at(2, 0.4), 'HH:MM, or empty']]], ['place', [[at(2, 0.55), 'one of four, or empty']]], ['sure', [[at(2, 0.7), 'a number from 1 to 5']]]], 960, 570, t, { a: at(2, 0.1), w: 1240, size: 62, mid: 0.32 }); },
      (t) => { head('Fill in and check', t, at(3) - 0.1); box('model', 420, 560, t, { w: 400, h: 220, size: 76, red: true, on: [[at(3), at(3, 0.5)]] }); arrow(P(630, 560, 860, 560), t, { a: at(3, 0.1) }); R(t, [[[at(3, 0.25), '22:55']], [[at(3, 0.38), 'Harbour']], [[at(3, 0.5), '10', 'bad']]], {}); if (t > at(3, 0.8)) say('check: 10 isn’t allowed', 930, t, { red: true, a: at(3, 0.85) }); },
      (t) => { head('Try again', t, at(4) - 0.1); box('model', 420, 560, t, { w: 400, h: 220, size: 76, red: true, on: [[at(4, 0.4), at(4, 0.9)]] }); arrow('M900 830C760 960 420 940 420 690', t, { a: at(4, 0.15), text: 'error: 1 to 5 only', tx: 760, ty: 950 }); arrow(P(630, 560, 860, 560), t); R(t, [[[-9, '22:55']], [[-9, 'Harbour']], [[-9, '10', 'bad'], [at(4, 0.95), '2']]], {}); },
      (t) => { head('Structured output', t, at(5) - 0.1); record('Fields', [['time', [[-9, '22:55']]], ['place', [[-9, 'Harbour']]], ['sure', [[-9, '2']]]], 700, 560, t, { w: 860, size: 58, mid: 0.36 }); arrow(P(1150, 560, 1370, 560), t, { a: at(5, 0.4) }); box('program', 1600, 560, t, { w: 420, h: 200, size: 66, dark: true, a: at(5, 0.4), done: at(5, 0.95) }); },
      (t) => { box('the format is right', 960, 380, t, { w: 1000, h: 170, size: 78, a: at(6, 0.2), done: at(6, 0.55) }); box('is the content true?', 960, 660, t, { w: 1000, h: 170, size: 78, red: true, a: at(6, 0.7) }); say('Check that separately.', 890, t, { a: at(6, 1) }); },
    ];
  }, { tears: [1, 3, 6], cues: [[3, 0.8, 'error', 0.22], [4, 0.95, 'chime', 0.25]] }),

  proofers: film(({ at, box, arrow, ball, head, say, msg, P }) => {
    const Y = 560, IN = P(470, Y, 740, Y), OUT = P(1180, Y, 1450, Y), M = (t, o) => box('model', 960, Y, t, { w: 420, h: 220, size: 80, red: true, ...o }), LINE = (t) => { box('request', 300, Y, t, { w: 330, h: 150, size: 58 }); arrow(IN, t); M(t); arrow(OUT, t); box('answer', 1620, Y, t, { w: 330, h: 150, size: 58 }); };
    return [
      (t) => { LINE(t); for (let i = 0; i < 5; i++) { ball(IN, t, at(0, 0.05) + i * 1.5, 0.7); ball(OUT, t, at(0, 0.05) + 0.75 + i * 1.5, 0.7); } say('Where can you step in?', 860, t, { a: at(0, 0.6), red: true }); },
      (t) => { head('Middleware', t, at(1) - 0.1); LINE(t); box('before', 605, 330, t, { w: 320, h: 130, a: at(1, 0.55) }); arrow(P(605, 400, 605, 520), t, { a: at(1, 0.6) }); box('after', 1315, 330, t, { w: 320, h: 130, a: at(1, 0.68) }); arrow(P(1315, 400, 1315, 520), t, { a: at(1, 0.72) }); },
      (t) => { head('Before the call', t, at(2) - 0.1); const gone = t > at(2, 0.55); msg('user', gone ? 'Please call me: █████████' : 'Please call me: 555-0142', 960, 420, t, { w: 1160 }); box('remove private data', 960, 640, t, { w: 700, h: 140, size: 56, dark: true, on: [[at(2, 0.3), at(2, 0.7)]] }); arrow(P(960, 720, 960, 830), t); box('model', 960, 910, t, { w: 420, h: 130, size: 64, red: true }); },
      (t) => { head('Around the call', t, at(3) - 0.1); box('request', 330, 560, t, { w: 330, h: 150, size: 58 }); box('model', 1000, 400, t, { w: 420, h: 180, size: 72, dim: [[at(3, 0.75)]], sub: t > at(3, 0.75) ? 'down' : '' }); box('second model', 1000, 720, t, { w: 520, h: 180, size: 66, red: true, a: at(3, 0.35), on: [[at(3, 0.85)]] }); arrow('M500 540C620 520 640 400 780 400', t, { dim: [[at(3, 0.75)]] }); arrow('M500 580C620 600 640 720 730 720', t, { a: at(3, 0.8), on: [[at(3, 0.85)]] }); },
      (t) => { head('After the call', t, at(4) - 0.1); box('model', 360, 560, t, { w: 400, h: 200, size: 74, red: true }); arrow(P(570, 560, 750, 560), t); box('check the answer', 1010, 560, t, { w: 500, h: 170, size: 58, dark: true, on: [[at(4, 0.3)]] }); arrow(P(1270, 560, 1440, 560), t, { a: at(4, 0.6) }); box('answer', 1620, 560, t, { w: 330, h: 150, size: 58, a: at(4, 0.6), done: at(4, 0.95) }); },
      (t) => { head('A list, in this order', t, at(5) - 0.1); [['1. remove private data', 0.55], ['2. shorten the conversation', 0.15], ['3. limit the calls', 0.2]].forEach(([s, f], i) => box(s, 960, 360 + i * 190, t, { w: 1060, h: 150, size: 64, a: at(5, 0.1 + i * 0.1), on: i ? [] : [[at(5, 0.6)]], red: !i })); },
      (t) => { head('Always set a limit', t, at(6) - 0.1); const n = Math.min(5, Math.max(1, Math.floor((t - at(6, 0.1)) * 1.6) + 1)); for (let i = 0; i < 5; i++) box(String(i + 1), 440 + i * 260, 540, t, { w: 190, h: 190, size: 90, a: at(6, 0.1) + i * 0.62 }); if (n === 5) say('5 calls: stop', 830, t, { red: true, size: 90, a: at(6, 0.1) + 3.2 }); },
    ];
  }, { tears: [2, 3, 4, 5, 6], cues: [[2, 0.55, 'click', 0.3], [4, 0.95, 'chime', 0.25]] }),

  folder: film(({ at, box, arrow, ball, head, say, code, record, P }) => {
    const N = (t, o = []) => { ['read', 'call', 'write'].forEach((s, i) => box(s, 420 + i * 540, 360, t, { w: 340, h: 140, size: 60, ...(o[i] || {}) })); arrow(P(594, 360, 786, 360), t); arrow(P(1134, 360, 1326, 360), t); }, S = (t, w, o = {}) => record('State', [['tip', [[-9, 'hole in the sky']]], ['place', [[-9, 'Fold Street']]], ['witness', w]], 960, 760, t, { w: 1000, size: 50, mid: 0.36, ...o });
    return [
      (t) => { N(t); record('State', [['tip', [[-9, 'hole in the sky']]], ['place', [[-9, '']]], ['witness', [[-9, '']]]], 960, 760, t, { w: 1000, size: 50, mid: 0.36, a: at(0, 0.8) }); },
      (t) => { head('State', t, at(1) - 0.1); record('State', [['tip', [[at(1, 0.55), 'hole in the sky']]], ['place', [[at(1, 0.7), 'Fold Street']]], ['witness', [[at(1, 0.9), '']]]], 960, 560, t, { w: 1200, size: 68, mid: 0.36 }); say('one record, with fields', 880, t, { a: at(1, 0.25) }); },
      (t) => { N(t, [{ done: -9 }, { on: [[at(2, 0.1)]] }]); S(t, [[-9, '']]); const up = P(960, 590, 960, 444); arrow(up, t, { a: at(2, 0.2), text: 'reads everything', tx: 1330, ty: 520 }); },
      (t) => { N(t, [{ done: -9 }, { on: [[0, at(3, 0.4)]], done: at(3, 0.5) }]); const down = P(960, 440, 960, 584); arrow(down, t, { a: at(3, 0.05), text: 'returns: witness = the baker', tx: 1430, ty: 520 }); ball(down, t, at(3, 0.45), 0.7); S(t, [[-9, ''], [at(3, 0.7), 'the baker']]); },
      (t) => { head('Not returned? Lost.', t, at(4, 0.2)); code(['def call(state):', '    state["witness"] = "the baker"', '    return {}'], 960, 420, 58, t, { a: at(4) - 0.2, w: 1260, mark: ['{}'] }); S(t, [[-9, '']], {}); },
      (t) => { head('The same field twice', t, at(5, 0.1)); record('State', [['note', [[at(5, 0.25), 'Fold Street'], [at(5, 0.75), '23:10', 'bad']]]], 960, 640, t, { w: 1000, size: 68, mid: 0.36 }); box('node A', 480, 370, t, { w: 340, h: 130, on: [[at(5, 0.15), at(5, 0.45)]] }); box('node B', 1440, 370, t, { w: 340, h: 130, on: [[at(5, 0.6)]] }); say('The new value replaces the old one.', 870, t, { a: at(5, 0.75), red: true, size: 58 }); },
      (t) => { head('One fact, one field', t, at(6) - 0.1); record('State', [['place', [[at(6, 0.2), 'Fold Street']]], ['time', [[at(6, 0.4), '23:10']]], ['witness', [[at(6, 0.6), 'the baker']]]], 960, 570, t, { w: 1200, size: 68, mid: 0.36 }); },
    ];
  }, { tears: [1, 2, 4, 5, 6], cues: [[3, 0.7, 'click', 0.3], [4, 0.6, 'error', 0.2]] }),

  tubes: film(({ at, box, arrow, ball, head, say, code, P }) => {
    const A = [260, 540], B = [740, 540], X = [1220, 360], Y = [1220, 740], Z = [1680, 360], up = 'M930 510C1010 480 1000 360 1046 360', dn = 'M930 570C1010 600 1000 740 1046 740', G = (t, o = {}) => { box('START', ...A, t, { w: 270, h: 120, dark: true, a: o.a ?? -9 }); arrow(P(400, 540, 546, 540), t, { a: o.b ?? -9 }); box('check', ...B, t, { w: 370, h: 150, a: o.a ?? -9, on: o.check || [] }); arrow(up, t, { a: o.c ?? -9, on: o.up || [], dim: o.dimUp || [] }); arrow(dn, t, { a: o.c ?? -9, on: o.dn || [], dim: o.dimDn || [] }); box('write', ...X, t, { w: 340, h: 140, a: o.a ?? -9, on: o.write || [] }); box('wastebasket', ...Y, t, { w: 340, h: 140, size: 50, a: o.a ?? -9, on: o.bin || [] }); arrow(P(1394, 360, 1536, 360), t, { a: o.b ?? -9 }); box('END', ...Z, t, { w: 280, h: 120, dark: true, a: o.a ?? -9 }); };
    return [
      (t) => { head('A graph', t, at(0) - 0.1); G(t, { a: at(0, 0.3), b: at(0, 0.8), c: at(0, 0.85) }); },
      (t) => { head('Node: one step', t, at(1) - 0.1); box('check', 480, 560, t, { w: 480, h: 220, size: 90, on: [[at(1)]] }); arrow(P(750, 560, 900, 560), t, { a: at(1, 0.45) }); code(['def check(state):', '    ok = is_true(state["tip"])', '    return {"ok": ok}'], 1390, 560, 46, t, { a: at(1, 0.45), w: 900 }); },
      (t) => { head('Edge: what comes next', t, at(2) - 0.1); box('check', 480, 480, t, { w: 440, h: 190, size: 80 }); box('write', 1440, 480, t, { w: 440, h: 190, size: 80 }); const d = P(710, 480, 1210, 480); arrow(d, t, { a: at(2, 0.1), on: [[at(2, 0.2)]] }); ball(d, t, at(2, 0.6), 1.1); code(['add_edge("check", "write")'], 960, 760, 58, t, { a: at(2, 0.6) }); },
      (t) => { head('Conditional edge', t, at(3, 0.45)); G(t, { check: [[at(3)]], up: [[at(3, 0.5)]], dn: [[at(3, 0.5)]] }); },
      (t) => { head('Conditional edge', t); code(['def choose(state):', '    if state["ok"]:', '        return "write"', '    return "wastebasket"'], 960, 560, 66, t, { a: at(4) - 0.1, w: 1240, mark: ['"write"', '"wastebasket"'] }); },
      (t) => { G(t, { check: [], up: [[at(5), at(5, 0.5)]], write: [[at(5, 0.25), at(5, 0.5)]], dn: [[at(5, 0.55)]], bin: [[at(5, 0.75)]], dimDn: [[at(5), at(5, 0.5)]], dimUp: [[at(5, 0.55)]] }); ball(up, t, at(5, 0.05), 0.8); ball(dn, t, at(5, 0.58), 0.8); say(t < at(5, 0.52) ? 'true: write about it' : 'nonsense: throw it away', 950, t, { a: t < at(5, 0.52) ? at(5, 0.05) : at(5, 0.55), size: 66 }); },
      (t) => { head('That’s a graph', t, at(6, 0.6)); G(t); },
    ];
  }, { tears: [1, 2, 3, 4, 5] }),

  column: film(({ at, box, arrow, ball, head, say, code, record, P }) => {
    const l = 'M480 430C520 560 640 640 720 660', r = 'M1440 430C1400 560 1280 640 1200 660', AB = (t, o = {}) => { box('node A', 440, 350, t, { w: 380, h: 140, sub: '“Hole in the sky”', on: o.on || [] }); box('node B', 1480, 350, t, { w: 380, h: 140, sub: '“Kite on roof”', on: o.on || [] }); arrow(l, t, { a: o.a ?? -9 }); arrow(r, t, { a: o.a ?? -9 }); };
    return [
      (t) => { AB(t, { on: [[at(0), at(0, 0.5)]], a: at(0, 0.55) }); record('State', [['headlines', [[-9, '']]]], 960, 760, t, { w: 1000, size: 60, mid: 0.44, a: at(0, 0.5) }); },
      (t) => { AB(t); record('State', [['headlines', [[-9, '? ? ?', 'bad']]]], 960, 760, t, { w: 1000, size: 60, mid: 0.44 }); say('InvalidUpdateError', 560, t, { red: true, size: 84, a: at(1, 0.65) }); },
      (t) => { head('Reducer', t, at(2, 0.7)); code(['headlines: Annotated[list, operator.add]'], 960, 560, 60, t, { a: at(2) - 0.1, mark: ['operator.add]'] }); say('the field', 740, t, { x: 500, size: 50, a: at(2, 0.2) }); say('its rule', 740, t, { x: 1450, size: 50, red: true, a: at(2, 0.4) }); },
      (t) => { head('Reducer', t); box('old value', 380, 420, t, { w: 440, h: 150, a: at(3, 0.2) }); box('new value', 380, 720, t, { w: 440, h: 150, a: at(3, 0.4) }); arrow('M610 420C700 430 720 520 760 540', t, { a: at(3, 0.45) }); arrow('M610 720C700 710 720 620 760 600', t, { a: at(3, 0.45) }); box('reducer', 980, 570, t, { w: 420, h: 200, size: 72, red: true, a: at(3) - 0.1, on: [[at(3, 0.5), at(3, 0.8)]] }); arrow(P(1200, 570, 1340, 570), t, { a: at(3, 0.75) }); box('result', 1560, 570, t, { w: 400, h: 150, a: at(3, 0.8) }); },
      (t) => { head('Three common rules', t, at(4) - 0.1); [['add to a list', '[a] + [b] = [a, b]', 0.1], ['add up numbers', '12 + 3 = 15', 0.4], ['keep the bigger one', 'max(80, 95) = 95', 0.7]].forEach(([a, b, f], i) => box(a, 960, 360 + i * 210, t, { w: 1000, h: 170, size: 66, sub: b, a: at(4, f) })); },
      (t) => { head('With a reducer', t, at(5) - 0.1); AB(t, {}); ball(l, t, at(5, 0.05), 0.8); ball(r, t, at(5, 0.05), 0.8); record('State', [['headlines', [[-9, ''], [at(5, 0.45), '“Hole in the sky”,']]], ['', [[-9, ''], [at(5, 0.45), '“Kite on roof”']]]], 960, 770, t, { w: 1100, size: 56, mid: 0.4 }); },
      (t) => { head('Without a reducer', t, at(6) - 0.1); record('State', [['title', [[-9, 'old value'], [at(6, 0.6), 'new value', 'bad']]]], 960, 560, t, { w: 1000, size: 76, mid: 0.36 }); say('replaced', 790, t, { a: at(6, 0.75), red: true }); },
    ];
  }, { tears: [2, 4, 5, 6], cues: [[1, 0.65, 'error', 0.25], [5, 0.45, 'chime', 0.25]] }),

  bell: film(({ at, box, arrow, head, say, code, record, P, clamp, g, save, C }) => {
    const bar = (x, y, w, k, name, t, done = false) => save(() => { g.fillStyle = 'rgba(255,255,255,.1)'; g.fillRect(x, y - 42, w, 84); g.fillStyle = done ? '#2f6b45' : C.red; g.fillRect(x, y - 42, w * clamp(k), 84); g.fillStyle = C.white; g.font = '700 48px "Times New Roman"'; g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillText(name, x + 22, y + 2); }), N = ['interview', 'photo', 'weather'], Y = [340, 560, 780], G = (t, o = {}) => { box('START', 330, 560, t, { w: 300, h: 130, dark: true }); N.forEach((n, i) => { arrow([`M490 540C620 500 640 340 760 340`, P(490, 560, 760, 560), `M490 580C620 620 640 780 760 780`][i], t, { a: o.a ? o.a + i * 0.3 : -9 }); box(n, 960, Y[i], t, { w: 390, h: 140, on: o.on?.[i] || [], done: o.done?.[i] ?? 1e9 }); }); if (o.page) { [`M1160 340C1300 340 1320 520 1420 545`, P(1160, 560, 1420, 560), `M1160 780C1300 780 1320 600 1420 575`].forEach((d) => arrow(d, t, { a: o.pa ?? -9 })); box('page', 1600, 560, t, { w: 350, h: 150, a: o.pa ?? -9, on: o.pon || [] }); } };
    return [
      (t) => { head('One after the other', t, at(0) - 0.1); const q = (t - at(0)) / 4.2; N.forEach((n, i) => { bar(250 + i * 480, 480 + i * 130, 460, q * 3 - i, n, t); }); say('takes long', 930, t, { a: at(0, 0.75) }); },
      (t) => { head('At the same time', t, at(1, 0.55)); const q = (t - at(1, 0.55)) / 1.5; N.forEach((n, i) => bar(250, 480 + i * 130, 460, q, n, t)); say('much shorter', 930, t, { a: at(1, 1) }); },
      (t) => { head('Several edges from one node', t, at(2) - 0.1); G(t, { a: at(2, 0.3) }); },
      (t) => { head('One round = one super-step', t, at(3, 0.45)); G(t, { on: N.map(() => [[at(3)]]) }); },
      (t) => { head('Wait for all', t, at(4) - 0.1); const d = [at(4, 0.7), at(4, 0.25), at(4, 0.45)]; G(t, { done: d, on: N.map((_, i) => [[0, d[i]]]), page: true, pa: at(4, 0.95) }); },
      (t) => { G(t, { done: [-9, -9, -9], page: true, pon: [[at(5, 0.6)]] }); head('Then the next node', t, at(5, 0.4)); },
      (t) => { head('Two rounds', t, at(6) - 0.1); G(t, { page: true, on: N.map(() => [[at(6, 0.2), at(6, 0.7)]]), pon: [[at(6, 0.75)]] }); say('round 1', 960, t, { x: 960, size: 56, a: at(6, 0.2) }); say('round 2', 960, t, { x: 1600, size: 56, a: at(6, 0.75) }); },
    ];
  }, { tears: [1, 2], cues: [[4, 0.25, 'click', 0.25], [4, 0.45, 'click', 0.25], [4, 0.7, 'click', 0.25]] }),

  runners: film(({ at, box, arrow, ball, head, say, code, record, P }) => {
    const Y = [300, 460, 620, 780], T4 = ['kite on a roof', 'missing ladder', 'smell of glue', 'stopped clock'], WAY = Y.map((y) => `M560 ${540}C660 ${540} 660 ${y} 770 ${y}`), BACK = Y.map((y) => `M1190 ${y}C1290 ${y} 1290 540 1390 540`), W = (t, o = {}) => { box('messages', 380, 540, t, { w: 350, h: 200, size: 60, sub: '4 today' }); Y.forEach((y, i) => { arrow(WAY[i], t, { a: o.a ? o.a + i * 0.25 : -9 }); box('check', 980, y, t, { w: 400, h: 128, size: 50, sub: T4[i], a: o.a ? o.a + 0.2 + i * 0.25 : -9, on: o.on || [], done: o.done ? o.done + i * 0.2 : 1e9 }); }); };
    return [
      (t) => { box('messages', 960, 480, t, { w: 560, h: 220, size: 88, a: at(0) - 0.2 }); say(['3?', '30?', '7?', '12?'][Math.floor(t * 1.6) % 4], 760, t, { size: 130, red: true, a: at(0, 0.5) }); },
      (t) => { head('Normal edges are fixed', t, at(1) - 0.1); box('messages', 420, 560, t, { w: 400, h: 200, size: 66 }); [400, 560, 720].forEach((y, i) => { arrow(`M630 560C780 560 780 ${y} 920 ${y}`, t, { a: at(1, 0.2 + i * 0.1) }); box('check', 1110, y, t, { w: 360, h: 120, a: at(1, 0.2 + i * 0.1) }); }); say('And number four?', 900, t, { a: at(1, 0.85), red: true, x: 1110 }); },
      (t) => { head('Send', t, at(2, 0.2)); code(['Send("check", {"text": "kite on a roof"})'], 960, 520, 58, t, { a: at(2, 0.25), mark: ['"check",', '{"text":'] }); say('which node', 700, t, { x: 560, size: 50, a: at(2, 0.45) }); say('its own data', 700, t, { x: 1250, size: 50, red: true, a: at(2, 0.8) }); },
      (t) => { head('One Send for every message', t, at(3) - 0.1); W(t, { a: at(3, 0.05), on: [[at(3, 0.6)]] }); },
      (t) => { head('Each worker sees only its own data', t, at(4, 0.2)); W(t); box('state', 1590, 540, t, { w: 350, h: 200, size: 72, dark: true, sub: 'not visible', a: at(4, 0.7) }); },
      (t) => { head('A reducer collects the results', t, at(5) - 0.1); W(t, { done: at(5) - 0.4 }); BACK.forEach((d, i) => { arrow(d, t, { a: at(5, 0.15) }); ball(d, t, at(5, 0.35) + i * 0.15, 0.8); }); box('results', 1590, 540, t, { w: 370, h: 200, size: 68, red: true, sub: t > at(5, 0.7) ? '4 in one list' : '', a: at(5, 0.15) }); },
      (t) => { W(t, { done: -9 }); BACK.forEach((d) => arrow(d, t)); box('results', 1590, 540, t, { w: 370, h: 200, size: 68, red: true, sub: '4 in one list' }); head('Map-reduce', t, at(6, 0.5)); say('map', 940, t, { x: 980, a: at(6, 0.6), size: 60 }); say('reduce', 940, t, { x: 1590, a: at(6, 0.85), size: 60 }); },
    ];
  }, { tears: [1, 2, 3] }),

  redraft: film(({ at, box, arrow, ball, head, say, code, record, P }) => {
    const fwd = P(640, 480, 1050, 480), back = 'M1260 566C1200 790 660 790 500 570', out = P(1480, 480, 1590, 480), G = (t, o = {}) => { box('write', 440, 480, t, { w: 390, h: 170, size: 70, on: o.write || [] }); arrow(fwd, t); box('check', 1270, 480, t, { w: 410, h: 170, size: 70, on: o.check || [] }); if (o.back !== 0) arrow(back, t, { a: o.back ?? -9, text: o.text || '', tx: 880, ty: 760, on: o.hot || [] }); };
    return [
      (t) => { code([t > at(0, 0.6) ? 'BIG SCISSORS SOLD ON FOLD STREET YESTERDAY' : 'BIG SCISSORS SOLD ON FOLD STREET YESTERDAY'], 960, 480, 52, t, { a: at(0) - 0.1, cps: 30, mark: t > at(0, 0.6) ? ['STREET', 'YESTERDAY'] : [] }); say('30 characters allowed, 42 written', 720, t, { a: at(0, 0.6), red: true }); },
      (t) => { head('An edge that leads back', t, at(1) - 0.1); G(t, { back: at(1, 0.25), hot: [[at(1, 0.3)]] }); ball(back, t, at(1, 0.7), 1.1); },
      (t) => { head('Write, check, and back', t, at(2) - 0.1); G(t, { write: [[at(2), at(2, 0.18)], [at(2, 0.98)]], check: [[at(2, 0.2), at(2, 0.55)]], text: '“12 characters too long”', back: at(2, 0.6) }); ball(fwd, t, at(2, 0.14), 0.7); ball(back, t, at(2, 0.72), 1); },
      (t) => { head('The criticism matters', t, at(3) - 0.1); box('“not good”', 520, 400, t, { w: 660, h: 150, size: 60, a: at(3, 0.1) }); say('the next try: nearly the same', 560, t, { x: 520, size: 46, a: at(3, 0.35) }); box('“12 characters too long”', 1400, 400, t, { w: 760, h: 150, size: 56, red: true, a: at(3, 0.7) }); say('the next try: shorter', 560, t, { x: 1400, size: 46, a: at(3, 0.9) }); },
      (t) => { head('Every try costs money', t, at(4, 0.45)); for (let i = 0; i < 6; i++) box(`try ${i + 1}`, 330 + i * 252, 500, t, { w: 214, h: 150, size: 48, a: at(4, 0.1) + i * 0.45 }); say('and still too long', 760, t, { red: true, a: at(4, 0.1) + 2.9 }); },
      (t) => { head('A way out', t, at(5, 0.6)); G(t, { text: '', back: -9 }); record('State', [['tries', [[-9, '1'], [at(5, 0.2), '2'], [at(5, 0.4), '3']]]], 620, 900, t, { w: 560, size: 56, mid: 0.5 }); arrow('M1470 510C1540 560 1560 640 1560 700', t, { a: at(5, 0.6), text: 'after 3 tries', tx: 1640, ty: 600 }); box('a person', 1560, 790, t, { w: 400, h: 150, size: 60, red: true, a: at(5, 0.7) }); },
      (t) => { [['good', 'go on', 0], ['not good', 'back, with criticism', 0.2], ['3 tries', 'a person, or stop', 0.45]].forEach(([a, b, f], i) => { box(a, 560, 330 + i * 210, t, { w: 520, h: 150, size: 66, a: at(6, f) - 0.1, red: i === 2 }); arrow(P(830, 330 + i * 210, 960, 330 + i * 210), t, { a: at(6, f) + 0.1 }); say(b, 330 + i * 210, t, { x: 1370, size: 60, a: at(6, f) + 0.2 }); }); },
    ];
  }, { tears: [1, 3, 4, 5, 6] }),

  carbon: film(({ at, box, arrow, head, say, code, record, P, shade }) => {
    const X = row(4, 350, 90), N = ['read', 'check', 'write', 'print'], C4 = (t, o = {}) => { N.forEach((n, i) => box(n, X[i], 420, t, { w: 350, h: 160, size: 64, on: o.on?.[i] || [], done: o.done?.[i] ?? 1e9, dim: o.dim?.[i] || [] })); [0, 1, 2].forEach((i) => arrow(P(X[i] + 180, 420, X[i + 1] - 184, 420), t)); }, CP = (t, i, a, o = {}) => box(`checkpoint ${i + 1}`, X[i], 660, t, { w: 330, h: 110, size: 42, dark: true, a, ...o });
    return [
      (t) => { C4(t, { on: [[[at(0), at(0, 0.2)]], [[at(0, 0.2), at(0, 0.4)]], [[at(0, 0.4), at(0, 0.8)]]], done: [at(0, 0.2), at(0, 0.4)] }); if (t > at(0, 0.8)) { shade(0.55); say('crash!', 720, t, { red: true, size: 150, a: at(0, 0.82) }); } },
      (t) => { head('Nothing was saved', t, at(1) - 0.1); C4(t, { on: [[[at(1, 0.6)]]] }); say('back to the start', 720, t, { a: at(1, 0.55), x: X[0] + 130, red: true }); },
      (t) => { head('With a checkpointer', t, at(2) - 0.1); C4(t, { on: [[[at(2), at(2, 0.35)]], [[at(2, 0.35), at(2, 0.65)]], [[at(2, 0.65), at(2, 0.95)]], [[at(2, 0.95)]]], done: [at(2, 0.35), at(2, 0.65), at(2, 0.95)] }); [0.35, 0.65, 0.95].forEach((f, i) => CP(t, i, at(2, f))); },
      (t) => { head('Checkpoint', t, at(3, 0.5)); record('Checkpoint 2', [['tip', [[-9, 'hole in the sky']]], ['true', [[-9, 'yes']]], ['next node', [[-9, 'write']]]], 960, 570, t, { w: 1100, size: 64, mid: 0.4, a: at(3) - 0.1 }); },
      (t) => { head('thread_id: the number of the run', t, at(4) - 0.1); code(['config = {"thread_id": "case-7"}', '', 'graph.invoke(None, config)'], 960, 560, 64, t, { a: at(4, 0.2), w: 1400, mark: ['"case-7"}', 'None,'] }); say('nothing new, just go on', 860, t, { a: at(4, 0.7) }); },
      (t) => { head('It goes on', t, at(5) - 0.1); C4(t, { done: [-9, -9, at(5, 1.05)], on: [[], [], [[at(5, 0.5), at(5, 1.05)]], [[at(5, 1.05)]]] }); CP(t, 0, -9); CP(t, 1, -9, { on: [[at(5), at(5, 0.5)]] }); say('only step 3 runs again', 860, t, { a: at(5, 0.55) }); },
      (t) => { head('A chat remembers', t, at(6, 0.1)); box('thread “paula”', 960, 400, t, { w: 700, h: 150, size: 66, red: true, a: at(6) - 0.1 }); ['checkpoint 1', 'checkpoint 2', 'checkpoint 3'].forEach((s, i) => box(s, [460, 960, 1460][i], 660, t, { w: 440, h: 150, size: 52, a: at(6, 0.25 + i * 0.15), sub: ['“I’m Paula.”', '“I have a cat.”', '“What’s my name?”'][i] })); },
    ];
  }, { tears: [1, 2, 3, 4, 5, 6], cues: [[0, 0.82, 'impact-bass-1', 0.3], [2, 0.35, 'click'], [2, 0.65, 'click'], [2, 0.95, 'click'], [5, 1.05, 'chime', 0.25]] }),

  signature: film(({ at, box, arrow, ball, head, say, code, record, P }) => {
    const X = row(3, 440, 130), G = (t, o = {}) => { ['write', 'ask', 'print'].forEach((n, i) => box(n, X[i], 420, t, { w: 440, h: 170, size: 72, on: o.on?.[i] || [], done: o.done?.[i] ?? 1e9 })); [0, 1].forEach((i) => arrow(P(X[i] + 226, 420, X[i + 1] - 230, 420), t)); };
    return [
      (t) => { head('Can’t be undone', t, at(0) - 0.1); [['send an email', 0.4], ['pay', 0.6], ['print', 0.8]].forEach(([s, f], i) => box(s, [400, 960, 1520][i], 560, t, { w: 480, h: 220, size: 68, a: at(0, f) })); },
      (t) => { head('Human in the loop', t, at(1, 0.6)); box('app', 440, 560, t, { w: 400, h: 200, size: 84, a: at(1) - 0.1 }); arrow(P(650, 520, 1240, 520), t, { a: at(1, 0.1), text: '“Print it?”', tx: 945, ty: 430 }); box('a person', 1470, 560, t, { w: 440, h: 200, size: 74, red: true, a: at(1, 0.1) }); arrow(P(1240, 620, 650, 620), t, { a: at(1, 0.35), text: '“Yes.”', tx: 945, ty: 710 }); },
      (t) => { head('interrupt()', t, at(2, 0.2)); G(t, { done: [-9], on: [[], [[at(2, 0.1)]]] }); code(['answer = interrupt("Print it?")'], 960, 700, 58, t, { a: at(2, 0.25), mark: ['interrupt("Print'] }); say('state saved, app stopped', 880, t, { a: at(2, 0.65), red: true }); },
      (t) => { head('It waits', t, at(3) - 0.1); G(t, { done: [-9], on: [[], [[0]]] }); const k = Math.floor((t - at(3)) * 2.4); say(['2 minutes', '20 minutes', '2 hours', '10 hours', '1 day', '2 days'][Math.max(0, Math.min(5, k))], 740, t, { size: 110, a: at(3) - 0.1 }); },
      (t) => { head('Resume', t, at(4, 0.15)); code(['graph.invoke(Command(resume="yes"), config)'], 960, 720, 54, t, { a: at(4, 0.1), mark: ['Command(resume="yes"),'] }); G(t, { done: [-9, at(4, 0.8)], on: [[], [[0, at(4, 0.8)]], [[at(4, 0.85)]]] }); },
      (t) => { head('Careful', t, at(5) - 0.1); const again = t > at(5, 0.4); code(['def ask(state):', '    send_letter()', '    answer = interrupt("Print it?")'], 960, 500, 62, t, { w: 1400, a: at(5) - 0.1, mark: again ? ['def', 'ask(state):', 'send_letter()'] : [] }); if (again) say('starts again from here', 830, t, { red: true, a: at(5, 0.45) }); },
      (t) => { head('First ask, then send', t, at(6) - 0.1); code(['def ask(state):', '    answer = interrupt("Print it?")', '    send_letter()'], 960, 540, 66, t, { w: 1460, a: at(6, 0.1), mark: ['send_letter()'] }); box('✓', 1620, 820, t, { w: 140, h: 140, size: 90, a: at(6, 0.6) }); },
    ];
  }, { tears: [1, 2, 5, 6], cues: [[4, 0.8, 'chime', 0.25]] }),

  backcopy: film(({ at, box, arrow, head, say, code, record, P }) => {
    const X = row(5, 320, 40), V = [['read', '–'], ['find place', 'Fold Street'], ['find time', 'Fold Street'], ['headline', 'Harbour'], ['page', 'Harbour']], ROW = (t, y, o = {}) => V.forEach(([n, p], i) => { if (i < (o.from ?? 0)) return; box(`checkpoint ${i + 1}${o.tail || ''}`, X[i], y, t, { w: 320, h: 150, size: 41, sub: o.fix && i >= 3 ? 'Fold Street' : p, a: o.a ? o.a + (i - (o.from ?? 0)) * 0.22 : -9, on: o.on?.[i] || [], red: !o.fix && i === (o.bad ?? -1), dim: o.dim?.[i] || [] }); });
    return [
      (t) => { code(['HOLE OVER HARBOUR'], 960, 480, 100, t, { a: at(0) - 0.1, w: 1300, face: '"Times New Roman"', title: 'The result' }); say('wrong place', 760, t, { red: true, size: 84, a: at(0, 0.25) }); },
      (t) => { head('Every step was saved', t, at(1) - 0.1); ROW(t, 520, { a: at(1, 0.15) }); say('the state after each step', 760, t, { a: at(1, 0.65) }); },
      (t) => { head('Where did it go wrong?', t, at(2) - 0.1); ROW(t, 520, { bad: t > at(2, 0.55) ? 3 : -1, on: [[], [], [[at(2, 0.05), at(2, 0.5)]], [[at(2, 0.55)]]] }); say(t < at(2, 0.52) ? 'still right' : 'wrong', 760, t, { x: t < at(2, 0.52) ? X[2] : X[3], a: t < at(2, 0.52) ? at(2, 0.1) : at(2, 0.6), red: t >= at(2, 0.52) }); },
      (t) => { head('Change the value', t, at(3) - 0.1); ROW(t, 400, { bad: 3, on: [[], [], [], [[0]]] }); code(['graph.update_state(old.config,', '    {"place": "Fold Street"})'], 960, 740, 58, t, { a: at(3, 0.4), w: 1300, mark: ['"Fold', 'Street"})'] }); },
      (t) => { head('Go on from there', t, at(4) - 0.1); ROW(t, 380, { bad: 3 }); ROW(t, 720, { from: 3, fix: true, tail: 'b', a: at(4, 0.15), on: [[], [], [], [[at(4, 0.1), at(4, 0.4)]], [[at(4, 0.4)]]] }); arrow(`M${X[2]} 460C${X[2]} 640 ${X[2] + 60} 720 ${X[3] - 170} 720`, t, { a: at(4, 0.05) }); say('steps 1 to 3 don’t run again', 930, t, { x: 700, size: 52, a: at(4, 0.6) }); },
      (t) => { head('Fork', t, at(5, 0.3)); ROW(t, 380, { bad: 3 }); ROW(t, 720, { from: 3, fix: true, tail: 'b' }); arrow(`M${X[2]} 460C${X[2]} 640 ${X[2] + 60} 720 ${X[3] - 170} 720`, t); say('the old run stays', 540, t, { x: X[3] + 170, size: 48, a: at(5, 0.6) }); say('the new run', 880, t, { x: X[3] + 170, size: 48, red: true, a: at(5, 0.3) }); },
      (t) => { head('Time travel', t, at(6, 0.35)); [['look', 'at any saved state'], ['replay', 'go on from there'], ['fork', 'change something first']].forEach(([a, b], i) => box(a, [400, 960, 1520][i], 560, t, { w: 480, h: 240, size: 84, sub: b, a: at(6, 0.05 + i * 0.2) })); },
    ];
  }, { tears: [1, 4, 6], cues: [[0, 0.25, 'error', 0.22], [2, 0.55, 'error', 0.2]] }),

  badline: film(({ at, box, arrow, ball, head, say, code, P, g, save, C, clamp }) => {
    const bars = (t, a, list, k = 200) => { let x = 330; for (const [kind, d] of list) { const w = d * k, q = clamp((t - a - (x - 330) / 420) / (w / 420)); if (q > 0) save(() => { g.fillStyle = kind === 'fail' ? C.red : kind === 'ok' ? '#2f6b45' : 'rgba(239,230,208,.28)'; g.fillRect(x, 500, w * q - 6, 110); if (q === 1 && kind !== 'wait') { g.fillStyle = C.white; g.font = '700 44px "Times New Roman"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(kind === 'fail' ? 'busy' : 'works', x + w / 2, 557); } }); x += w; } }, F = (t, o = {}) => { box('your node', 440, 560, t, { w: 440, h: 200, size: 72 }); box('service', 1480, 560, t, { w: 440, h: 200, size: 72, dark: true, ...o }); };
    const go = P(670, 560, 1250, 560);
    return [
      (t) => { F(t); arrow(go, t, { a: at(0, 0.1) }); ball(go, t, at(0, 0.25), 0.9); say('error', 430, t, { red: true, size: 90, a: at(0, 0.7) }); },
      (t) => { head('Busy? Retry policy', t, at(1, 0.05)); bars(t, at(1, 0.15), [['fail', 1], ['wait', 1], ['fail', 1], ['wait', 2], ['ok', 1.2]]); say('try again, with longer pauses', 780, t, { a: at(1, 0.35) }); },
      (t) => { head('No answer? Timeout', t, at(2, 0.05)); F(t); arrow(go, t); const s = Math.min(10, Math.max(0, Math.floor((t - at(2, 0.1)) * 3.4))); say(`${s} s`, 420, t, { size: 90, a: at(2, 0.1), red: s === 10 }); if (s === 10) say('stop', 760, t, { red: true, size: 100, a: at(2, 0.1) + 10 / 3.4 }); },
      (t) => { head('Nothing works? Error handler', t, at(3, 0.05)); box('call the service', 480, 420, t, { w: 560, h: 160, size: 60, dim: [[at(3, 0.3)]] }); box('error handler', 1440, 420, t, { w: 560, h: 160, size: 64, red: true, a: at(3, 0.35), on: [[at(3, 0.4)]] }); arrow(P(770, 420, 1150, 420), t, { a: at(3, 0.3) }); code(['“The factory couldn’t be reached.”'], 960, 720, 58, t, { a: at(3, 0.75) }); },
      (t) => { head('Permanent error', t, at(4) - 0.1); ['wrong address', 'wrong address', 'wrong address'].forEach((s, i) => box(s, [400, 960, 1520][i], 500, t, { w: 460, h: 160, size: 56, a: at(4, 0.05 + i * 0.18) })); say('don’t retry, stop at once', 760, t, { red: true, a: at(4, 0.65) }); },
      (t) => { head('The same key', t, at(5, 0.6)); [0, 1].forEach((i) => { box('pay 20', 440, 420 + i * 260, t, { w: 440, h: 170, size: 66, sub: 'key: invoice-12', a: i ? at(5, 0.35) : at(5) - 0.1 }); arrow(P(670, 420 + i * 260, 1220, 520 + i * 60), t, { a: (i ? at(5, 0.4) : at(5, 0.05)) }); }); box('bank', 1470, 550, t, { w: 460, h: 220, size: 84, dark: true, sub: t > at(5, 0.85) ? 'paid once' : '' }); },
      (t) => { head('Idempotent', t, at(6, 0.7)); box('runs twice', 520, 560, t, { w: 620, h: 220, size: 84, a: at(6) - 0.1 }); arrow(P(850, 560, 1080, 560), t, { a: at(6, 0.35) }); box('counts once', 1400, 560, t, { w: 620, h: 220, size: 84, red: true, a: at(6, 0.4) }); },
    ];
  }, { tears: [1, 2, 3, 4, 5, 6], cues: [[0, 0.7, 'error', 0.25], [5, 0.85, 'chime', 0.25]] }),

  archive: film(({ at, box, arrow, head, say, code, record, msg, P }) => {
    const ST = (t, name, rows, x, o) => record(name, rows, x, 560, t, { w: 780, size: 48, mid: 0.38, ...o });
    return [
      (t) => { msg('user', 'Hello, it’s Paula again!', 960, 440, t, { w: 1000, a: at(0) - 0.1 }); say('Who?', 700, t, { size: 140, red: true, a: at(0, 0.6) }); },
      (t) => { head('State: one conversation', t, at(1) - 0.1); ST(t, 'State, thread 1', [['name', [[-9, 'Paula']]], ['cat', [[-9, 'Comma']]], ['question', [[-9, 'yellow scraps']]]], 500, {}); ST(t, 'State, thread 2', [['name', [[-9, '']]], ['cat', [[-9, '']]], ['question', [[-9, '']]]], 1420, { a: at(1, 0.6) }); say('a new conversation is empty', 860, t, { a: at(1, 0.75) }); },
      (t) => { head('Store: all conversations', t, at(2) - 0.1); ST(t, 'Store', [['name', [[at(2, 0.35), 'Paula']]], ['likes', [[at(2, 0.5), 'short answers']]]], 960, { w: 960, size: 60, red: true }); ['thread 1', 'thread 2', 'thread 3'].forEach((s, i) => { box(s, [460, 960, 1460][i], 870, t, { w: 360, h: 120, a: at(2, 0.65) + i * 0.15 }); }); },
      (t) => { head('Namespace: whose data is it?', t, at(3, 0.2)); ST(t, '("users", "paula")', [['cat', [[-9, 'Comma']]], ['likes', [[-9, 'short answers']]]], 500, { a: at(3) - 0.1, red: true }); ST(t, '("users", "tom")', [['likes', [[-9, 'long stories']]]], 1420, { a: at(3, 0.35), red: true }); say('nothing gets mixed up', 860, t, { a: at(3, 0.75) }); },
      (t) => { head('The same key replaces', t, at(4, 0.3)); ST(t, '("users", "paula")', [['address', [[-9, 'Fold Street 3'], [at(4, 0.7), 'School Lane 8']]]], 960, { w: 1100, size: 68, red: true }); code(['store.put(paula, "address", …)'], 960, 830, 52, t, { a: at(4, 0.35), mark: ['"address",'] }); },
      (t) => { head('Never save this', t, at(5) - 0.1); [['passwords', 0], ['secrets', 0.35], ['guesses', 0.7]].forEach(([s, f], i) => { box(s, [400, 960, 1520][i], 560, t, { w: 460, h: 200, size: 72, a: at(5, f) }); }); },
      (t) => { box('State', 510, 420, t, { w: 700, h: 200, size: 100, dark: true, a: at(6, 0.1) }); say('this conversation', 660, t, { x: 510, size: 64, a: at(6, 0.25) }); box('Store', 1410, 420, t, { w: 700, h: 200, size: 100, red: true, a: at(6, 0.55) }); say('all the next ones', 660, t, { x: 1410, size: 64, a: at(6, 0.7) }); },
    ];
  }, { tears: [1, 2, 3, 4, 5, 6] }),

  ticker: film(({ at, box, head, say, code, P, g, save, C }) => {
    const screen = (t, lines, { bad = false } = {}) => save(() => { g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(372, 262, 1200, 580); g.fillStyle = '#d9cfb6'; g.fillRect(356, 244, 1208, 584); g.fillStyle = '#11131a'; g.fillRect(372, 260, 1176, 552); g.font = '700 58px "Times New Roman"'; g.textAlign = 'left'; g.textBaseline = 'middle'; lines.forEach((l, i) => { g.fillStyle = bad ? '#ff9c94' : '#fff1cc'; g.fillText(l, 430, 340 + i * 88); }); });
    const type = (s, n, m = 34) => { const out = ['']; for (const w of s.slice(0, Math.max(0, n)).split(' ')) { if ((out.at(-1) + ' ' + w).length > m) out.push(w); else out[out.length - 1] = `${out.at(-1)} ${w}`.trim(); } return out; };
    return [
      (t) => { screen(t, []); say(`${Math.min(10, Math.max(0, Math.floor((t - at(0)) * 1.9)))} s`, 930, t, { size: 80, a: at(0) - 0.1 }); if (t > at(0, 0.75)) say('Is it broken?', 540, t, { red: true, size: 90, a: at(0, 0.78) }); },
      (t) => { head('Streaming', t, at(1, 0.05)); screen(t, ['working …', '✓ first step done'].slice(0, t > at(1, 0.6) ? 2 : t > at(1, 0.3) ? 1 : 0)); },
      (t) => { head('"updates": finished steps', t, at(2, 0.5)); screen(t, ['✓ look it up', '✓ call the harbour', '✓ write it'].slice(0, Math.max(0, Math.min(3, Math.floor((t - at(2)) / 0.75) + 1)))); },
      (t) => { head('"messages": word by word', t, at(3, 0.5)); screen(t, type('At 23:10, a reader saw a round hole in the sky. The town clock had just stopped.', (t - at(3)) * 17)); },
      (t) => { head('"custom": your own message', t, at(4, 0.75)); screen(t, [`Reading page ${t < at(4, 0.35) ? 1 : 2} of 5 …`]); },
      (t) => { head('Not faster, but not silent', t, at(5) - 0.1); box('without streaming', 600, 440, t, { w: 700, h: 130, size: 54, a: at(5, 0.05) }); box('with streaming', 600, 680, t, { w: 700, h: 130, size: 54, red: true, a: at(5, 0.3) }); const bar = (y, from, c) => save(() => { g.fillStyle = 'rgba(255,255,255,.14)'; g.fillRect(990, y - 40, 700, 80); g.fillStyle = c; g.fillRect(990 + from, y - 40, 700 - from, 80); }); if (t > at(5, 0.15)) bar(440, 640, '#efe6d0'); if (t > at(5, 0.4)) bar(680, 60, C.red); if (t > at(5, 0.5)) say('people see something', 850, t, { x: 1340, size: 50, a: at(5, 0.55) }); },
      (t) => { head('Careful with private notes', t, at(6) - 0.1); screen(t, t > at(6, 0.3) ? ['Paula, Fold Street 3,', 'at home alone'] : [], { bad: true }); say('filter by node', 930, t, { a: at(6, 0.7) }); },
    ];
  }, { tears: [5, 6], cues: [[0, 0.78, 'error', 0.22], [3, 0, 'typing', 0.25]] }),

  sportsdesk: film(({ at, box, arrow, ball, head, say, code, record, P, g, save, C }) => {
    const N3 = ['write', 'shorten', 'check'], small = (t, x, y, k, a = -9, o = {}) => save(() => { if (t < a) return; g.translate(x, y); g.scale(k, k); g.translate(-x, -y); g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(x - 690, y - 180, 1400, 400); g.fillStyle = '#cfb98a'; g.fillRect(x - 700, y - 200, 1400, 400); g.fillStyle = '#1d212c'; g.fillRect(x - 680, y - 180, 1360, 360); N3.forEach((n, i) => { box(n, x + (i - 1) * 450, y, t, { w: 340, h: 150, size: 62, on: o.on?.[i] || [] }); if (i) arrow(P(x + (i - 2) * 450 + 178, y, x + (i - 1) * 450 - 176, y), t); }); });
    return [
      (t) => { [['sport', 0], ['weather', 0.2], ['music', 0.4]].forEach(([s, f], i) => { box(s, 330, 330 + i * 220, t, { w: 320, h: 140, size: 60, red: true, a: at(0, f) - 0.1 }); N3.forEach((n, j) => box(n, 760 + j * 400, 330 + i * 220, t, { w: 320, h: 120, size: 50, a: at(0, 0.65) + j * 0.12 })); }); },
      (t) => { ['sport', 'weather', 'music'].forEach((s, i) => { box(s, 330, 330 + i * 220, t, { w: 320, h: 140, size: 60, red: true }); N3.forEach((n, j) => box(n, 760 + j * 400, 330 + i * 220, t, { w: 320, h: 120, size: 50, on: [[at(1, j * 0.14), at(1, (j + 1) * 0.14)]] })); }); say('nine nodes?', 960, t, { red: true, a: at(1, 0.7) }); },
      (t) => { head('Build it once', t, at(2) - 0.1); small(t, 960, 560, 1.12, at(2, 0.2)); },
      (t) => { head('Subgraph', t, at(3, 0.75)); box('START', 250, 560, t, { w: 260, h: 120, dark: true }); arrow(P(384, 560, 500, 560), t); small(t, 960, 560, 0.62, -9); arrow(P(1404, 560, 1520, 560), t); box('END', 1660, 560, t, { w: 240, h: 120, dark: true }); say('a node in the big graph', 800, t, { a: at(3, 0.25) }); },
      (t) => { const i = P(200, 560, 690, 560), o = P(1240, 560, 1730, 560); arrow(i, t, { text: 'data in', tx: 430, ty: 440 }); arrow(o, t, { text: 'result out', tx: 1500, ty: 440 }); box('subgraph', 960, 560, t, { w: 520, h: 260, size: 84, sub: 'steps inside: hidden', red: true, on: [[at(4, 0.25), at(4, 0.5)]] }); ball(i, t, at(4, 0.02), 1); ball(o, t, at(4, 0.42), 1); },
      (t) => { head('The same name is shared', t, at(5, 0.6)); record('Big state', [['tip', [[-9, 'match']]], ['notes', [[-9, 'important!'], [at(5, 0.85), 'first draft …', 'bad']]]], 500, 560, t, { w: 760, size: 52, mid: 0.36 }); record('Subgraph', [['tip', [[-9, 'match']]], ['notes', [[-9, 'first draft …']]]], 1420, 560, t, { w: 760, size: 52, mid: 0.36, red: true }); arrow('M1036 620C980 600 940 600 890 620', t, { a: at(5, 0.75) }); },
      (t) => { head('Translate with a function', t, at(6, 0.4)); code(['def sport(state):', '    result = small.invoke({"topic": state["tip"]})', '    return {"title": result["headline"]}'], 960, 580, 50, t, { a: at(6) - 0.1, w: 1640, mark: ['{"topic":', '{"title":'] }); },
    ];
  }, { tears: [2, 3, 4, 5, 6], cues: [[5, 0.85, 'error', 0.22]] }),

  leader: film(({ at, box, arrow, ball, head, say, P }) => {
    const Y = [340, 560, 780], S = ['sport', 'weather', 'music'], fan = (t, o = {}) => S.forEach((s, i) => { const d = `M720 560C900 560 900 ${Y[i]} 1060 ${Y[i]}`, e = `M1060 ${Y[i] + 26}C900 ${Y[i] + 26} 900 586 720 586`; arrow(d, t, { a: o.a ? o.a + i * 0.15 : -9 }); box(`${s} agent`, 1300, Y[i], t, { w: 460, h: 140, size: 54, on: o.on?.[i] || [] }); (o.go || []).forEach((z) => ball(d, t, z, 0.7)); (o.back || []).forEach((z) => ball(e, t, z, 0.7, '#2f6b45')); });
    return [
      (t) => { box('one agent', 960, 480, t, { w: 520, h: 220, size: 88, red: true, a: at(0) - 0.1 }); for (let i = 0; i < 40; i++) { const w = (i / 40) * 6.283; if (t > at(0, 0.15) + i * 0.03) box('', 960 + Math.cos(w) * 620, 480 + Math.sin(w) * 330, t, { w: 60, h: 40, a: at(0, 0.15) + i * 0.03 }); } say('40 tools', 940, t, { a: at(0, 0.4) }); },
      (t) => { head('Four ways to work together', t, at(1) - 0.1); ['subagents', 'handoffs', 'router', 'skills'].forEach((s, i) => box(s, [560, 1360][i % 2], [430, 700][i >> 1], t, { w: 640, h: 200, size: 78, a: at(1, 0.3) + i * 0.3 })); },
      (t) => { head('Subagents', t, at(2) - 0.1); box('main agent', 480, 570, t, { w: 460, h: 200, size: 66, red: true, on: [[at(2, 0.15), at(2, 0.5)], [at(2, 0.85)]] }); fan(t, { go: [at(2, 0.3)], back: [at(2, 0.65)] }); },
      (t) => { head('Handoffs', t, at(3) - 0.1); S.forEach((s, i) => { box(`${s} agent`, [380, 960, 1540][i], 500, t, { w: 440, h: 180, size: 54, on: [[at(3, 0.15 + i * 0.35), at(3, 0.15 + (i + 1) * 0.35) + (i === 2 ? 9 : 0)]] }); if (i) { const d = P([380, 960, 1540][i - 1] + 226, 500, [380, 960, 1540][i] - 230, 500); arrow(d, t); ball(d, t, at(3, 0.15 + i * 0.35) - 0.6, 0.6); } }); say('the active agent talks to the user', 780, t, { a: at(3, 0.5) }); },
      (t) => { head('Router', t, at(4) - 0.1); box('one quick\ndecision', 480, 560, t, { w: 460, h: 220, size: 66, red: true, on: [[at(4, 0.1), at(4, 0.5)]] }); fan(t, { go: [at(4, 0.55)], on: S.map(() => [[at(4, 0.85)]]) }); },
      (t) => { head('Skills', t, at(5) - 0.1); box('one agent', 520, 560, t, { w: 500, h: 220, size: 80, red: true }); S.forEach((s, i) => { box(`skill: ${s}`, 1380, Y[i], t, { w: 500, h: 140, size: 54, dim: i === 1 ? [] : [[at(5, 0.65)]], on: i === 1 ? [[at(5, 0.65)]] : [] }); }); arrow(P(1120, 560, 780, 560), t, { a: at(5, 0.65), text: 'loads it', tx: 950, ty: 470 }); },
      (t) => { head('Start with one', t, at(6, 0.6)); [1, 2, 3, 4].forEach((n, i) => { box(`${n} agent${n > 1 ? 's' : ''}`, 420 + i * 360, 860 - (n * 110) / 2 - 40, t, { w: 280, h: n * 110, size: 46, red: n === 1 && t > at(6, 0.6), a: at(6, 0.05 + i * 0.12) }); }); say('calls to the model', 950, t, { a: at(6, 0.2), size: 52 }); },
    ];
  }, { tears: [1, 2, 3, 4, 5, 6] }),

  backlight: film(({ at, box, arrow, head, say, code, record, P }) => {
    const X = row(4, 400, 50), V = [['read', 'ladder gone', 'ladder gone'], ['find place', 'ladder gone', 'Harbour'], ['headline', 'Harbour', 'Harbour'], ['print', 'Harbour', 'Harbour']], TR = (t, o = {}) => V.forEach(([n, a, b], i) => { const z = o.a ? o.a + i * 0.3 : -9; box(n, X[i], 330, t, { w: 400, h: 120, size: 56, a: z, red: o.bad && i === 1, on: o.on?.[i] || [], dim: o.dim?.[i] || [] }); record('in', [['', [[-9, a]]]], X[i], 520, t, { w: 400, size: 44, mid: 0.08, a: z + (o.a ? 0.15 : 0) }); record('out', [['', [[-9, b, i > 0 && o.bad ? 'bad' : '']]]], X[i], 740, t, { w: 400, size: 44, mid: 0.08, a: z + (o.a ? 0.3 : 0), red: o.bad && i === 1 }); });
    return [
      (t) => { code(['LADDER GONE: HARBOUR'], 960, 460, 92, t, { a: at(0) - 0.1, w: 1380, face: '"Times New Roman"', title: 'The result' }); say('wrong, but no error', 740, t, { red: true, size: 80, a: at(0, 0.2) }); },
      (t) => { head('A trace', t, at(1) - 0.1); TR(t, { a: at(1, 0.15) }); },
      (t) => { head('From the start', t, at(2) - 0.1); TR(t, { on: [[[at(2, 0.2)]]], dim: [[], [[0]], [[0]], [[0]]] }); say('right in, right out', 930, t, { x: X[0] + 60, size: 50, a: at(2, 0.4) }); },
      (t) => { head('The first wrong step', t, at(3, 0.2)); TR(t, { on: [[], [[at(3, 0.3)]]], bad: t > at(3, 0.75) }); say('right in, wrong out', 930, t, { x: X[1], size: 54, red: true, a: at(3, 0.8) }); },
      (t) => { head('Everything after it only follows', t, at(4, 0.3)); TR(t, { bad: true, dim: [[], [], [[at(4, 0.4)]], [[at(4, 0.4)]]] }); },
      (t) => { head('Run it alone', t, at(5) - 0.1); record('in', [['', [[-9, 'ladder gone, fire station']]]], 460, 560, t, { w: 640, size: 48, mid: 0.06, a: at(5, 0.1) }); arrow(P(790, 580, 890, 580), t, { a: at(5, 0.2) }); box('find place', 1090, 570, t, { w: 380, h: 170, size: 62, red: t < at(5, 0.8), on: [[at(5, 0.3), at(5, 0.7)]], done: at(5, 0.95) }); arrow(P(1290, 580, 1380, 580), t, { a: at(5, 0.5) }); record('out', [['', [[at(5, 0.55), 'Harbour', 'bad'], [at(5, 0.95), 'Fire station']]]], 1610, 560, t, { w: 450, size: 48, mid: 0.08, a: at(5, 0.5) }); },
      (t) => { head('Write a test', t, at(6) - 0.1); code(['def test_find_place():', '    result = node.invoke({"text": "… fire station"})', '    assert result["place"] == "Fire station"'], 960, 560, 52, t, { a: at(6, 0.1), w: 1640, cps: 60, mark: ['assert'] }); },
    ];
  }, { tears: [1, 5, 6], cues: [[0, 0.2, 'error', 0.22], [5, 0.95, 'chime', 0.25]] }),

  presscard: film(({ at, box, arrow, head, say, record, P, who }) => {
    const three = (t, n) => { ['What?', 'Why?', 'Example?'].forEach((s, i) => box(s, [400, 960, 1520][i], 330, t, { w: 460, h: 150, size: 76, red: i === n })); };
    return [
      (t) => { who('bold', t, { x: 1430, y: 1080, h: 880, a: at(0) - 0.2 }); say('“What is LangGraph?”', 460, t, { x: 640, size: 100, a: at(0, 0.6) }); },
      (t) => { head('Three steps', t, at(1) - 0.1); ['What?', 'Why?', 'Example?'].forEach((s, i) => box(s, [400, 960, 1520][i], 560, t, { w: 460, h: 220, size: 92, a: at(1, 0.4) + i * 0.35 })); },
      (t) => { three(t, 0); [['a framework', 0.2], ['runs an app as a graph', 0.38], ['nodes, edges, shared state', 0.65]].forEach(([s, f], i) => say(s, 540 + i * 140, t, { size: 72, a: at(2, f) })); },
      (t) => { three(t, 1); [['saves every step', 0.28], ['can wait for a person', 0.5], ['goes on after a crash', 0.78]].forEach(([s, f], i) => say(s, 540 + i * 140, t, { size: 72, a: at(3, f) })); },
      (t) => { three(t, 2); const X = [400, 960, 1520]; ['write an\nanswer', 'a person\napproves', 'send it'].forEach((s, i) => { box(s, X[i], 700, t, { w: 440, h: 200, size: 62, a: at(4, 0.3 + i * 0.25) }); if (i) arrow(P(X[i - 1] + 226, 700, X[i] - 230, 700), t, { a: at(4, 0.3 + i * 0.25) }); }); },
      (t) => { ['What?', 'Why?', 'Example?'].forEach((s, i) => box(s, [400, 960, 1520][i], 480, t, { w: 460, h: 220, size: 92, red: true, a: at(5, i * 0.14) - 0.1 })); say('works for every question', 760, t, { a: at(5, 0.55), size: 76 }); },
      (t) => { who('bold', t, { x: 1430, y: 1080, h: 880 }); say('Your turn!', 500, t, { x: 640, size: 150, red: true, a: at(6, 0.1) }); },
    ];
  }, { tears: [1, 2, 6], use: ['bold'], cues: [[6, 0.1, 'chime', 0.25]] }),
};

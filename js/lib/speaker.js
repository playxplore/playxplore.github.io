// Turns a sentence into speech, in the visitor's own browser: Paradee-8M, a tiny voice model (vendor/paradee/). Runs in a worker, so the page stays smooth.
// Message in: { id, text, gb }. Out: { id, wav, times } with the start of every word in seconds, or { id, error }. { part } says how much is loaded. { hold } stops the downloads, or lets them go on.
import { MisakiEnglish } from '../../vendor/paradee/misaki-en.js';

// The files of the voice stay in the browser, so they are downloaded once. Raise the number when a file in vendor/paradee or vendor/ort changes.
const STORE = 'edulater-voice-1', shelf = (async () => { try { for (const k of await caches.keys()) if (k.startsWith('edulater-voice-') && k !== STORE) await caches.delete(k); return await caches.open(STORE); } catch { return null; } })(), pause = (ms) => new Promise((ok) => setTimeout(ok, ms));
const here = (f) => new URL(`../../vendor/${f}`, import.meta.url).href;
// While a film loads, the downloads of the voice stop, so that the film gets the whole line. hold(false) lets them go on
let held = null; const running = new Set();
export const hold = (yes) => { if (yes === !!held) return; if (yes) { let go; held = new Promise((ok) => { go = ok; }); held.go = go; running.forEach((r) => r.abort()); } else { held.go(); held = null; } };
// a file as bytes. onPart hears how many have come. If the line drops, the server is busy or a film goes first, it goes on later. full: the size of the
// file. GitHub sends it packed, but a rest only unpacked, so it asks for the rest only where that is less to load than starting again
const bytes = async (f, onPart, full = 0) => {
  const url = here(f), box = await shelf, old = await box?.match(url).catch(() => null); if (old) { const b = new Uint8Array(await old.arrayBuffer()); onPart?.(b.length); return b; }
  let parts = [], n = 0, packed = 0, tag = '', turn = 0; const again = () => { parts = []; n = 0; }, mark = (r) => (r.headers.get('ETag') || '').replace(/^W\//, '');
  for (;;) {
    while (held) await held; if (!(full && tag && n && full - n < packed)) again(); const stop = new AbortController(); running.add(stop);
    try {
      const r = await fetch(url, { priority: 'low', signal: stop.signal, headers: n ? { Range: `bytes=${n}-` } : {} }); if (!r.ok) { if (n) again(); throw new Error(`${f}: ${r.status}`); }
      if (n && (r.status !== 206 || r.headers.get('Content-Encoding') || mark(r) !== tag || !r.headers.get('Content-Range')?.startsWith(`bytes ${n}-`))) { if (r.status === 206) { tag = ''; again(); stop.abort(); continue; } again(); }
      if (!n) { packed = +r.headers.get('Content-Length') || 0; tag = r.headers.get('Accept-Ranges') === 'bytes' ? mark(r) : ''; }
      for (const s = r.body.getReader(); ;) { const { done, value } = await s.read(); if (done) break; parts.push(value); n += value.length; onPart?.(n); } if (full && n !== full) { again(); throw new Error(`${f}: ${n} bytes`); }
      const all = new Uint8Array(n); let o = 0; for (const p of parts) { all.set(p, o); o += p.length; } box?.put(url, new Response(all.slice(), { headers: { 'Content-Type': r.headers.get('Content-Type') || 'application/octet-stream' } })).catch(() => {}); return all;
    } catch (e) { if (stop.signal.aborted) continue; if (++turn > 4) throw e; await pause(300 * 2 ** turn); } finally { running.delete(stop); }
  }
};
const json = async (f) => JSON.parse(new TextDecoder().decode(await bytes(f))), VOICE = { us: 0, gb: 1 }, RATE = 24000, FRAME = 600;
// words that no dictionary has, [American, British], in the alphabet of misaki (A as in day, I as in eye, O and Q as in go, W as in now)
const OWN = { ticket: ['tˈɪkət', 'tˈɪkɪt'], mirko: ['mˈɪɹkO', 'mˈɪəkQ'], orlow: ['ˈɔɹlO', 'ˈɔːlQ'], pyright: ['pˈIɹˌIt', 'pˈIɹˌIt'], denormalise: ['dinˈɔɹməlˌIz', 'diːnˈɔːməlˌIz'], optimizer: ['ˈɑptəmˌIzəɹ', 'ˈɒptɪmˌIzə'], stderr: ['stˈændəɹd ˈɛɹəɹ', 'stˈandəd ˈɛɹə'], stdio: ['stˈændəɹd ˌIˈO', 'stˈandəd ˌIˈQ'], rope: ['ɹˈOp', 'ɹˈQp'], softmax: ['sˈɔftmˌæks', 'sˈɒftmˌaks'], tokenizer: ['tˈOkᵊnˌIzəɹ', 'tˈQkənˌIzə'], tokenization: ['tˌOkᵊnəzˈAʃᵊn', 'tˌQkənIzˈAʃᵊn'], edulater: ['ˈɛʤəlˌATəɹ', 'ˈɛʤʊlˌAtə'], playxplore: ['plˌAɪksplˈɔɹ', 'plˌAɪksplˈɔː'], tindle: ['tˈɪndᵊl', 'tˈɪndᵊl'], odile: ['Odˈil', 'Qdˈiːl'], café: ['kæfˈA', 'kˈafA'], reranker: ['ɹˌiɹˈæŋkəɹ', 'ɹˌiːɹˈaŋkə'], logit: ['lˈOʤɪt', 'lˈQʤɪt'], raunak: ['ɹˈWnək', 'ɹˈWnək'], ghanshyam: ['ɡˌɑnʃjˈɑm', 'ɡˌʌnʃjˈɑːm'], eiffel: ['ˈIfᵊl', 'ˈIfᵊl'], glenn: ['ɡlˈɛn', 'ɡlˈɛn'], rockefeller: ['ɹˈɑkəfˌɛləɹ', 'ɹˈɒkəfˌɛlə'], gutenberg: ['ɡˈutᵊnbˌɜɹɡ', 'ɡˈuːtᵊnbˌɜːɡ'], tyrannosaurus: ['təɹˌænəsˈɔɹəs', 'tɪɹˌanəsˈɔːɹəs'], chatgpt: ['ʧˌætʤˌipˌitˈi', 'ʧˌatʤˌiːpˌiːtˈiː'], fothergill: ['fˈɑðəɹɡˌɪl', 'fˈɒðəɡˌɪl'], mina: ['mˈinə', 'mˈiːnə'], surer: ['ʃˈʊɹəɹ', 'ʃˈʊəɹə'], sqlite: ['ˌɛskjˌuˌɛlˈIt', 'ˌɛskjˌuːˌɛlˈIt'], keylog: ['kˈilˌɔɡ', 'kˈiːlˌɒɡ'], quist: ['kwˈɪst', 'kwˈɪst'], piet: ['pˈit', 'pˈiːt'], rollback: ['ɹˈOlbˌæk', 'ɹˈQlbˌak'], vera: ['vˈɛɹə', 'vˈɪəɹə'], falk: ['fˈɔlk', 'fˈɔːlk'], bruno: ['bɹˈunO', 'bɹˈuːnQ'], clara: ['klˈɛɹə', 'klˈɑːɹə'], dora: ['dˈɔɹə', 'dˈɔːɹə'], emil: ['ˈAmˌil', 'ˈAmˌiːl'], georg: ['ɡˈAˌɔɹɡ', 'ɡˈAˌɔːɡ'], hanna: ['hˈænə', 'hˈanə'], igor: ['ˈiɡˌɔɹ', 'ˈiːɡˌɔː'], mila: ['mˈilə', 'mˈiːlə'], paula: ['pˈɔlə', 'pˈɔːlə'], ilse: ['ˈɪlsə', 'ˈɪlsə'], sato: ['sˈɑtO', 'sˈɑːtQ'], meyer: ['mˈIəɹ', 'mˈIə'], "o'hara": ['Ohˈɛɹə', 'Qhˈɑːɹə'], minilm: ['mˌɪnˌiˌɛlˈɛm', 'mˌɪniˌɛlˈɛm'],
  kubernetes: ['kˌubəɹnˈɛTiz', 'kˌuːbənˈɛtiːz'], kubectl: ['kjˈub kəntɹˈOl', 'kjˈuːb kəntɹˈQl'], entra: ['ˈɛntɹə', 'ˈɛntɹə'], pulumi: ['pulˈumi', 'puːlˈuːmi'], gbit: ['ɡˈɪɡəbˌɪt', 'ɡˈɪɡəbˌɪt'], vnet: ['vˈi nˌɛt', 'vˈiː nˌɛt'], observability: ['əbzˌɜɹvəbˈɪləTi', 'əbzˌɜːvəbˈɪləti'], kafka: ['kˈɑfkə', 'kˈafkə'], replatformed: ['ɹˌiplˈætfˌɔɹmd', 'ɹˌiːplˈatfɔːmd'], nslookup: ['ˈɛn ˈɛs lˈʊkˌʌp', 'ˈɛn ˈɛs lˈʊkˌʌp'], accessdenied: ['ˈæksˌɛs dənˈId', 'ˈaksɛs dɪnˈId'], gcloud: ['ʤˈi klˌWd', 'ʤˈiː klˌWd'], iaas: ['ˈI æs', 'ˈI as'], paas: ['pˈæs', 'pˈas'], saas: ['sˈæs', 'sˈas'], json: ['ʤˈAsᵊn', 'ʤˈAsən'],
  tuple: ['tˈʌpᵊl', 'tˈʌpᵊl'], pyodide: ['pˈIOdˌId', 'pˈIQdˌId'], pypi: ['pˌIpˌiˈI', 'pˌIpˌiːˈI'], dictreader: ['dˈɪktɹˌidəɹ', 'dˈɪktɹˌiːdə'], ctrl: ['kəntɹˈOl', 'kəntɹˈQl'], omar: ['ˈOmˌɑɹ', 'ˈQmˌɑː'], ana: ['ˈɑnə', 'ˈɑːnə'], mei: ['mˈA', 'mˈA'], mon: ['mˈʌndˌA', 'mˈʌndA'], tue: ['tˈuzdˌA', 'tjˈuːzdA'], wed: ['wˈɛnzdˌA', 'wˈɛnzdA'],
  lang: ['lˈæŋ', 'lˈaŋ'], langchain: ['lˈæŋʧˌAn', 'lˈaŋʧˌAn'], langgraph: ['lˈæŋɡɹˌæf', 'lˈaŋɡɹˌɑːf'], langsmith: ['lˈæŋsmˌɪθ', 'lˈaŋsmˌɪθ'], ollama: ['ˌOlˈɑmə', 'ˌQlˈɑːmə'], qwen: ['kwˈɛn', 'kwˈɛn'], eval: ['ˈivˌæl', 'ˈiːvˌal'], dict: ['dˈɪkt', 'dˈɪkt'], typeddict: ['tˈIptdˌɪkt', 'tˈIptdˌɪkt'], configdict: ['kˈɑnfɪɡdˌɪkt', 'kˈɒnfɪɡdˌɪkt'], goto: ['ɡˈOtˌu', 'ɡˈQtˌuː'], int: ['ˈɪnt', 'ˈɪnt'], enum: ['ˈinəm', 'ˈiːnəm'], elif: ['ˈɛlˌɪf', 'ˈɛlˌɪf'], pydantic: ['pIdˈæntɪk', 'pIdˈantɪk'], coroutine: ['kˈOɹutˌin', 'kˈQɹuːtˌiːn'], piimiddleware: ['pˌiˌIˌImˈɪdᵊlwˌɛɹ', 'pˌiːˌIˌImˈɪdᵊlwˌɛː'], llmchain: ['ˌɛlˌɛlˈɛmʧˌAn', 'ˌɛlˌɛlˈɛmʧˌAn'], postgres: ['pˈOsɡɹˌɛs', 'pˈQsɡɹˌɛs'], postgressaver: ['pˈOsɡɹɛsˌAvəɹ', 'pˈQsɡɹɛsˌAvə'], postgresql: ['pˌOsɡɹɛskjˌuˈɛl', 'pˌQsɡɹɛskjˌuːˈɛl'], sqlitesaver: ['ˌɛskjˌuˌɛlˈItsˌAvəɹ', 'ˌɛskjˌuːˌɛlˈItsˌAvə'], summarisation: ['sˌʌməɹəzˈAʃᵊn', 'sˌʌməɹIzˈAʃᵊn'], krrrk: ['kˈɹɜɹk', 'kˈɹɜːk'], emily: ['ˈɛməli', 'ˈɛmɪli'], simon: ['sˈImən', 'sˈImən'], willison: ['wˈɪlɪsən', 'wˈɪlɪsən'], karl: ['kˈɑɹl', 'kˈɑːl'], keller: ['kˈɛləɹ', 'kˈɛlə'], mia: ['mˈiə', 'mˈiːə'], cleo: ['klˈiO', 'klˈiːQ'], tomas: ['tˈOməs', 'tˈQmas'], jon: ['ʤˈɑn', 'ʤˈɒn'], dana: ['dˈAnə', 'dˈɑːnə'], aiko: ['ˈIkO', 'ˈIkQ'], chen: ['ʧˈɛn', 'ʧˈɛn'], ed: ['ˈɛd', 'ˈɛd'], shunyu: ['ʃˈunjˌu', 'ʃˈuːnjˌuː'], nordlys: ['nˈɔɹdlˌis', 'nˈɔːdlˌiːs'], norrholm: ['nˈɔɹhOlm', 'nˈɔːhQlm'], arvendal: ['ˈɑɹvəndˌɑl', 'ˈɑːvəndˌɑːl'], vesterby: ['vˈɛstəɹbˌi', 'vˈɛstəbˌiː'], setosa: ['sɪtˈOsə', 'sɪtˈQsə'], versicolor: ['vˈɜɹsɪkˌʌləɹ', 'vˈɜːsɪkˌʌlə'], virginica: ['vəɹʤˈɪnɪkə', 'vəʤˈɪnɪkə'], brolly: ['bɹˈɑli', 'bɹˈɒli'] };
const SAY = { RAG: 'rag', 'JSON-RPC': 'Jason R P C', str: 'string', stdout: 'standard out', px: 'pixels', '≠': 'is not', '≈': 'is close to', '×': 'times', '=': 'equals', '→': 'to', '+': 'plus', '−': 'minus', '&': 'and', '/': 'or', '·': '', '◌': '', '↵': '', '✓': '', '✗': '', '◆': '', '↔': '', '–': ',', '—': ',', 'top-k': 'top K', 'BM25': 'B M 25', 'all-MiniLM-L6-v2': 'all mini L M, L 6, version 2', 'k': 'K', Pydantic: 'pie dantic', asyncio: 'a sink eye oh', mypy: 'my pie', JSON: 'jason', Piet: 'Pete', 'Piet’s': 'Pete’s', '<>': 'is not', '<': 'less than', '>': 'greater than', '<=': 'at most', '>=': 'at least', '*': 'star' };
// SQL on a page: its words in capitals are ordinary words, COUNT(*) is “count star”, and guest_id is “guest I D”
const SQL = /^(SELECT|DISTINCT|FROM|WHERE|AND|OR|NOT|IN|LIKE|BETWEEN|IS|NULL|ORDER|GROUP|BY|PARTITION|HAVING|LIMIT|ASC|DESC|AS|LEFT|RIGHT|INNER|JOIN|ON|USING|WITH|OVER|INSERT|INTO|VALUES|UPDATE|SET|DELETE|BEGIN|COMMIT|ROLLBACK|CREATE|INDEX|TABLE|EXPLAIN|QUERY|PLAN|EXISTS|UNION|COUNT|SUM|MIN|MAX|ROUND|COALESCE|RANK|SCAN|SEARCH)$/, SHORT = { AVG: 'average', ASC: 'ascending', DESC: 'descending', ROW_NUMBER: 'row number', DENSE_RANK: 'dense rank', LAG: 'lag' };
const query = (w) => { const f = w.match(/^([A-Z_]+)\((.*?)\)?$/s); if (f && (SQL.test(f[1]) || SHORT[f[1]])) return `${query(f[1])} ${f[2] === '*' ? 'star' : f[2] ? `of ${query(f[2])}` : ''}`; if (SHORT[w]) return SHORT[w]; if (SQL.test(w)) return w.toLowerCase(); return /^[a-z]+(_[a-z]+)+$|^[a-z]+\.[a-z]+(_[a-z]+)*$/.test(w) && (w.includes('_') || /^[a-z]\./.test(w)) ? w.replace('.', ' dot ').replace(/_/g, ' ').replace(/\bid\b/g, 'I D') : w; };
// how one word of the page is said: it can become several words, or none
export const spoken = (word) => {
  const [, a, w, z] = word.match(/^([“”‘"'([]*)(.*?)([”’"')\].,:;!?…]*)$/su), end = (z.match(/[.,:;!?]/) || [z.includes('…') || a.includes('(') ? ',' : ''])[0]; let m;
  if ((m = word.match(/^\[(\d+)\][.,]?$/))) return `source ${m[1]}`; if (Object.hasOwn(SAY, w)) return SAY[w] && SAY[w] + end;
  if ((m = query(w)) !== w) return m + end;
  if ((m = w.match(/^(\d{1,2}):(\d\d)$/))) return (+m[2] ? `${+m[1]} ${+m[2] < 10 ? 'oh ' : ''}${+m[2]}` : +m[1] <= 12 ? `${+m[1]} o'clock` : `${+m[1]} hundred`) + end;
  return w.replace(/^[−-](?=\d)/, 'minus ').replace(/(\d)[–-](?=\d)/g, '$1 to ').replace(/(\d)px$/, '$1 pixels').replace(/(\d)°$/, '$1 degrees').replace(/[’‘]/g, "'").replace(/…/g, ', ').replace(/[*_|]/g, ' ').replace(/(\p{L})\/(?=\p{L})/gu, '$1 or ') + end;
};

/* ---------- from words to sounds ---------- */
const speech = {};
const english = (k) => (speech[k] ||= (async () => {
  const [words, tags] = await Promise.all([json(`paradee/${k}.json`), json('paradee/tags.json')]), gb = k === 'gb'; let more = null, G = new MisakiEnglish(gb, words, tags);
  const one = async (w) => { const g = await G.pieces(w); return g.every((p) => p.say || !/[\p{L}\d]/u.test(p.text)) ? g.map((p) => p.say).join('') : ''; };
  // a word that isn't in the dictionary: our own list, two words in one (guesthouse), an ending (copied), the big dictionary, and at last letter by letter
  const guess = async (text) => {
    const w = text.toLowerCase().replace(/'s$/, ''), s = /'s$/i.test(text) ? (/[ptkf]$/.test(w) ? 's' : 'z') : '', own = OWN[w] || (w.endsWith('s') && OWN[w.slice(0, -1)]); if (own) return own[+gb] + (OWN[w] ? s : /[ptkf]s$/.test(w) ? 's' : 'z');
    const knows = (x) => x.length > 2 && G.lexicon.isKnown(x); if (/ied$/.test(w) && knows(`${w.slice(0, -3)}y`)) return `${await one(`${w.slice(0, -3)}y`)}d`; for (const [a, b] of [['un', gb ? 'ˌʌn' : 'ˌʌn'], ['re', gb ? 'ɹˌiː' : 'ɹˌi']]) if (w.startsWith(a) && knows(w.slice(2))) return b + await one(w.slice(2));
    if (!more) { more = json(`paradee/${k}-more.json`); const all = await more; G = new MisakiEnglish(gb, { gold: words.gold, silver: all }, tags, guess); const p = await one(text); if (p) return p; }
    for (let i = w.length - 3; i > 2; i--) if (knows(w.slice(0, i)) && knows(w.slice(i))) return await one(w.slice(0, i)) + (await one(w.slice(i))).replaceAll('ˈ', 'ˌ') + s;
    return /^\p{L}+$/u.test(w) ? (await Promise.all([...w.normalize('NFD').replace(/\P{L}/gu, '').toUpperCase()].map(one))).join(' ') : '';
  }; G.fallback = guess; return (t) => G.pieces(t);
})());
let vocab = null;
// a headline in capitals (WE ARE SORRY) is read as ordinary words. Three or more in a row, one of them a small word: so “AI, API, MCP” stays as it is
const LOUD = /^[^\p{L}\d]*(\p{Lu}[\p{Lu}’'-]*)[^\p{L}\d]*$/u, SMALL = /^(THE|A|AN|OF|IN|ON|IS|ARE|WE|YOU|TO|FOR|WHO|OVER|BY|AT|AND|NOT|IT|OUT|WITH|FROM)$/;
const headline = (page) => { const w = page.map((x) => x.match(LOUD)?.[1]); for (let i = 0; i < w.length; i++) { let j = i; while (j < w.length && w[j]) j++; const run = w.slice(i, j); if (run.length > 2 && run.some((x) => SMALL.test(x)) && run.some((x) => !SQL.test(x) && !SHORT[x])) for (let k = i; k < j; k++) if (!/^(AI|API|LLM|MCP|RAG|SQL|ID)$/.test(w[k]) && !(SQL.test(w[k]) || SHORT[w[k]])) page[k] = page[k].toLowerCase(); i = j; } return page; };
// the sounds of a sentence as numbers for the model, and where each word of the page begins in them
export const sounds = async (text, k, list) => {
  const speak = await english(k), page = headline(text.split(/\s+/).filter(Boolean)), said = [], from = []; page.forEach((w, i) => { for (const x of (/^[ap]\.?m\b/i.test(page[i + 1] || '') ? spoken(w).replace(" o'clock", '') : spoken(w)).split(/\s+/).filter(Boolean)) { said.push(x); from.push(i); } });
  const ids = [0], at = Array(page.length).fill(-1); let n = 0; for (const p of await speak(said.join(' '))) { const i = from[Math.min(n, from.length - 1)]; for (const c of p.say) { if (list[c] === undefined || ids.length > 508) continue; if (at[i] < 0) at[i] = ids.length; ids.push(list[c]); } if (p.space) { n++; ids.push(list[' ']); } } ids.push(0);
  for (let i = at.length - 1, last = ids.length - 1; i >= 0; i--) { if (at[i] < 0) at[i] = last; else last = at[i]; } return { ids, at };
};

/* ---------- from sounds to a voice ---------- */
let model = null, queue = Promise.resolve();
const wav = (a) => { const v = new DataView(new ArrayBuffer(44 + a.length * 2)), s = (o, t) => [...t].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0))); s(0, 'RIFF'); v.setUint32(4, 36 + a.length * 2, true); s(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, RATE, true); v.setUint32(28, RATE * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); s(36, 'data'); v.setUint32(40, a.length * 2, true); for (let i = 0; i < a.length; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, a[i] * 1.25)) * 32767, true); return v.buffer; };
const start = () => (model ||= (async () => {
  const size = { net: 8462527, run: 12361745 }, got = { net: 0, run: 0 }, tell = (k) => (n) => { got[k] = n; postMessage({ part: Math.min(1, (got.net + got.run) / (size.net + size.run)) }); };
  const [ort, net, run] = await Promise.all([import('../../vendor/ort/ort.wasm.min.mjs'), bytes('paradee/paradee-8m.onnx', tell('net'), size.net), bytes('ort/ort-wasm-simd-threaded.wasm', tell('run'), size.run), json('paradee/vocab.json').then((v) => { vocab = v; })]);
  ort.env.wasm.wasmPaths = here('ort/'); ort.env.wasm.wasmBinary = run.buffer; ort.env.wasm.numThreads = 1; ort.env.logLevel = 'error'; return { ort, net: await ort.InferenceSession.create(net, { executionProviders: ['wasm'] }) };
})().catch((e) => { model = null; throw e; }));
const make = async ({ text, gb, speed = 1 }) => {
  const [{ ort, net }] = await Promise.all([start(), english(gb ? 'gb' : 'us')]), { ids, at } = await sounds(text, gb ? 'gb' : 'us', vocab); if (ids.length < 3) return { wav: null, times: [] };
  const out = await net.run({ input_ids: new ort.Tensor('int64', BigInt64Array.from(ids.map(BigInt)), [1, ids.length]), speed: new ort.Tensor('float32', new Float32Array([speed]), [1]), voice: new ort.Tensor('int64', BigInt64Array.from([BigInt(gb ? VOICE.gb : VOICE.us)]), [1]) }), d = out['/Clip_output_0'].data, t = [0]; for (const x of d) t.push(t.at(-1) + x * FRAME / RATE);
  const a = out.waveform.data; let i = 0, j = a.length; while (i < j && Math.abs(a[i]) < 0.006) i++; while (j > i && Math.abs(a[j - 1]) < 0.006) j--; i = Math.max(0, i - 700); j = Math.min(a.length, j + 1900); return { wav: wav(a.subarray(i, j)), times: at.map((k) => Math.max(0, Math.round((t[k] - i / RATE) * 100) / 100)) };
};
if (typeof WorkerGlobalScope !== 'undefined') self.onmessage = ({ data }) => { if (data.hold != null) return hold(data.hold); const job = async () => { try { const r = await make(data); postMessage({ id: data.id, ...r }, r.wav ? [r.wav] : []); } catch (e) { postMessage({ id: data.id, error: String(e?.message || e) }); } }; queue = queue.then(job); };

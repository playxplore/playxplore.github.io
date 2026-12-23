// Turns a sentence into speech, in the visitor's own browser: Paradee-8M, a tiny voice model (vendor/paradee/). Runs in a worker, so the page stays smooth.
// Message in: { id, text, gb }. Out: { id, wav, times } with the start of every word in seconds, or { id, error }. { part } says how much is loaded.
import { MisakiEnglish } from '../../vendor/paradee/misaki-en.js';

const here = (f) => new URL(`../../vendor/${f}`, import.meta.url).href, json = (f) => fetch(here(f)).then((r) => { if (!r.ok) throw new Error(`${f}: ${r.status}`); return r.json(); }), VOICE = { us: 0, gb: 1 }, RATE = 24000, FRAME = 600;
// words that no dictionary has, [American, British], in the alphabet of misaki (A as in day, I as in eye, O and Q as in go, W as in now)
const OWN = { softmax: ['sˈɔftmˌæks', 'sˈɒftmˌaks'], tokenizer: ['tˈOkᵊnˌIzəɹ', 'tˈQkənˌIzə'], tokenization: ['tˌOkᵊnəzˈAʃᵊn', 'tˌQkənIzˈAʃᵊn'], edulater: ['ˈɛʤəlˌATəɹ', 'ˈɛʤʊlˌAtə'], tindle: ['tˈɪndᵊl', 'tˈɪndᵊl'], odile: ['Odˈil', 'Qdˈiːl'], café: ['kæfˈA', 'kˈafA'], reranker: ['ɹˌiɹˈæŋkəɹ', 'ɹˌiːɹˈaŋkə'], logit: ['lˈOʤɪt', 'lˈQʤɪt'], raunak: ['ɹˈWnək', 'ɹˈWnək'], ghanshyam: ['ɡˌɑnʃjˈɑm', 'ɡˌʌnʃjˈɑːm'], eiffel: ['ˈIfᵊl', 'ˈIfᵊl'], glenn: ['ɡlˈɛn', 'ɡlˈɛn'], rockefeller: ['ɹˈɑkəfˌɛləɹ', 'ɹˈɒkəfˌɛlə'], gutenberg: ['ɡˈutᵊnbˌɜɹɡ', 'ɡˈuːtᵊnbˌɜːɡ'], tyrannosaurus: ['təɹˌænəsˈɔɹəs', 'tɪɹˌanəsˈɔːɹəs'], chatgpt: ['ʧˌætʤˌipˌitˈi', 'ʧˌatʤˌiːpˌiːtˈiː'], fothergill: ['fˈɑðəɹɡˌɪl', 'fˈɒðəɡˌɪl'], mina: ['mˈinə', 'mˈiːnə'], surer: ['ʃˈʊɹəɹ', 'ʃˈʊəɹə'], minilm: ['mˌɪnˌiˌɛlˈɛm', 'mˌɪniˌɛlˈɛm'] };
const SAY = { RAG: 'rag', px: 'pixels', '≠': 'is not', '≈': 'is close to', '×': 'times', '=': 'equals', '→': 'to', '+': 'plus', '−': 'minus', '&': 'and', '/': 'or', '·': '', '◌': '', '↵': '', '✓': '', '✗': '', '◆': '', '↔': '', '–': ',', '—': ',', 'top-k': 'top K', 'BM25': 'B M 25', 'all-MiniLM-L6-v2': 'all mini L M, L 6, version 2', 'k': 'K' };
// how one word of the page is said: it can become several words, or none
export const spoken = (word) => {
  const [, a, w, z] = word.match(/^([“”‘"'([]*)(.*?)([”’"')\].,:;!?…]*)$/su), end = (z.match(/[.,:;!?]/) || [z.includes('…') || a.includes('(') ? ',' : ''])[0]; let m;
  if ((m = word.match(/^\[(\d+)\][.,]?$/))) return `source ${m[1]}`; if (Object.hasOwn(SAY, w)) return SAY[w] && SAY[w] + end;
  if ((m = w.match(/^(\d{1,2}):(\d\d)$/))) return (+m[2] ? `${+m[1]} ${+m[2] < 10 ? 'oh ' : ''}${+m[2]}` : +m[1] <= 12 ? `${+m[1]} o'clock` : `${+m[1]} hundred`) + end;
  return w.replace(/^[−-](?=\d)/, 'minus ').replace(/(?<=\d)[–-](?=\d)/g, ' to ').replace(/(?<=\d)px$/, ' pixels').replace(/(?<=\d)°$/, ' degrees').replace(/[’‘]/g, "'").replace(/…/g, ', ').replace(/[*_|]/g, ' ').replace(/(?<=\p{L})\/(?=\p{L})/gu, ' or ') + end;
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
// the sounds of a sentence as numbers for the model, and where each word of the page begins in them
export const sounds = async (text, k, list) => {
  const speak = await english(k), page = text.split(/\s+/).filter(Boolean), said = [], from = []; page.forEach((w, i) => { for (const x of (/^[ap]\.?m\b/i.test(page[i + 1] || '') ? spoken(w).replace(" o'clock", '') : spoken(w)).split(/\s+/).filter(Boolean)) { said.push(x); from.push(i); } });
  const ids = [0], at = Array(page.length).fill(-1); let n = 0; for (const p of await speak(said.join(' '))) { const i = from[Math.min(n, from.length - 1)]; for (const c of p.say) { if (list[c] === undefined || ids.length > 508) continue; if (at[i] < 0) at[i] = ids.length; ids.push(list[c]); } if (p.space) { n++; ids.push(list[' ']); } } ids.push(0);
  for (let i = at.length - 1, last = ids.length - 1; i >= 0; i--) { if (at[i] < 0) at[i] = last; else last = at[i]; } return { ids, at };
};

/* ---------- from sounds to a voice ---------- */
let model = null, queue = Promise.resolve();
const wav = (a) => { const v = new DataView(new ArrayBuffer(44 + a.length * 2)), s = (o, t) => [...t].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0))); s(0, 'RIFF'); v.setUint32(4, 36 + a.length * 2, true); s(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, RATE, true); v.setUint32(28, RATE * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); s(36, 'data'); v.setUint32(40, a.length * 2, true); for (let i = 0; i < a.length; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, a[i] * 1.25)) * 32767, true); return v.buffer; };
const start = () => (model ||= (async () => {
  const [ort, bytes] = await Promise.all([import('../../vendor/ort/ort.wasm.min.mjs'), (async () => { const r = await fetch(here('paradee/paradee-8m.onnx')); if (!r.ok) throw new Error(`voice: ${r.status}`); const all = 8463000, parts = []; let n = 0; for (const s = r.body.getReader(); ;) { const { done, value } = await s.read(); if (done) break; parts.push(value); n += value.length; postMessage({ part: Math.min(1, n / all) }); } const out = new Uint8Array(n); let o = 0; for (const p of parts) { out.set(p, o); o += p.length; } return out; })(), json('paradee/vocab.json').then((v) => { vocab = v; })]);
  ort.env.wasm.wasmPaths = here('ort/'); ort.env.wasm.numThreads = 1; ort.env.logLevel = 'error'; return { ort, net: await ort.InferenceSession.create(bytes, { executionProviders: ['wasm'] }) };
})().catch((e) => { model = null; throw e; }));
const make = async ({ text, gb }) => {
  const [{ ort, net }] = await Promise.all([start(), english(gb ? 'gb' : 'us')]), { ids, at } = await sounds(text, gb ? 'gb' : 'us', vocab); if (ids.length < 3) return { wav: null, times: [] };
  const out = await net.run({ input_ids: new ort.Tensor('int64', BigInt64Array.from(ids.map(BigInt)), [1, ids.length]), speed: new ort.Tensor('float32', new Float32Array([1]), [1]), voice: new ort.Tensor('int64', BigInt64Array.from([BigInt(gb ? VOICE.gb : VOICE.us)]), [1]) }), d = out['/Clip_output_0'].data, t = [0]; for (const x of d) t.push(t.at(-1) + x * FRAME / RATE);
  const a = out.waveform.data; let i = 0, j = a.length; while (i < j && Math.abs(a[i]) < 0.006) i++; while (j > i && Math.abs(a[j - 1]) < 0.006) j--; i = Math.max(0, i - 700); j = Math.min(a.length, j + 1900); return { wav: wav(a.subarray(i, j)), times: at.map((k) => Math.max(0, Math.round((t[k] - i / RATE) * 100) / 100)) };
};
if (typeof WorkerGlobalScope !== 'undefined') self.onmessage = ({ data }) => { const job = async () => { try { const r = await make(data); postMessage({ id: data.id, ...r }, r.wav ? [r.wav] : []); } catch (e) { postMessage({ id: data.id, error: String(e?.message || e) }); } }; queue = queue.then(job); };

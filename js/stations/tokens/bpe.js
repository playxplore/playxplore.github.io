// GPT-2's tokenizer, in the browser: cuts any text into the same pieces, with the same numbers, as GPT-2 does.
// Byte-pair encoding: start from single bytes, and keep gluing the pair that GPT-2 learned to glue first.
// It needs only GPT-2's list of 50,000 merges (vendor/gpt2/merges.txt, MIT licence). A token's number is
// 256 + the place of the merge that made it; single bytes are numbers 0 to 255.

const KEEP = [];
for (const [a, z] of [['!', '~'], ['¡', '¬'], ['®', 'ÿ']]) for (let c = a.charCodeAt(0); c <= z.charCodeAt(0); c++) KEEP.push(c);
const BYTE = new Array(256), ORDER = [];   // byte -> GPT-2's character for it; ORDER[id] = character, ids 0-255
{
  const chars = [...KEEP]; let n = 0;
  for (let b = 0; b < 256; b++) if (!KEEP.includes(b)) { KEEP.push(b); chars.push(256 + n++); }
  KEEP.forEach((b, i) => { BYTE[b] = String.fromCharCode(chars[i]); ORDER[i] = BYTE[b]; });
}
const UNBYTE = new Map(BYTE.map((c, b) => [c, b]));
const SPLIT = /'s|'t|'re|'ve|'m|'ll|'d| ?\p{L}+| ?\p{N}+| ?[^\s\p{L}\p{N}]+|\s+(?!\S)|\s+/gu;      // GPT-2's own pattern

let rank = null, ids = null, loading = null;
export const load = () => (loading ||= fetch(new URL('vendor/gpt2/merges.txt', document.baseURI)).then((r) => {
  if (!r.ok) throw new Error(`merges.txt: ${r.status}`);
  return r.text();
}).then((text) => {
  // split on \r\n too: git on Windows may change the file's line endings
  rank = new Map(); ids = new Map(ORDER.map((c, i) => [c, i]));
  text.split(/\r?\n/).slice(1).forEach((line, i) => { if (!line) return; rank.set(line, i); const [a, b] = line.split(' '); ids.set(a + b, 256 + i); });
}).catch((e) => { loading = null; throw e; }));

const cache = new Map();
function bpe(word) {
  if (cache.has(word)) return cache.get(word);
  let parts = [...word];
  while (parts.length > 1) {
    let best = Infinity, at = -1;
    for (let i = 0; i < parts.length - 1; i++) { const r = rank.get(`${parts[i]} ${parts[i + 1]}`); if (r !== undefined && r < best) { best = r; at = i; } }
    if (at < 0) break;
    const a = parts[at], b = parts[at + 1], out = [];
    for (let i = 0; i < parts.length; i++) if (i < parts.length - 1 && parts[i] === a && parts[i + 1] === b) { out.push(a + b); i++; } else out.push(parts[i]);
    parts = out;
  }
  cache.set(word, parts);
  return parts;
}
const text = (t) => new TextDecoder().decode(Uint8Array.from([...t].map((c) => UNBYTE.get(c))));

// [{ text, id }] for every token. A piece can be part of a letter (some emoji take several tokens); it then shows as �.
export function encode(s) {
  if (!rank) throw new Error('call load() first');
  const enc = new TextEncoder(), out = [];
  for (const w of s.match(SPLIT) || []) for (const t of bpe([...enc.encode(w)].map((b) => BYTE[b]).join(''))) out.push({ text: text(t), id: ids.get(t) });
  return out;
}

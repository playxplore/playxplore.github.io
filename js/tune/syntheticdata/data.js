// 48 messages that the open model Qwen2.5 7B really wrote (data/tune-synthetic.json), and simple measures of how much they repeat themselves
let file = null; export const load = () => (file ||= fetch(new URL('../../../data/tune-synthetic.json', import.meta.url)).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); }).catch((e) => { file = null; throw e; }));
const plain = (t) => t.toLowerCase().replace(/[^a-z\s]/g, ' ').split(/\s+/).filter(Boolean);
export const start = (t) => plain(t).slice(0, 3).join(' ');
export const starts = (list) => new Set(list.map(start)).size;
// how much of a text stands word for word in the texts before it: groups of three words
export const seen = (list) => { const old = new Set(); let hit = 0, all = 0; for (const t of list) { const w = plain(t), mine = w.slice(2).map((_, i) => w.slice(i, i + 3).join(' ')); for (const g of mine) { all++; if (old.has(g)) hit++; } mine.forEach((g) => old.add(g)); } return hit / all; };
export const long = (list) => Math.round(list.reduce((a, t) => a + plain(t).length, 0) / list.length);
// messages whose problem isn't the one that was asked for, or that don't name the thing. We read all 24 of them ourselves
export const BAD = { 7: 'We asked for somebody who wants to give a book back. But this customer writes about a wrong book, and wants to return “both”. The ticket “unwanted” doesn’t fit.', 8: 'The ring is missing in the text. From “my order”, nobody can know that it’s a ring.', 17: 'This plate broke. The ticket says “unwanted”, so the model would learn the wrong word.' };
export const TICKET = { 'it is broken': 'broken', 'it has not arrived': 'late', 'it is the wrong one': 'wrong', 'it is too small': 'small', 'they want to give it back': 'unwanted' };

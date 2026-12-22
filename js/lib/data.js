// Loads a file from data/ once.
const kept = {};
export const load = (name) => (kept[name] ||= fetch(`data/${name}.json`).then((r) => { if (!r.ok) throw new Error(`${name}.json: ${r.status}`); return r.json(); }).catch((e) => { delete kept[name]; throw e; }));

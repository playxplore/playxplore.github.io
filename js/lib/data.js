// Loads a file from data/ once. If the server is busy for a moment, it asks again, twice.
const kept = {}, wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
const ask = async (name, left = 2) => {
  try { const r = await fetch(`data/${name}.json`); if (!r.ok) throw Object.assign(new Error(`${name}.json: ${r.status}`), { final: r.status < 500 }); return await r.json(); }
  catch (e) { if (!left || e.final) throw e; await wait(900 - left * 300); return ask(name, left - 1); }
};
export const load = (name) => (kept[name] ||= ask(name).catch((e) => { delete kept[name]; throw e; }));

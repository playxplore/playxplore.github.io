// A small copy of GitHub Actions: it reads a workflow file, and runs its jobs on an empty computer. It knows the steps that a small Python app needs
import { yaml } from '../composeup/compose.js';
const list = (x) => (x == null ? [] : Array.isArray(x) ? x : typeof x === 'object' ? Object.keys(x) : [x]);
// event: { type: 'pull_request' | 'push', bug }. Returns { error, line } or { jobs: [{ name, state: 'ok' | 'bad' | 'skipped', from, to, steps: [{ text, ok, sec, says }] }], shipped }
export function run(text, event) {
  let file; try { file = yaml(text); } catch (e) { return { error: e.message, line: e.line }; }
  if (!file.on) return { error: 'Invalid workflow file: missing "on"', line: 1 }; if (!file.jobs || typeof file.jobs !== 'object') return { error: 'Invalid workflow file: missing "jobs"', line: 1 };
  const on = list(file.on); if (!on.includes(event.type)) return { jobs: [], quiet: true, shipped: false }; const names = Object.keys(file.jobs), done = {}; let shipped = false;
  for (const n of names) { const j = file.jobs[n]; if (!j?.['runs-on']) return { error: `Invalid workflow file: job "${n}" has no "runs-on"` }; if (!Array.isArray(j.steps)) return { error: `Invalid workflow file: job "${n}" has no "steps"` }; for (const x of list(j.needs)) if (!names.includes(x)) return { error: `Invalid workflow file: job "${n}" depends on unknown job "${x}"` }; }
  const job = (n, seen = []) => {
    if (done[n]) return done[n]; const j = file.jobs[n], out = { name: n, state: 'ok', from: 0, to: 0, steps: [] }; if (seen.includes(n)) return out; const before = list(j.needs).map((x) => job(x, [...seen, n])); done[n] = out; out.from = Math.max(0, ...before.map((b) => b.to)); out.to = out.from;
    const cond = String(j.if || ''); if (before.some((b) => b.state !== 'ok') || (/refs\/heads\/main|ref_name/.test(cond) && event.type !== 'push')) { out.state = 'skipped'; return out; }
    const has = { code: false, pkgs: false }; let t = out.from + 2;
    for (const s of j.steps) { const text2 = typeof s === 'string' ? s : s.uses || s.run || '', r = { text: text2, ok: true, sec: 1, says: '' }, bad = (says) => { r.ok = false; r.says = says; };
      if (/^actions\/checkout@/.test(text2)) has.code = true; else if (/^actions\/setup-python@/.test(text2)) r.sec = 3; else if (/^pip install/.test(text2)) { r.sec = 14; if (/-r /.test(text2) && !has.code) { r.sec = 1; bad("ERROR: Could not open requirements file: [Errno 2] No such file or directory: 'requirements.txt'"); } else has.pkgs = true; }
      else if (/^ruff/.test(text2)) { if (!has.pkgs) bad('ruff: command not found'); } else if (/^pytest/.test(text2)) { r.sec = 9; if (!has.pkgs) { r.sec = 1; bad('pytest: command not found'); } else if (!has.code) bad('no tests ran'); else if (event.bug) bad('FAILED test_app.py::test_ask_answers - assert 500 == 200'); else r.says = '9 passed'; }
      else if (/^docker build/.test(text2)) { r.sec = 26; if (!has.code) { r.sec = 1; bad('ERROR: failed to read dockerfile: open Dockerfile: no such file or directory'); } else has.image = true; } else if (/^\.\/deploy\.sh/.test(text2)) { r.sec = 12; if (!has.code) { r.sec = 1; bad('./deploy.sh: No such file or directory'); } else { shipped = true; r.says = 'online'; } } else if (/^(echo|ls|python)\b/.test(text2)) r.sec = 1; else if (/^[\w-]+\/[\w-]+@/.test(text2)) r.sec = 2; else bad(`${text2.split(' ')[0] || '(empty step)'}: command not found`);
      t += r.sec; r.at = t; out.steps.push(r); if (!r.ok) { out.state = 'bad'; break; } } out.to = t; return out;
  };
  names.forEach((n) => job(n)); return { jobs: names.map((n) => done[n]), shipped };
}

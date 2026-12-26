// A small copy of "docker build" and of what's inside an image. It knows the instructions that a small Python app needs, and keeps layers in a cache, like the real one.
// Times and sizes are typical values, not measured ones
export const FILES = { 'main.py': 0.01, 'requirements.txt': 0.01, 'test_main.py': 0.01, '.env': 0.01, 'app.db': 12, '.git': 48, '.venv': 214 };
const BASE = { 'python:3.14': [1120, 14], 'python:3.14-slim': [125, 3] }, KNOWN = ['FROM', 'WORKDIR', 'COPY', 'RUN', 'ENV', 'EXPOSE', 'USER', 'CMD', 'ARG'];
// versions: how often each file has changed. ignore: what stands in .dockerignore. cache: a Set that the caller keeps
export function build(text, { versions = {}, ignore = [], cache = new Set() } = {}) {
  const steps = [], image = { files: new Set(), pkgs: false, user: 'root', cmd: null, env: {}, base: null, mb: 0 }, fail = (line, error) => ({ steps, image, error, line, sec: sum(steps, 'sec'), mb: image.mb }); let key = '', broken = false;
  const rows = text.replace(/\\\n\s*/g, ' ').split('\n').map((t, i) => [i + 1, t.trim()]).filter(([, t]) => t && !t.startsWith('#')); if (!rows.length) return fail(1, 'ERROR: failed to solve: the Dockerfile cannot be empty');
  for (const [n, t] of rows) if (!KNOWN.includes(t.split(/\s+/)[0].toUpperCase())) return fail(n, `ERROR: dockerfile parse error on line ${n}: unknown instruction: ${t.split(/\s+/)[0]}`);
  if (!/^(FROM|ARG)\b/i.test(rows[0][1])) return fail(rows[0][0], 'ERROR: failed to solve: no build stage in current context');
  for (const [n, t] of rows) {
    const [word, ...rest] = t.split(/\s+/), kind = word.toUpperCase(), args = rest.join(' '); let sec = 0, mb = 0, content = '';
    if (kind === 'FROM') { const b = BASE[rest[0]]; if (!b) return fail(n, `ERROR: failed to solve: ${rest[0] || ''}: not found`); image.base = rest[0]; [mb, sec] = b; }
    if (kind === 'COPY') { const names = rest.filter((x) => !x.startsWith('--')), from = names.slice(0, -1); if (!from.length) return fail(n, 'ERROR: dockerfile parse error: COPY requires at least two arguments'); const list = from.flatMap((x) => (['.', './'].includes(x) ? Object.keys(FILES).filter((k) => !ignore.includes(k)) : [x.replace(/^\.\//, '')])); for (const x of list) { if (!(x in FILES) || ignore.includes(x)) return fail(n, `ERROR: failed to calculate checksum: "/${x}": not found`); image.files.add(x); mb += FILES[x]; content += `${x}@${versions[x] || 0};`; } sec = mb > 100 ? 6 : mb > 10 ? 2 : 0.1; }
    if (kind === 'RUN') { if (/pip3? install/.test(args)) { const file = args.match(/-r\s+(\S+)/)?.[1]; if (file && !image.files.has(file.replace('./', ''))) return fail(n, `ERROR: Could not open requirements file: [Errno 2] No such file or directory: '${file}'`); if (file || /fastapi/.test(args)) image.pkgs = true; mb = 86 + (/--no-cache-dir/.test(args) ? 0 : 24); sec = 38; } else { sec = /apt/.test(args) ? 12 : 0.4; mb = /apt/.test(args) ? 60 : 0.1; if (/useradd|adduser/.test(args)) image.made = args.split(' ').at(-1); } }
    if (kind === 'USER') { if (rest[0] !== 'root' && image.made !== rest[0]) image.nobody = rest[0]; image.user = rest[0]; } if (kind === 'CMD') image.cmd = args; if (kind === 'ENV') { const m = args.match(/^(\w+)[= ](.*)$/); if (m) image.env[m[1]] = m[2]; }
    key += `|${kind} ${args}#${content}`; const cached = !broken && cache.has(key); if (!cached) broken = true; cache.add(key); image.mb += mb; steps.push({ n, text: `${kind} ${args}`, cached, sec: cached ? 0 : sec, mb });
  }
  return { steps, image, error: null, sec: sum(steps, 'sec') + 0.6, mb: image.mb };
}
const sum = (l, k) => l.reduce((a, x) => a + x[k], 0);
export const size = (mb) => (mb >= 1000 ? `${(mb / 1000).toFixed(2)} GB` : `${Math.round(mb)} MB`);

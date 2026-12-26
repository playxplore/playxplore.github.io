// A tiny language model that really trains in the page: a transformer with two blocks, about 120,000 parameters, in plain JavaScript.
// Its first training happened on a computer of ours (tools/tune/pretrain.mjs). Fine-tuning, with LoRA or in full, happens here, with real gradients and the optimizer Adam.
// A weight lies in memory as in × out. A LoRA on it is A (in × rank) and B (rank × out), and what they add is x·A·B·(alpha / rank)
const add = (y, x, w, n, a, b) => {      // y += x·w, for n tokens. Four rows at a time, that's about three times as fast
  for (let i = 0; i < n; i++) { const o = i * b; let k = 0; for (; k + 3 < a; k += 4) { const p = i * a + k, x0 = x[p], x1 = x[p + 1], x2 = x[p + 2], x3 = x[p + 3], w0 = k * b, w1 = w0 + b, w2 = w1 + b, w3 = w2 + b; for (let j = 0; j < b; j++) y[o + j] += x0 * w[w0 + j] + x1 * w[w1 + j] + x2 * w[w2 + j] + x3 * w[w3 + j]; } for (; k < a; k++) { const v = x[i * a + k], q = k * b; for (let j = 0; j < b; j++) y[o + j] += v * w[q + j]; } }
};
const back = (dx, dy, w, n, a, b) => {      // dx += dy·wᵀ, the way back
  for (let i = 0; i < n; i++) { const o = i * b; let k = 0; for (; k + 3 < a; k += 4) { const w0 = k * b, w1 = w0 + b, w2 = w1 + b, w3 = w2 + b; let s0 = 0, s1 = 0, s2 = 0, s3 = 0; for (let j = 0; j < b; j++) { const g = dy[o + j]; s0 += g * w[w0 + j]; s1 += g * w[w1 + j]; s2 += g * w[w2 + j]; s3 += g * w[w3 + j]; } const p = i * a + k; dx[p] += s0; dx[p + 1] += s1; dx[p + 2] += s2; dx[p + 3] += s3; } for (; k < a; k++) { let s = 0; const q = k * b; for (let j = 0; j < b; j++) s += dy[o + j] * w[q + j]; dx[i * a + k] += s; } }
};
const grow = (dw, x, dy, n, a, b) => {      // dw += xᵀ·dy, what each weight has to do with the error
  let i = 0; for (; i + 3 < n; i += 4) { const y0 = i * b, y1 = y0 + b, y2 = y1 + b, y3 = y2 + b; for (let k = 0; k < a; k++) { const p = i * a + k, x0 = x[p], x1 = x[p + a], x2 = x[p + 2 * a], x3 = x[p + 3 * a], q = k * b; for (let j = 0; j < b; j++) dw[q + j] += x0 * dy[y0 + j] + x1 * dy[y1 + j] + x2 * dy[y2 + j] + x3 * dy[y3 + j]; } }
  for (; i < n; i++) for (let k = 0; k < a; k++) { const v = x[i * a + k], q = k * b, o = i * b; for (let j = 0; j < b; j++) dw[q + j] += v * dy[o + j]; }
};
const F = (n) => new Float32Array(n);
// how big the steps are: a short warm-up, then smaller and smaller, to a tenth
export const pace = (i, all) => Math.min(1, i / 8) * (0.1 + 0.9 * (0.5 + 0.5 * Math.cos(Math.PI * i / all)));
export function dice(seed) { let s = seed >>> 0; const next = () => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; next.bell = () => Math.sqrt(-2 * Math.log(1 - next())) * Math.cos(6.283185 * next()); return next; }

// file: { D, H, L, T, words: [...], parts: [[name, shape, scale], ...] } and the numbers as whole numbers of 16 bits
export function makeBrain(file, numbers) {
  const { D, H, L, T, words } = file, V = words.length, W = {}, ix = new Map(words.map((w, i) => [w, i])); let at = 0;
  for (const [name, shape, scale] of file.parts) { const n = shape.reduce((a, b) => a * b, 1), w = F(n); for (let i = 0; i < n; i++) w[i] = numbers[at + i] * scale; at += n; W[name] = w; }
  const SHAPE = Object.fromEntries(file.parts.map(([n, s]) => [n, s])), first = Object.fromEntries(Object.entries(W).map(([k, w]) => [k, w.slice()]));
  // the layers a LoRA can sit on: queries and keys and values (qkv), the way out of the attention (out), and the two of the feed-forward network (up, down)
  const LAYERS = []; for (let l = 0; l < L; l++) for (const k of ['qkv', 'out', 'up', 'down']) LAYERS.push(`${l}.${k}`);
  let lora = null, on = true;      // lora: { rank, alpha, layers: { name: { A, B } } }
  const part = (name) => on && lora?.layers[name];

  // a linear layer, there and back. G: the gradients of what is being trained
  function lin(name, x, n, keep) { const [a, b] = SHAPE[name], y = F(n * b), p = part(name); add(y, x, W[name], n, a, b); if (p) { const r = lora.rank, m = F(n * r), z = F(n * b), s = lora.alpha / r; add(m, x, p.A, n, a, r); add(z, m, p.B, n, r, b); for (let i = 0; i < y.length; i++) y[i] += z[i] * s; if (keep) keep[`${name}.m`] = m; } if (keep) keep[`${name}.x`] = x; return y; }
  function linBack(name, dy, n, keep, G) {
    const [a, b] = SHAPE[name], x = keep[`${name}.x`], dx = F(n * a), p = part(name); back(dx, dy, W[name], n, a, b); if (G[name]) grow(G[name], x, dy, n, a, b);
    if (p) { const r = lora.rank, s = lora.alpha / r, d = F(n * b), dm = F(n * r); for (let i = 0; i < d.length; i++) d[i] = dy[i] * s; back(dm, d, p.B, n, r, b); if (G[`${name}.B`]) { grow(G[`${name}.B`], keep[`${name}.m`], d, n, r, b); grow(G[`${name}.A`], x, dm, n, a, r); } back(dx, dm, p.A, n, a, r); }
    return dx;
  }
  const norm = (g, x, n, keep, id) => { const y = F(n * D), q = F(n); for (let i = 0; i < n; i++) { let s = 1e-6; for (let j = 0; j < D; j++) s += x[i * D + j] ** 2 / D; q[i] = 1 / Math.sqrt(s); for (let j = 0; j < D; j++) y[i * D + j] = x[i * D + j] * q[i] * g[j]; } if (keep) { keep[`${id}.x`] = x; keep[`${id}.q`] = q; } return y; };
  const normBack = (id, dy, n, keep, G) => { const g = W[id], x = keep[`${id}.x`], q = keep[`${id}.q`], dx = F(n * D), dg = G[id]; for (let i = 0; i < n; i++) { let s = 0; for (let j = 0; j < D; j++) { const k = i * D + j, u = dy[k] * g[j]; if (dg) dg[j] += dy[k] * x[k] * q[i]; s += u * x[k]; } s *= q[i] ** 3 / D; for (let j = 0; j < D; j++) { const k = i * D + j; dx[k] = dy[k] * g[j] * q[i] - s * x[k]; } } return dx; };

  // list: sequences of token numbers. They lie one after the other, so nothing is wasted on empty places
  function forward(list, keep) {
    const n = list.reduce((a, s) => a + s.length, 0), K = D / H, sc = 1 / Math.sqrt(K); let x = F(n * D), i = 0; for (const s of list) for (let t = 0; t < s.length; t++, i++) for (let j = 0; j < D; j++) x[i * D + j] = W.words[s[t] * D + j] + W.places[t * D + j];
    for (let l = 0; l < L; l++) {
      const qkv = lin(`${l}.qkv`, norm(W[`${l}.n1`], x, n, keep, `${l}.n1`), n, keep), o = F(n * D), look = []; let from = 0;
      for (const s of list) { const m = s.length; for (let h = 0; h < H; h++) { const P = F(m * m), c = h * K; for (let a = 0; a < m; a++) { const qa = (from + a) * 3 * D + c; let top = -1e9, sum = 0; for (let b = 0; b <= a; b++) { const kb = (from + b) * 3 * D + D + c; let v = 0; for (let j = 0; j < K; j++) v += qkv[qa + j] * qkv[kb + j]; v *= sc; P[a * m + b] = v; if (v > top) top = v; } for (let b = 0; b <= a; b++) sum += P[a * m + b] = Math.exp(P[a * m + b] - top); const oa = (from + a) * D + c; for (let b = 0; b <= a; b++) { const p = P[a * m + b] /= sum, vb = (from + b) * 3 * D + 2 * D + c; for (let j = 0; j < K; j++) o[oa + j] += p * qkv[vb + j]; } } look.push(P); } from += m; }
      if (keep) { keep[`${l}.qkv.y`] = qkv; keep[`${l}.look`] = look; }
      const y = lin(`${l}.out`, o, n, keep), z = F(n * D); for (let k = 0; k < z.length; k++) z[k] = x[k] + y[k];
      const u = lin(`${l}.up`, norm(W[`${l}.n2`], z, n, keep, `${l}.n2`), n, keep); for (let k = 0; k < u.length; k++) if (u[k] < 0) u[k] = 0; const d = lin(`${l}.down`, u, n, keep); x = F(n * D); for (let k = 0; k < x.length; k++) x[k] = z[k] + d[k];
    }
    return { n, y: lin('head', norm(W.last, x, n, keep, 'last'), n, keep) };
  }
  // batch: [{ ids, from, weight }]: only the tokens from "from" on count for the loss, because the question is masked.
  // mask: true for each token that counts, if it's more complicated. weight: how much an example counts. Below zero, the model learns to give this answer less often (DPO and rewards need that)
  function learn(batch, G) {
    const keep = {}, list = batch.map((b) => b.ids.slice(0, -1)), { n, y } = forward(list, keep), dy = F(n * V); let i = 0, loss = 0, count = 0; for (const b of batch) count += b.mask ? b.mask.reduce((s, x, k) => s + (x && k >= b.from ? 1 : 0), 0) : b.ids.length - b.from; count ||= 1;
    batch.forEach((b, s) => { const much = b.weight ?? 1; for (let t = 0; t < list[s].length; t++, i++) { if (t + 1 < b.from || b.mask && !b.mask[t + 1]) continue; const o = i * V, want = b.ids[t + 1]; let top = -1e9, sum = 0; for (let j = 0; j < V; j++) if (y[o + j] > top) top = y[o + j]; for (let j = 0; j < V; j++) sum += dy[o + j] = Math.exp(y[o + j] - top); for (let j = 0; j < V; j++) dy[o + j] /= sum * count; loss -= much * Math.log(dy[o + want] * count + 1e-12) / count; dy[o + want] -= 1 / count; if (much !== 1) for (let j = 0; j < V; j++) dy[o + j] *= much; } });
    let dx = normBack('last', linBack('head', dy, n, keep, G), n, keep, G); const K = D / H, sc = 1 / Math.sqrt(K);
    for (let l = L - 1; l >= 0; l--) {
      const du = linBack(`${l}.down`, dx, n, keep, G), u = keep[`${l}.down.x`]; for (let k = 0; k < du.length; k++) if (u[k] <= 0) du[k] = 0; const dn = normBack(`${l}.n2`, linBack(`${l}.up`, du, n, keep, G), n, keep, G); for (let k = 0; k < dx.length; k++) dx[k] += dn[k];
      const dO = linBack(`${l}.out`, dx, n, keep, G), qkv = keep[`${l}.qkv.y`], dq = F(n * 3 * D), look = keep[`${l}.look`]; let from = 0, at = 0;
      for (const s of list) { const m = s.length; for (let h = 0; h < H; h++) { const P = look[at++], c = h * K, e = F(m); for (let a = 0; a < m; a++) { const oa = (from + a) * D + c, qa = (from + a) * 3 * D + c; let mean = 0; for (let b = 0; b <= a; b++) { const vb = (from + b) * 3 * D + 2 * D + c, p = P[a * m + b]; let v = 0; for (let j = 0; j < K; j++) { v += dO[oa + j] * qkv[vb + j]; dq[vb + j] += p * dO[oa + j]; } e[b] = v; mean += p * v; } for (let b = 0; b <= a; b++) { const g = P[a * m + b] * (e[b] - mean) * sc, kb = (from + b) * 3 * D + D + c; for (let j = 0; j < K; j++) { dq[qa + j] += g * qkv[kb + j]; dq[kb + j] += g * qkv[qa + j]; } } } } from += m; }
      const da = normBack(`${l}.n1`, linBack(`${l}.qkv`, dq, n, keep, G), n, keep, G); for (let k = 0; k < dx.length; k++) dx[k] += da[k];
    }
    if (G.words) { let k = 0; for (const s of list) for (let t = 0; t < s.length; t++, k++) for (let j = 0; j < D; j++) { G.words[s[t] * D + j] += dx[k * D + j]; G.places[t * D + j] += dx[k * D + j]; } }
    return loss;
  }

  // everything that a training changes: with LoRA only A and B, in full every number of the model
  const trained = (how) => { if (how === 'full') return W; const o = {}; for (const [k, { A, B }] of Object.entries(lora.layers)) { o[`${k}.A`] = A; o[`${k}.B`] = B; } return o; };
  function trainer(how, rate) {
    const P = trained(how), G = {}, m = {}, v = {}; for (const k in P) { G[k] = F(P[k].length); m[k] = F(P[k].length); v[k] = F(P[k].length); } let t = 0;
    return { step(batch, speed = 1) { for (const k in G) G[k].fill(0); const loss = learn(batch, G); t++; const c1 = 1 - 0.9 ** t, c2 = 1 - 0.999 ** t; let size = 0; for (const k in G) { const g = G[k]; for (let i = 0; i < g.length; i++) size += g[i] * g[i]; } const cut = Math.min(1, 1 / (Math.sqrt(size) + 1e-9)); for (const k in P) { const p = P[k], g = G[k], a = m[k], b = v[k]; for (let i = 0; i < p.length; i++) { const d = g[i] * cut; a[i] += 0.1 * (d - a[i]); b[i] += 0.001 * (d * d - b[i]); p[i] -= rate * speed * (a[i] / c1) / (Math.sqrt(b[i] / c2) + 1e-8); } } return loss; } };
  }
  const read = (text) => text.split(' ').map((w) => { if (!ix.has(w)) throw new Error(`the tiny model doesn't know the word "${w}"`); return ix.get(w); });
  // the most likely next token, again and again, for many questions at once
  function answer(list, most = 14) { const S = list.map((q) => [...read(q)]), done = S.map(() => []); for (let i = 0; i < most; i++) { const open = S.map((s, k) => k).filter((k) => done[k].at(-1) !== '.end'); if (!open.length) break; const { y } = forward(open.map((k) => S[k])); let at = 0; for (const k of open) { at += S[k].length; let b = 0; const o = (at - 1) * V; for (let j = 1; j < V; j++) if (y[o + j] > y[o + b]) b = j; done[k].push(words[b]); S[k].push(b); if (S[k].length >= T) done[k].push('.end'); } } return done.map((d) => d.filter((w) => w !== '.end').join(' ')); }
  // which of these examples would it answer exactly right? One look at each is enough: if every next token is right, the whole answer is
  function exact(batch) { const out = []; for (let c = 0; c < batch.length; c += 25) { const part = batch.slice(c, c + 25), { y } = forward(part.map((b) => b.ids.slice(0, -1))); let i = 0; for (const e of part) { let ok = true; for (let t = 0; t < e.ids.length - 1; t++, i++) { if (t + 1 < e.from || !ok) continue; const o = i * V; let b = 0; for (let j = 1; j < V; j++) if (y[o + j] > y[o + b]) b = j; ok = b === e.ids[t + 1]; } out.push(ok); } } return out; }
  // how likely each example's answer is, as a logarithm: the sum over its tokens
  function likely(batch) { const { y } = forward(batch.map((b) => b.ids.slice(0, -1))); let i = 0; return batch.map((e) => { let all = 0; for (let t = 0; t < e.ids.length - 1; t++, i++) { if (t + 1 < e.from) continue; const o = i * V; let top = -1e9, sum = 0; for (let j = 0; j < V; j++) if (y[o + j] > top) top = y[o + j]; for (let j = 0; j < V; j++) sum += Math.exp(y[o + j] - top); all += y[o + e.ids[t + 1]] - top - Math.log(sum); } return all; }); }
  // answers with chance in them. heat: 1 takes a token as often as the model thinks it's right, lower is more careful. Gives examples that can be learned from
  function sample(list, r, heat = 1, most = 14) { const S = list.map((q) => { const ids = [...read(q)]; return { ids, from: ids.length }; }), end = ix.get('.end'); for (let i = 0; i < most; i++) { const open = S.filter((s) => s.ids.at(-1) !== end && s.ids.length < T); if (!open.length) break; const { y } = forward(open.map((s) => s.ids)); let at = 0; for (const s of open) { at += s.ids.length; const o = (at - 1) * V; let top = -1e9, sum = 0; for (let j = 0; j < V; j++) if (y[o + j] > top) top = y[o + j]; const p = new Float64Array(V); for (let j = 0; j < V; j++) sum += p[j] = Math.exp((y[o + j] - top) / heat); let u = r() * sum, k = 0; while (k < V - 1 && (u -= p[k]) > 0) k++; s.ids.push(k); } } return S.map((s) => ({ ...s, text: s.ids.slice(s.from).filter((k) => k !== end).map((k) => words[k]).join(' ') })); }
  const count = (o) => Object.values(o).reduce((a, w) => a + w.length, 0);
  return {
    T, words,
    file, LAYERS, SHAPE, read, answer, exact, likely, sample, forward, learn, trainer, trained, weights: W, size: count(W),
    example: (q, a) => { const x = read(q); return { ids: [...x, ...read(a), ix.get('.end')], from: x.length }; },
    addLora({ rank, alpha = 2 * rank, layers = LAYERS, seed = 1 }) { const r = dice(seed); lora = { rank, alpha, layers: Object.fromEntries(layers.map((k) => { const [a, b] = SHAPE[k]; return [k, { A: F(a * rank).map(() => r.bell() / Math.sqrt(a)), B: F(rank * b) }]; })) }; on = true; return count(trained('lora')); },
    setLora(x) { lora = x; on = true; }, get lora() { return lora; }, get on() { return on; }, set on(v) { on = v; }, reset() { lora = null; on = true; for (const k in W) W[k].set(first[k]); },
    // rounds the weights of the layers to a few bits, with one scale for each row, as in 4-bit quantization. scramble: random numbers instead, a model that has learned nothing
    squeeze(bits) { const q = 2 ** (bits - 1) - 1; for (const k of LAYERS) { const [n, m] = SHAPE[k], w = W[k]; for (let r = 0; r < n; r++) { let top = 0; for (let i = 0; i < m; i++) top = Math.max(top, Math.abs(w[r * m + i])); const s = top / q || 1; for (let i = 0; i < m; i++) w[r * m + i] = Math.max(-q, Math.min(q, Math.round(w[r * m + i] / s))) * s; } } },
    scramble(seed = 3) { const r = dice(seed); for (const k in W) { const s = SHAPE[k]; for (let i = 0; i < W[k].length; i++) W[k][i] = s.length === 1 ? 1 : k === 'words' || k === 'places' ? r.bell() * 0.1 : r.bell() / Math.sqrt(s[0]); } },
    // puts the LoRA into the weights for good: W + A·B·(alpha / rank)
    merge() { const s = lora.alpha / lora.rank; for (const [k, { A, B }] of Object.entries(lora.layers)) { const [a, b] = SHAPE[k], z = F(a * b); add(z, A, B, a, lora.rank, b); for (let i = 0; i < z.length; i++) W[k][i] += z[i] * s; } lora = null; },
  };
}

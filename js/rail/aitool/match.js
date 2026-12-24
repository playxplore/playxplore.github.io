// A very simple stand-in for the AI in the game of level 6: it picks the tool whose description shares most words with the question. No tricks, just counting.
const SKIP = new Set('a an the is it its to of and or for in on at me my you your one use when this that i im do does be with about who what'.split(' '));
const words = (t) => new Set(t.toLowerCase().replace(/[’']/g, '').replace(/[^a-z ]/g, ' ').split(/\s+/).filter((w) => w && !SKIP.has(w)).map((w) => (w.length > 3 ? w.replace(/s$/, '') : w)));
// gives { tool: the number of the tool or -1 if it can't decide, shared: the words that decided }
export function choose(question, descriptions) {
  const q = words(question), score = descriptions.map((d) => [...words(d)].filter((w) => q.has(w))), best = Math.max(...score.map((s) => s.length)), tops = score.flatMap((s, i) => (s.length === best ? [i] : []));
  return best && tops.length === 1 ? { tool: tops[0], shared: score[tops[0]] } : { tool: -1, shared: best ? score[tops[0]] : [] };
}

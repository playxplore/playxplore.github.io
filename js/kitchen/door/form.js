// The form of an order: six rules that can be switched on, the code that belongs to them, and a delivery drawn as a slip. For the page and the game of level 9.
import { h } from '../../lib/ui.js';

export const RULES = [['text', 'dish is a text'], ['whole', 'bowls is a whole number'], ['least', 'at least 1 bowl'], ['most', 'at most 20 bowls'], ['menu', 'only dishes from the menu'], ['only', 'no extra parts']];
export const number = (on) => RULES.reduce((n, [id], i) => n + (on.has(id) ? 1 << i : 0), 0);
export const schema = (on, l) => {
  const has = (r) => on.has(r);
  if (l === 'py') {
    const limits = [has('least') && 'ge=1', has('most') && 'le=20'].filter(Boolean).join(', ');
    return `class Order(BaseModel):\n${has('only') ? '    model_config = ConfigDict(extra="forbid")\n' : ''}    dish: ${has('menu') ? 'Literal["ramen", "udon", "gyoza"]' : has('text') ? 'str' : 'Any = None'}\n    bowls: ${has('whole') ? `int${limits ? ` = Field(${limits})` : ''}` : 'Any = None'}`;
  }
  return `const Order = z.${has('only') ? 'strictObject' : 'object'}({\n  dish: ${has('menu') ? 'z.enum(["ramen", "udon", "gyoza"])' : has('text') ? 'z.string()' : 'z.any().optional()'},\n  bowls: ${has('whole') ? `z.number().int()${has('least') ? '.min(1)' : ''}${has('most') ? '.max(20)' : ''}` : 'z.any().optional()'},\n});`;
};
// one delivery as a slip of paper
export const slip = (json, tag = 'div', more = {}) => h(tag, { class: 'kn-slip', ...more }, h('code', { text: json.slice(1, -1).replace(/, "/g, ',\n"') }), h('b'), h('span'));
export const stamp = (el, s, big, small = '') => { el.dataset.s = s; el.children[1].textContent = big; el.children[2].textContent = small; };
// the switches. change() is called after every tap. "at least" and "at most" need a number first
export function switches(on, change, max = 9) {
  const all = RULES.map(([id, text]) => { const b = h('button', { type: 'button', class: 'kn-choice', text, onclick: () => { if (on.has(id)) { on.delete(id); if (id === 'whole') { on.delete('least'); on.delete('most'); } } else on.add(id); show(); change(id); } }); b.rule = id; return b; });
  const show = () => all.forEach((b) => { const yes = on.has(b.rule); b.setAttribute('aria-pressed', String(yes)); b.disabled = box.locked || (!yes && on.size >= max) || (/least|most/.test(b.rule) && !on.has('whole')); });
  const box = h('div', { class: 'kn-rules no-voice', role: 'group', 'aria-label': 'Rules for the door' }, all); box.show = show; box.lock = (v) => { box.locked = v; show(); }; show(); return box;
}

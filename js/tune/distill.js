// Level 18: Distillation (js/tune/distill/page.js)
export const ready = true;
export const opening = true;
export const build = async (root) => (await import('./distill/page.js')).build(root);

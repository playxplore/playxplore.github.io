// Level 10: Full fine-tuning and memory (js/tune/fullft/page.js)
export const ready = true;
export const opening = true;
export const build = async (root) => (await import('./fullft/page.js')).build(root);

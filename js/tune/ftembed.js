// Level 22: Fine-tuning an embedding model (js/tune/ftembed/page.js)
export const ready = true;
export const opening = true;
export const build = async (root) => (await import('./ftembed/page.js')).build(root);

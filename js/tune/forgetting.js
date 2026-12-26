// Level 14: Catastrophic forgetting (js/tune/forgetting/page.js)
export const ready = true;
export const opening = true;
export const build = async (root) => (await import('./forgetting/page.js')).build(root);

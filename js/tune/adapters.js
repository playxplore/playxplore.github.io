// Level 21: Merging and serving adapters (js/tune/adapters/page.js)
export const ready = true;
export const opening = true;
export const build = async (root) => (await import('./adapters/page.js')).build(root);

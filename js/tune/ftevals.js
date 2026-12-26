// Level 19: Is it really better? (js/tune/ftevals/page.js)
export const ready = true;
export const opening = true;
export const build = async (root) => (await import('./ftevals/page.js')).build(root);

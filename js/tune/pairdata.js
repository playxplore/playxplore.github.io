// Level 4: Training examples (js/tune/pairdata/page.js)
export const ready = true;
export const opening = true;
export const build = async (root) => (await import('./pairdata/page.js')).build(root);

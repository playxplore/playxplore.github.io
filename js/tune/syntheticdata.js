// Level 7: Synthetic data (js/tune/syntheticdata/page.js)
export const ready = true;
export const opening = true;
export const build = async (root) => (await import('./syntheticdata/page.js')).build(root);

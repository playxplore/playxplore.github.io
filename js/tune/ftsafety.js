// Level 20: Safety and private data (js/tune/ftsafety/page.js)
export const ready = true;
export const opening = true;
export const build = async (root) => (await import('./ftsafety/page.js')).build(root);

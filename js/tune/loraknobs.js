// Level 12: Rank, alpha and target modules (js/tune/loraknobs/page.js)
export const ready = true;
export const opening = true;
export const build = async (root) => (await import('./loraknobs/page.js')).build(root);

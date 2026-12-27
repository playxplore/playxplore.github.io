// Level 24: the interview (js/tune/fttalk/page.js)
export const ready = true;
export const opening = true;
export const build = async (root) => (await import('./fttalk/page.js')).build(root);

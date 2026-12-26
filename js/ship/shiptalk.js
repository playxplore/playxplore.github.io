// Level 24: the interview (js/ship/shiptalk/page.js)
export const ready = true;
export const opening = true;
export const build = async (root) => (await import('./shiptalk/page.js')).build(root);

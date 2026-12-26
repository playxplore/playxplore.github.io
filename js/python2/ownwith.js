// Level 13: Context managers (js/python2/ownwith/page.js)
export const ready = true;
export const opening = true;
export const build = async (root) => (await import('./ownwith/page.js')).build(root);

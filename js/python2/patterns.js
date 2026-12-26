// Level 5: Regular expressions (js/python2/patterns/page.js)
export const ready = true;
export const opening = true;
export const build = async (root) => (await import('./patterns/page.js')).build(root);

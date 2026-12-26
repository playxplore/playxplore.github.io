// Level 9: Iterators and generators (js/python2/oneatatime/page.js)
export const ready = true;
export const opening = true;
export const build = async (root) => (await import('./oneatatime/page.js')).build(root);

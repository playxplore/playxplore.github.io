// Level 1: Working with text (js/python2/textwork/page.js)
export const ready = true;
export const opening = true;
export const build = async (root) => (await import('./textwork/page.js')).build(root);

// Level 14: Testing (js/python2/testing/page.js)
export const ready = true;
export const opening = true;
export const build = async (root) => (await import('./testing/page.js')).build(root);

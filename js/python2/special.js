// Level 10: Properties and special methods (js/python2/special/page.js)
export const ready = true;
export const opening = true;
export const build = async (root) => (await import('./special/page.js')).build(root);

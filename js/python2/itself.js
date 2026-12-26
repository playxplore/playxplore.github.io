// Level 7: Recursion (js/python2/itself/page.js)
export const ready = true;
export const opening = true;
export const build = async (root) => (await import('./itself/page.js')).build(root);

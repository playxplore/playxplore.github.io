// Level 6: *args and **kwargs (js/python2/anynumber/page.js)
export const ready = true;
export const opening = true;
export const build = async (root) => (await import('./anynumber/page.js')).build(root);

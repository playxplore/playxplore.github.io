// Level 8: Decorators (js/python2/wrapper/page.js)
export const ready = true;
export const opening = true;
export const build = async (root) => (await import('./wrapper/page.js')).build(root);

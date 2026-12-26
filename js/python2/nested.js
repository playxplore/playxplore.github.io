// Level 2: Nested data and JSON (js/python2/nested/page.js)
export const ready = true;
export const opening = true;
export const build = async (root) => (await import('./nested/page.js')).build(root);

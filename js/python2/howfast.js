// Level 17: How fast is it? (js/python2/howfast/page.js)
export const ready = true;
export const opening = true;
export const build = async (root) => (await import('./howfast/page.js')).build(root);

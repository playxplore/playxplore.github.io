// Level 15: Debugging and logging (js/python2/debugging/page.js)
export const ready = true;
export const opening = true;
export const build = async (root) => (await import('./debugging/page.js')).build(root);

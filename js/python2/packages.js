// Level 16: Projects and packages (js/python2/packages/page.js)
export const ready = true;
export const opening = true;
export const build = async (root) => (await import('./packages/page.js')).build(root);

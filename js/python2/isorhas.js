// Level 12: Inheritance or composition (js/python2/isorhas/page.js)
export const ready = true;
export const opening = true;
export const build = async (root) => (await import('./isorhas/page.js')).build(root);

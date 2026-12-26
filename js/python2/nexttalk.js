// Python, part 2, level 18: the interview (js/python2/nexttalk/page.js)
export const ready = true;
export const opening = true;
export const build = async (root) => (await import('./nexttalk/page.js')).build(root);

// Python basics, level 15: a class is a blueprint, an object is one thing built from it. The page is in the classes/ folder.
export const ready = true;
export const opening = true;      // the page has its own title
export const build = async (root) => (await import('./classes/page.js')).build(root);

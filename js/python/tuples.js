// Python basics, level 11: a tuple can’t change, and a set has no duplicates. The page is in the tuples/ folder.
export const ready = true;
export const opening = true;      // the page has its own title
export const build = async (root) => (await import('./tuples/page.js')).build(root);

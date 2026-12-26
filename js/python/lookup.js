// Python basics, level 10: a dictionary finds a value by its key. The page is in the lookup/ folder.
export const ready = true;
export const opening = true;      // the page has its own title
export const build = async (root) => (await import('./lookup/page.js')).build(root);

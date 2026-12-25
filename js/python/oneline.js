// Python basics, level 12: a list comprehension makes a new list out of an old one. The page is in the oneline/ folder.
export const ready = true;
export const opening = true;      // the page has its own title
export const build = async (root) => (await import('./oneline/page.js')).build(root);

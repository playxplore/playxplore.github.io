// Python basics, level 9: a function has a name, takes arguments and gives back a value. The page is in the ownwords/ folder.
export const ready = true;
export const opening = true;      // the page has its own title
export const build = async (root) => (await import('./ownwords/page.js')).build(root);

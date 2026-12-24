// How AI agents work, level 13: the practice interview. The page is in the hired/ folder.
export const ready = true;
export const opening = true;      // the page has its own title
export const build = async (root) => (await import('./hired/page.js')).build(root);

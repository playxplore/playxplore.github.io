// Python basics, level 13: read a traceback, repair what it points at, and catch the errors that you expect. The page is in the broken/ folder.
export const ready = true;
export const opening = true;      // the page has its own title
export const build = async (root) => (await import('./broken/page.js')).build(root);

// Python basics, level 1: a program is a list of lines. The page is in the hello/ folder.
export const ready = true;
export const opening = true;      // the page has its own title
export const build = async (root) => (await import('./hello/page.js')).build(root);

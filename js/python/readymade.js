// Python basics, level 14: files keep data when the program is over, and modules bring in what others have written. The page is in the readymade/ folder.
export const ready = true;
export const opening = true;      // the page has its own title
export const build = async (root) => (await import('./readymade/page.js')).build(root);

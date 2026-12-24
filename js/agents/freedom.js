// How AI agents work, level 10: what may it do alone? The page is in the freedom/ folder.
export const ready = true;
export const opening = true;      // the page has its own title
export const build = async (root) => (await import('./freedom/page.js')).build(root);

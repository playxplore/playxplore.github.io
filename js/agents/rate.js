// How AI agents work, level 12: how good is it? The page is in the rate/ folder.
export const ready = true;
export const opening = true;      // the page has its own title
export const build = async (root) => (await import('./rate/page.js')).build(root);

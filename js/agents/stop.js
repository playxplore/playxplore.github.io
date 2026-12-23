// How AI agents work, level 4: when does it stop? The page is in the stop/ folder.
export const ready = true;
export const opening = true;      // the page has its own title
export const build = async (root) => (await import('./stop/page.js')).build(root);

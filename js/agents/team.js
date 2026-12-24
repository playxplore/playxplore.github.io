// How AI agents work, level 9: one agent or several The page is in the team/ folder.
export const ready = true;
export const opening = true;      // the page has its own title
export const build = async (root) => (await import('./team/page.js')).build(root);

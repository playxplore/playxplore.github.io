// How AI agents work, level 6: notes for the next trip The page is in the logbook/ folder.
export const ready = true;
export const opening = true;      // the page has its own title
export const build = async (root) => (await import('./logbook/page.js')).build(root);

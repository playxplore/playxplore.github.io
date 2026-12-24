// How AI agents work, level 7: the order of the steps, and changing it The page is in the plan/ folder.
export const ready = true;
export const opening = true;      // the page has its own title
export const build = async (root) => (await import('./plan/page.js')).build(root);

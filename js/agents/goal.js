// How AI agents work, level 3: a goal that can be checked The page is in the goal/ folder.
export const ready = true;
export const opening = true;      // the page has its own title
export const build = async (root) => (await import('./goal/page.js')).build(root);

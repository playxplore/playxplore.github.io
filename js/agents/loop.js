// How AI agents work, level 2: the circle that every agent runs in The page is in the loop/ folder.
export const ready = true;
export const opening = true;      // the page has its own title
export const build = async (root) => (await import('./loop/page.js')).build(root);

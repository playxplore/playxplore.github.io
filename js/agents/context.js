// How AI agents work, level 5: what fits into its context window The page is in the context/ folder.
export const ready = true;
export const opening = true;      // the page has its own title
export const build = async (root) => (await import('./context/page.js')).build(root);

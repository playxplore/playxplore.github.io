// How AI agents work, level 11: how trips go wrong, and how to find the spot The page is in the wrong/ folder.
export const ready = true;
export const opening = true;      // the page has its own title
export const build = async (root) => (await import('./wrong/page.js')).build(root);

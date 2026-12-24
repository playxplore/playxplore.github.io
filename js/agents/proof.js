// How AI agents work, level 8: done, or only said to be done? The page is in the proof/ folder.
export const ready = true;
export const opening = true;      // the page has its own title
export const build = async (root) => (await import('./proof/page.js')).build(root);

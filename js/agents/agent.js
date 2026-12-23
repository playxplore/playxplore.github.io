// How AI agents work, level 1: what is an agent? The page is in the agent/ folder.
export const ready = true;
export const opening = true;      // the page has its own title
export const build = async (root) => (await import('./agent/page.js')).build(root);

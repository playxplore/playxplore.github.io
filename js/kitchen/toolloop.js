// Python & TypeScript basics, level 15. The page itself is in the toolloop/ folder, and loads when someone comes here.
export const ready = true;
export const opening = true;      // this station has its own title
export const build = async (root) => (await import('./toolloop/page.js')).build(root);

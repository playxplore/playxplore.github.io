// Python & TypeScript basics, level 1. The page itself is in the cook/ folder, and loads when someone comes here.
export const ready = true;
export const opening = true;      // this station has its own title
export const build = async (root) => (await import('./cook/page.js')).build(root);

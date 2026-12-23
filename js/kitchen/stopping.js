// Python & TypeScript basics, level 13. The page itself is in the stopping/ folder, and loads when someone comes here.
export const ready = true;
export const opening = true;      // this station has its own title
export const build = async (root) => (await import('./stopping/page.js')).build(root);

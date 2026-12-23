// Python & TypeScript basics, level 8. The page itself is in the typed/ folder, and loads when someone comes here.
export const ready = true;
export const opening = true;      // this station has its own title
export const build = async (root) => (await import('./typed/page.js')).build(root);

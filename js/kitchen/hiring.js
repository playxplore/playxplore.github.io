// Python & TypeScript basics, level 16. The page itself is in the hiring/ folder, and loads when someone comes here.
export const ready = true;
export const opening = true;      // this station has its own title
export const build = async (root) => (await import('./hiring/page.js')).build(root);

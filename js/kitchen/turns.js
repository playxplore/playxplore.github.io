// Python & TypeScript basics, level 2. The page itself is in the turns/ folder, and loads when someone comes here.
export const ready = true;
export const opening = true;      // this station has its own title
export const build = async (root) => (await import('./turns/page.js')).build(root);

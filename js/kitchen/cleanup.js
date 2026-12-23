// Python & TypeScript basics, level 7. The page itself is in the cleanup/ folder, and loads when someone comes here.
export const ready = true;
export const opening = true;      // this station has its own title
export const build = async (root) => (await import('./cleanup/page.js')).build(root);

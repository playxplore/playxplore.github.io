// Python & TypeScript basics, level 12. The page itself is in the patience/ folder, and loads when someone comes here.
export const ready = true;
export const opening = true;      // this station has its own title
export const build = async (root) => (await import('./patience/page.js')).build(root);

// Python & TypeScript basics, level 6. The page itself is in the stream/ folder, and loads when someone comes here.
export const ready = true;
export const opening = true;      // this station has its own title
export const build = async (root) => (await import('./stream/page.js')).build(root);

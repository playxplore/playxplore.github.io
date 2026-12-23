// Python & TypeScript basics, level 9. The page itself is in the door/ folder, and loads when someone comes here.
export const ready = true;
export const opening = true;      // this station has its own title
export const build = async (root) => (await import('./door/page.js')).build(root);

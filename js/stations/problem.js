// Station 1. The page itself is in the problem/ folder, and loads when someone comes here.
export const ready = true;
export const opening = true;      // this station has its own title
export const build = async (root) => (await import('./problem/page.js')).build(root);

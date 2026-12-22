// Station 11. The page itself is in the machine/ folder, and loads when someone comes here.
export const ready = true;
export const opening = true;      // this station has its own title
export const build = async (root) => (await import('./machine/page.js')).build(root);

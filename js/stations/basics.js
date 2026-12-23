// Station 2. The page itself is in the basics/ folder, and loads when someone comes here.
export const ready = true;
export const build = async (root) => (await import('./basics/page.js')).build(root);
export const opening = true;

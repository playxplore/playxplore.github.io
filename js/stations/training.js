// Station 10. The page itself is in the training/ folder, and loads when someone comes here.
export const ready = true;
export const opening = true;      // this station has its own title
export const build = async (root) => (await import('./training/page.js')).build(root);

// Station 9. The page itself is in the predict/ folder, and loads when someone comes here.
export const ready = true;
export const build = async (root) => (await import('./predict/page.js')).build(root);

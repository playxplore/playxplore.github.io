// How supervised and unsupervised learning work, level 11. The page itself is in the hidden/ folder, and loads when someone comes here.
export const ready = true;
export const opening = true;      // this station has its own title
export const build = async (root) => (await import('./hidden/page.js')).build(root);

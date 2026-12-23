// How supervised and unsupervised learning work, level 6. The page itself is in the overfit/ folder, and loads when someone comes here.
export const ready = true;
export const opening = true;      // this station has its own title
export const build = async (root) => (await import('./overfit/page.js')).build(root);

// How supervised and unsupervised learning work, level 5. The page itself is in the tree/ folder, and loads when someone comes here.
export const ready = true;
export const opening = true;      // this station has its own title
export const build = async (root) => (await import('./tree/page.js')).build(root);

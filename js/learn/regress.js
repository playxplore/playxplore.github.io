// How supervised and unsupervised learning work, level 4. The page itself is in the regress/ folder, and loads when someone comes here.
export const ready = true;
export const opening = true;      // this station has its own title
export const build = async (root) => (await import('./regress/page.js')).build(root);

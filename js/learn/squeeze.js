// How supervised and unsupervised learning work, level 9. The page itself is in the squeeze/ folder, and loads when someone comes here.
export const ready = true;
export const opening = true;      // this station has its own title
export const build = async (root) => (await import('./squeeze/page.js')).build(root);

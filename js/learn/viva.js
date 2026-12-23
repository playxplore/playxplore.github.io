// How supervised and unsupervised learning work, level 12. The page itself is in the viva/ folder, and loads when someone comes here.
export const ready = true;
export const opening = true;      // this station has its own title
export const build = async (root) => (await import('./viva/page.js')).build(root);

// How supervised and unsupervised learning work, level 2. The page itself is in the measure/ folder, and loads when someone comes here.
export const ready = true;
export const opening = true;      // this station has its own title
export const build = async (root) => (await import('./measure/page.js')).build(root);

// How supervised and unsupervised learning work, level 10. The page itself is in the reward/ folder, and loads when someone comes here.
export const ready = true;
export const opening = true;      // this station has its own title
export const build = async (root) => (await import('./reward/page.js')).build(root);

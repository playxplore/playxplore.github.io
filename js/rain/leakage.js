export const ready = true;
export const opening = true;
export const build = async (root) => (await import('./leakage/page.js')).build(root);

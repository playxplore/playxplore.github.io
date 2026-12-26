export const ready = true;
export const opening = true;
export const build = async (root) => (await import('./bodymodels/page.js')).build(root);

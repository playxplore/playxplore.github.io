export const ready = true;
export const opening = true;
export const build = async (root) => (await import('./ifelse/page.js')).build(root);

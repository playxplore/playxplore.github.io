export const ready = true;
export const opening = true;
export const build = async (root) => (await import('./nearsame/page.js')).build(root);

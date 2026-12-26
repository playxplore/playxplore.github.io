export const ready = true;
export const opening = true;
export const build = async (root) => (await import('./firstroute/page.js')).build(root);

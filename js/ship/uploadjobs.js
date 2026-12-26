export const ready = true;
export const opening = true;
export const build = async (root) => (await import('./uploadjobs/page.js')).build(root);

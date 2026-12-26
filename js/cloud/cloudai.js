// Level 38: AI services (js/cloud/cloudai/page.js)
export const ready = true;
export const opening = true;
export const build = async (root) => (await import('./cloudai/page.js')).build(root);

// Level 15: Choosing a compute service (js/cloud/whichcompute/page.js)
export const ready = true;
export const opening = true;
export const build = async (root) => (await import('./whichcompute/page.js')).build(root);

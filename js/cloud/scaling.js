// Level 11: Load balancers and autoscaling (js/cloud/scaling/page.js)
export const ready = true;
export const opening = true;
export const build = async (root) => (await import('./scaling/page.js')).build(root);

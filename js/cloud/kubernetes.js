// Level 13: Kubernetes (js/cloud/kubernetes/page.js)
export const ready = true;
export const opening = true;
export const build = async (root) => (await import('./kubernetes/page.js')).build(root);

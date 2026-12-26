// Level 27: API gateways and workflows (js/cloud/gateways/page.js)
export const ready = true;
export const opening = true;
export const build = async (root) => (await import('./gateways/page.js')).build(root);

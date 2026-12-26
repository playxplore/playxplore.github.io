// Level 16: Virtual networks and subnets (js/cloud/vpc/page.js)
export const ready = true;
export const opening = true;
export const build = async (root) => (await import('./vpc/page.js')).build(root);

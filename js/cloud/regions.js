// Level 3: Regions and availability zones (js/cloud/regions/page.js)
export const ready = true;
export const opening = true;
export const build = async (root) => (await import('./regions/page.js')).build(root);

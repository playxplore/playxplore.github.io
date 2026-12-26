// Level 20: Object storage (js/cloud/buckets/page.js)
export const ready = true;
export const opening = true;
export const build = async (root) => (await import('./buckets/page.js')).build(root);

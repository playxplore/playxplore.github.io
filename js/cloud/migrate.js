// Level 37: Moving to the cloud (js/cloud/migrate/page.js)
export const ready = true;
export const opening = true;
export const build = async (root) => (await import('./migrate/page.js')).build(root);

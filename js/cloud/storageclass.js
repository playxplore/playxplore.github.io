// Level 21: Storage classes and lifecycle rules (js/cloud/storageclass/page.js)
export const ready = true;
export const opening = true;
export const build = async (root) => (await import('./storageclass/page.js')).build(root);

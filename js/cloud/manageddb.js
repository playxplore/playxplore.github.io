// Level 23: Managed SQL databases (js/cloud/manageddb/page.js)
export const ready = true;
export const opening = true;
export const build = async (root) => (await import('./manageddb/page.js')).build(root);

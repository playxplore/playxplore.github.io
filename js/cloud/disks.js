// Level 22: Disks and shared files (js/cloud/disks/page.js)
export const ready = true;
export const opening = true;
export const build = async (root) => (await import('./disks/page.js')).build(root);

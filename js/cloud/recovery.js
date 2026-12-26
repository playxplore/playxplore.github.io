// Level 31: Backups and disaster recovery (js/cloud/recovery/page.js)
export const ready = true;
export const opening = true;
export const build = async (root) => (await import('./recovery/page.js')).build(root);

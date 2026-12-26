// Level 5: Free accounts and budgets (js/cloud/costalarm/page.js)
export const ready = true;
export const opening = true;
export const build = async (root) => (await import('./costalarm/page.js')).build(root);

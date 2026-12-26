// Level 10: Virtual machines (js/cloud/virtualmachines/page.js)
export const ready = true;
export const opening = true;
export const build = async (root) => (await import('./virtualmachines/page.js')).build(root);

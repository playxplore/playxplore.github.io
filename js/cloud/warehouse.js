// Level 25: Data warehouses and pipelines (js/cloud/warehouse/page.js)
export const ready = true;
export const opening = true;
export const build = async (root) => (await import('./warehouse/page.js')).build(root);

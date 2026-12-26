// Level 16: DPO (js/tune/dpo/page.js)
export const ready = true;
export const opening = true;
export const build = async (root) => (await import('./dpo/page.js')).build(root);

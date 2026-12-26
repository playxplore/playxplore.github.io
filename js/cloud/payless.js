// Level 36: Paying less (js/cloud/payless/page.js)
export const ready = true;
export const opening = true;
export const build = async (root) => (await import('./payless/page.js')).build(root);

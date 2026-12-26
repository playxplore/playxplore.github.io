// Level 8: Policies and least privilege (js/cloud/leastpriv/page.js)
export const ready = true;
export const opening = true;
export const build = async (root) => (await import('./leastpriv/page.js')).build(root);

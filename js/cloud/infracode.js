// Level 29: Infrastructure as code (js/cloud/infracode/page.js)
export const ready = true;
export const opening = true;
export const build = async (root) => (await import('./infracode/page.js')).build(root);

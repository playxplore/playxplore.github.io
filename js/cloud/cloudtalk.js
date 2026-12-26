// Level 40: The interview (js/cloud/cloudtalk/page.js)
export const ready = true;
export const opening = true;
export const build = async (root) => (await import('./cloudtalk/page.js')).build(root);

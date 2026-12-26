// Level 1: What is the cloud? (js/cloud/whatcloud/page.js)
export const ready = true;
export const opening = true;
export const build = async (root) => (await import('./whatcloud/page.js')).build(root);

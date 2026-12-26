// Level 39: AWS, Azure or Google Cloud? (js/cloud/whichcloud/page.js)
export const ready = true;
export const opening = true;
export const build = async (root) => (await import('./whichcloud/page.js')).build(root);

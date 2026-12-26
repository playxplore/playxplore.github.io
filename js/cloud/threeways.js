// Level 6: Console, CLI and Cloud Shell (js/cloud/threeways/page.js)
export const ready = true;
export const opening = true;
export const build = async (root) => (await import('./threeways/page.js')).build(root);

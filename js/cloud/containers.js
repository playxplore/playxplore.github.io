// Level 12: Containers (js/cloud/containers/page.js)
export const ready = true;
export const opening = true;
export const build = async (root) => (await import('./containers/page.js')).build(root);

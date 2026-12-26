// Level 9: Identities for programs (js/cloud/machineid/page.js)
export const ready = true;
export const opening = true;
export const build = async (root) => (await import('./machineid/page.js')).build(root);

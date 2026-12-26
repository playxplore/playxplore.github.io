// Level 34: Threat protection and compliance (js/cloud/threats/page.js)
export const ready = true;
export const opening = true;
export const build = async (root) => (await import('./threats/page.js')).build(root);

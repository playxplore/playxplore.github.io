// Level 2: IaaS, PaaS and SaaS (js/cloud/servicemodels/page.js)
export const ready = true;
export const opening = true;
export const build = async (root) => (await import('./servicemodels/page.js')).build(root);

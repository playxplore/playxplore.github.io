// Level 19: VPN, peering and private endpoints (js/cloud/joinnets/page.js)
export const ready = true;
export const opening = true;
export const build = async (root) => (await import('./joinnets/page.js')).build(root);

// Level 18: DNS, HTTPS and CDN (js/cloud/dnscdn/page.js)
export const ready = true;
export const opening = true;
export const build = async (root) => (await import('./dnscdn/page.js')).build(root);

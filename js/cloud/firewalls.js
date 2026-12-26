// Level 17: Firewall rules (js/cloud/firewalls/page.js)
export const ready = true;
export const opening = true;
export const build = async (root) => (await import('./firewalls/page.js')).build(root);

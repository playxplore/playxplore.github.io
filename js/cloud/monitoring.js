// Level 28: Monitoring, logs and alerts (js/cloud/monitoring/page.js)
export const ready = true;
export const opening = true;
export const build = async (root) => (await import('./monitoring/page.js')).build(root);

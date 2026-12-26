// Level 26: Queues, pub/sub and events (js/cloud/queues/page.js)
export const ready = true;
export const opening = true;
export const build = async (root) => (await import('./queues/page.js')).build(root);

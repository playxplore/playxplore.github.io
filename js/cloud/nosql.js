// Level 24: NoSQL databases and caches (js/cloud/nosql/page.js)
export const ready = true;
export const opening = true;
export const build = async (root) => (await import('./nosql/page.js')).build(root);

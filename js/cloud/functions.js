// Level 14: Serverless functions (js/cloud/functions/page.js)
export const ready = true;
export const opening = true;
export const build = async (root) => (await import('./functions/page.js')).build(root);

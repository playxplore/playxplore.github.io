// Level 5: Chat templates (js/tune/chattemplate/page.js)
export const ready = true;
export const opening = true;
export const build = async (root) => (await import('./chattemplate/page.js')).build(root);

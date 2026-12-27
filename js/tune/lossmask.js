// Level 8: The loss, and what counts (js/tune/lossmask/page.js)
export const ready = true;
export const opening = true;
export const build = async (root) => (await import('./lossmask/page.js')).build(root);

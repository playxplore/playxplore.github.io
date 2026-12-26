// Level 15: Preference data and RLHF (js/tune/rlhf/page.js)
export const ready = true;
export const opening = true;
export const build = async (root) => (await import('./rlhf/page.js')).build(root);

// Level 3: Choosing the base model (js/tune/basemodel/page.js)
export const ready = true;
export const opening = true;
export const build = async (root) => (await import('./basemodel/page.js')).build(root);

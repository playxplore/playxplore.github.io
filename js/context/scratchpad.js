// Context engineering: the page of this level is in the scratchpad/ folder, and loads when someone comes here.
export const ready = true;
export const opening = true;      // this level has its own title
export const build = async (root) => (await import('./scratchpad/page.js')).build(root);

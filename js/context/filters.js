// Context engineering: the page of this level is in the filters/ folder, and loads when someone comes here.
export const ready = true;
export const opening = true;      // this level has its own title
export const build = async (root) => (await import('./filters/page.js')).build(root);

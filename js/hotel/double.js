// SQL basics: the page of this level is in the double/ folder, and loads when someone comes here.
export const ready = true;
export const opening = true;      // this station has its own title
export const build = async (root) => (await import('./double/page.js')).build(root);

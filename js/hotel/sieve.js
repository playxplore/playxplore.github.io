// SQL basics: the page of this level is in the sieve/ folder, and loads when someone comes here.
export const ready = true;
export const opening = true;      // this station has its own title
export const build = async (root) => (await import('./sieve/page.js')).build(root);

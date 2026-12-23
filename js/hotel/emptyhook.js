// SQL basics: the page of this level is in the emptyhook/ folder, and loads when someone comes here.
export const ready = true;
export const opening = true;      // this station has its own title
export const build = async (root) => (await import('./emptyhook/page.js')).build(root);

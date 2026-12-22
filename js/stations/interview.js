// The page itself is in the interview/ folder, and loads when someone comes here.
export const ready = true;
export const opening = true;      // this station has its own title
export const build = async (root) => (await import('./interview/page.js')).build(root);

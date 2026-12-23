// Station 3. The page itself is in the tokens/ folder, and loads when someone comes here.
export const ready = true;
export const build = async (root) => (await import('./tokens/page.js')).build(root);
export const opening = true;

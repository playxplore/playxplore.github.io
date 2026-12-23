// Station 4. The page itself is in the embeddings/ folder, and loads when someone comes here.
export const ready = true;
export const build = async (root) => (await import('./embeddings/page.js')).build(root);
export const opening = true;

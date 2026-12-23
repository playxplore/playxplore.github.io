// A station of the RAG course. The page itself is in the index/ folder, and loads when someone comes here.
export const ready = true;
export const opening = true;      // this station has its own title
export const build = async (root) => (await import('./index/page.js')).build(root);

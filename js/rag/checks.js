// A station of the RAG course. The page itself is in the checks/ folder, and loads when someone comes here.
export const ready = true;
export const opening = true;      // this station has its own title
export const build = async (root) => (await import('./checks/page.js')).build(root);

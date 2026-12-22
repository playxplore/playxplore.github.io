// Station 1 of the RAG course. The page itself is in the memory/ folder, and loads when someone comes here.
export const ready = true;
export const opening = true;      // this station has its own title
export const build = async (root) => (await import('./memory/page.js')).build(root);

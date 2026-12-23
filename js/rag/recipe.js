// Station 2 of the RAG course. The page itself is in the recipe/ folder, and loads when someone comes here.
export const ready = true;
export const opening = true;      // this station has its own title
export const build = async (root) => (await import('./recipe/page.js')).build(root);

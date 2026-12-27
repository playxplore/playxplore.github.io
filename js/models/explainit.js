// Machine learning, part 2. The page itself is in the explainit/ folder, and loads when someone comes here.
export const ready = true;
export const opening = true;      // this level has its own title
export const build = async (root) => (await import('./explainit/page.js')).build(root);

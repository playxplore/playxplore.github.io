// Machine learning, part 1: Precision and recall. The page itself is in the precision/ folder, and loads when someone comes here.
export const ready = true;
export const opening = true;      // this station has its own title
export const build = async (root) => (await import('./precision/page.js')).build(root);

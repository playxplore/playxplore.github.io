// Machine learning, part 1: Which kind do I need?. The page itself is in the whichkind/ folder, and loads when someone comes here.
export const ready = true;
export const opening = true;      // this station has its own title
export const build = async (root) => (await import('./whichkind/page.js')).build(root);

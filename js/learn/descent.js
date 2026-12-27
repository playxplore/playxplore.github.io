// Machine learning, part 1: Gradient descent. The page itself is in the descent/ folder, and loads when someone comes here.
export const ready = true;
export const opening = true;      // this station has its own title
export const build = async (root) => (await import('./descent/page.js')).build(root);

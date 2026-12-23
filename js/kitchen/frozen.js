// Python & TypeScript basics, level 4. The page itself is in the frozen/ folder, and loads when someone comes here.
export const ready = true;
export const opening = true;      // this station has its own title
export const build = async (root) => (await import('./frozen/page.js')).build(root);

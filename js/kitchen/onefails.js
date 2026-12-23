// Python & TypeScript basics, level 14. The page itself is in the onefails/ folder, and loads when someone comes here.
export const ready = true;
export const opening = true;      // this station has its own title
export const build = async (root) => (await import('./onefails/page.js')).build(root);

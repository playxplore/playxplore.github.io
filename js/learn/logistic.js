// Machine learning, part 1: Logistic regression. The page itself is in the logistic/ folder, and loads when someone comes here.
export const ready = true;
export const opening = true;      // this station has its own title
export const build = async (root) => (await import('./logistic/page.js')).build(root);

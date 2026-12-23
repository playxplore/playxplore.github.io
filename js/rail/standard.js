// How APIs and MCP work, level 7. The page itself is in the standard/ folder, and loads when someone comes here.
export const ready = true;
export const opening = true;      // this level has its own title
export const build = async (root) => (await import('./standard/page.js')).build(root);

// How APIs and MCP work, level 4. The page itself is in the keys/ folder, and loads when someone comes here.
export const ready = true;
export const opening = true;      // this level has its own title
export const build = async (root) => (await import('./keys/page.js')).build(root);

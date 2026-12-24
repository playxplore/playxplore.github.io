// How APIs and MCP work, level 5. The page itself is in the repeat/ folder, and loads when someone comes here.
export const ready = true;
export const opening = true;      // this level has its own title
export const build = async (root) => (await import('./repeat/page.js')).build(root);

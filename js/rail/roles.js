// How APIs and MCP work, level 8. The page itself is in the roles/ folder, and loads when someone comes here.
export const ready = true;
export const opening = true;      // this level has its own title
export const build = async (root) => (await import('./roles/page.js')).build(root);

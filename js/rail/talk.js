// How APIs and MCP work, level 13. The page itself is in the talk/ folder, and loads when someone comes here.
export const ready = true;
export const opening = true;      // this level has its own title
export const build = async (root) => (await import('./talk/page.js')).build(root);

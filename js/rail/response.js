// How APIs and MCP work, level 3. The page itself is in the response/ folder, and loads when someone comes here.
export const ready = true;
export const opening = true;      // this level has its own title
export const build = async (root) => (await import('./response/page.js')).build(root);

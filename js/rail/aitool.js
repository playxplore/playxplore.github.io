// How APIs and MCP work, level 6. The page itself is in the aitool/ folder, and loads when someone comes here.
export const ready = true;
export const opening = true;      // this level has its own title
export const build = async (root) => (await import('./aitool/page.js')).build(root);

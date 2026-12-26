// Level 32: Troubleshooting (js/cloud/troubleshoot/page.js)
export const ready = true;
export const opening = true;
export const build = async (root) => (await import('./troubleshoot/page.js')).build(root);

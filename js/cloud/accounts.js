// Level 4: Accounts, projects and subscriptions (js/cloud/accounts/page.js)
export const ready = true;
export const opening = true;
export const build = async (root) => (await import('./accounts/page.js')).build(root);

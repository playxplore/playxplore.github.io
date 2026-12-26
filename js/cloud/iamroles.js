// Level 7: IAM: users, groups and roles (js/cloud/iamroles/page.js)
export const ready = true;
export const opening = true;
export const build = async (root) => (await import('./iamroles/page.js')).build(root);

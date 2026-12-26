export const ready = true;
export const opening = true;
export const build = async (root) => (await import('./envsettings/page.js')).build(root);

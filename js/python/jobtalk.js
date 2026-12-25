// Python basics, level 16: a practice interview. The page is in the jobtalk/ folder.
export const ready = true;
export const opening = true;      // the page has its own title
export const build = async (root) => (await import('./jobtalk/page.js')).build(root);

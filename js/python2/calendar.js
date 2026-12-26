// Level 4: Dates and times (js/python2/calendar/page.js)
export const ready = true;
export const opening = true;
export const build = async (root) => (await import('./calendar/page.js')).build(root);

// Level 2: Prompt, RAG or fine-tuning? (js/tune/ftorrag/page.js)
export const ready = true;
export const opening = true;
export const build = async (root) => (await import('./ftorrag/page.js')).build(root);

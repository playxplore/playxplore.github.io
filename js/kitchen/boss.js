// Python & TypeScript basics: the final boss comes here. Until it's built, the page says so.
export const ready = true;
export const opening = true;
export async function build(root) {
  const [{ h, P }, { film }, { title }, { actor }] = await Promise.all([import('../lib/ui.js'), import('./theme.js'), import('./level.js'), import('./cast.js')]);
  root.append(...film(['store']), h('section', { class: 'kn-open' }, title('The final boss', 'A tool loop that survives a full Saturday night.'),
    h('div', { class: 'kn-counter' }, h('div', { class: 'kn-jury' }, h('div', { class: 'kn-bubble' }, h('small', { text: 'The doorman' }), h('span', { text: 'We’re still getting the kitchen ready for the big night. This last level isn’t built yet.' })), actor('cat', 'busy'), actor('dog', 'calm'), actor('owl', 'lens')))), P('The characters were painted with an AI, Nano Banana 3.', 'source'));
}

// Level 35: Governance: guardrails for a company (js/cloud/governance/page.js)
export const ready = true;
export const opening = true;
export const build = async (root) => (await import('./governance/page.js')).build(root);

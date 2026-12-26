// What every scene of tools/light/ shares: numbers from the address, and how light becomes colour
export const num = (q, k, d) => (q.has(k) ? +q.get(k) : d);
export const GRADE = (light = 0.66, edge = 0.25) => `c *= ${light.toFixed(3)}; float mx = max(c.r, max(c.g, c.b)) + 1e-5; vec3 keep = c / mx * film(vec3(mx)).x; c = mix(film(c), keep, .7); c = mix(c, c * c * (3. - 2. * c), .25); c = pow(c, vec3(1. / 2.2)); ${edge ? `c *= 1. - ${edge.toFixed(2)} * pow(length((uv - .5) * vec2(1.05, .95)) * 1.35, 3.);` : ''}`;

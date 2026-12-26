// Addresses, computed for real: '10.0.1.0/24' to numbers and back. Used by the levels about networks
export const num = (ip) => ip.split('.').reduce((a, b) => a * 256 + +b, 0), ip = (n) => [24, 16, 8, 0].map((k) => Math.floor(n / 2 ** k) % 256).join('.');
export const range = (cidr) => { const [a, m] = cidr.split('/'), size = 2 ** (32 - m), from = Math.floor(num(a) / size) * size; return { from, to: from + size - 1, size, mask: +m }; };
export const inside = (a, cidr) => { const r = range(cidr), n = num(a); return n >= r.from && n <= r.to; };
export const within = (small, big) => { const a = range(small), b = range(big); return a.from >= b.from && a.to <= b.to; };
export const overlap = (x, y) => { const a = range(x), b = range(y); return a.from <= b.to && b.from <= a.to; };

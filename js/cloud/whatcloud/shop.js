// The week of a small web shop, hour by hour, and what it costs to buy or to rent the servers for it. Used by the game of level 1. All numbers are made up and rounded, the sums are really worked out.
export const SERVES = 100;      // so many visitors at the same time can one server handle
export const OWN = 28, RENT = 0.30;      // dollars: one server of your own for one week (price, power and care, spread over its life), and one rented server for one hour
export const H = 168, DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const day = (h) => 0.16 + 0.84 * Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, (h - 6) / 18)))) ** 1.3;      // quiet at night, most visitors in the afternoon
// visitors in every hour. On Friday and Saturday there's a sale, with ten times as many
export const SHOP = Array.from({ length: H }, (_, i) => { const d = Math.floor(i / 24), h = i % 24, sale = d === 4 || d === 5; return Math.round((sale ? 2900 : 290) * day(h) * (1 + 0.04 * Math.sin(i * 1.7))); });
// a company that converts videos day and night
export const VIDEO = Array.from({ length: H }, (_, i) => Math.round(1960 + 30 * Math.sin(i * 0.9)));
export const needed = (v) => Math.ceil(v / SERVES), most = (load) => Math.max(...load.map(needed));
export const lostAt = (v, servers) => Math.max(0, v - servers * SERVES);
// a week with a fixed number of your own servers. used: how busy they were on average, 0 to 1
export function buy(load, own) { const all = load.reduce((a, b) => a + b, 0), lost = load.reduce((a, v) => a + lostAt(v, own), 0); return { cost: own * OWN, lost: lost / all, used: (all - lost) / (own * SERVES * H) }; }
// a week with some servers of your own, and rented ones whenever they aren't enough
export function mix(load, own) { const rented = load.reduce((a, v) => a + Math.max(0, needed(v) - own), 0); return { own: own * OWN, rent: rented * RENT, cost: own * OWN + rented * RENT }; }
export const cheapest = (load) => { let best = 0; for (let n = 0; n <= most(load); n++) if (mix(load, n).cost < mix(load, best).cost) best = n; return best; };

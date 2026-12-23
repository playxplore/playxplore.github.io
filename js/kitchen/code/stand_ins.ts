export class Busy extends Error {}

const sleep = (ms: number, stop?: AbortSignal) => new Promise((done, fail) => {
  const t = setTimeout(done, ms);
  stop?.addEventListener("abort", () => { clearTimeout(t); fail(stop.reason); });
});
const calls: Record<string, number> = {};

export async function ai(guest: string, messages: string[]) {      // Ben's order needs a hint, Emil's never gets better
  await sleep(200);
  const lost = guest === "Emil" || (guest === "Ben" && !messages.join(" ").includes("expected number"));
  return JSON.stringify({ dish: "ramen", bowls: lost ? "two" : 2 });
}

export async function cook(guest: string, order: { dish: string; bowls: number }, stop: AbortSignal) {      // Chen comes at a bad moment, Dana's pot never boils
  calls[guest] = (calls[guest] ?? 0) + 1;
  if (guest === "Chen" && calls[guest] === 1) throw new Busy();
  await sleep(guest === "Dana" ? 60_000 : 400, stop);
  return `${order.bowls} x ${order.dish}`;
}

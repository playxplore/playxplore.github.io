import { z } from "zod";

const Order = z.object({
  dish: z.string(),
  bowls: z.number().int().min(1).max(20),
});

function ai(messages: string[]) {      // stands in for a real AI
  const said = messages.join(" ");
  if (!said.includes("not valid JSON")) return 'Sure! {"dish": "ramen", "bowls": "two"}';
  if (!said.includes("expected number")) return '{"dish": "ramen", "bowls": "two"}';
  return '{"dish": "ramen", "bowls": 2}';
}

function check(answer: string) {
  try {
    const result = Order.safeParse(JSON.parse(answer));
    return result.success ? { order: result.data } : { problem: result.error.issues[0].message };
  } catch {
    return { problem: "not valid JSON" };
  }
}

const messages = ["Two bowls of ramen, please. Answer as JSON."];
let order: z.infer<typeof Order> | undefined;
for (let attempt = 1; attempt <= 3 && !order; attempt++) {
  const answer = ai(messages), result = check(answer);
  console.log(`${attempt}. ${answer}`);
  if (result.order) order = result.order;
  else {
    console.log("  ", result.problem);
    messages.push(answer, `That didn't fit: ${result.problem}. Try again.`);
  }
}
if (!order) throw new Error("no usable answer after 3 tries");
console.log("Got it:", order);

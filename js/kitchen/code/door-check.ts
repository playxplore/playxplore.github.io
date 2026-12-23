import { z } from "zod";

const Order = z.object({
  dish: z.string(),
  bowls: z.number().int().min(1).max(20),
});

for (const text of ['{"dish": "ramen", "bowls": 2}',
                    '{"dish": "ramen", "bowls": "2"}',
                    '{"dish": "ramen", "bowls": "two"}',
                    '{"bowls": 500}']) {
  const result = Order.safeParse(JSON.parse(text));
  if (result.success) console.log("in: ", result.data);
  else for (const e of result.error.issues) console.log("out:", e.path[0], "-", e.message);
}

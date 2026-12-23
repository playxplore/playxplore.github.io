type Reply = { tool: string; name: string } | { answer: string };

function ai(messages: string[]): Reply {      // stands in for a real AI
  const said = messages.at(-1)!;
  if (said === "What does Ben pay?") return { tool: "find_order", name: "Ben" };
  if (said === "2 x ramen") return { tool: "price", name: "Ramen" };
  if (said.includes("not on the menu")) return { tool: "price", name: "ramen" };
  return { answer: "Ben pays 18." };
}

const menu: Record<string, number> = { ramen: 9, udon: 8 };
const tools: Record<string, (name: string) => string> = {
  find_order: () => "2 x ramen",
  price: (name) => {
    if (!(name in menu)) throw new Error(`${name} is not on the menu. There is: ${Object.keys(menu).join(", ")}`);
    return String(menu[name]);
  },
};
const messages = ["What does Ben pay?"];
while (true) {
  const reply = ai(messages);
  if ("answer" in reply) {
    console.log(reply.answer);
    break;
  }
  console.log("AI wants:", reply);
  messages.push(tools[reply.tool](reply.name));
}

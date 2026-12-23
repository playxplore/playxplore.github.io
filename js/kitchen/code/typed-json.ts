type Order = { dish: string; guests: number };

const order: Order = JSON.parse('{"dish": "ramen", "guests": "2"}');
console.log(order.guests + 9);

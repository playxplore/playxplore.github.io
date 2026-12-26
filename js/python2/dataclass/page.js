// Python, part 2, level 11: data classes
import '../words.js';
import { h } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { game } from '../../lib/game.js';
import { opening, sheet, words, cinema, block, T, probe, cards, notes, repairs, bench, frame, listing, has, js, got, colours, pic, plate, label, slate, real } from '../kit.js';

const LONG = 'class Book:\n    def __init__(self, title, price):\n        self.title = title\n        self.price = price\n', SHORT = (more = '') => `from dataclasses import dataclass\n\n@dataclass\nclass Book:\n    title: str\n    price: int\n${more}`, USE = '\na = Book("Salt", 12)\nb = Book("Salt", 12)\nprint(a)\nprint(a == b)';
export async function build(root) {
  root.append(opening({
    title: 'Data classes', lede: 'A book has a title and a price. Look how often this class says both words.',
    desk: { code: LONG + USE, label: 'A class for books', keep: 12, signs: '@()=:_"⇥', cls: 'main', quests: [
      { say: 'Press **Run**. The class works, but `print(a)` says nothing useful, and two equal books aren’t equal.', ok: (r) => has('False')(r) },
      { say: 'Turn it into a **data class**: import `dataclass`, write `@dataclass` above the class, and just list what a book has.', put: SHORT() + USE, ok: has("Book(title='Salt', price=12)", 'True') },
      { say: 'One more field, with a default value: write `used: bool = False` below `price`.', put: SHORT('    used: bool = False\n') + USE, ok: has("Book(title='Salt', price=12, used=False)", 'True') },
    ], fin: 'No `__init__`, no `__repr__`, no `__eq__`. The decorator has written all three.' },
  }), sheet(
    words('dataclass', 'field', 'order', 'frozen', 'factory'),
    cinema('dataclass', 'Data classes', 38),
    block('The same class, twice', 'On the left, somebody has written everything by hand. On the right, `@dataclass` does it. Both classes do the same.', cards(['By hand', 'class Book:\n    def __init__(self, title, price=10):\n        self.title = title\n        self.price = price\n\n    def __repr__(self):\n        return (f"Book(title={self.title!r}, "\n                f"price={self.price!r})")\n\n    def __eq__(self, other):\n        return (self.title == other.title\n                and self.price == other.price)\n\nprint(Book("Salt"))\nprint(Book("Salt") == Book("Salt"))', "Book(title='Salt', price=10)\nTrue"], ['With @dataclass', 'from dataclasses import dataclass\n\n@dataclass\nclass Book:\n    title: str\n    price: int = 10\n\nprint(Book("Salt"))\nprint(Book("Salt") == Book("Salt"))', "Book(title='Salt', price=10)\nTrue"])),
    block('What the decorator writes', 'With an option in the brackets, it writes even more. Change the line, and look at what works then.', probe({
      setup: LOOK, code: '@dataclass', signs: '@()=,', ideas: ['@dataclass', '@dataclass(order=True)', '@dataclass(frozen=True)', '@dataclass(order=True, frozen=True)', '@dataclass(eq=False)'], ask: (l) => [js(`look(${JSON.stringify(l)})`)], draw: gives, says: {
        '@dataclass': 'Three methods, and you wrote none of them. But Python doesn’t know yet which book is smaller, and a book can’t be a key in a dictionary.', '@dataclass(order=True)': 'Now `<` works, and `sorted()` too. The fields are compared one after the other: first the title, then the price.', '@dataclass(frozen=True)': 'Now nobody can change a book any more. Because it always stays the same, it can be a key in a dictionary.', '@dataclass(order=True, frozen=True)': 'Both together. This is a good choice for small values such as a point or an amount of money.', '@dataclass(eq=False)': 'You can also switch something off. Without `__eq__`, two books are only equal if they’re the very same object.',
      } })),
    block('How to read it', 'Every line in the class is one value that the object has.', notes('from dataclasses import dataclass, field\n\n@dataclass\nclass Order:\n    customer: str\n    paid: bool = False\n    items: list = field(default_factory=list)', [[5, 'A **field**: a name, a colon, and a type. The type is a note for people and tools. Python itself doesn’t check it.'], [6, 'A field with a default value. All fields without one have to stand above it.'], [7, 'A list needs a **default factory**: a function that makes a new list for every object. Otherwise all orders would share one list.']]), T('Two helpers are worth knowing. `asdict(order)` makes a dictionary out of an object, for example for JSON. `replace(order, paid=True)` gives you a copy with one other value.')),
    block('Three mistakes that nearly everybody makes', 'Each of these programs stops. Read what Python says, and repair them.', h('div', { class: 'wl-two' }, repairs([
      { want: "Tea(name='Assam', price=4)", code: 'from dataclasses import dataclass\n\n@dataclass\nclass Tea:\n    price: int = 4\n    name: str\n\nprint(Tea("Assam"))', good: 'Fields without a default value come first, as with the parameters of a function.' },
      { want: 'Cart(items=[])', code: 'from dataclasses import dataclass, field\n\n@dataclass\nclass Cart:\n    items: list = []\n\nprint(Cart())', good: 'Now every cart gets a list of its own.' },
      { want: 'Point(x=5, y=2)', code: 'from dataclasses import dataclass, replace\n\n@dataclass(frozen=True)\nclass Point:\n    x: int\n    y: int\n\np = Point(1, 2)\np.x = 5\nprint(p)', good: 'With `p = replace(p, x=5)` you get a new point, and the old one stays as it was. Without `frozen=True`, `p.x = 5` works as well.' },
    ]))),
    h('div', { class: 'block' }, fewer()),
    block('Three quick questions', null, questions('dataclass', [
      { q: 'One of these is not done by `@dataclass`. Which one?', a: 1, pic: pic('at dataclass, and three plates: init, repr, eq', plate(160, 48, '@dataclass', { size: 20, fill: '#2e3432', ink: '#ffcf5e' }) + plate(66, 122, '__init__', { size: 14 }) + plate(160, 122, '__repr__', { size: 14 }) + plate(246, 122, '__eq__', { size: 14 })), o: ['It writes `__init__`', 'It checks the types', 'It writes `__eq__`'], why: '`Book(5, "Salt")` would work without an error. The types are only a note. Other tools, such as mypy or Pydantic, check them.' },
      { q: 'What does this program print?', a: 0, pic: pic('A data class P with a field x. Then print P of 1 equals P of 1', slate(160, 22, ['@dataclass', 'class P:', '    x: int', 'print(P(1) == P(1))'], 230, 16)), o: ['`True`', '`False`', 'An error'], why: '`@dataclass` has written `__eq__`, and it compares all the fields.' },
      { q: 'You want to use your objects as keys in a dictionary. Which option helps?', a: 2, pic: pic('A dictionary with an object as its key', plate(160, 90, '{Point(1, 2): "home"}', { size: 17 })), o: ['`order=True`', '`eq=False`', '`frozen=True`'], why: 'A key must never change, or the dictionary couldn’t find it again. A frozen data class gets a `__hash__`, too.' },
    ])), real('The books and the carts are made up.')));
}

/* what a line above the class gives you: the methods that it writes, and what works afterwards */
const TRIES = ['a', 'a == Book("Salt", 12)', 'b < a', 'a.price = 10', '{a: "mine"}'], LOOK = `NAMES = ["__init__", "__repr__", "__eq__", "__lt__", "__le__", "__gt__", "__ge__", "__hash__", "__setattr__", "__delattr__"]
def look(line):
    space = {}
    exec("from dataclasses import dataclass\\n" + line + '\\nclass Book:\\n    title: str\\n    price: int\\n\\na = Book("Salt", 12)\\nb = Book("Rain", 9)', space)
    made, rows = [n for n in NAMES if type(vars(space["Book"]).get(n)).__name__ == "function"], []
    for x in ${JSON.stringify(TRIES)}:
        try:
            if " = " in x: exec(x, space); rows.append([True, "It works"])
            else: rows.append([True, repr(eval(x, space))])
        except Exception as e: rows.append([False, f"{type(e).__name__}: {e}"])
    return [made, rows]`;
function gives(t) {
  const [made, rows] = t ? got(t[0]) : [[], TRIES.map(() => null)]; return h('div', { class: 'wl-gives' }, h('div', {}, listing('class Book:\n    title: str\n    price: int\n\na = Book("Salt", 12)\nb = Book("Rain", 9)'), h('div', {}, h('small', { text: made.length ? `Python has written ${made.length} methods` : 'Python writes' }), h('p', { class: 'wl-chips' }, made.length ? made.map((n) => h('span', { class: 'wl-chip' }, h('i', { text: n }))) : '…'))), h('ul', { class: 'wl-catch wl-calls' }, TRIES.map((x, i) => h('li', { class: rows[i] ? (rows[i][0] ? 'good' : 'bad') : '' }, h('code', {}, colours(x)), h('small', { text: rows[i] ? rows[i][1] : '…' })))));
}

/* the game: the same class, with fewer lines */
const lines = (code) => code.split('\n').filter((l) => l.trim()).length;
function fewer() {
  return game({ id: 'dataclass-fewer', title: 'The same with fewer lines', how: 'A long class comes in, and a short one goes out. It has to pass the same tests. Then you build two data classes of your own.', start(api) {
    const f = frame(api, 3);
    const one = () => { f.part(1, 'This class passes all its tests, but it has 8 lines. Write it with **five** at most. Empty lines don’t count.'); bench(f, { signs: '@()=:_⇥', keep: 10, type: 'class Song:\n    def __init__(self, name, seconds):\n        self.name = name\n        self.seconds = seconds\n\n    def __repr__(self):\n        return f"Song(name={self.name!r}, seconds={self.seconds!r})"\n\n    def __eq__(self, other):\n        return self.name == other.name and self.seconds == other.seconds', tests: [['str(Song("Rain", 214))', '"Song(name=\'Rain\', seconds=214)"'], ['Song("Rain", 214) == Song("Rain", 214)', 'True'], ['Song("Rain", 214) == Song("Rain", 99)', 'False']], model: 'from dataclasses import dataclass\n\n@dataclass\nclass Song:\n    name: str\n    seconds: int', check: (r, c) => (lines(c) > 5 ? `All tests pass, but you have ${lines(c)} lines. Let \`@dataclass\` write the three methods.` : ''), help: (g, r) => (/dataclass/.test(r.error?.says || '') ? 'Python doesn’t know `dataclass` yet. It has to be imported from the module `dataclasses`.' : ''), good: 'Two lines say what a song has, and the rest writes itself. If there’s a third field tomorrow, it’s one more line, not four.' }, two); };
    const two = () => { f.part(2, 'Players should be compared by their points. And a player without a name is called “nobody”.'); bench(f, { signs: '@()=:",⇥', keep: 7, type: 'from dataclasses import dataclass\n\n@dataclass\nclass Player:\n    points: int\n    name: str', tests: [['Player(3, "Ben") < Player(9, "Ana")', 'True'], ['max([Player(3, "Ben"), Player(9, "Ana"), Player(5, "Cy")]).name', '"Ana"'], ['Player(0)', "Player(points=0, name='nobody')"]], model: 'from dataclasses import dataclass\n\n@dataclass(order=True)\nclass Player:\n    points: int\n    name: str = "nobody"', help: (g) => (g[0] === 'TypeError' ? 'Python doesn’t know which player is smaller. There’s an option for the decorator that changes this.' : g[2] === 'TypeError' ? 'Comparing works. But `Player(0)` has no name, so this field needs a default value.' : ''), good: 'The fields are compared from top to bottom. That’s why `points` stands first.' }, three); };
    const three = () => { f.part(3, 'A `Cart` belongs to somebody and collects prices. It starts empty, and `cart.total` gives the sum. Remember the property from the last level.'); bench(f, { signs: '@()=:_.⇥', keep: 11, type: 'from dataclasses import dataclass, field\n\n@dataclass\nclass Cart:\n    owner: str\n    prices: list', tail: 'a = Cart("Mina")\nb = Cart("Ben")\na.prices.append(4)\na.prices.append(9)', tests: [['a.prices', '[4, 9]'], ['b.prices', '[]'], ['a.total', '13'], ['b.total', '0']], model: 'from dataclasses import dataclass, field\n\n@dataclass\nclass Cart:\n    owner: str\n    prices: list = field(default_factory=list)\n\n    @property\n    def total(self):\n        return sum(self.prices)', help: (g, r) => (/missing 1 required/.test(r.error?.says || '') ? '`Cart("Mina")` has only an owner. The list of prices has to come by itself.' : /mutable default/.test(r.error?.says || '') ? 'Python protects you here: all carts would share this one list. Use `field(default_factory=list)`.' : g[0] === '[4, 9]' && g[2] === 'AttributeError' ? 'The lists are right. Now `total` is missing: a method with `@property` above it.' : /method/.test(g[2] || '') ? 'You got the method itself. With `@property` above it, it works without brackets.' : ''), good: 'A data class is a normal class. You can add methods and properties, as many as you like.' }, () => f.end(3, 'Short and clear!', 'The classes are short now', '`@dataclass` writes `__init__`, `__repr__` and `__eq__` from the list of fields. `order=True` adds `<`, and `frozen=True` makes the objects unchangeable. A field with a list needs `field(default_factory=list)`.'), true); };
    one();
  } });
}

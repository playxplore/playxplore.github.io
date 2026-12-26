// Python, part 2, level 10: special methods, properties and setters
import '../words.js';
import { h } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { game } from '../../lib/game.js';
import { opening, sheet, words, cinema, block, T, probe, methods, cards, desk, bench, frame, listing, has, js, got, colours, pic, plate, label, slate, real } from '../kit.js';

const PRICE = 'class Price:\n    def __init__(self, euros):\n        self.euros = euros\n', USE = '\na = Price(5)\nb = Price(5)\nprint(a == b)\nprint(a)', EQ = '\n    def __eq__(self, other):\n        return self.euros == other.euros\n', STR = '\n    def __str__(self):\n        return f"{self.euros} euros"\n';
const ROOM = 'class Room:\n    def __init__(self, width, length):\n        self.width = width\n        self.length = length\n', WALK = '\nroom = Room(4, 5)\nprint(room.area)\nroom.width = 6\nprint(room.area)';
export async function build(root) {
  root.append(opening({
    title: 'Properties and special methods', lede: 'Two prices, both 5 euros. But Python says that they aren’t equal.',
    desk: { code: PRICE + USE, label: 'A class for prices', keep: 11, signs: '_()=:."{}⇥', cls: 'main', quests: [
      { say: 'Press **Run**. The two prices look the same, and still you get `False`. And what does `print(a)` show?', ok: has('False') },
      { say: 'Tell Python what `==` means here. Write `def __eq__(self, other):` into the class, and in it `return self.euros == other.euros`', put: PRICE + EQ + USE, ok: has('True') },
      { say: 'Now the text for `print()`. Write `def __str__(self):`, and in it `return f"{self.euros} euros"`', put: PRICE + EQ + STR + USE, ok: has('True', '5 euros') },
    ], fin: 'You never call these methods yourself. Python does it, whenever somebody writes `==` or `print()`.' },
  }), sheet(
    words('special', 'eqlt', 'strrepr', 'property', 'setter'),
    cinema('special', 'Properties and special methods', 36),
    block('You write a sign, Python calls a method', 'The names of **special methods** have two underscores on each side. For every sign and for functions such as `len()`, there is one. Tap a line, and look at what Python calls.', probe({
      setup: `${BASKET}\n${SPY}`, code: 'len(a)', signs: '()+=<"_', ideas: ['len(a)', 'a == b', 'a + b', '"tea" in a', 'print(a)', 'a != b', 'a < b'], ask: (l) => [js(`look(lambda: ${l})`)], draw: called, says: {
        'len(a)': '`len()` doesn’t know baskets. It asks the object: how long are you?', 'a == b': 'The object on the left gets the call, and the one on the right comes in as `other`.', 'a + b': 'What comes back is a new basket. `a` and `b` stay as they were.', '"tea" in a': 'Here it’s the object on the **right** that gets the question.', 'print(a)': '`print()` first looks for `__str__`. This class has none, so it takes `__repr__`.', 'a != b': 'There’s no method for `!=` here. Python asks `__eq__` and turns the answer around.', 'a < b': 'For this sign, the class has no method. It would be called `__lt__`: less than.',
      } })),
    block('The ones you’ll need', 'There are about a hundred. These are the ones people use every day.', methods([
      ['__init__', 'for a new object', 'Basket(["tea"])'], ['__str__', 'for the friendly text: `print()`, `str()` and f-strings', 'str(date(2027, 2, 24))', '"2027-02-24"'], ['__repr__', 'for the exact text, also inside a list', 'repr(date(2027, 2, 24))', '"datetime.date(2027, 2, 24)"'], ['__eq__', 'for `==`, and for `!=` too', 'a == b', 'False'], ['__lt__', 'for `<`. `sorted()`, `min()` and `max()` use it as well', '"apple" < "pear"', 'True'], ['__len__', 'for `len()`. With a length of 0, the object counts as `False`', 'len(a)', '2'], ['__add__', 'for `+`', 'len(a + b)', '3'], ['__contains__', 'for `in`', '"tea" in a', 'True'],
    ], ['Method', 'Python calls it', 'Example']), T('One thing surprises many people: a class with its own `__eq__` can’t be a key in a dictionary any more. It needs `__hash__` for that as well. The next level has an easy way.')),
    block('Two texts for one object', 'A date shows it well: it has one text for people, and one for programmers.', cards(['print() uses __str__', 'from datetime import date\n\nday = date(2027, 2, 24)\nprint(day)', '2027-02-24'], ['A list uses __repr__', 'from datetime import date\n\nday = date(2027, 2, 24)\nprint([day])', '[datetime.date(2027, 2, 24)]']), T('A good `__repr__` looks like the line that makes this object. If you write only one of the two, write `__repr__`: `print()` can use it, too.')),
    block('A property is worked out each time', 'You read `room.area` like an attribute, without brackets. But behind it a method runs, because `@property` stands above it.', cards(['An attribute stays as it was', `${ROOM}        self.area = width * length\n${WALK}`, '20\n20'], ['A property is always right', `${ROOM}\n    @property\n    def area(self):\n        return self.width * self.length\n${WALK}`, '20\n30'])),
    block('A setter looks at what comes in', 'With a **setter**, a method also runs when somebody gives the attribute a new value. So nobody can put nonsense in.', desk({ code: 'class Account:\n    def __init__(self, balance):\n        self.balance = balance\n\n    @property\n    def balance(self):\n        return self._balance\n\n    @balance.setter\n    def balance(self, value):\n        if value < 0:\n            raise ValueError("less than nothing")\n        self._balance = value\n\naccount = Account(50)\naccount.balance = 20\nprint(account.balance)', label: 'A class with a setter', signs: '_@()=:.-⇥', keep: 17, cls: 'wl-mid', note: 'From outside, it’s a simple attribute. Make it `account.balance = -5`, and run it again. The underscore in `_balance` tells other programmers: only for the inside.' })),
    h('div', { class: 'block' }, teach()),
    block('Three quick questions', null, questions('special', [
      { q: 'A class has no `__eq__`. What does `Price(5) == Price(5)` give?', a: 1, pic: pic('Price of 5, two equals signs, Price of 5', plate(84, 90, 'Price(5)', { size: 17 }) + label(160, 98, '==', 26) + plate(236, 90, 'Price(5)', { size: 17 })), o: ['`True`', '`False`', 'An error'], why: 'Without `__eq__`, Python only asks: are these two the very same object? They’re two objects, so it’s `False`.' },
      { q: 'A class has `__repr__`, but no `__str__`. What does `print(x)` do?', a: 2, pic: pic('A class with only a repr method', slate(160, 38, ['class Tea:', '    def __repr__(self):', '        return "Tea()"'], 240, 16)), o: ['It stops with an error', 'It prints nothing', 'It uses `__repr__`'], why: 'So `__repr__` is the one to write first. The other way round it doesn’t work: a list never takes `__str__`.' },
      { q: '`area` is a property. How do you read it?', a: 0, pic: pic('A property called area', slate(160, 48, ['@property', 'def area(self):'], 200, 19)), o: ['`room.area`', '`room.area()`', '`area(room)`'], why: 'Without brackets, like an attribute. With them, Python would try to call the number: `TypeError: \'int\' object is not callable`.' },
    ])), real('The prices, rooms and baskets are made up.')));
}

/* which method Python calls for a line. A small program watches the class and writes down every call */
const BASKET = 'class Basket:\n    def __init__(self, items):\n        self.items = items\n    def __len__(self):\n        return len(self.items)\n    def __eq__(self, other):\n        return self.items == other.items\n    def __add__(self, other):\n        return Basket(self.items + other.items)\n    def __contains__(self, item):\n        return item in self.items\n    def __repr__(self):\n        return f"Basket({self.items})"\n\na = Basket(["tea", "cup"])\nb = Basket(["jug"])';
const SPY = `import io, json
from contextlib import redirect_stdout
seen, on, who = [], [False], {id(a): "a", id(b): "b"}
def text(x):
    old, on[0] = on[0], False
    t = who.get(id(x)) or (json.dumps(x) if isinstance(x, str) else repr(x))
    on[0] = old
    return t
def spy(name, fn):
    def inner(self, *more):
        if on[0]: seen.append([name, text(self), [text(x) for x in more]])
        return fn(self, *more)
    setattr(Basket, name, inner)
for name in ["__len__", "__eq__", "__add__", "__contains__", "__repr__"]: spy(name, getattr(Basket, name))
def look(fn):
    seen.clear(); out = io.StringIO(); on[0] = True
    try:
        with redirect_stdout(out): v = fn()
    finally: on[0] = False
    return [list(seen), None if v is None else text(v), out.getvalue().rstrip()]`;
function called(t, line) {
  const [calls, back, out] = t ? got(t[0]) : [[], null, ''], rows = BASKET.split('\n'), mark = calls.flatMap(([n]) => { const i = rows.findIndex((r) => r.includes(`def ${n}(`)); return [i + 1, i + 2]; });
  return h('div', { class: 'wl-spy' }, listing(BASKET, { mark, label: 'The class Basket. The method that is called is marked' }), h('div', { class: 'wl-says' }, h('small', { text: 'You write' }), h('code', {}, colours(line || 'len(a)')), h('small', { text: 'Python calls' }), calls.length ? calls.map(([n, me, more]) => h('code', { class: 'hot' }, colours(`${me}.${n}(${more.join(', ')})`))) : h('code', { text: '…' }), h('small', { text: out ? 'It prints' : 'It gives back' }), h('code', {}, out || (back == null ? '…' : colours(back)))));
}

/* the game: teach three classes what the signs mean */
function teach() {
  return game({ id: 'special-teach', title: 'Teach your class', how: 'Python doesn’t know what your objects mean. Write the methods that `==`, `<`, `+` and `len()` need, and at the end a property that keeps nonsense out.', start(api) {
    const f = frame(api, 3);
    const one = () => { f.part(1, 'A `Score` has points. Teach it `==` and `<`. Then `sorted()` works, too.'); bench(f, { signs: '_()=<:.⇥', keep: 9, type: 'class Score:\n    def __init__(self, points):\n        self.points = points\n', tests: [['Score(3) == Score(3)', 'True'], ['Score(3) < Score(4)', 'True'], ['Score(9) < Score(4)', 'False'], ['[s.points for s in sorted([Score(9), Score(2), Score(5)])]', '[2, 5, 9]']], model: 'class Score:\n    def __init__(self, points):\n        self.points = points\n\n    def __eq__(self, other):\n        return self.points == other.points\n\n    def __lt__(self, other):\n        return self.points < other.points', help: (g) => (g[0] === 'False' ? 'Without `__eq__`, two scores are only equal if they’re the very same object. Compare their points.' : g[0] === 'True' && g[1] === 'TypeError' ? '`==` works. For `<`, the method is called `__lt__`: less than.' : ''), good: '`sorted()` only needs `<`. That’s why it works at once, and `min()` and `max()` do as well.' }, two); };
    const two = () => { f.part(2, 'A `Playlist` should know how long it is, and `+` should join two of them. What comes out is a new playlist.'); bench(f, { signs: '_()+=:.⇥', keep: 9, type: 'class Playlist:\n    def __init__(self, songs):\n        self.songs = songs\n\n    def __str__(self):\n        return ", ".join(self.songs)\n', tail: 'morning = Playlist(["Rain", "Sun"])\nevening = Playlist(["Moon"])', tests: [['len(morning)', '2'], ['str(morning + evening)', '"Rain, Sun, Moon"'], ['len(morning + evening)', '3'], ['morning.songs', '["Rain", "Sun"]']], model: 'class Playlist:\n    def __init__(self, songs):\n        self.songs = songs\n\n    def __str__(self):\n        return ", ".join(self.songs)\n\n    def __len__(self):\n        return len(self.songs)\n\n    def __add__(self, other):\n        return Playlist(self.songs + other.songs)', help: (g) => (g[0] === 'TypeError' ? 'Python doesn’t know how long a playlist is. Which method belongs to `len()`?' : g[0] === '2' && g[1] === 'TypeError' ? '`len()` works. For `+`, the method is called `__add__`, and it gets the other playlist.' : /\[/.test(g[1] || '') ? 'What comes back is a list. Make a new `Playlist` out of it.' : g[1] === '"Rain, Sun, Moon"' && g[3] !== '["Rain", "Sun"]' ? 'The sum is right, but `morning` has changed as well. `self.songs + other.songs` makes a new list.' : ''), good: '`a + b` never changes `a` or `b`. It gives back something new, as with numbers and strings.' }, three); };
    const three = () => { f.part(3, '`t.fahrenheit` should work without brackets. And nothing is colder than -273.15 degrees Celsius: if somebody sets less than that, your class raises a `ValueError`.'); bench(f, { signs: '_@()<=:.-⇥', keep: 14, type: 'class Thermometer:\n    def __init__(self, celsius):\n        self.celsius = celsius\n\n    def fahrenheit(self):\n        return self.celsius * 9 / 5 + 32', tail: 't = Thermometer(20)\n\ndef change(t, value):\n    t.celsius = value\n    return t', tests: [['t.fahrenheit', '68.0'], ['change(t, 100).fahrenheit', '212.0'], ['Thermometer(-300)', 'ValueError'], ['change(t, -400)', 'ValueError']], model: 'class Thermometer:\n    def __init__(self, celsius):\n        self.celsius = celsius\n\n    @property\n    def celsius(self):\n        return self._celsius\n\n    @celsius.setter\n    def celsius(self, value):\n        if value < -273.15:\n            raise ValueError("colder than possible")\n        self._celsius = value\n\n    @property\n    def fahrenheit(self):\n        return self.celsius * 9 / 5 + 32', help: (g, r) => (r.error?.type === 'RecursionError' ? '`self.celsius = …` inside the setter calls the setter again, and again. Keep the value under another name, such as `self._celsius`.' : /method/.test(g[0] || '') ? 'You got the method itself, because nobody called it. Which decorator makes it look like an attribute?' : g[0] === '68.0' && g[2] !== 'ValueError' ? '`fahrenheit` works. Now make a property out of `celsius`, with a setter that looks at the number first.' : g[2] === 'ValueError' && g[3] !== 'ValueError' ? 'A new thermometer is checked, but a change isn’t. The check belongs into the setter, then it works for both.' : ''), good: 'From outside, nothing has changed: it’s still `t.celsius = 20`. So you can add a check later, and nobody has to rewrite anything.' }, () => f.end(3, 'Your classes speak Python!', 'Python understands your objects now', 'Special methods such as `__eq__`, `__lt__`, `__len__` and `__add__` say what `==`, `<`, `len()` and `+` mean for your objects. A property is read like an attribute, but a method runs. With a setter, it checks every new value.'), true); };
    one();
  } });
}

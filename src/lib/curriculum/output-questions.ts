import type { OutputQuestionItem } from "./types";

type RawOut = [1 | 2 | 3 | 4 | 5, string, string, [string, string, string, string], number, string];

const RAW_OUTPUTS: RawOut[] = [
  // DAY 1 — 10
  [1, "Variables", `a = 5\nb = a\na = 10\nprint(a, b)`, ["10 10", "10 5", "5 10", "5 5"], 1, "Ints are immutable; changing a leaves b pointing to 5."],
  [1, "Operators", `print(10 // 3, 10 % 3)`, ["3.33 1", "3 1", "3 3", "1 3"], 1, "// gives quotient 3 and % gives remainder 1."],
  [1, "Operators", `print(2 ** 3 ** 2)`, ["64", "512", "36", "12"], 1, "** is right-associative: 2 ** (3 ** 2) = 2 ** 9 = 512!"],
  [1, "Types", `print("4" + "2", 4 + 2)`, ["6 6", "42 6", "42 42", "Error"], 1, "Strings concatenate; integers add."],
  [1, "Conditionals", `x = 12\nif x > 10:\n    print("A")\nelif x > 5:\n    print("B")`, ["A\nB", "A", "B", "Nothing"], 1, "elif is skipped once the first if matches."],
  [1, "Loops", `s = 0\nfor i in range(1, 5):\n    s += i\nprint(s)`, ["15", "10", "4", "14"], 1, "1 + 2 + 3 + 4 = 10."],
  [1, "Loops", `for i in range(5, 1, -2):\n    print(i, end=" ")`, ["5 3 1", "5 3", "5 4 3 2", "3 1"], 1, "Stop value 1 is excluded."],
  [1, "Control Flow", `for i in range(4):\n    if i == 2:\n        continue\n    print(i, end="")`, ["0123", "013", "01", "23"], 1, "continue skips printing 2."],
  [1, "While Loop", `n = 1\nwhile n < 10:\n    n *= 3\nprint(n)`, ["9", "27", "3", "10"], 1, "n becomes 3 (<10), then 9 (<10), then 27 (loop ends)."],
  [1, "Patterns", `for i in range(1, 4):\n    print("x" * i)`, ["xxx", "x\nxx\nxxx", "xxx\nxx\nx", "x xx xxx"], 1, "Prints 1, 2, and 3 x's on separate lines."],

  // DAY 2 — 10
  [2, "Strings", `s = "PYTHON"\nprint(s[1:5:2])`, ["YH", "YHO", "PT", "TN"], 0, "Indices 1 ('Y') and 3 ('H')."],
  [2, "Strings", `s = "abc"\nprint(s[::-1].upper())`, ["ABC", "CBA", "cba", "Error"], 1, "Reverses to 'cba', then uppercases to 'CBA'."],
  [2, "Strings", `print("-".join("Py Sprint".split()))`, ["Py-Sprint", "P-y-S-p-r-i-n-t", "Py Sprint", "Error"], 0, "split() breaks on space; join inserts '-'."],
  [2, "Lists", `a = [1, 2, 3]\nb = a[:]\nb.append(4)\nprint(len(a), len(b))`, ["4 4", "3 4", "4 3", "3 3"], 1, "a[:] creates a shallow copy so a stays length 3."],
  [2, "Lists", `print([x for x in range(6) if x % 2 == 0])`, ["[0, 2, 4]", "[2, 4, 6]", "[0, 2, 4, 6]", "[1, 3, 5]"], 0, "Even numbers in 0..5."],
  [2, "Tuples", `a, *b = (1, 2, 3, 4)\nprint(a, b)`, ["1 (2, 3, 4)", "1 [2, 3, 4]", "(1, 2) [3, 4]", "Error"], 0, "Starred unpacking always produces a list for b!"],
  [2, "Sets", `print(len({1, 2, 2, 3} & {2, 3, 4}))`, ["4", "2", "3", "1"], 1, "Intersection is {2, 3} with length 2."],
  [2, "Dicts", `d = {"a": 1, "b": 2}\nprint(d.get("c", 9) + d["a"])`, ["10", "3", "KeyError", "9"], 0, "9 + 1 = 10."],
  [2, "Functions", `def f(x, y=5):\n    return x + y\nprint(f(3), f(3, 2))`, ["8 5", "8 8", "3 5", "Error"], 0, "Uses default y=5 first, then explicit y=2."],
  [2, "Recursion", `def f(n):\n    return 0 if n == 0 else n + f(n - 1)\nprint(f(5))`, ["15", "120", "10", "5"], 0, "5+4+3+2+1+0 = 15."],

  // DAY 3 — 10
  [3, "OOP", `class A:\n    def __init__(self, x):\n        self.x = x\na = A(4); b = A(7)\nprint(a.x * b.x)`, ["28", "16", "49", "11"], 0, "Separate object instances hold 4 and 7."],
  [3, "Class Vars", `class C:\n    n = 1\na = C(); b = C()\na.n = 5\nprint(a.n, b.n)`, ["5 5", "5 1", "1 1", "1 5"], 1, "a.n = 5 shadows the class variable only on instance a."],
  [3, "Methods", `class M:\n    @staticmethod\n    def sq(x): return x * x\nprint(M.sq(6))`, ["36", "12", "TypeError", "6"], 0, "Static methods run cleanly on the class."],
  [3, "Inheritance", `class P:\n    def greet(self): return "Hi"\nclass C(P):\n    pass\nprint(C().greet())`, ["Hi", "None", "Error", "C"], 0, "Subclass inherits greet() directly."],
  [3, "Super", `class P:\n    def f(self): return 2\nclass C(P):\n    def f(self): return super().f() * 5\nprint(C().f())`, ["10", "2", "5", "Error"], 0, "super().f() returns 2; multiplied by 5 gives 10."],
  [3, "MRO", `class A:\n    def x(self): return "A"\nclass B:\n    def x(self): return "B"\nclass C(B, A): pass\nprint(C().x())`, ["A", "B", "BA", "Error"], 1, "B appears before A in C(B, A)."],
  [3, "Dunder", `class N:\n    def __init__(self, v): self.v = v\n    def __add__(self, o): return self.v + o.v\nprint(N(3) + N(8))`, ["11", "N(11)", "TypeError", "38"], 0, "__add__ returns the numeric sum 11."],
  [3, "Str", `class X:\n    def __str__(self): return "Py"\nprint(X())`, ["Py", "<X object>", "None", "Error"], 0, "print() calls __str__()."],
  [3, "Property", `class S:\n    def __init__(self, v): self._v = v\n    @property\n    def v(self): return self._v + 1\nprint(S(9).v)`, ["10", "9", "None", "Error"], 0, "Property getter runs transparently."],
  [3, "Polymorphism", `print([len(x) for x in ("ab", [1, 2, 3], {"k": 1})])`, ["[2, 3, 1]", "[2, 3, 2]", "Error", "[1, 2, 3]"], 0, "len() works polymorphically across str, list, and dict."],

  // DAY 4 — 10
  [4, "Exceptions", `try:\n    print(10 // 2)\nexcept ZeroDivisionError:\n    print("Z")\nelse:\n    print("OK")`, ["5\nOK", "5", "5\nZ", "OK"], 0, "No exception → else block executes."],
  [4, "Exceptions", `try:\n    int("x")\nexcept ValueError:\n    print("V")\nfinally:\n    print("F")`, ["V", "V\nF", "F", "Crash"], 1, "finally always executes after except."],
  [4, "Exceptions", `def f():\n    try: return 2\n    finally: print("hi", end=" ")\nprint(f())`, ["2", "hi 2", "2 hi", "hi"], 1, "finally executes before return hands 2 back."],
  [4, "Modules", `import math\nprint(math.gcd(12, 18), math.ceil(2.1))`, ["6 3", "6 2", "3 3", "12 2"], 0, "gcd(12,18)=6 and ceil(2.1)=3."],
  [4, "JSON", `import json\nprint(json.loads('{"a":[10,20]}')['a'][1])`, ["10", "20", "[10, 20]", "Error"], 1, "Index 1 of [10, 20] is 20."],
  [4, "Searching", `arr = [2, 4, 6, 8]\nlo, hi = 0, 3\nprint((lo + hi) // 2)`, ["1", "2", "1.5", "0"], 0, "(0 + 3) // 2 = 1."],
  [4, "Sorting", `a = [4, 2, 3, 1]\nprint(sorted(a)[0], a[0])`, ["1 1", "1 4", "4 1", "4 4"], 1, "sorted() does not mutate original list a."],
  [4, "Counter", `from collections import Counter\nprint(Counter("aba")["a"])`, ["1", "2", "3", "Error"], 1, "'a' appears twice."],
  [4, "Stack", `st = []\nst.append(1); st.append(2); st.pop()\nprint(st[-1])`, ["2", "1", "[]", "Error"], 1, "LIFO pop removes 2, leaving 1 on top."],
  [4, "Two Sum", `nums = [1, 4, 6]\nprint(4 in {x for x in nums})`, ["True", "False", "1", "Error"], 0, "Set membership returns True."],

  // DAY 5 — 10
  [5, "Revision", `print(bool(0), bool("0"), bool([]))`, ["False False False", "False True False", "True True False", "False True True"], 1, "String '0' is non-empty so it's True."],
  [5, "Revision", `print(None is None, [] == [], [] is [])`, ["True True True", "True True False", "True False False", "False True False"], 1, "Each [] literal creates a separate list object in memory."],
  [5, "Loops", `for i in range(2):\n    pass\nelse:\n    print("done")`, ["done", "Nothing", "2", "Error"], 0, "Loop ended without break → else executes."],
  [5, "Strings", `print("a,b,c".replace(",", ""))`, ["abc", "a b c", "a,b,c", "Error"], 0, "Replaces every comma with empty string."],
  [5, "Dicts", `print({"a": 1} | {"a": 9, "b": 2})`, ["{'a': 1, 'b': 2}", "{'a': 9, 'b': 2}", "Error", "{'a': 10, 'b': 2}"], 1, "Right-hand dict overwrites duplicate keys."],
  [5, "Prefix Sum", `a = [2, 3, 5]\np = [0]\nfor x in a: p.append(p[-1] + x)\nprint(p[3] - p[1])`, ["8", "10", "5", "7"], 0, "p=[0,2,5,10]; 10 - 2 = 8."],
  [5, "Matrix", `m = [[1, 2], [3, 4]]\nprint([list(r) for r in zip(*m)])`, ["[[1, 3], [2, 4]]", "[[1, 2], [3, 4]]", "[[4, 3], [2, 1]]", "Error"], 0, "zip(*m) transposes rows and columns."],
  [5, "Recursion", `def p(b, e):\n    return 1 if e == 0 else b * p(b, e - 1)\nprint(p(2, 4))`, ["8", "16", "6", "32"], 1, "2⁴ = 16."],
  [5, "Enumerate", `print(list(enumerate("xy", 1)))`, ["[(0, 'x'), (1, 'y')]", "[(1, 'x'), (2, 'y')]", "['x', 'y']", "Error"], 1, "start=1 begins numbering at 1."],
  [5, "Sorting", `words = ["ccc", "a", "bb"]\nprint(sorted(words, key=len))`, ["['a', 'bb', 'ccc']", "['ccc', 'bb', 'a']", "['a', 'ccc', 'bb']", "Error"], 0, "Sorts by increasing length."],
];

export const OUTPUT_QUESTIONS: OutputQuestionItem[] = RAW_OUTPUTS.map((r, i) => ({
  id: `out-${String(i + 1).padStart(3, "0")}`,
  day: r[0],
  topic: r[1],
  code: r[2],
  options: r[3],
  correctIndex: r[4],
  explanation: r[5],
}));

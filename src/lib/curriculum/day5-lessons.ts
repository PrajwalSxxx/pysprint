import type { LessonItem } from "./types";

export const DAY5_LESSONS: LessonItem[] = [
  {
    slug: "d5-fundamentals-revision",
    day: 5,
    order: 1,
    title: "Python Fundamentals Rapid Revision",
    topic: "Revision",
    estimatedMinutes: 14,
    objective: "Lock down core syntax, types, operators, and truthiness before assessments.",
    explanation:
      "Before tackling mixed problems, review the pillars of Day 1: dynamic typing, `input()` always returning `str`, `/` vs `//` vs `%`, truthy/falsy rules, and short-circuiting `and`/`or`. Watch out for sneaky exam traps like `-7 // 2 == -4` and `bool('False') == True`.",
    analogy:
      "Like a pilot running a 5-minute cockpit checklist before takeoff — refreshing the basics prevents silly mistakes under exam pressure.",
    syntax: `a, b = map(int, input().split())\nprint(f"{a} // {b} = {a // b}, {a} % {b} = {a % b}")`,
    exampleCode: `print(-7 // 2, 7 // 2)\nprint(bool(""), bool(" "), bool(0), bool([0]))\nprint("Even" if 14 % 2 == 0 else "Odd")`,
    visualType: "operators",
    lineByLine: [
      { line: "-7 // 2", explanation: "Floor division rounds DOWN toward −∞, giving -4." },
      { line: 'bool(" "), bool([0])', explanation: "Non-empty string (even space) and non-empty list are Truthy!" },
    ],
    dryRun: [
      { step: "1", values: "floor div", output: "-4 3" },
      { step: "2", values: "truthiness", output: "False True False True" },
    ],
    predictOutput: {
      code: `print(bool("False"), 0 or 5)`,
      options: ["True 5", "False 5", "True 0", "False 0"],
      correctIndex: 0,
      explanation: "'False' is non-empty (True), and `0 or 5` returns the first truthy operand: 5.",
    },
    playgroundCode: `x, y = 12, 5\nprint(f"sum={x+y}, div={x/y:.2f}, floor={x//y}, rem={x%y}")`,
    commonMistakes: [
      "Assuming `int(x)` rounds instead of truncating.",
      "Writing `if x == 1 or 2:` instead of `if x in (1, 2):`.",
    ],
    interviewQuestion: {
      q: "What is the difference between `is` and `==` in Python?",
      a: "`==` compares **values** (equality), while `is` compares **memory identity** (whether both point to the exact same object). Use `is None`, not `== None`.",
    },
    practiceSlug: "d5-p01-digital-root",
    summary: [
      "Use `is` for `None`, `==` for values.",
      "`//` floors toward negative infinity.",
      "Non-empty containers are always truthy.",
    ],
  },
  {
    slug: "d5-loops-patterns-revision",
    day: 5,
    order: 2,
    title: "Loops and Patterns Revision",
    topic: "Revision",
    estimatedMinutes: 14,
    objective: "Write clean, bug-free loops with zero off-by-one or accumulator mistakes.",
    explanation:
      "When you see any loop question, immediately ask three questions: (1) What is my **start/stop** boundary? (2) What accumulator needs initializing **before** the loop? (3) Does `while` handle edge cases like `n == 0` or negative input?",
    analogy:
      "Good loop design is like setting a GPS before driving: know where you start, where you stop, and how each step moves you closer.",
    syntax: `for i, val in enumerate(items, start=1):\n    print(i, val)`,
    exampleCode: `n = 4\nfor i in range(1, n + 1):\n    print(" " * (n - i) + "".join(str(x) for x in range(1, i + 1)))`,
    visualType: "nested-loop",
    lineByLine: [
      { line: '" " * (n - i)', explanation: "Right-aligns each row with decreasing leading spaces." },
      { line: 'range(1, i + 1)', explanation: "Prints increasing digits 1..i on each line." },
    ],
    dryRun: [
      { step: "1", values: "i=1..4", output: "   1 /   12 /  123 / 1234" },
    ],
    predictOutput: {
      code: `for i in range(3):\n    if i == 5: break\nelse:\n    print("Completed")`,
      options: ["Completed", "Nothing", "Error", "3"],
      correctIndex: 0,
      explanation: "The loop finished without hitting break, so the loop's else clause runs!",
    },
    playgroundCode: `names = ["Aarav", "Diya", "Kabir"]\nfor rank, name in enumerate(names, 1):\n    print(f"#{rank} {name}")`,
    commonMistakes: [
      "Using `for i in range(len(arr))` when `for item in arr:` or `enumerate(arr)` is cleaner.",
    ],
    interviewQuestion: {
      q: "What does `enumerate(iterable, start=1)` return?",
      a: "Pairs of `(index, value)` starting from 1 instead of manually maintaining a counter variable.",
    },
    practiceSlug: "d5-p02-pascal-triangle-row",
    summary: [
      "Use `enumerate()` for index + value, `zip()` for parallel iteration.",
      "Double-check `n` vs `n + 1` in `range()`.",
    ],
  },
  {
    slug: "d5-strings-revision",
    day: 5,
    order: 3,
    title: "Strings Mastery Revision",
    topic: "Revision",
    estimatedMinutes: 14,
    objective: "Combine slicing, frequency maps, and cleaning methods to solve string questions fast.",
    explanation:
      "Most string interview questions boil down to: (a) **Two pointers** (palindrome after ignoring non-alphanumerics), (b) **Frequency counting** (anagrams, first unique char), or (c) **Tokenizing** (`split()` / `join()`).",
    analogy:
      "Strings are like bead necklaces: sometimes you read from both ends toward the middle, sometimes you sort beads by colour into counts.",
    syntax: `clean = "".join(c.lower() for c in s if c.isalnum())`,
    exampleCode: `s = "A man, a plan, a canal: Panama"\nclean = "".join(c.lower() for c in s if c.isalnum())\nprint("Palindrome:", clean == clean[::-1])`,
    visualType: "string",
    lineByLine: [
      { line: "c.isalnum()", explanation: "Keeps only letters and digits, skipping spaces and punctuation." },
      { line: "clean == clean[::-1]", explanation: "Compares cleaned string to its reverse." },
    ],
    dryRun: [
      { step: "1", values: "clean='amanaplanacanalpanama'", output: "Palindrome: True" },
    ],
    predictOutput: {
      code: `print(sorted("listen") == sorted("silent"))`,
      options: ["True", "False", "Error", "None"],
      correctIndex: 0,
      explanation: "Two strings are anagrams iff their sorted characters (or char counts) match!",
    },
    playgroundCode: `from collections import Counter\ns = "swiss"\nfreq = Counter(s)\nprint(next((c for c in s if freq[c] == 1), None))`,
    commonMistakes: [
      "Repeatedly concatenating strings with `+=` inside huge loops (O(n²)) — collect in a list and `''.join()` instead!",
    ],
    interviewQuestion: {
      q: "Why is `''.join(parts)` faster than `s += part` in a loop?",
      a: "Strings are immutable, so `+=` allocates a brand-new string on every iteration (O(n²)). `join()` allocates the exact final buffer once (O(n)).",
    },
    practiceSlug: "d5-p05-group-anagrams",
    summary: [
      "Normalize strings with `.lower()` and `.isalnum()` when asked.",
      "Prefer `''.join(list)` over repeated `+=` concatenation.",
    ],
  },
  {
    slug: "d5-data-structures-revision",
    day: 5,
    order: 4,
    title: "Data Structures Cheat Review",
    topic: "Revision",
    estimatedMinutes: 15,
    objective: "Pick the optimal structure (list, tuple, set, dict) for any problem.",
    explanation:
      "Choosing the right data structure solves half the problem! Use **list** for ordered mutable sequences, **tuple** for fixed immutable records, **set** for unique membership (O(1)), and **dict** for key-value lookups/counting (O(1)).",
    analogy:
      "Picking a data structure is like choosing between a backpack (list), a sealed envelope (tuple), a roll-call sheet of unique IDs (set), and a labelled drawer cabinet (dict).",
    syntax: `# Lookup speed:\n# x in list  -> O(n)\n# x in set   -> O(1)\n# k in dict  -> O(1)`,
    exampleCode: `nums = [1, 2, 3, 2, 4, 3, 5]\nseen, dups = set(), set()\nfor x in nums:\n    if x in seen: dups.add(x)\n    seen.add(x)\nprint("Duplicates:", sorted(dups))`,
    visualType: "set",
    lineByLine: [
      { line: "if x in seen:", explanation: "Instant O(1) lookup detects duplicates in a single O(n) pass." },
    ],
    dryRun: [
      { step: "1", values: "dups={2,3}", output: "Duplicates: [2, 3]" },
    ],
    predictOutput: {
      code: `d1 = {"a": 1, "b": 2}\nd2 = {"b": 9, "c": 3}\nprint({**d1, **d2})`,
      options: ["{'a': 1, 'b': 9, 'c': 3}", "{'a': 1, 'b': 2, 'c': 3}", "Error", "{'b': 9}"],
      correctIndex: 0,
      explanation: "Later keys overwrite earlier keys when merging dicts with `{**d1, **d2}` or `d1 | d2`.",
    },
    playgroundCode: `a = {"x": 1, "y": 2}\nb = {"y": 20, "z": 30}\nprint(a | b)`,
    commonMistakes: [
      "Scanning a list repeatedly inside a loop when converting it to a set gives O(1) lookup.",
    ],
    interviewQuestion: {
      q: "Can a dictionary key be a list? What about a tuple?",
      a: "Keys must be hashable (immutable). Lists are mutable so they cannot be keys. Tuples can be keys as long as all elements inside them are also immutable.",
    },
    practiceSlug: "d5-p11-top-k-frequent",
    summary: [
      "Convert lookup lists to `set` for massive speedups.",
      "Merge dicts cleanly with `d1 | d2` (Python 3.9+).",
    ],
  },
  {
    slug: "d5-functions-recursion-revision",
    day: 5,
    order: 5,
    title: "Functions and Recursion Revision",
    topic: "Revision",
    estimatedMinutes: 15,
    objective: "Write clean recursive functions with memoization to eliminate redundant work.",
    explanation:
      "Naive recursive Fibonacci computes `fib(2)` dozens of times! Adding `@lru_cache` (or a simple memo dict) turns exponential O(2ⁿ) time into blazing-fast **O(n)** time with one line of code.",
    analogy:
      "Memoization is like writing solved math answers on the margin of your notebook — the second time the same question shows up, you read the answer instantly instead of redoing all the steps.",
    syntax: `from functools import lru_cache\n@lru_cache(maxsize=None)\ndef fib(n):\n    if n <= 1: return n\n    return fib(n-1) + fib(n-2)`,
    exampleCode: `from functools import lru_cache\n@lru_cache(maxsize=None)\ndef climb_stairs(n):\n    if n <= 2: return n\n    return climb_stairs(n - 1) + climb_stairs(n - 2)\n\nprint("Ways for 10 steps:", climb_stairs(10))`,
    visualType: "recursion",
    lineByLine: [
      { line: "@lru_cache(maxsize=None)", explanation: "Caches return value for every unique input n." },
      { line: "climb_stairs(10)", explanation: "Computes in 10 steps instead of 177 calls!" },
    ],
    dryRun: [
      { step: "1", values: "n=10 -> 89", output: "Ways for 10 steps: 89" },
    ],
    predictOutput: {
      code: `def f(x=None):\n    if x is None: x = []\n    x.append(1)\n    return len(x)\nprint(f(), f())`,
      options: ["1 1", "1 2", "2 2", "Error"],
      correctIndex: 0,
      explanation: "Defaulting to None avoids the shared mutable default argument bug!",
    },
    playgroundCode: `def power(base, exp):\n    if exp == 0: return 1\n    half = power(base, exp // 2)\n    return half * half if exp % 2 == 0 else half * half * base\nprint("2^10 =", power(2, 10))`,
    commonMistakes: [
      "Forgetting base cases or calling recursive functions without shrinking input.",
    ],
    interviewQuestion: {
      q: "What is memoization?",
      a: "Caching the results of expensive function calls keyed by their inputs so repeated sub-problems return in O(1) time.",
    },
    practiceSlug: "d5-p15-climb-stairs",
    summary: [
      "Always pair recursion with a clear base case.",
      "Use `@lru_cache` or a dict to memoize overlapping sub-problems.",
    ],
  },
  {
    slug: "d5-oop-revision",
    day: 5,
    order: 6,
    title: "OOP Design Revision",
    topic: "Revision",
    estimatedMinutes: 15,
    objective: "Combine classes, inheritance, @property, and dunder methods into clean designs.",
    explanation:
      "In interviews and Day 5's Student Management System, interviewers look for clean separation of responsibilities: model classes (like `Student`), validation via `@property` or exceptions, readable `__str__` / `__repr__`, and collection manager classes (like `StudentManager`).",
    analogy:
      "Think of a restaurant: `Order` knows its items and total, `Customer` holds name/phone, and `KitchenManager` tracks all orders — clean modular OOP!",
    syntax: `class Student:\n    def __init__(self, roll, name, marks):\n        self.roll, self.name, self.marks = roll, name, marks\n    def __repr__(self):\n        return f"Student({self.roll}, {self.name!r}, {self.marks})"`,
    exampleCode: `class Student:\n    def __init__(self, roll, name, marks):\n        self.roll = roll\n        self.name = name\n        self.marks = marks\n    def grade(self):\n        return "A" if self.marks >= 80 else "B" if self.marks >= 60 else "C"\n    def __str__(self):\n        return f"[{self.roll}] {self.name}: {self.marks} ({self.grade()})"\n\nprint(Student(1, "Priya", 88))`,
    visualType: "class",
    lineByLine: [
      { line: "def grade(self):", explanation: "Keeps business logic inside the object that owns marks." },
      { line: "def __str__(self):", explanation: "Makes printing lists/objects clear and human-friendly." },
    ],
    dryRun: [
      { step: "1", values: "Student(1,'Priya',88)", output: "[1] Priya: 88 (A)" },
    ],
    predictOutput: {
      code: `class A:\n    def __str__(self): return "str"\n    def __repr__(self): return "repr"\nprint(str(A()), repr(A()))`,
      options: ["str repr", "str str", "repr repr", "Error"],
      correctIndex: 0,
      explanation: "str() uses __str__ (friendly text) and repr() uses __repr__ (developer representation).",
    },
    playgroundCode: `class CartItem:\n    def __init__(self, name, price):\n        self.name, self.price = name, price\n    def __lt__(self, other):\n        return self.price < other.price\nitems = [CartItem("Pen", 20), CartItem("Book", 150), CartItem("Bag", 900)]\nprint([(i.name, i.price) for i in sorted(items)])`,
    commonMistakes: [
      "Mixing I/O (`input()`/`print()`) deeply inside core data model classes.",
    ],
    interviewQuestion: {
      q: "What is the difference between `__str__` and `__repr__`?",
      a: "`__str__` is for readable end-user output (`print(obj)`). `__repr__` is an unambiguous developer representation (ideally valid Python to recreate the object) used in lists and debuggers.",
    },
    practiceSlug: "d5-p18-shopping-cart-oop",
    summary: [
      "Keep model classes separate from CLI/UI logic.",
      "Prefer composition (`Manager` has list of `Student`s) when appropriate.",
    ],
  },
  {
    slug: "d5-exceptions-revision",
    day: 5,
    order: 7,
    title: "Exception Handling Revision",
    topic: "Revision",
    estimatedMinutes: 12,
    objective: "Build resilient programs that validate inputs and recover cleanly from edge errors.",
    explanation:
      "Production Python catches specific exceptions at the boundary (user input, file I/O, JSON parsing), raises meaningful errors inside core helpers, and uses `finally` / `with` for cleanup.",
    analogy:
      "Like airbags + seatbelts: prevent bad data at the door (`raise ValueError`), and safely handle unexpected external failures (`except FileNotFoundError`).",
    syntax: `try:\n    val = int(raw)\nexcept ValueError:\n    val = None`,
    exampleCode: `def parse_scores(tokens):\n    valid, skipped = [], 0\n    for t in tokens:\n        try:\n            v = int(t)\n            if 0 <= v <= 100: valid.append(v)\n            else: skipped += 1\n        except ValueError:\n            skipped += 1\n    return valid, skipped\n\nprint(parse_scores(["88", "abc", "120", "74"]))`,
    visualType: "exception",
    lineByLine: [
      { line: "if 0 <= v <= 100:", explanation: "Validates logical range after type conversion succeeds." },
      { line: "except ValueError:", explanation: "Gracefully skips non-numeric entries." },
    ],
    dryRun: [
      { step: "1", values: "valid=[88,74], skipped=2", output: "([88, 74], 2)" },
    ],
    predictOutput: {
      code: `try:\n    x = 1 / 0\nexcept Exception:\n    print("E1")\nexcept ZeroDivisionError:\n    print("E2")`,
      options: ["E1", "E2", "E1\nE2", "SyntaxError"],
      correctIndex: 0,
      explanation: "ZeroDivisionError IS an Exception, so the first block catches it and E2 is never reached!",
    },
    playgroundCode: `for raw in ["10", "0", "hi"]:\n    try:\n        print(100 / int(raw))\n    except (ValueError, ZeroDivisionError) as e:\n        print("Handled:", type(e).__name__)`,
    commonMistakes: [
      "Catching `Exception` before specific subclasses.",
    ],
    interviewQuestion: {
      q: "What is EAFP vs LBYL in Python?",
      a: "EAFP ('Easier to Ask Forgiveness than Permission') uses try/except directly. LBYL ('Look Before You Leap') checks preconditions with if statements first. Python idiomatically favours EAFP for dictionary/file operations.",
    },
    practiceSlug: "d5-p20-safe-data-parser",
    summary: [
      "Catch specific exceptions first.",
      "Validate both type AND domain range (e.g., 0–100).",
    ],
  },
  {
    slug: "d5-modules-files-revision",
    day: 5,
    order: 8,
    title: "Modules and JSON Files Revision",
    topic: "Revision",
    estimatedMinutes: 12,
    objective: "Combine json, collections, and clean modular functions for persistent apps.",
    explanation:
      "When building real mini projects like our Student Management System, store records as a list of dicts, serialize to JSON with `json.dumps(data, indent=2)`, and wrap file reads with `try/except FileNotFoundError` so first-run works cleanly with an empty list `[]`.",
    analogy:
      "Starting your app with a missing JSON file is like opening a brand-new notebook: don't crash — just start with an empty page `[]`!",
    syntax: `try:\n    with open("students.json") as f:\n        data = json.load(f)\nexcept FileNotFoundError:\n    data = []`,
    exampleCode: `import json\nrecords = [{"id": 1, "name": "Dev", "marks": 92}]\nsaved = json.dumps(records)\nloaded = json.loads(saved)\nprint(f"Loaded {len(loaded)} record(s): {loaded[0]['name']}")`,
    visualType: "file",
    lineByLine: [
      { line: "json.dumps(records)", explanation: "Converts structured Python records into portable JSON." },
    ],
    dryRun: [
      { step: "1", values: "loaded 1 record", output: "Loaded 1 record(s): Dev" },
    ],
    predictOutput: {
      code: `import json\nprint(json.loads("[1, 2, 3]")[1])`,
      options: ["2", "1", "3", "TypeError"],
      correctIndex: 0,
      explanation: "JSON array parses directly to a Python list.",
    },
    playgroundCode: `import json\ndata = [{"city": "Pune", "temp": 29}, {"city": "Delhi", "temp": 34}]\nprint(json.dumps(data, indent=2))`,
    commonMistakes: [
      "Forgetting to handle empty or corrupted JSON (`json.JSONDecodeError`).",
    ],
    interviewQuestion: {
      q: "What exception is raised if you pass invalid JSON to `json.loads()`?",
      a: "`json.JSONDecodeError` (which is a subclass of `ValueError`).",
    },
    practiceSlug: "d5-p21-json-leaderboard",
    summary: [
      "Handle both `FileNotFoundError` and `json.JSONDecodeError` when loading data.",
    ],
  },
  {
    slug: "d5-breaking-down-problems",
    day: 5,
    order: 9,
    title: "Breaking Down Unfamiliar Problems",
    topic: "Problem-Solving",
    estimatedMinutes: 18,
    objective: "Follow a repeatable 6-step framework to solve brand-new coding questions independently.",
    explanation:
      "When you read an unfamiliar problem and your mind goes blank, follow **U-M-P-I-R-E**: (1) **Understand** inputs/outputs/constraints, (2) **Match** a pattern (loop, dict, two pointers, stack, binary search), (3) **Plan** steps on paper with one example, (4) **Implement** cleanly, (5) **Review** edge cases (empty, 0, negative, duplicates), (6) **Evaluate** time & space complexity.",
    analogy:
      "Civil engineers don't start pouring concrete the moment they see a plot — they sketch the blueprint and stress-test the corners first!",
    syntax: `# 1. Clarify I/O  2. Solve 1 example manually\n# 3. Edge cases   4. Pattern -> Pseudocode\n# 5. Code         6. Dry-run & Big-O`,
    exampleCode: `def longest_consecutive_streak(nums):\n    if not nums: return 0\n    s = set(nums)\n    best = 0\n    for x in s:\n        if x - 1 not in s:  # start of a new streak!\n            y = x\n            while y in s: y += 1\n            best = max(best, y - x)\n    return best\n\nprint(longest_consecutive_streak([100, 4, 200, 1, 3, 2]))`,
    visualType: "set",
    lineByLine: [
      { line: "if x - 1 not in s:", explanation: "Only starts counting at the true beginning of a sequence → O(n) total!" },
    ],
    dryRun: [
      { step: "1", values: "starts at 1: 1,2,3,4 -> len 4", output: "4" },
    ],
    predictOutput: {
      code: `print(max([], default=0))`,
      options: ["0", "ValueError", "None", "-1"],
      correctIndex: 0,
      explanation: "Passing default=0 prevents ValueError when finding max of an empty iterable!",
    },
    playgroundCode: `nums = [1, 2, 0, 1, 3, 2]\nprint("Unique sorted:", sorted(set(nums)))`,
    commonMistakes: [
      "Jumping straight into coding before manually tracing a sample input.",
    ],
    interviewQuestion: {
      q: "What should you do if you get stuck in a live coding interview?",
      a: "Think aloud! Start with a working brute-force solution, explain its complexity, and then ask how to eliminate the repeated work (often using a dict, set, sorting, or two pointers).",
    },
    practiceSlug: "d5-p23-longest-consecutive",
    summary: [
      "Always solve one small example by hand before typing code.",
      "List edge cases immediately: empty, 1 element, duplicates, negatives, zero.",
    ],
  },
  {
    slug: "d5-debugging-edge-cases",
    day: 5,
    order: 10,
    title: "Systematic Debugging and Edge Cases",
    topic: "Debugging",
    estimatedMinutes: 16,
    objective: "Find and fix logical, off-by-one, and boundary bugs systematically.",
    explanation:
      "Most Wrong Answers come from 5 culprits: (1) off-by-one (`<` vs `<=`), (2) unreset state inside loops, (3) mutating a list while iterating, (4) missing edge cases (`n == 0`, `[]`, negatives), and (5) wrong variable shadowing. Use **print-debugging** or PySprint's **Visual Tracer** to inspect exact variable values at the failing step!",
    analogy:
      "A doctor doesn't guess medicines blindly — they check symptoms step by step to isolate the root cause.",
    syntax: `# Always test these 5 cases:\n# 1. Empty input   2. Single element\n# 3. All identical 4. Negative / zero\n# 5. Large boundary input`,
    exampleCode: `def safe_second_largest(nums):\n    unique = sorted(set(nums))\n    if len(unique) < 2:\n        return None\n    return unique[-2]\n\nprint(safe_second_largest([5, 5, 5]))\nprint(safe_second_largest([10, 4, 10, 8]))`,
    visualType: "list",
    lineByLine: [
      { line: "unique = sorted(set(nums))", explanation: "Removes duplicates so [10, 10, 8] gives 8 instead of 10!" },
      { line: "if len(unique) < 2: return None", explanation: "Handles edge case where all numbers are equal." },
    ],
    dryRun: [
      { step: "1", values: "[5,5,5] -> len 1", output: "None" },
      { step: "2", values: "[10,4,10,8] -> [4,8,10]", output: "8" },
    ],
    predictOutput: {
      code: `nums = [2, 2, 3, 4]\nfor x in nums:\n    if x == 2: nums.remove(x)\nprint(nums)`,
      options: ["[2, 3, 4]", "[3, 4]", "[]", "Error"],
      correctIndex: 0,
      explanation: "Removing item 0 shifts index 1 left, so the loop skips the second 2! Always filter into a new list.",
    },
    playgroundCode: `nums = [2, 2, 3, 4]\nfiltered = [x for x in nums if x != 2]\nprint("Safe:", filtered)`,
    commonMistakes: [
      "Mutating a list while looping over it directly.",
      "Forgetting duplicates in 'second largest' or 'pair' questions.",
    ],
    interviewQuestion: {
      q: "Why shouldn't you remove elements from a list while iterating over it?",
      a: "The list indices shift left immediately after removal, causing the iterator to skip the next element silently.",
    },
    practiceSlug: "d5-p25-matrix-spiral",
    summary: [
      "Never mutate a list during direct iteration — build a filtered copy.",
      "Test empty, single, duplicate, and negative edge cases every time.",
    ],
  },
  {
    slug: "d5-code-optimisation",
    day: 5,
    order: 11,
    title: "Code Optimisation Techniques",
    topic: "Optimisation",
    estimatedMinutes: 16,
    objective: "Spot O(n²) bottlenecks and optimize them using Pythonic structures and math.",
    explanation:
      "Never optimize prematurely — first make it **correct**, then make it **fast**. The biggest Python wins are: replacing `x in list` with `x in set`, checking divisors up to `√n` instead of `n`, using `prefix sums` for repeated range queries, and using `''.join()` instead of string concatenation in loops.",
    analogy:
      "Instead of re-counting marks from Roll 1 to Roll 50 every time someone asks a range total, maintain a running cumulative total once — then any range sum is just one subtraction!",
    syntax: `# Prefix sum: O(n) build, O(1) range query\nprefix = [0]\nfor x in nums:\n    prefix.append(prefix[-1] + x)\n# Sum of [l..r] = prefix[r+1] - prefix[l]`,
    exampleCode: `nums = [3, 1, 4, 1, 5, 9]\nprefix = [0]\nfor x in nums:\n    prefix.append(prefix[-1] + x)\nprint("Sum [1..4]:", prefix[5] - prefix[1])`,
    visualType: "list",
    lineByLine: [
      { line: "prefix.append(prefix[-1] + x)", explanation: "Builds cumulative sum array in O(n)." },
      { line: "prefix[5] - prefix[1]", explanation: "Answers range sum [1..4] = 1+4+1+5 = 11 in O(1)!" },
    ],
    dryRun: [
      { step: "1", values: "prefix=[0,3,4,8,9,14,23]", output: "Sum [1..4]: 11" },
    ],
    predictOutput: {
      code: `arr = [10, 20, 30]\np = [0]\nfor x in arr: p.append(p[-1] + x)\nprint(p[3] - p[1])`,
      options: ["50", "60", "30", "20"],
      correctIndex: 0,
      explanation: "p=[0,10,30,60]; p[3]-p[1] = 60-10 = 50 (20+30).",
    },
    playgroundCode: `import math\ndef is_prime(n):\n    if n < 2: return False\n    for i in range(2, math.isqrt(n) + 1):\n        if n % i == 0: return False\n    return True\nprint([x for x in range(1, 30) if is_prime(x)])`,
    commonMistakes: [
      "Re-summing subarrays inside loops instead of using sliding window or prefix sum.",
    ],
    interviewQuestion: {
      q: "What is the time complexity of `in` for list vs dict/set?",
      a: "O(n) for list/tuple, O(1) average for dict keys and sets (hashing).",
    },
    practiceSlug: "d5-p27-subarray-sum-k",
    summary: [
      "Prefix sums turn repeated range sum queries into O(1).",
      "Check factors only up to `math.isqrt(n)`.",
      "Replace `list` membership checks inside loops with `set`.",
    ],
  },
  {
    slug: "d5-interview-assessment-prep",
    day: 5,
    order: 12,
    title: "Interview and Final Assessment Strategy",
    topic: "Career Prep",
    estimatedMinutes: 15,
    objective: "Walk into college viva, coding rounds, and final assessment with calm confidence.",
    explanation:
      "You have covered Python fundamentals, data structures, functions, recursion, OOP, exceptions, modules, JSON, searching, sorting, and problem-solving patterns across 5 days! In placements and vivas, interviewers reward **clarity**, **naming**, **edge-case awareness**, and **honest reasoning** more than fancy one-liners.",
    analogy:
      "A great interview answer is like a clear lesson on a whiteboard: state your approach first, trace a small example, write clean readable code, and verify corners.",
    syntax: `# Final Checklist:\n# 1. Complete Day 5 mixed challenges\n# 2. Build the Student Management System project\n# 3. Take the Final Assessment & review weak topics`,
    exampleCode: `milestones = [\n    "Day 1: Fundamentals & Logic",\n    "Day 2: Data Structures & Functions",\n    "Day 3: Object-Oriented Programming",\n    "Day 4: Exceptions, Files & Algorithms",\n    "Day 5: Revision & Coding Mastery",\n]\nfor idx, m in enumerate(milestones, 1):\n    print(f"[x] {idx}. {m}")\nprint("Ready to solve independently!")`,
    visualType: "variables",
    lineByLine: [
      { line: "enumerate(milestones, 1)", explanation: "Reviews every milestone you completed over 5 days." },
    ],
    dryRun: [
      { step: "done", values: "5/5 days ready", output: "Ready to solve independently!" },
    ],
    predictOutput: {
      code: `print("PySprint".lower().count("p"))`,
      options: ["2", "1", "0", "Error"],
      correctIndex: 0,
      explanation: "After .lower(), 'pysprint' contains two 'p' characters!",
    },
    playgroundCode: `print("I completed all 60 lessons on PySprint!")`,
    commonMistakes: [
      "Staying silent during interviews when stuck — explain your thought process clearly.",
      "Skipping dry-running your code on edge cases before submitting.",
    ],
    interviewQuestion: {
      q: "How should you explain a Python project you built in an interview?",
      a: "State the problem it solves, the architecture/classes/data storage used, one tricky bug or edge case you solved, and how you would extend it next.",
    },
    practiceSlug: "d5-p30-lru-cache-simple",
    summary: [
      "Readability + edge cases beat clever one-liners.",
      "Use the Final Assessment report to pinpoint any remaining weak topics.",
      "Build the Student Management System end-to-end to lock everything in.",
    ],
  },
];

import type { LessonItem } from "./types";

export const DAY4_LESSONS: LessonItem[] = [
  {
    slug: "d4-errors-exceptions",
    day: 4,
    order: 1,
    title: "Understanding Errors and Exceptions",
    topic: "Exceptions",
    estimatedMinutes: 14,
    objective: "Distinguish syntax errors from runtime exceptions and read tracebacks calmly.",
    explanation:
      "There are two main failure types: **SyntaxErrors** happen before your program starts (like a missing colon), whereas **Exceptions** happen while your program is running (like `ZeroDivisionError`, `ValueError`, `IndexError`, `KeyError`, `TypeError`). Reading the **bottom line** of a traceback tells you immediately what went wrong and on which line.",
    analogy:
      "A SyntaxError is like writing a letter with broken grammar so nobody can even start reading it. An Exception is like reading a clear recipe that suddenly says 'divide by zero eggs' while cooking.",
    syntax: `# Common built-in exceptions:\n# ZeroDivisionError, ValueError, TypeError,\n# IndexError, KeyError, FileNotFoundError`,
    exampleCode: `nums = [10, 20, 30]\nprint("Valid:", nums[1])\ntry:\n    print(nums[5])\nexcept IndexError as e:\n    print("Caught:", type(e).__name__, "-", e)`,
    visualType: "exception",
    lineByLine: [
      { line: "print(nums[5])", explanation: "Index 5 does not exist in a 3-item list." },
      { line: "except IndexError as e:", explanation: "Catches the runtime exception cleanly without crashing." },
    ],
    dryRun: [
      { step: "1", values: "nums[1]=20", output: "Valid: 20" },
      { step: "2", values: "IndexError caught", output: "Caught: IndexError - list index out of range" },
    ],
    predictOutput: {
      code: `int("abc")`,
      options: ["0", "ValueError", "TypeError", "SyntaxError"],
      correctIndex: 1,
      explanation: "The type is right (str), but the value 'abc' cannot be converted to an integer → ValueError.",
    },
    playgroundCode: `d = {"a": 1}\ntry:\n    print(d["b"])\nexcept KeyError:\n    print("Key not found safely!")`,
    commonMistakes: [
      "Panicking at tracebacks instead of reading the last line first.",
      "Confusing TypeError (wrong type) with ValueError (right type, bad value).",
    ],
    interviewQuestion: {
      q: "What is the base class for all standard runtime exceptions in Python?",
      a: "`Exception` (which inherits from `BaseException`). System-exiting signals like `KeyboardInterrupt` inherit from `BaseException` directly.",
    },
    practiceSlug: "d4-p01-division-by-zero",
    summary: [
      "SyntaxError = caught before execution; Exception = raised at runtime.",
      "Read tracebacks from the bottom line upward.",
      "Know the top 6 exceptions: ValueError, TypeError, IndexError, KeyError, ZeroDivisionError, FileNotFoundError.",
    ],
  },
  {
    slug: "d4-try-except",
    day: 4,
    order: 2,
    title: "Try and Except",
    topic: "Exceptions",
    estimatedMinutes: 15,
    objective: "Handle runtime errors gracefully with try/except instead of crashing.",
    explanation:
      "Wrap risky code inside a `try:` block and write recovery logic inside `except ErrorType:`. Always catch **specific** exception types so you don't accidentally hide real bugs in your code.",
    analogy:
      "A try/except block is like a safety net under a trapeze artist: if everything goes well, the net is never touched; if a slip happens, the program lands safely instead of crashing.",
    syntax: `try:\n    x = int(input())\nexcept ValueError:\n    print("Please enter a valid number")`,
    exampleCode: `raw = "42x"\ntry:\n    num = int(raw)\n    print("Parsed:", num)\nexcept ValueError:\n    print(f"'{raw}' is not a valid integer")`,
    visualType: "exception",
    lineByLine: [
      { line: "try: num = int(raw)", explanation: "Attempts conversion of '42x'." },
      { line: "except ValueError:", explanation: "Runs only when ValueError occurs." },
    ],
    dryRun: [
      { step: "1", values: "int('42x') raises ValueError", output: "'42x' is not a valid integer" },
    ],
    predictOutput: {
      code: `try:\n    x = 10 / 2\n    print("OK")\nexcept ZeroDivisionError:\n    print("ERR")\nprint("DONE")`,
      options: ["OK\nDONE", "ERR\nDONE", "OK", "DONE"],
      correctIndex: 0,
      explanation: "No exception occurred, so except is skipped and DONE runs normally.",
    },
    playgroundCode: `def safe_div(a, b):\n    try:\n        return a / b\n    except ZeroDivisionError:\n        return "Cannot divide by zero"\n\nprint(safe_div(10, 2))\nprint(safe_div(10, 0))`,
    commonMistakes: [
      "Using a bare `except:` which hides typos and even Ctrl+C interrupts.",
      "Wrapping 50 lines in one giant try block instead of just the risky line.",
    ],
    interviewQuestion: {
      q: "Why is a bare `except:` considered bad practice?",
      a: "It catches `BaseException` including `KeyboardInterrupt` and `SystemExit`, and swallows genuine bugs silently.",
    },
    practiceSlug: "d4-p02-invalid-integer-input",
    summary: [
      "Keep `try` blocks small and focused.",
      "Catch specific exception classes (e.g., `except ValueError:`).",
      "Use `as e` to inspect the error message.",
    ],
  },
  {
    slug: "d4-multiple-exceptions",
    day: 4,
    order: 3,
    title: "Multiple Exception Handling",
    topic: "Exceptions",
    estimatedMinutes: 16,
    objective: "Handle different failure modes cleanly with multiple except blocks or tuples.",
    explanation:
      "A single piece of code can fail in more than one way — for instance, dividing by user input can raise `ValueError` (if input isn't a number) OR `ZeroDivisionError` (if input is 0). Stack separate `except` blocks when each needs its own message, or group them with `except (TypeError, ValueError):` when handling is identical.",
    analogy:
      "Like a college helpdesk with separate counters: Counter 1 handles fee issues, Counter 2 handles ID card issues — each problem gets the exact help it needs.",
    syntax: `try:\n    result = 100 / int(val)\nexcept ValueError:\n    print("Not a number")\nexcept ZeroDivisionError:\n    print("Cannot divide by zero")`,
    exampleCode: `for raw in ["20", "0", "abc"]:\n    try:\n        print(raw, "->", 100 // int(raw))\n    except ValueError:\n        print(raw, "-> Invalid integer")\n    except ZeroDivisionError:\n        print(raw, "-> Division by zero")`,
    visualType: "exception",
    lineByLine: [
      { line: 'raw = "20"', explanation: "Succeeds and prints 20 -> 5." },
      { line: 'raw = "0"', explanation: "Triggers ZeroDivisionError handler." },
      { line: 'raw = "abc"', explanation: "Triggers ValueError handler." },
    ],
    dryRun: [
      { step: "1", values: "raw='20'", output: "20 -> 5" },
      { step: "2", values: "raw='0'", output: "0 -> Division by zero" },
      { step: "3", values: "raw='abc'", output: "abc -> Invalid integer" },
    ],
    predictOutput: {
      code: `try:\n    print([1, 2][5])\nexcept (IndexError, KeyError):\n    print("Lookup failed")`,
      options: ["Lookup failed", "IndexError", "KeyError", "None"],
      correctIndex: 0,
      explanation: "A tuple of exception classes catches whichever one occurs.",
    },
    playgroundCode: `items = ["10", "5", "oops", "0"]\nfor x in items:\n    try:\n        print(50 / int(x))\n    except (ValueError, ZeroDivisionError) as e:\n        print("Skipped:", type(e).__name__)`,
    commonMistakes: [
      "Placing `except Exception:` BEFORE specific subclasses (makes specific blocks unreachable!).",
      "Forgetting parentheses around multiple exceptions: `except A, B:` is invalid in Python 3.",
    ],
    interviewQuestion: {
      q: "In what order should multiple except blocks be arranged?",
      a: "Most specific exception classes first, broader parent classes (like Exception) last.",
    },
    practiceSlug: "d4-p06-multiple-exceptions",
    summary: [
      "Order `except` clauses from most specific to most general.",
      "Group identical handlers with a tuple: `except (ValueError, TypeError):`.",
    ],
  },
  {
    slug: "d4-else-finally",
    day: 4,
    order: 4,
    title: "Else and Finally Blocks",
    topic: "Exceptions",
    estimatedMinutes: 15,
    objective: "Use else for success-only logic and finally for guaranteed cleanup.",
    explanation:
      "In a full `try / except / else / finally` block: **`else`** runs ONLY if no exception occurred inside `try`. **`finally`** ALWAYS runs no matter what — whether an exception happened, was caught, or even if the function executed `return`!",
    analogy:
      "Opening a library room: `try` reads a book, `except` reports a damaged page, `else` logs 'read successfully', and `finally` switches off the fan and locks the door either way.",
    syntax: `try:\n    risky()\nexcept SomeError:\n    handle()\nelse:\n    on_success()\nfinally:\n    cleanup()`,
    exampleCode: `def divide(a, b):\n    try:\n        res = a / b\n    except ZeroDivisionError:\n        print("Error: zero")\n    else:\n        print("Success:", res)\n    finally:\n        print("Cleanup done")\n\ndivide(10, 2)\ndivide(10, 0)`,
    visualType: "exception",
    lineByLine: [
      { line: "else:", explanation: "Executes only when divide(10, 2) raises no exception." },
      { line: "finally:", explanation: "Runs after BOTH calls — guaranteed cleanup!" },
    ],
    dryRun: [
      { step: "1", values: "divide(10, 2)", output: "Success: 5.0 / Cleanup done" },
      { step: "2", values: "divide(10, 0)", output: "Error: zero / Cleanup done" },
    ],
    predictOutput: {
      code: `def f():\n    try:\n        return 1\n    finally:\n        print("F")\nprint(f())`,
      options: ["1", "F\n1", "1\nF", "F"],
      correctIndex: 1,
      explanation: "finally runs BEFORE the function actually returns 1 to the caller!",
    },
    playgroundCode: `for v in ["15", "bad"]:\n    try:\n        n = int(v)\n    except ValueError:\n        print("Invalid")\n    else:\n        print("Valid square:", n * n)\n    finally:\n        print("---")`,
    commonMistakes: [
      "Putting code inside `try` that really belongs in `else` (could accidentally trigger an unrelated except).",
      "Putting a `return` inside `finally` which silently overrides earlier exceptions or returns.",
    ],
    interviewQuestion: {
      q: "Does the `finally` block run if `try` contains a `return` statement?",
      a: "Yes! Python executes the `finally` block just before actually returning from the function.",
    },
    practiceSlug: "d4-p08-input-validation",
    summary: [
      "`else` runs only if `try` raised zero exceptions.",
      "`finally` always runs for cleanup (closing files, locks, connections).",
    ],
  },
  {
    slug: "d4-raise-custom-exceptions",
    day: 4,
    order: 5,
    title: "raise and Custom Exceptions",
    topic: "Exceptions",
    estimatedMinutes: 16,
    objective: "Validate business rules by raising built-in or custom exception classes.",
    explanation:
      "You can trigger exceptions intentionally with `raise ValueError('message')` whenever input violates your rules. Creating a custom exception is as simple as inheriting from `Exception`: `class InvalidMarksError(Exception): pass`.",
    analogy:
      "An exam portal rejecting marks like `145` or `-5` raises an `InvalidMarksError` immediately so invalid data never corrupts the student's transcript.",
    syntax: `class InvalidMarksError(Exception):\n    pass\n\nif not (0 <= marks <= 100):\n    raise InvalidMarksError("Marks must be 0..100")`,
    exampleCode: `class InvalidMarksError(Exception):\n    pass\n\ndef check_marks(m):\n    if m < 0 or m > 100:\n        raise InvalidMarksError(f"Out of range: {m}")\n    return "Accepted"\n\nfor val in [85, 120]:\n    try:\n        print(val, "->", check_marks(val))\n    except InvalidMarksError as e:\n        print("Rejected:", e)`,
    visualType: "exception",
    lineByLine: [
      { line: "class InvalidMarksError(Exception):", explanation: "Defines a descriptive domain-specific exception." },
      { line: "raise InvalidMarksError(...)", explanation: "Stops check_marks immediately and propagates the error upward." },
    ],
    dryRun: [
      { step: "1", values: "val=85", output: "85 -> Accepted" },
      { step: "2", values: "val=120", output: "Rejected: Out of range: 120" },
    ],
    predictOutput: {
      code: `try:\n    raise ValueError("bad")\nexcept ValueError as e:\n    print("Msg:", e)`,
      options: ["Msg: bad", "ValueError", "None", "Crash"],
      correctIndex: 0,
      explanation: "The raised message 'bad' is captured in variable e.",
    },
    playgroundCode: `class LowBalanceError(Exception): pass\n\ndef withdraw(bal, amt):\n    if amt > bal:\n        raise LowBalanceError("Insufficient funds")\n    return bal - amt\n\ntry:\n    print(withdraw(500, 800))\nexcept LowBalanceError as e:\n    print(e)`,
    commonMistakes: [
      "Using `return 'Error'` instead of `raise` when callers expect an exception.",
      "Inheriting custom exceptions from `BaseException` instead of `Exception`.",
    ],
    interviewQuestion: {
      q: "What does a bare `raise` statement inside an `except` block do?",
      a: "It re-raises the exact original exception while preserving its full traceback — useful after logging an error.",
    },
    practiceSlug: "d4-p07-custom-marks-exception",
    summary: [
      "Fail fast with `raise ValueError(...)` for invalid states.",
      "Custom exceptions should always subclass `Exception`.",
    ],
  },
  {
    slug: "d4-builtin-modules",
    day: 4,
    order: 6,
    title: "Built-in Standard Library Modules",
    topic: "Modules",
    estimatedMinutes: 15,
    objective: "Save time with Python's batteries-included modules: math, random, datetime, collections.",
    explanation:
      "Python ships with a huge standard library so you rarely need to reinvent the wheel. Import modules cleanly using `import math` or `from collections import Counter`.",
    analogy:
      "Think of standard library modules like a well-stocked college workshop: instead of forging your own screwdriver, you just grab one from the drawer (`import math`).",
    syntax: `import math, random\nfrom datetime import date\nfrom collections import Counter`,
    exampleCode: `import math\nfrom collections import Counter\nprint("sqrt(144):", math.sqrt(144), "gcd:", math.gcd(36, 48))\nprint("Counts:", Counter("mississippi").most_common(2))`,
    visualType: "dict",
    lineByLine: [
      { line: "import math", explanation: "Imports math module for sqrt, gcd, ceil, floor, factorial." },
      { line: "Counter('mississippi')", explanation: "Counts every character in one line!" },
    ],
    dryRun: [
      { step: "1", values: "math.sqrt(144)=12.0, gcd=12", output: "sqrt(144): 12.0 gcd: 12" },
      { step: "2", values: "Counter", output: "Counts: [('i', 4), ('s', 4)]" },
    ],
    predictOutput: {
      code: `import math\nprint(math.ceil(4.2), math.floor(4.9))`,
      options: ["5 4", "4 5", "4 4", "5 5"],
      correctIndex: 0,
      explanation: "ceil rounds UP to 5; floor rounds DOWN to 4.",
    },
    playgroundCode: `import math, random\nprint("Factorial 6:", math.factorial(6))\nprint("Random choice:", random.choice(["Python", "DSA", "SQL"]))`,
    commonMistakes: [
      "Naming your own file `random.py` or `math.py` — that shadows Python's built-in module!",
      "Using `from math import *` which pollutes your namespace.",
    ],
    interviewQuestion: {
      q: "What is the advantage of `collections.Counter` over manual dict counting?",
      a: "Counter automatically defaults missing keys to 0 and provides handy helpers like `.most_common(k)` and multiset arithmetic.",
    },
    practiceSlug: "d4-p10-math-utility-module",
    summary: [
      "Prefer explicit imports (`import math` or `from collections import Counter`).",
      "Never name your script after a standard library module.",
    ],
  },
  {
    slug: "d4-custom-modules",
    day: 4,
    order: 7,
    title: "Creating Custom Modules and Packages",
    topic: "Modules",
    estimatedMinutes: 15,
    objective: "Organise multi-file Python projects cleanly using modules and `if __name__ == '__main__':`.",
    explanation:
      "Any `.py` file is a Python module! Put reusable functions in `calc.py` and import them from `main.py` using `from calc import add`. Always guard runnable demo code behind `if __name__ == '__main__':` so importing your file doesn't execute test prints accidentally.",
    analogy:
      "Organising code into modules is like separating your notes into subject notebooks (Maths, Physics, Python) instead of dumping everything into one giant messy register.",
    syntax: `# math_utils.py\ndef square(x):\n    return x * x\n\nif __name__ == "__main__":\n    print("Testing:", square(5))`,
    exampleCode: `def add(a, b): return a + b\ndef sub(a, b): return a - b\n\nprint("Module __name__ is:", __name__)\nif __name__ == "__main__":\n    print("Direct run:", add(10, 5), sub(10, 5))`,
    visualType: "function",
    lineByLine: [
      { line: "__name__", explanation: "Equals '__main__' when run directly, or the module name when imported." },
      { line: "if __name__ == '__main__':", explanation: "Ensures demo code only runs when executed directly." },
    ],
    dryRun: [
      { step: "1", values: "__name__ == '__main__'", output: "Direct run: 15 5" },
    ],
    predictOutput: {
      code: `# When helper.py is IMPORTED by main.py,\n# what is __name__ inside helper.py?\nprint("Check option")`,
      options: ["'helper'", "'__main__'", "'main'", "None"],
      correctIndex: 0,
      explanation: "When imported, Python sets __name__ to the module's name ('helper').",
    },
    playgroundCode: `class CalcModule:\n    @staticmethod\n    def add(a, b): return a + b\n    @staticmethod\n    def mul(a, b): return a * b\n\nprint(CalcModule.add(4, 6), CalcModule.mul(4, 6))`,
    commonMistakes: [
      "Circular imports (file A imports B while B imports A).",
      "Forgetting `if __name__ == '__main__':` causing side-effects on import.",
    ],
    interviewQuestion: {
      q: "What is the purpose of `if __name__ == '__main__':`?",
      a: "It distinguishes whether a file is being run directly as the entry-point script or imported as a reusable module by another script.",
    },
    practiceSlug: "d4-p09-calculator-module",
    summary: [
      "Every `.py` file can be imported as a module.",
      "Guard test/demo code with `if __name__ == '__main__':`.",
    ],
  },
  {
    slug: "d4-file-handling",
    day: 4,
    order: 8,
    title: "File Handling with Context Managers",
    topic: "Files",
    estimatedMinutes: 17,
    objective: "Read and write text files safely using `with open(...)`.",
    explanation:
      "Always open files with the **`with` context manager**: `with open('notes.txt', 'r') as f:`. It guarantees the file is closed automatically when the block finishes — even if an error occurs halfway through! Modes: `'r'` read, `'w'` write (overwrites), `'a'` append.",
    analogy:
      "A `with` statement is like an automatic door closer at a bank: whether you leave calmly or rush out during an alarm, it always shuts the door securely behind you.",
    syntax: `with open("data.txt", "w") as f:\n    f.write("Hello file\\n")\n\nwith open("data.txt", "r") as f:\n    content = f.read()`,
    exampleCode: `import io\nfake_file = io.StringIO()\nfake_file.write("Python\\nFiles\\nRock\\n")\nfake_file.seek(0)\nlines = [line.strip() for line in fake_file]\nprint("Lines:", lines, "Count:", len(lines))`,
    visualType: "file",
    lineByLine: [
      { line: "fake_file.write(...)", explanation: "Writes 3 lines (works identically to a real file object!)." },
      { line: "fake_file.seek(0)", explanation: "Rewinds the cursor back to byte 0 before reading." },
      { line: "[line.strip() for line in fake_file]", explanation: "Reads line by line cleanly without trailing newlines." },
    ],
    dryRun: [
      { step: "1", values: "3 lines read", output: "Lines: ['Python', 'Files', 'Rock'] Count: 3" },
    ],
    predictOutput: {
      code: `# Opening an existing file in 'w' mode:\n# What happens to old contents?\nprint("Pick best answer")`,
      options: ["Overwritten completely", "Appended at the end", "Raises FileExistsError", "Nothing changes"],
      correctIndex: 0,
      explanation: "Mode 'w' truncates (erases) existing content first. Use 'a' to append!",
    },
    playgroundCode: `import io\nf = io.StringIO("alpha beta gamma beta alpha alpha")\nwords = f.read().split()\nprint("Word count:", len(words))`,
    commonMistakes: [
      "Using `'w'` when you meant `'a'` and accidentally wiping out saved records.",
      "Forgetting `encoding='utf-8'` when working with Unicode/Indian language text.",
    ],
    interviewQuestion: {
      q: "Why is `with open(...)` better than `f = open(...); f.close()`?",
      a: "The `with` statement uses the context manager protocol (`__enter__`/`__exit__`) to close the file reliably even if an exception occurs before `f.close()`.",
    },
    practiceSlug: "d4-p15-word-count-file",
    summary: [
      "Always use `with open(path, mode, encoding='utf-8') as f:`.",
      "Modes: `'r'` read, `'w'` overwrite, `'a'` append.",
      "Read line-by-line for huge files to save memory.",
    ],
  },
  {
    slug: "d4-json-storage",
    day: 4,
    order: 9,
    title: "JSON and Persistent Storage",
    topic: "JSON",
    estimatedMinutes: 16,
    objective: "Serialize and deserialize Python dictionaries/lists using the json module.",
    explanation:
      "Plain text is messy for structured data. **JSON** converts Python dicts/lists directly into clean portable text (`json.dumps` / `json.dump`) and back again (`json.loads` / `json.load`). Remember the **s** suffix: `dump**s**` = string, `dump` = file.",
    analogy:
      "JSON is like vacuum-packing your Python dictionary into a universal shipping box that JavaScript, Python, mobile apps, and databases can all unpack easily.",
    syntax: `import json\ntext = json.dumps({"name": "Aarav", "score": 92})\ndata = json.loads(text)`,
    exampleCode: `import json\nstudents = [\n    {"name": "Ananya", "marks": 91},\n    {"name": "Rohan", "marks": 84},\n]\nraw = json.dumps(students, indent=2)\nprint(raw)\nloaded = json.loads(raw)\nprint("First:", loaded[0]["name"])`,
    visualType: "file",
    lineByLine: [
      { line: "json.dumps(students, indent=2)", explanation: "Serializes Python list of dicts into formatted JSON string." },
      { line: "json.loads(raw)", explanation: "Parses JSON text back into live Python objects." },
    ],
    dryRun: [
      { step: "1", values: "serialized -> parsed", output: "First: Ananya" },
    ],
    predictOutput: {
      code: `import json\ndata = json.loads('{"ok": true, "n": 5}')\nprint(data["ok"], type(data["ok"]).__name__)`,
      options: ["True bool", "true str", "1 int", "Error"],
      correctIndex: 0,
      explanation: "JSON `true` automatically maps to Python boolean `True`.",
    },
    playgroundCode: `import json\ntask = {"id": 1, "title": "Finish Day 4", "done": False}\ns = json.dumps(task)\nprint("JSON:", s)\nprint("Reloaded:", json.loads(s)["title"])`,
    commonMistakes: [
      "Confusing `json.dump()` (file) with `json.dumps()` (string).",
      "Trying to serialize a Python `set` directly (convert to `list` first!).",
    ],
    interviewQuestion: {
      q: "Which Python types map directly to JSON?",
      a: "dict→object, list/tuple→array, str→string, int/float→number, True/False→true/false, None→null.",
    },
    practiceSlug: "d4-p16-json-record-storage",
    summary: [
      "`dumps`/`loads` work with strings; `dump`/`load` work with files.",
      "Sets and custom objects need conversion before JSON encoding.",
    ],
  },
  {
    slug: "d4-searching-algorithms",
    day: 4,
    order: 10,
    title: "Searching Algorithms: Linear and Binary Search",
    topic: "Algorithms",
    estimatedMinutes: 20,
    objective: "Implement O(n) Linear Search and O(log n) Binary Search and know when each applies.",
    explanation:
      "**Linear Search** checks elements one by one — works on ANY list (O(n)). **Binary Search** requires a **SORTED** list: compare with the middle element and throw away half the search space every single step! On 1,000,000 sorted items, binary search takes at most **20 comparisons**.",
    analogy:
      "Searching a dictionary for 'Python': you don't read from page 1 (linear search). You open to the middle, see 'M', throw away the entire first half, and repeat (binary search)!",
    syntax: `lo, hi = 0, len(arr) - 1\nwhile lo <= hi:\n    mid = (lo + hi) // 2\n    if arr[mid] == target: return mid\n    elif arr[mid] < target: lo = mid + 1\n    else: hi = mid - 1`,
    exampleCode: `arr = [5, 12, 18, 25, 33, 47, 59]\ntarget = 33\nlo, hi = 0, len(arr) - 1\nfound = -1\nwhile lo <= hi:\n    mid = (lo + hi) // 2\n    if arr[mid] == target:\n        found = mid\n        break\n    elif arr[mid] < target:\n        lo = mid + 1\n    else:\n        hi = mid - 1\nprint("Found at index:", found)`,
    visualType: "search",
    lineByLine: [
      { line: "mid = (lo + hi) // 2", explanation: "Picks middle index of current active window." },
      { line: "arr[mid] < target: lo = mid + 1", explanation: "Target must be in the right half." },
      { line: "else: hi = mid - 1", explanation: "Target must be in the left half." },
    ],
    dryRun: [
      { step: "1", values: "lo=0, hi=6, mid=3 (25 < 33)", output: "move lo=4" },
      { step: "2", values: "lo=4, hi=6, mid=5 (47 > 33)", output: "move hi=4" },
      { step: "3", values: "lo=4, hi=4, mid=4 (33 == 33)", output: "Found at index: 4" },
    ],
    predictOutput: {
      code: `# Max comparisons for binary search on 1024 sorted items?\nprint(1024.bit_length() - 1)`,
      options: ["10", "512", "1024", "100"],
      correctIndex: 0,
      explanation: "log₂(1024) = 10 steps — halving 10 times shrinks 1024 down to 1!",
    },
    playgroundCode: `def binary_search(arr, target):\n    lo, hi = 0, len(arr) - 1\n    while lo <= hi:\n        mid = (lo + hi) // 2\n        if arr[mid] == target: return mid\n        if arr[mid] < target: lo = mid + 1\n        else: hi = mid - 1\n    return -1\n\nprint(binary_search([2, 4, 6, 8, 10, 12], 10))`,
    commonMistakes: [
      "Using binary search on an UNSORTED list (gives wrong results silently!).",
      "Writing `while lo < hi` instead of `while lo <= hi` (misses single-element window).",
      "Setting `lo = mid` instead of `lo = mid + 1` (infinite loop!).",
    ],
    interviewQuestion: {
      q: "What are the time and space complexities of iterative binary search?",
      a: "Time: O(log n). Space: O(1) for iterative (O(log n) stack space for recursive).",
    },
    practiceSlug: "d4-p18-binary-search",
    summary: [
      "Linear search: O(n), works on unsorted lists.",
      "Binary search: O(log n), requires sorted list.",
      "Use `lo <= hi`, `lo = mid + 1`, `hi = mid - 1`.",
    ],
  },
  {
    slug: "d4-sorting-algorithms",
    day: 4,
    order: 11,
    title: "Sorting Algorithms: Bubble, Selection, Insertion",
    topic: "Sorting",
    estimatedMinutes: 22,
    objective: "Understand how Bubble, Selection, and Insertion sort rearrange elements step by step.",
    explanation:
      "Classic O(n²) sorting algorithms build great intuition: **Bubble Sort** swaps adjacent out-of-order pairs so the largest element bubbles to the end each pass. **Selection Sort** finds the minimum and places it at the front. **Insertion Sort** inserts each card into its proper spot in the already-sorted left side (very fast on nearly sorted lists!).",
    analogy:
      "Insertion sort is exactly how you sort playing cards in your hand: pick up one new card and slide it left until it sits in sorted order.",
    syntax: `# Bubble sort pass\nfor i in range(n):\n    for j in range(0, n - i - 1):\n        if arr[j] > arr[j + 1]:\n            arr[j], arr[j + 1] = arr[j + 1], arr[j]`,
    exampleCode: `arr = [34, 12, 45, 7, 23]\nn = len(arr)\nfor i in range(n):\n    for j in range(0, n - i - 1):\n        if arr[j] > arr[j + 1]:\n            arr[j], arr[j + 1] = arr[j + 1], arr[j]\nprint("Sorted:", arr)`,
    visualType: "sort",
    lineByLine: [
      { line: "for i in range(n):", explanation: "After pass i, the largest i elements are locked at the right end." },
      { line: "if arr[j] > arr[j + 1]:", explanation: "Compares adjacent elements." },
      { line: "arr[j], arr[j + 1] = arr[j + 1], arr[j]", explanation: "Swaps in one line using tuple unpacking." },
    ],
    dryRun: [
      { step: "start", values: "[34, 12, 45, 7, 23]", output: "—" },
      { step: "pass 1", values: "[12, 34, 7, 23, 45]", output: "45 fixed" },
      { step: "pass 2", values: "[12, 7, 23, 34, 45]", output: "34 fixed" },
      { step: "done", values: "[7, 12, 23, 34, 45]", output: "Sorted: [7, 12, 23, 34, 45]" },
    ],
    predictOutput: {
      code: `arr = [5, 1, 4, 2]\nfor j in range(len(arr) - 1):\n    if arr[j] > arr[j + 1]:\n        arr[j], arr[j + 1] = arr[j + 1], arr[j]\nprint(arr)`,
      options: ["[1, 4, 2, 5]", "[1, 2, 4, 5]", "[5, 1, 4, 2]", "[1, 5, 2, 4]"],
      correctIndex: 0,
      explanation: "One pass of bubble sort pushes the maximum (5) all the way to the end.",
    },
    playgroundCode: `arr = [29, 10, 14, 37, 13]\nfor i in range(len(arr)):\n    min_idx = i\n    for j in range(i + 1, len(arr)):\n        if arr[j] < arr[min_idx]:\n            min_idx = j\n    arr[i], arr[min_idx] = arr[min_idx], arr[i]\nprint("Selection sorted:", arr)`,
    commonMistakes: [
      "Comparing `arr[j]` with `arr[j+1]` up to `n` instead of `n - i - 1` (IndexError!).",
      "Forgetting Python's built-in `sorted()` uses Timsort — O(n log n) and super fast in practice!",
    ],
    interviewQuestion: {
      q: "Which sorting algorithm does Python's built-in sort() use?",
      a: "Timsort — a hybrid stable sort combining Merge Sort and Insertion Sort, with O(n log n) worst-case and O(n) best-case on already sorted data.",
    },
    practiceSlug: "d4-p19-bubble-sort",
    summary: [
      "Bubble, Selection, Insertion are O(n²) average, O(1) extra space.",
      "Insertion sort is O(n) best-case on nearly sorted input.",
      "Open Visual Learning Lab to watch animated comparison/swap bars!",
    ],
  },
  {
    slug: "d4-complexity-patterns",
    day: 4,
    order: 12,
    title: "Time Complexity and Problem-Solving Patterns",
    topic: "Problem-Solving",
    estimatedMinutes: 20,
    objective: "Estimate Big-O complexity and apply Hash Map, Two Pointers, and Stack patterns.",
    explanation:
      "Big-O measures how runtime grows with input size `n`. Most interview problems become easy once you recognise 3 core patterns: **(1) Hash Map** (turn O(n²) search into O(n), e.g. Two Sum), **(2) Two Pointers** (palindrome, sorted pair sum), and **(3) Stack** (balanced parentheses).",
    analogy:
      "Checking who owns a missing ID card by asking everyone in pairs takes O(n²) time. Putting roll numbers in a register (Hash Map) lets you find the partner in one instant lookup — O(n) total!",
    syntax: `# Two Sum in O(n) using a dict\nseen = {}\nfor i, x in enumerate(nums):\n    if target - x in seen:\n        return (seen[target - x], i)\n    seen[x] = i`,
    exampleCode: `nums = [2, 7, 11, 15]\ntarget = 9\nseen = {}\nfor i, x in enumerate(nums):\n    need = target - x\n    if need in seen:\n        print("Pair indices:", seen[need], i)\n        break\n    seen[x] = i`,
    visualType: "dict",
    lineByLine: [
      { line: "need = target - x", explanation: "Computes the exact complement needed." },
      { line: "if need in seen:", explanation: "O(1) dictionary lookup replaces an inner loop!" },
      { line: "seen[x] = i", explanation: "Stores current number and its index for later elements." },
    ],
    dryRun: [
      { step: "1", values: "i=0, x=2, need=7 not in {} -> seen={2:0}", output: "—" },
      { step: "2", values: "i=1, x=7, need=2 FOUND!", output: "Pair indices: 0 1" },
    ],
    predictOutput: {
      code: `# Which complexity is faster for n = 1,000,000?\nprint("Choose best Big-O")`,
      options: ["O(n log n)", "O(n²)", "O(2^n)", "O(n³)"],
      correctIndex: 0,
      explanation: "O(n log n) is vastly faster than quadratic or exponential growth.",
    },
    playgroundCode: `s = "({[]})"\nstack = []\npairs = {")": "(", "}": "{", "]": "["}\nok = True\nfor ch in s:\n    if ch in "({[": stack.append(ch)\n    elif not stack or stack.pop() != pairs[ch]: ok = False; break\nprint("Balanced:", ok and not stack)`,
    commonMistakes: [
      "Writing a brute-force nested loop when a dict lookup solves it in O(n).",
      "Ignoring space complexity tradeoffs (Hash Map uses O(n) extra memory).",
    ],
    interviewQuestion: {
      q: "Order these complexities from fastest to slowest: O(n), O(1), O(n²), O(log n), O(n log n).",
      a: "O(1) < O(log n) < O(n) < O(n log n) < O(n²).",
    },
    practiceSlug: "d4-p23-two-sum",
    summary: [
      "Drop constants & lower terms in Big-O (e.g., 3n² + 5n → O(n²)).",
      "Use Hash Map to replace inner lookup loops.",
      "Use Two Pointers on sorted lists or symmetry checks.",
    ],
  },
];

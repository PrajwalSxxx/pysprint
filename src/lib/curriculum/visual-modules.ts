export interface VisualLabModule {
  id: string;
  title: string;
  category: "Fundamentals" | "Data Structures" | "Functions" | "OOP" | "Exceptions & Algorithms";
  visualHint:
    | "variables"
    | "types"
    | "operators"
    | "conditions"
    | "for-loop"
    | "while-loop"
    | "nested-loop"
    | "string"
    | "list"
    | "tuple"
    | "set"
    | "dict"
    | "function"
    | "recursion"
    | "class"
    | "inheritance"
    | "polymorphism"
    | "encapsulation"
    | "abstraction"
    | "exception"
    | "search"
    | "sort";
  description: string;
  code: string;
  stdin?: string;
}

export const VISUAL_MODULES: VisualLabModule[] = [
  { id: "variables", title: "Variables & Memory Labels", category: "Fundamentals", visualHint: "variables",
    description: "Watch how reassigning a label moves it to a new value without altering other labels.",
    code: `a = 10\nb = a\na = 25\nname = "Aarav"\nprint(a, b, name)` },
  { id: "data-types", title: "Data Types & Conversion", category: "Fundamentals", visualHint: "types",
    description: "See int, float, str, and bool values created and explicitly cast.",
    code: `raw = "42"\nn = int(raw)\nprice = 99.95\ntruncated = int(price)\nflag = bool(n)\nprint(n, truncated, flag)` },
  { id: "operators", title: "Arithmetic & Precedence", category: "Fundamentals", visualHint: "operators",
    description: "Compare true division (/), floor division (//), modulo (%), and exponent (**).",
    code: `sweets = 17\nfriends = 5\neach = sweets // friends\nleftover = sweets % friends\nexact = sweets / friends\nprint(each, leftover, exact)` },
  { id: "conditionals", title: "Conditional Branching", category: "Fundamentals", visualHint: "conditions",
    description: "Step through if / elif / else decision branches as Python evaluates conditions.",
    code: `marks = 82\nif marks >= 90:\n    grade = "A+"\nelif marks >= 75:\n    grade = "A"\nelif marks >= 60:\n    grade = "B"\nelse:\n    grade = "C"\nprint("Grade:", grade)` },
  { id: "for-loop", title: "For Loop & Factorial", category: "Fundamentals", visualHint: "for-loop",
    description: "Watch factorial multiply step by step: 1×1, 1×2, 2×3, 6×4, 24×5 = 120.",
    code: `n = 5\nfact = 1\nfor i in range(1, n + 1):\n    fact *= i\nprint("Factorial:", fact)` },
  { id: "while-loop", title: "While Loop Digit Reversal", category: "Fundamentals", visualHint: "while-loop",
    description: "Watch digits peel off with % 10 and // 10 until n becomes 0.",
    code: `n = 1234\nrev = 0\nwhile n > 0:\n    digit = n % 10\n    rev = rev * 10 + digit\n    n //= 10\nprint("Reversed:", rev)` },
  { id: "nested-loops", title: "Nested Loops Grid", category: "Fundamentals", visualHint: "nested-loop",
    description: "Outer loop advances rows while inner loop steps through columns.",
    code: `rows = 3\nfor i in range(1, rows + 1):\n    line = ""\n    for j in range(1, i + 1):\n        line += str(j) + " "\n    print(line)` },
  { id: "strings", title: "Strings, Indexing & Slicing", category: "Data Structures", visualHint: "string",
    description: "Explore character index boxes, negative indexing, and slice reversal.",
    code: `word = "PYSPRINT"\nfirst = word[0]\nlast = word[-1]\nmid = word[2:6]\nrev = word[::-1]\nprint(first, last, mid, rev)` },
  { id: "lists", title: "Lists & Mutation", category: "Data Structures", visualHint: "list",
    description: "See elements appended, updated, copied, and popped inside live memory.",
    code: `marks = [72, 85, 91]\nmarks.append(64)\nmarks[0] = 78\ncopy_marks = marks.copy()\nmarks.pop()\nprint("Marks:", marks)\nprint("Copy:", copy_marks)` },
  { id: "tuples", title: "Tuples & Unpacking", category: "Data Structures", visualHint: "tuple",
    description: "See immutable tuple positions unpacked cleanly into separate variables.",
    code: `student = ("Ananya", 92, "CSE")\nname, score, branch = student\nx, y = 10, 20\nx, y = y, x\nprint(name, score, branch, x, y)` },
  { id: "sets", title: "Sets & Set Operations", category: "Data Structures", visualHint: "set",
    description: "Watch duplicates disappear and union/intersection/difference compute live.",
    code: `day1 = {"Aarav", "Diya", "Rohan", "Diya"}\nday2 = {"Rohan", "Meera", "Diya"}\nboth = day1 & day2\nonly_d1 = day1 - day2\nprint("Both:", sorted(both))\nprint("Only D1:", sorted(only_d1))` },
  { id: "dicts", title: "Dictionary Frequency Counter", category: "Data Structures", visualHint: "dict",
    description: "Watch key-value pairs accumulate character frequencies step by step.",
    code: `word = "banana"\nfreq = {}\nfor ch in word:\n    freq[ch] = freq.get(ch, 0) + 1\nprint(freq)` },
  { id: "functions", title: "Functions & Scope", category: "Functions", visualHint: "function",
    description: "Inspect separate local and global stack frames during a function call.",
    code: `tax = 10\ndef calculate(price):\n    total = price + tax\n    return total\n\nfinal = calculate(90)\nprint("Final:", final)` },
  { id: "recursion", title: "Recursion Call Stack", category: "Functions", visualHint: "recursion",
    description: "Watch factorial frames push onto the call stack, hit base case, and unwind!",
    code: `def factorial(n):\n    if n <= 1:\n        return 1\n    sub = factorial(n - 1)\n    return n * sub\n\nans = factorial(4)\nprint("4! =", ans)` },
  { id: "classes", title: "Classes & Multiple Objects", category: "OOP", visualHint: "class",
    description: "Watch the Student blueprint create two independent objects sharing a class variable.",
    code: `class Student:\n    school = "PySprint"\n    count = 0\n    def __init__(self, name, marks):\n        self.name = name\n        self.marks = marks\n        Student.count += 1\n\ns1 = Student("Aarav", 88)\ns2 = Student("Diya", 94)\nprint(s1.name, s2.name, Student.count)` },
  { id: "objects", title: "Understanding `self`", category: "OOP", visualHint: "class",
    description: "Step through method calls and watch which object `self` points to.",
    code: `class Counter:\n    def __init__(self, start):\n        self.value = start\n    def add(self, n):\n        self.value += n\n\nc1 = Counter(10)\nc2 = Counter(50)\nc1.add(5)\nc2.add(15)\nprint(c1.value, c2.value)` },
  { id: "constructors", title: "Constructor Execution", category: "OOP", visualHint: "class",
    description: "Watch `__init__` run automatically with default and explicit arguments.",
    code: `class Product:\n    def __init__(self, name, price=100):\n        self.name = name\n        self.price = price\n\np1 = Product("Pen", 20)\np2 = Product("Notebook")\nprint(p1.name, p1.price, p2.name, p2.price)` },
  { id: "inheritance", title: "Inheritance & super()", category: "OOP", visualHint: "inheritance",
    description: "Visualize parent-child class reuse and `super().__init__` calls.",
    code: `class Person:\n    def __init__(self, name):\n        self.name = name\n\nclass Student(Person):\n    def __init__(self, name, roll):\n        super().__init__(name)\n        self.roll = roll\n\ns = Student("Kabir", 101)\nprint(s.name, s.roll)` },
  { id: "polymorphism", title: "Polymorphism & Dispatch", category: "OOP", visualHint: "polymorphism",
    description: "Call the same method name across different subclasses dynamically.",
    code: `class Dog:\n    def speak(self):\n        return "Woof"\nclass Cat:\n    def speak(self):\n        return "Meow"\n\nfor pet in [Dog(), Cat()]:\n    print(pet.speak())` },
  { id: "encapsulation", title: "Encapsulation & Validation", category: "OOP", visualHint: "encapsulation",
    description: "Watch a bank account protect balance invariants inside methods.",
    code: `class Wallet:\n    def __init__(self, bal):\n        self._bal = bal\n    def spend(self, amt):\n        if amt <= self._bal:\n            self._bal -= amt\n    def balance(self):\n        return self._bal\n\nw = Wallet(500)\nw.spend(180)\nprint("Left:", w.balance())` },
  { id: "abstraction", title: "Abstract Base Class", category: "OOP", visualHint: "abstraction",
    description: "See concrete subclasses fulfill the Shape abstract contract.",
    code: `from abc import ABC, abstractmethod\nclass Shape(ABC):\n    @abstractmethod\n    def area(self): pass\nclass Square(Shape):\n    def __init__(self, s): self.s = s\n    def area(self): return self.s * self.s\n\nsq = Square(6)\nprint("Area:", sq.area())` },
  { id: "exceptions", title: "Try / Except / Finally Flow", category: "Exceptions & Algorithms", visualHint: "exception",
    description: "Watch execution jump from risky code into `except` and then `finally`.",
    code: `for raw in ["20", "0", "abc"]:\n    try:\n        res = 100 // int(raw)\n    except ZeroDivisionError:\n        res = "ZeroErr"\n    except ValueError:\n        res = "ValErr"\n    finally:\n        print(raw, "->", res)` },
  { id: "searching", title: "Binary Search Window", category: "Exceptions & Algorithms", visualHint: "search",
    description: "Watch `lo`, `mid`, and `hi` halve the sorted array until target is found.",
    code: `arr = [5, 12, 18, 25, 33, 47, 59]\ntarget = 33\nlo, hi = 0, len(arr) - 1\nfound = -1\nwhile lo <= hi:\n    mid = (lo + hi) // 2\n    if arr[mid] == target:\n        found = mid\n        break\n    elif arr[mid] < target:\n        lo = mid + 1\n    else:\n        hi = mid - 1\nprint("Found at:", found)` },
  { id: "sorting", title: "Bubble Sort Bars", category: "Exceptions & Algorithms", visualHint: "sort",
    description: "Watch animated array bars compare, swap, and lock into sorted position!",
    code: `arr = [34, 12, 45, 7, 23]\nn = len(arr)\nfor i in range(n):\n    for j in range(0, n - i - 1):\n        if arr[j] > arr[j + 1]:\n            arr[j], arr[j + 1] = arr[j + 1], arr[j]\nprint("Sorted:", arr)` },
];

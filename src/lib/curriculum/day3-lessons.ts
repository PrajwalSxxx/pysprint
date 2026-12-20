import type { LessonItem } from "./types";

export const DAY3_LESSONS: LessonItem[] = [
  {
    slug: "d3-intro-oop",
    day: 3,
    order: 1,
    title: "Introduction to Object-Oriented Programming",
    topic: "OOP Basics",
    estimatedMinutes: 15,
    objective: "Understand why OOP exists and explain its four pillars in simple terms.",
    explanation:
      "When programs grow big, scattering variables and functions separately becomes messy. Object-Oriented Programming (OOP) groups **data (attributes)** and **behaviour (methods)** together into objects modelled after real-world things. Its four pillars are **Encapsulation**, **Abstraction**, **Inheritance**, and **Polymorphism**.",
    analogy:
      "A real-life car bundles data (colour, speed, fuel) with actions (start, brake, accelerate). You don't carry the engine in one bag and the steering wheel in another!",
    syntax: `# Procedural: separate name, marks, functions\n# OOP: Student object owns its own data + methods\nclass Student:\n    pass`,
    exampleCode: `class Student:\n    def __init__(self, name, marks):\n        self.name = name\n        self.marks = marks\n    def passed(self):\n        return self.marks >= 40\n\ns1 = Student("Neha", 84)\nprint(s1.name, "passed?", s1.passed())`,
    visualType: "class",
    lineByLine: [
      { line: "class Student:", explanation: "Defines the blueprint for all Student objects." },
      { line: "def __init__(self, name, marks):", explanation: "Stores each student's data inside the object." },
      { line: "def passed(self):", explanation: "Defines behaviour attached to every Student object." },
      { line: 's1 = Student("Neha", 84)', explanation: "Creates a concrete object instance s1 from the blueprint." },
    ],
    dryRun: [
      { step: "1", values: "class Student created", output: "—" },
      { step: "2", values: 's1={name:"Neha", marks:84}', output: "Neha passed? True" },
    ],
    predictOutput: {
      code: `class Box:\n    def __init__(self, v):\n        self.v = v\na = Box(5)\nb = Box(9)\nprint(a.v + b.v)`,
      options: ["14", "18", "10", "Error"],
      correctIndex: 0,
      explanation: "a and b are separate objects with independent v attributes (5 and 9).",
    },
    playgroundCode: `class BankAccount:\n    def __init__(self, owner, balance):\n        self.owner = owner\n        self.balance = balance\n    def deposit(self, amt):\n        self.balance += amt\n\nacc = BankAccount("Siddharth", 1000)\nacc.deposit(500)\nprint(acc.owner, acc.balance)`,
    commonMistakes: [
      "Thinking OOP replaces functions — methods inside classes are functions!",
      "Using classes unnecessarily for tiny 3-line scripts.",
    ],
    interviewQuestion: {
      q: "Name the four pillars of OOP with one-line examples.",
      a: "Encapsulation (bundling & protecting data), Abstraction (hiding internal complexity), Inheritance (reusing parent class code), Polymorphism (same method name behaving differently across types).",
    },
    practiceSlug: "d3-p01-student-class",
    summary: [
      "OOP models real entities with attributes (data) and methods (actions).",
      "Four pillars: Encapsulation, Abstraction, Inheritance, Polymorphism.",
    ],
  },
  {
    slug: "d3-classes-objects",
    day: 3,
    order: 2,
    title: "Classes and Objects",
    topic: "Classes & Objects",
    estimatedMinutes: 16,
    objective: "Create class blueprints and instantiate multiple independent objects.",
    explanation:
      "A **class** is a blueprint — it takes almost no memory for data until you create **objects (instances)** from it. Every object created from the same class has its own independent copy of instance attributes, so changing `car1.speed` does not touch `car2.speed`.",
    analogy:
      "A house blueprint drawn by an architect is a **class**. The actual houses built in your colony from that blueprint are **objects** — painting one house blue does not change the colour of your neighbour's house.",
    syntax: `class Car:\n    def __init__(self, brand):\n        self.brand = brand\n\nc1 = Car("Tata")\nc2 = Car("Mahindra")`,
    exampleCode: `class Car:\n    def __init__(self, brand, speed=0):\n        self.brand = brand\n        self.speed = speed\n    def accelerate(self, delta):\n        self.speed += delta\n\nc1 = Car("Tata")\nc2 = Car("Hyundai")\nc1.accelerate(40)\nprint(c1.brand, c1.speed)\nprint(c2.brand, c2.speed)`,
    visualType: "class",
    lineByLine: [
      { line: 'c1 = Car("Tata")', explanation: "Creates first object instance at its own memory address." },
      { line: 'c2 = Car("Hyundai")', explanation: "Creates second completely independent object." },
      { line: "c1.accelerate(40)", explanation: "Only changes c1.speed; c2.speed remains 0." },
    ],
    dryRun: [
      { step: "1", values: "c1={brand:'Tata', speed:40}", output: "Tata 40" },
      { step: "2", values: "c2={brand:'Hyundai', speed:0}", output: "Hyundai 0" },
    ],
    predictOutput: {
      code: `class Counter:\n    def __init__(self):\n        self.c = 0\n    def inc(self):\n        self.c += 1\na = Counter()\nb = Counter()\na.inc(); a.inc(); b.inc()\nprint(a.c, b.c)`,
      options: ["2 1", "3 3", "2 2", "1 1"],
      correctIndex: 0,
      explanation: "a and b maintain separate instance attributes c.",
    },
    playgroundCode: `class Book:\n    def __init__(self, title, author):\n        self.title = title\n        self.author = author\n\nb1 = Book("Wings of Fire", "A.P.J. Abdul Kalam")\nprint(b1.title, "by", b1.author)`,
    commonMistakes: [
      "Naming classes in lowercase instead of PascalCase (e.g., `Student`, not `student`).",
      "Forgetting parentheses when instantiating: `Car` instead of `Car()`.",
    ],
    interviewQuestion: {
      q: "What is the relationship between a class and an object?",
      a: "A class is a logical blueprint defining structure and behaviour. An object is a runtime instance allocated in memory based on that blueprint.",
    },
    practiceSlug: "d3-p05-book-class",
    summary: [
      "Class = blueprint; Object = concrete instance.",
      "Each object has its own independent memory for instance attributes.",
      "Use PascalCase for class names.",
    ],
  },
  {
    slug: "d3-attributes-methods-self",
    day: 3,
    order: 3,
    title: "Attributes, Methods and self",
    topic: "Classes & Objects",
    estimatedMinutes: 17,
    objective: "Understand what `self` refers to inside every instance method.",
    explanation:
      "Inside a class, `self` always refers to **the specific object on which the method was called**. When you write `s1.greet()`, Python secretly converts it into `Student.greet(s1)` — passing `s1` automatically as the first argument `self`!",
    analogy:
      "When two students sit in class and the teacher says 'write **your** name', the word *your* points to whichever student is currently holding the pen. In Python, `self` is that word *your*.",
    syntax: `class Student:\n    def set_name(self, name):\n        self.name = name\n    def greet(self):\n        return f"Hi, I am {self.name}"`,
    exampleCode: `class Student:\n    def __init__(self, name):\n        self.name = name\n    def greet(self):\n        return f"Hello, I am {self.name}"\n\ns1 = Student("Kiran")\ns2 = Student("Meera")\nprint(s1.greet())\nprint(s2.greet())`,
    visualType: "class",
    lineByLine: [
      { line: "s1.greet()", explanation: "Python passes s1 as `self`, so self.name is 'Kiran'." },
      { line: "s2.greet()", explanation: "Python passes s2 as `self`, so self.name is 'Meera'." },
    ],
    dryRun: [
      { step: "1", values: "self → s1", output: "Hello, I am Kiran" },
      { step: "2", values: "self → s2", output: "Hello, I am Meera" },
    ],
    predictOutput: {
      code: `class Dog:\n    def __init__(self, name):\n        self.name = name\n    def bark(self):\n        return self.name + " barks"\nd = Dog("Bruno")\nprint(Dog.bark(d))`,
      options: ["Bruno barks", "TypeError", "None", "Dog barks"],
      correctIndex: 0,
      explanation: "d.bark() is syntactic sugar for Dog.bark(d) — both pass d as self!",
    },
    playgroundCode: `class Rectangle:\n    def __init__(self, w, h):\n        self.w = w\n        self.h = h\n    def area(self):\n        return self.w * self.h\n\nr = Rectangle(5, 8)\nprint("Area:", r.area())`,
    commonMistakes: [
      "Forgetting `self` as the first parameter of an instance method (TypeError: takes 0 positional arguments).",
      "Writing `name` instead of `self.name` inside a method.",
    ],
    interviewQuestion: {
      q: "Is `self` a reserved keyword in Python?",
      a: "No, `self` is a strong naming convention. You could technically rename it, though every Python developer uses `self` for readability.",
    },
    practiceSlug: "d3-p03-rectangle-class",
    summary: [
      "`self` points to the current object instance.",
      "`obj.method(x)` is equivalent to `Class.method(obj, x)`.",
      "Always prefix instance attributes with `self.`.",
    ],
  },
  {
    slug: "d3-constructors-init",
    day: 3,
    order: 4,
    title: "Constructors and __init__",
    topic: "Constructors",
    estimatedMinutes: 16,
    objective: "Initialize objects cleanly and validate initial state using __init__.",
    explanation:
      "`__init__` is a special (dunder) method that Python calls **automatically** the moment a new object is created. Use it to assign mandatory starting values so objects are never born half-empty or invalid.",
    analogy:
      "When you open a new bank account, the onboarding form (`__init__`) automatically records your name, KYC, and initial deposit before you can withdraw or transfer money.",
    syntax: `class Circle:\n    def __init__(self, radius):\n        self.radius = radius`,
    exampleCode: `class Employee:\n    def __init__(self, name, salary=30000):\n        self.name = name\n        self.salary = salary\n        print(f"Created employee: {self.name}")\n\ne1 = Employee("Rohan", 55000)\ne2 = Employee("Tina")\nprint(e1.salary, e2.salary)`,
    visualType: "class",
    lineByLine: [
      { line: "def __init__(self, name, salary=30000):", explanation: "Runs automatically on instantiation; salary defaults to 30000." },
      { line: 'e1 = Employee("Rohan", 55000)', explanation: "Passes custom salary 55000." },
      { line: 'e2 = Employee("Tina")', explanation: "Uses default salary 30000." },
    ],
    dryRun: [
      { step: "1", values: "e1={name:'Rohan', salary:55000}", output: "Created employee: Rohan" },
      { step: "2", values: "e2={name:'Tina', salary:30000}", output: "Created employee: Tina" },
      { step: "3", values: "—", output: "55000 30000" },
    ],
    predictOutput: {
      code: `class A:\n    def __init__(self, x=2):\n        self.x = x * 3\nprint(A().x, A(5).x)`,
      options: ["6 15", "2 5", "None None", "Error"],
      correctIndex: 0,
      explanation: "A() uses default x=2 → 6; A(5) computes 5*3 → 15.",
    },
    playgroundCode: `class Product:\n    def __init__(self, name, price, qty=1):\n        self.name = name\n        self.price = price\n        self.qty = qty\n    def total(self):\n        return self.price * self.qty\n\np = Product("Keyboard", 1200, 2)\nprint(p.name, p.total())`,
    commonMistakes: [
      "Writing single underscores `_init_` instead of double underscores `__init__`.",
      "Returning a value from `__init__` (must return None).",
    ],
    interviewQuestion: {
      q: "What is the difference between __new__ and __init__?",
      a: "`__new__` actually creates and returns the new blank object instance. `__init__` then initializes its attributes.",
    },
    practiceSlug: "d3-p02-employee-class",
    summary: [
      "`__init__` runs automatically when creating an object.",
      "Use default arguments in `__init__` for optional attributes.",
      "Double underscores before and after: `__init__`.",
    ],
  },
  {
    slug: "d3-class-instance-variables",
    day: 3,
    order: 5,
    title: "Class Variables vs Instance Variables",
    topic: "OOP Memory",
    estimatedMinutes: 17,
    objective: "Distinguish shared class-level data from per-object instance data.",
    explanation:
      "**Class variables** are defined directly inside the class body and shared by ALL objects of that class (like `college = 'NIT'`). **Instance variables** are defined on `self` inside `__init__` and belong uniquely to each object (like `self.name`).",
    analogy:
      "Every student in your batch shares the same college name and principal (class variables), while each student has their own roll number and CGPA (instance variables).",
    syntax: `class Student:\n    college = "PySprint Univ"  # class variable\n    count = 0\n    def __init__(self, name):\n        self.name = name       # instance variable\n        Student.count += 1`,
    exampleCode: `class Student:\n    school = "IIT Demo"\n    count = 0\n    def __init__(self, name):\n        self.name = name\n        Student.count += 1\n\ns1 = Student("Arjun")\ns2 = Student("Sneha")\nprint("Total:", Student.count, "School:", s1.school, s2.school)`,
    visualType: "class",
    lineByLine: [
      { line: "Student.count += 1", explanation: "Increments the single shared counter on the class." },
      { line: "s1.school, s2.school", explanation: "Both look up the shared class attribute 'IIT Demo'." },
    ],
    dryRun: [
      { step: "1", values: "s1 created, Student.count=1", output: "—" },
      { step: "2", values: "s2 created, Student.count=2", output: "Total: 2 School: IIT Demo IIT Demo" },
    ],
    predictOutput: {
      code: `class Item:\n    tax = 10\na = Item()\nb = Item()\na.tax = 20\nprint(a.tax, b.tax, Item.tax)`,
      options: ["20 10 10", "20 20 20", "10 10 10", "20 20 10"],
      correctIndex: 0,
      explanation: "Assigning `a.tax = 20` creates a new INSTANCE attribute shadowing the class attribute on a only!",
    },
    playgroundCode: `class Counter:\n    total = 0\n    def __init__(self):\n        Counter.total += 1\n\nfor _ in range(4):\n    Counter()\nprint("Objects created:", Counter.total)`,
    commonMistakes: [
      "Writing `self.count += 1` instead of `ClassName.count += 1` — that creates a personal instance copy!",
      "Using a mutable list as a class variable when each object needs its own list.",
    ],
    interviewQuestion: {
      q: "How does Python resolve `obj.attr`?",
      a: "It checks the object's own `__dict__` first (instance attributes). If missing, it checks the class's `__dict__`, then parent classes following MRO.",
    },
    practiceSlug: "d3-p09-object-counter",
    summary: [
      "Class variables are shared across all instances.",
      "Always mutate shared counters via `ClassName.var`.",
      "Instance variables live on `self` and stay private to each object.",
    ],
  },
  {
    slug: "d3-instance-class-static-methods",
    day: 3,
    order: 6,
    title: "Instance, Class and Static Methods",
    topic: "Methods",
    estimatedMinutes: 18,
    objective: "Choose properly between normal methods, @classmethod, and @staticmethod.",
    explanation:
      "Normal **instance methods** receive `self` and work with one object. **@classmethod** receives `cls` (the class itself) — ideal for alternative constructors like `from_string()`. **@staticmethod** receives neither — it's just a clean utility/validation function placed inside the class namespace.",
    analogy:
      "Inside a college department: an instance method asks *one student* for their marks. A class method asks the *class as a whole* to enrol a student from a CSV row. A static method is a calculator sitting on the teacher's desk — handy, but needs no student data.",
    syntax: `@classmethod\ndef from_string(cls, text):\n    name, age = text.split(",")\n    return cls(name, int(age))\n\n@staticmethod\ndef is_valid_age(age):\n    return 0 < age < 120`,
    exampleCode: `class Student:\n    def __init__(self, name, marks):\n        self.name = name\n        self.marks = marks\n    @classmethod\n    def from_csv(cls, row):\n        name, m = row.split(",")\n        return cls(name, int(m))\n    @staticmethod\n    def is_pass(marks):\n        return marks >= 40\n\ns = Student.from_csv("Pooja,88")\nprint(s.name, Student.is_pass(s.marks))`,
    visualType: "class",
    lineByLine: [
      { line: "@classmethod def from_csv(cls, row):", explanation: "Alternative constructor returning `cls(...)`." },
      { line: "@staticmethod def is_pass(marks):", explanation: "Utility check needing neither self nor cls." },
    ],
    dryRun: [
      { step: "1", values: "s={name:'Pooja', marks:88}", output: "Pooja True" },
    ],
    predictOutput: {
      code: `class Math:\n    @staticmethod\n    def double(x):\n        return x * 2\nprint(Math.double(7))`,
      options: ["14", "TypeError", "None", "7"],
      correctIndex: 0,
      explanation: "Static methods do not receive self or cls and can be called directly on the class.",
    },
    playgroundCode: `class Temperature:\n    def __init__(self, c):\n        self.c = c\n    @classmethod\n    def from_f(cls, f):\n        return cls(round((f - 32) * 5 / 9, 1))\n\nt = Temperature.from_f(98.6)\nprint("Celsius:", t.c)`,
    commonMistakes: [
      "Forgetting `cls` as the first parameter of a `@classmethod`.",
      "Passing `self` to a `@staticmethod`.",
    ],
    interviewQuestion: {
      q: "When should you use @classmethod instead of @staticmethod?",
      a: "Use @classmethod when the method needs access to the class (`cls`), especially for factory/alternative constructors that still work nicely with subclasses.",
    },
    practiceSlug: "d3-p12-classmethod-constructor",
    summary: [
      "Instance method → `self` (needs object data).",
      "`@classmethod` → `cls` (alternative constructors, class state).",
      "`@staticmethod` → neither (pure helper/validator).",
    ],
  },
  {
    slug: "d3-single-multilevel-inheritance",
    day: 3,
    order: 7,
    title: "Single and Multilevel Inheritance",
    topic: "Inheritance",
    estimatedMinutes: 18,
    objective: "Reuse parent class attributes and methods across single and multilevel hierarchies.",
    explanation:
      "Inheritance lets a **child (subclass)** inherit attributes and methods from a **parent (superclass)** using `class Child(Parent):`. In **single inheritance**, one child inherits from one parent (`Dog -> Animal`). In **multilevel inheritance**, a chain forms (`Manager -> Employee -> Person`).",
    analogy:
      "Think of a family tree: a child inherits traits from a parent, and a grandchild inherits from both the parent and grandparent without having to redefine everything from scratch.",
    syntax: `class Animal:\n    def speak(self):\n        return "sound"\n\nclass Dog(Animal):\n    def bark(self):\n        return "woof"`,
    exampleCode: `class Person:\n    def __init__(self, name):\n        self.name = name\n\nclass Student(Person):\n    def __init__(self, name, roll):\n        super().__init__(name)\n        self.roll = roll\n\ns = Student("Vikram", 101)\nprint(s.name, s.roll)`,
    visualType: "inheritance",
    lineByLine: [
      { line: "class Student(Person):", explanation: "Student inherits from Person." },
      { line: "super().__init__(name)", explanation: "Reuses Person's constructor to set self.name." },
      { line: "self.roll = roll", explanation: "Adds Student-specific attribute." },
    ],
    dryRun: [
      { step: "1", values: "s={name:'Vikram', roll:101}", output: "Vikram 101" },
    ],
    predictOutput: {
      code: `class A:\n    def hi(self): return "A"\nclass B(A):\n    pass\nclass C(B):\n    pass\nprint(C().hi())`,
      options: ["A", "B", "Error", "None"],
      correctIndex: 0,
      explanation: "C inherits hi() from A through B (multilevel inheritance).",
    },
    playgroundCode: `class Vehicle:\n    def start(self): return "Engine started"\nclass Car(Vehicle):\n    def drive(self): return "Driving"\nclass EV(Car):\n    def charge(self): return "Charging"\ne = EV()\nprint(e.start(), "|", e.drive(), "|", e.charge())`,
    commonMistakes: [
      "Overriding `__init__` in a child without calling `super().__init__(...)` — parent attributes never get created!",
      "Using inheritance when composition ('has-a') makes more sense than 'is-a'.",
    ],
    interviewQuestion: {
      q: "What is the difference between 'is-a' and 'has-a' relationships?",
      a: "Inheritance represents 'is-a' (a Student is a Person). Composition represents 'has-a' (a Library has Books).",
    },
    practiceSlug: "d3-p13-person-student-inheritance",
    summary: [
      "Child inherits all public attributes and methods of parent.",
      "Single: A → B. Multilevel: A → B → C.",
      "Check type relationships with `isinstance(obj, Class)`.",
    ],
  },
  {
    slug: "d3-multiple-hierarchical-hybrid",
    day: 3,
    order: 8,
    title: "Multiple, Hierarchical and Hybrid Inheritance",
    topic: "Inheritance",
    estimatedMinutes: 18,
    objective: "Model multiple parents, shared parent hierarchies, and diamond hybrid structures.",
    explanation:
      "Python supports **multiple inheritance** (`class C(A, B):`), **hierarchical inheritance** (multiple children sharing one parent, like `Circle` and `Square` both inheriting `Shape`), and **hybrid inheritance** (combining forms, like the diamond pattern).",
    analogy:
      "A smart watch inherits from both a `Watch` (shows time) and a `FitnessTracker` (counts steps) — that's multiple inheritance!",
    syntax: `class Camera:\n    def shoot(self): return "Photo"\nclass Phone:\n    def call(self): return "Calling"\nclass Smartphone(Camera, Phone):\n    pass`,
    exampleCode: `class Flyer:\n    def move(self): return "Flying"\nclass Swimmer:\n    def move(self): return "Swimming"\nclass Duck(Flyer, Swimmer):\n    pass\n\nd = Duck()\nprint(d.move())\nprint([c.__name__ for c in Duck.__mro__])`,
    visualType: "inheritance",
    lineByLine: [
      { line: "class Duck(Flyer, Swimmer):", explanation: "Lists Flyer first, so Flyer wins if both define move()." },
      { line: "Duck.__mro__", explanation: "Shows exact search order Python follows." },
    ],
    dryRun: [
      { step: "1", values: "MRO: Duck → Flyer → Swimmer → object", output: "Flying" },
    ],
    predictOutput: {
      code: `class A:\n    def f(self): return "A"\nclass B:\n    def f(self): return "B"\nclass C(B, A):\n    pass\nprint(C().f())`,
      options: ["A", "B", "AB", "TypeError"],
      correctIndex: 1,
      explanation: "B is listed before A in C(B, A), so Python finds B.f first.",
    },
    playgroundCode: `class Base:\n    def show(self): return "Base"\nclass Left(Base):\n    pass\nclass Right(Base):\n    def show(self): return "Right"\nclass Child(Left, Right):\n    pass\nprint(Child().show())`,
    commonMistakes: [
      "Assuming left-to-right naive depth-first search in diamond inheritance — Python uses C3 linearization!",
      "Creating overly deep inheritance trees that are hard to debug.",
    ],
    interviewQuestion: {
      q: "Why does Python allow multiple inheritance while Java does not for classes?",
      a: "Python resolves the diamond ambiguity cleanly using C3 linearization to compute a single deterministic Method Resolution Order (MRO).",
    },
    practiceSlug: "d3-p16-multiple-inheritance",
    summary: [
      "Hierarchical: 1 parent, many children.",
      "Multiple: many parents, 1 child.",
      "Inspect search order anytime with `ClassName.mro()`.",
    ],
  },
  {
    slug: "d3-super-mro",
    day: 3,
    order: 9,
    title: "super() and Method Resolution Order (MRO)",
    topic: "Inheritance",
    estimatedMinutes: 17,
    objective: "Use super() safely to extend parent behaviour in both single and multiple inheritance.",
    explanation:
      "`super()` does NOT strictly mean 'my direct parent' — it means **the next class in the MRO chain**. That guarantees in diamond inheritance every base class's `__init__` runs **exactly once** instead of twice!",
    analogy:
      "Think of a relay race where MRO is the printed runner order sheet. Calling `super()` hands the baton to the very next runner on the sheet, never accidentally running someone twice.",
    syntax: `class Manager(Employee):\n    def __init__(self, name, salary, team):\n        super().__init__(name, salary)\n        self.team = team`,
    exampleCode: `class A:\n    def who(self): return ["A"]\nclass B(A):\n    def who(self): return ["B"] + super().who()\nclass C(A):\n    def who(self): return ["C"] + super().who()\nclass D(B, C):\n    def who(self): return ["D"] + super().who()\n\nprint(D().who())`,
    visualType: "inheritance",
    lineByLine: [
      { line: "D → B → C → A → object", explanation: "C3 linearization places C before A so A only runs once." },
      { line: "D().who()", explanation: "Collects ['D', 'B', 'C', 'A'] cleanly." },
    ],
    dryRun: [
      { step: "1", values: "D calls B calls C calls A", output: "['D', 'B', 'C', 'A']" },
    ],
    predictOutput: {
      code: `class P:\n    def __init__(self): self.v = 10\nclass C(P):\n    def __init__(self):\n        super().__init__()\n        self.v += 5\nprint(C().v)`,
      options: ["15", "10", "5", "AttributeError"],
      correctIndex: 0,
      explanation: "super().__init__() sets v=10, then child adds 5 → 15.",
    },
    playgroundCode: `class A:\n    pass\nclass B(A): pass\nclass C(A): pass\nclass D(B, C): pass\nprint([cls.__name__ for cls in D.mro()])`,
    commonMistakes: [
      "Hardcoding `Parent.__init__(self)` in diamond inheritance (runs grandparent twice!).",
      "Forgetting parentheses in `super()`.",
    ],
    interviewQuestion: {
      q: "What algorithm does Python use to compute MRO?",
      a: "C3 Linearization, ensuring children appear before parents and preserving the left-to-right order listed in class definitions.",
    },
    practiceSlug: "d3-p19-employee-manager-super",
    summary: [
      "`super()` follows the MRO chain.",
      "Always prefer `super()` over hardcoding parent class names.",
      "Inspect MRO with `Class.mro()` or `Class.__mro__`.",
    ],
  },
  {
    slug: "d3-polymorphism-overloading",
    day: 3,
    order: 10,
    title: "Polymorphism, Overriding and Operator Overloading",
    topic: "Polymorphism",
    estimatedMinutes: 19,
    objective: "Write flexible interfaces using method overriding, duck typing, and dunder methods like __add__ and __str__.",
    explanation:
      "**Polymorphism** means 'many forms': the same method name or operator behaves differently depending on the object. Python supports **method overriding** (child redefines parent method), **duck typing** ('if it walks and quacks like a duck, call `.area()` on it'), and **operator overloading** using dunder methods like `__add__` and `__str__`.",
    analogy:
      "The `+` button adds numbers (`2 + 3 = 5`), joins strings (`'a' + 'b' = 'ab'`), and merges lists (`[1] + [2] = [1, 2]`). One symbol, many forms!",
    syntax: `class Vector:\n    def __init__(self, x, y):\n        self.x, self.y = x, y\n    def __add__(self, other):\n        return Vector(self.x + other.x, self.y + other.y)\n    def __str__(self):\n        return f"({self.x}, {self.y})"`,
    exampleCode: `class Vector:\n    def __init__(self, x, y):\n        self.x, self.y = x, y\n    def __add__(self, other):\n        return Vector(self.x + other.x, self.y + other.y)\n    def __str__(self):\n        return f"({self.x}, {self.y})"\n\nv1 = Vector(2, 3)\nv2 = Vector(4, 1)\nprint(v1 + v2)`,
    visualType: "polymorphism",
    lineByLine: [
      { line: "def __add__(self, other):", explanation: "Teaches Python what `v1 + v2` should do." },
      { line: "def __str__(self):", explanation: "Controls human-readable text when calling print(v)." },
    ],
    dryRun: [
      { step: "1", values: "v1=(2,3), v2=(4,1)", output: "(6, 4)" },
    ],
    predictOutput: {
      code: `class Dog:\n    def speak(self): return "Bark"\nclass Cat:\n    def speak(self): return "Meow"\nprint([a.speak() for a in (Dog(), Cat())])`,
      options: ["['Bark', 'Meow']", "Error", "['Dog', 'Cat']", "['Bark', 'Bark']"],
      correctIndex: 0,
      explanation: "Duck typing: both objects have speak(), so Python calls each class's version.",
    },
    playgroundCode: `class Book:\n    def __init__(self, pages): self.pages = pages\n    def __len__(self): return self.pages\nprint(len(Book(240)))`,
    commonMistakes: [
      "Expecting C++/Java-style multiple method definitions with the same name — in Python the last one overwrites earlier ones; use default args instead.",
      "Returning a string instead of a new object inside `__add__`.",
    ],
    interviewQuestion: {
      q: "What is duck typing in Python?",
      a: "Python focuses on whether an object supports the required methods/attributes rather than its explicit class type: 'If it quacks like a duck, treat it like a duck.'",
    },
    practiceSlug: "d3-p22-operator-overloading",
    summary: [
      "Method overriding lets children customize parent behaviour.",
      "Dunder methods (`__add__`, `__str__`, `__eq__`, `__len__`) overload built-in operators.",
      "Use default args or `*args` instead of traditional method overloading.",
    ],
  },
  {
    slug: "d3-encapsulation-properties",
    day: 3,
    order: 11,
    title: "Encapsulation and @property",
    topic: "Encapsulation",
    estimatedMinutes: 18,
    objective: "Protect internal object state with _protected / __private conventions and @property validation.",
    explanation:
      "Encapsulation keeps internal data safe from invalid updates (like negative bank balances or marks > 100). Python uses `_name` for protected convention and `__name` for name-mangling. The Pythonic way to validate reads/writes cleanly is the `@property` decorator!",
    analogy:
      "An ATM doesn't let you reach into the cash vault directly — it gives you a validated interface (withdraw button) that checks your balance and PIN first.",
    syntax: `class Student:\n    def __init__(self, marks):\n        self.marks = marks\n    @property\n    def marks(self):\n        return self._marks\n    @marks.setter\n    def marks(self, val):\n        if not 0 <= val <= 100:\n            raise ValueError("Invalid marks")\n        self._marks = val`,
    exampleCode: `class Account:\n    def __init__(self, balance):\n        self.__balance = balance\n    @property\n    def balance(self):\n        return self.__balance\n    def withdraw(self, amt):\n        if 0 < amt <= self.__balance:\n            self.__balance -= amt\n\na = Account(1000)\na.withdraw(350)\nprint("Balance:", a.balance)`,
    visualType: "encapsulation",
    lineByLine: [
      { line: "self.__balance = balance", explanation: "Name-mangled to `_Account__balance` to prevent accidental overwrites." },
      { line: "@property def balance(self):", explanation: "Lets callers read `a.balance` like a normal attribute (read-only)." },
    ],
    dryRun: [
      { step: "1", values: "balance=1000 → 650", output: "Balance: 650" },
    ],
    predictOutput: {
      code: `class Box:\n    def __init__(self, x):\n        self._x = x\n    @property\n    def x(self): return self._x * 2\nprint(Box(5).x)`,
      options: ["10", "5", "Error", "None"],
      correctIndex: 0,
      explanation: "Accessing .x invokes the @property getter automatically and returns 10.",
    },
    playgroundCode: `class Temp:\n    def __init__(self, c): self._c = c\n    @property\n    def f(self): return self._c * 9/5 + 32\nt = Temp(25)\nprint("Fahrenheit:", t.f)`,
    commonMistakes: [
      "Writing `self.marks = val` inside the `@marks.setter` (causes infinite recursion!). Store into `self._marks`.",
      "Thinking `__private` is cryptographically private — it's name mangling (`_Class__attr`).",
    ],
    interviewQuestion: {
      q: "Why does Python prefer @property over Java-style getX()/setX()?",
      a: "You can start with simple attributes and later add validation via @property without breaking existing caller code that reads `obj.marks`.",
    },
    practiceSlug: "d3-p26-property-decorators",
    summary: [
      "`_attr` = protected by convention; `__attr` = name-mangled.",
      "`@property` exposes controlled read/write access cleanly.",
      "Inside a setter, write to `self._attr`, not `self.attr`.",
    ],
  },
  {
    slug: "d3-abstraction-abc",
    day: 3,
    order: 12,
    title: "Abstraction and Abstract Base Classes",
    topic: "Abstraction",
    estimatedMinutes: 17,
    objective: "Enforce consistent method contracts across subclasses using Python's abc module.",
    explanation:
      "Abstraction hides implementation details and shows only the essential interface. Using `ABC` and `@abstractmethod` from the built-in `abc` module, you can define a contract class (like `Shape` requiring `area()`). Python refuses to instantiate any subclass that forgets to implement the abstract method!",
    analogy:
      "A universal payment interface promises `pay(amount)`. Whether the customer picks UPI, Card, or NetBanking under the hood, every payment class MUST implement `pay(amount)`.",
    syntax: `from abc import ABC, abstractmethod\nclass Shape(ABC):\n    @abstractmethod\n    def area(self): pass`,
    exampleCode: `from abc import ABC, abstractmethod\n\nclass Shape(ABC):\n    @abstractmethod\n    def area(self):\n        pass\n\nclass Square(Shape):\n    def __init__(self, side): self.side = side\n    def area(self): return self.side ** 2\n\ns = Square(6)\nprint("Area:", s.area())`,
    visualType: "abstraction",
    lineByLine: [
      { line: "class Shape(ABC):", explanation: "Marks Shape as an abstract contract class." },
      { line: "@abstractmethod def area(self):", explanation: "Every concrete subclass MUST implement area()." },
      { line: "class Square(Shape):", explanation: "Provides concrete implementation so Square(6) succeeds." },
    ],
    dryRun: [
      { step: "1", values: "s=Square(6)", output: "Area: 36" },
    ],
    predictOutput: {
      code: `from abc import ABC, abstractmethod\nclass Animal(ABC):\n    @abstractmethod\n    def sound(self): pass\ntry:\n    a = Animal()\nexcept TypeError:\n    print("Cannot instantiate ABC")`,
      options: ["Cannot instantiate ABC", "None", "SyntaxError", "No output"],
      correctIndex: 0,
      explanation: "Abstract classes with unimplemented abstract methods cannot be instantiated directly.",
    },
    playgroundCode: `from abc import ABC, abstractmethod\nclass Payment(ABC):\n    @abstractmethod\n    def pay(self, amt): pass\nclass UPI(Payment):\n    def pay(self, amt): return f"Paid ₹{amt} via UPI"\nprint(UPI().pay(499))`,
    commonMistakes: [
      "Forgetting to inherit from `ABC` — `@abstractmethod` won't be enforced without it!",
      "Trying to instantiate the abstract base class directly.",
    ],
    interviewQuestion: {
      q: "What is the difference between Encapsulation and Abstraction?",
      a: "Encapsulation hides *data* inside a class and protects it with access rules. Abstraction hides *implementation complexity* behind a clean contract/interface.",
    },
    practiceSlug: "d3-p27-abstract-shape",
    summary: [
      "Inherit from `ABC` and mark required methods with `@abstractmethod`.",
      "Abstract classes enforce contracts at instantiation time.",
      "Great for plugin architectures and polymorphic systems.",
    ],
  },
];

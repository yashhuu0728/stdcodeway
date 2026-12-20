export const PYTHON_TRACK = {
  id: 'python',
  name: 'Python',
  shortCode: 'Py',
  tagline: 'Readable, playful syntax for AI, automation, and logic.',
  description:
    'Start with clean print statements and loops, then level up to OOP, dictionaries, comprehensions, exceptions, decorators, and generators.',
  level: 'Beginner → Advanced',
  duration: '10 hrs',
  accent: 'emerald',
  badgeBg: 'bg-emerald-600 text-white',
  softBg: 'bg-emerald-500/10 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300',
  ringColor: 'group-hover:border-emerald-500/50',
  barColor: 'bg-emerald-500',
  iconBg: 'from-emerald-500 to-teal-600',
  lessons: [
    // BEGINNER
    {
      id: 'py-1',
      level: 'Beginner',
      title: 'Print & Clean Syntax',
      duration: '8 min',
      summary: 'Say hello in one crisp line — no semicolons or boilerplate required.',
      concept:
        'Python prioritizes readability so your code reads almost like English. Call print() to display text or math expressions, and use indentation (4 spaces) instead of curly braces to group related statements.',
      keyTerms: [
        { term: 'print()', definition: 'Built-in function that writes values to the console.' },
        { term: 'Indentation', definition: 'Leading spaces that define which lines belong inside a code block.' },
        { term: 'Comment', definition: 'Text starting with # that Python ignores when running.' },
      ],
      code: `# Print text and math directly — no semicolons needed
print("Hello from Python!")
print("2 + 3 =", 2 + 3)
print("Coding feels like magic!")`,
      tip: 'You can pass multiple items to print() separated by commas.',
      quiz: [
        {
          question: 'How does Python group lines inside a loop or function?',
          options: ['Curly braces {}', 'Indentation', 'Semicolons ;', 'Parentheses ()'],
          answer: 1,
          explanation: 'Python uses consistent indentation (typically 4 spaces) to define blocks.',
        },
        {
          question: 'What does print("2 + 3 =", 2 + 3) display?',
          options: ['2 + 3 = 2 + 3', '2 + 3 = 5', '5', 'Error'],
          answer: 1,
          explanation: 'Text in quotes prints literally, while 2 + 3 evaluates to 5.',
        },
      ],
    },
    {
      id: 'py-2',
      level: 'Beginner',
      title: 'Variables & f-Strings',
      duration: '10 min',
      summary: 'Create variables on the fly and embed them cleanly in messages.',
      concept:
        'Python is dynamically typed — it infers each variable’s type automatically when you assign a value. Prefix a string with f to insert variables and expressions directly inside curly braces {}.',
      keyTerms: [
        { term: 'Dynamic Typing', definition: 'Types are inferred from values automatically without declaring them.' },
        { term: 'f-String', definition: 'Formatted string literal prefixed with f for inline {variables}.' },
        { term: 'snake_case', definition: 'Python naming style using lowercase words joined by underscores.' },
      ],
      code: `# Python infers str and int automatically
player = "Maya"
score = 420
rank = "Coder"

# Embed variables directly using an f-string
print(f"{player} earned {score} pts ({rank})")
print("Double score:", score * 2)`,
      tip: 'Use snake_case (like high_score) for variable names in Python.',
      quiz: [
        {
          question: 'Which letter goes before the quote to create an f-string?',
          options: ['s', 'f', 'v', 'p'],
          answer: 1,
          explanation: 'An f before the opening quote lets you embed {variables} directly.',
        },
        {
          question: 'Which variable name follows Python snake_case convention?',
          options: ['HighScore', 'highScore', 'high_score', 'high-score'],
          answer: 2,
          explanation: 'Lowercase words separated by underscores (snake_case) are standard in Python.',
        },
      ],
    },
    {
      id: 'py-3',
      level: 'Beginner',
      title: 'Lists & Loops',
      duration: '12 min',
      summary: 'Store collections of items and loop through them effortlessly.',
      concept:
        'A list keeps multiple ordered items inside square brackets []. Combine it with a for loop to visit every element one by one without managing manual index counters.',
      keyTerms: [
        { term: 'List', definition: 'An ordered, changeable collection written inside square brackets [].' },
        { term: 'for Loop', definition: 'Repeats a block once for each item in a sequence.' },
        { term: 'Iterable', definition: 'Any object you can loop over, such as a list, string, or range().' },
      ],
      code: `# Store all 7 tracks in an ordered list
languages = ["Java", "Python", "C", "C++", "JavaScript", "HTML", "CSS"]

# Visit each item cleanly without an index counter
for lang in languages:
    print("Learning:", lang)`,
      tip: 'Indented lines (4 spaces) belong inside the loop body.',
      quiz: [
        {
          question: 'Which brackets create a Python list?',
          options: ['{}', '()', '[]', '<>'],
          answer: 2,
          explanation: 'Square brackets [] define a list in Python.',
        },
        {
          question: 'What character is required at the end of a for statement line?',
          options: [';', ':', '{', '.'],
          answer: 1,
          explanation: 'Python for lines always end with a colon (:).',
        },
      ],
    },
    {
      id: 'py-4',
      level: 'Beginner',
      title: 'Functions That Return',
      duration: '14 min',
      summary: 'Package reusable logic into named blocks with def.',
      concept:
        'Functions accept inputs (parameters), perform calculations, and send back a value using return. Breaking programs into small, focused functions keeps code clean, reusable, and easier to debug.',
      keyTerms: [
        { term: 'def', definition: 'Keyword that declares a new reusable function in Python.' },
        { term: 'Parameter', definition: 'Input variable name listed inside a function’s parentheses.' },
        { term: 'return', definition: 'Sends a computed result back to the line that called the function.' },
      ],
      code: `# Reusable function to compute total XP
def calc_xp(lessons, games):
    return lessons * 50 + games * 30

# Call the function and store its returned value
total = calc_xp(4, 2)
print("Total XP:", total)`,
      tip: 'Write small functions that each do one clear job.',
      quiz: [
        {
          question: 'Which keyword creates a function in Python?',
          options: ['func', 'function', 'def', 'make'],
          answer: 2,
          explanation: 'Use def function_name(): to define a function in Python.',
        },
        {
          question: 'What does calc_xp(4, 2) return in the example?',
          options: ['200', '240', '260', '300'],
          answer: 2,
          explanation: '4 * 50 + 2 * 30 = 200 + 60 = 260.',
        },
      ],
    },
    // INTERMEDIATE
    {
      id: 'py-5',
      level: 'Intermediate',
      title: 'List Methods & Slicing',
      duration: '15 min',
      summary: 'Add items, grab slices, and inspect lists cleanly with Python shortcuts.',
      concept:
        'Lists include powerful built-in methods like .append() and .pop(). Slicing with list[start:stop] extracts a new sub-list cleanly without modifying the original, and negative indexes count backwards from the end.',
      keyTerms: [
        { term: '.append()', definition: 'Adds a single new item to the end of a list in place.' },
        { term: 'Slicing', definition: 'Extracting a range of elements using [start:stop:step].' },
        { term: 'Negative Index', definition: 'Index starting from the end (-1 is always the last element).' },
      ],
      code: `# Build and slice a score list
scores = [70, 85, 90, 95]
scores.append(100)       # Add 100 at the end

top_two = scores[-2:]    # Last two items
middle = scores[1:4]     # Indexes 1, 2, 3

print("All scores:", scores)
print("Top two:", top_two)
print("Middle slice:", middle)`,
      tip: 'Negative indexes count from the end: scores[-1] is always the last item.',
      quiz: [
        {
          question: 'Which method adds an item to the end of a Python list?',
          options: ['.add()', '.push()', '.append()', '.insertEnd()'],
          answer: 2,
          explanation: 'Use list.append(value) to add a single item to the end.',
        },
        {
          question: 'What does scores[-1] return?',
          options: ['The first item', 'The last item', 'The length', 'An error'],
          answer: 1,
          explanation: 'Index -1 always refers to the final element in a Python list.',
        },
      ],
    },
    {
      id: 'py-6',
      level: 'Intermediate',
      title: 'Strings & Text Tricks',
      duration: '15 min',
      summary: 'Clean messy user text, split words, and reverse strings in one line.',
      concept:
        'Strings offer clean transformation methods: .strip() removes extra outer whitespace, .lower() normalizes capitalization, and .split() breaks text into a list of words. Slice [::-1] reverses any string instantly.',
      keyTerms: [
        { term: '.strip()', definition: 'Trims leading and trailing spaces, tabs, or newlines.' },
        { term: '.split()', definition: 'Splits a string into a list of substrings at a separator.' },
        { term: 'Palindrome', definition: 'A word that reads the same forwards and backwards (like "level").' },
      ],
      code: `# Normalize messy input and split into words
raw = "  Learn Python  "
clean = raw.strip().lower()
words = clean.split(" ")

# Check palindrome using reverse slice [::-1]
word = "level"
is_palindrome = word == word[::-1]

print("Words:", words)
print("Is 'level' a palindrome?", is_palindrome)`,
      tip: 'Chain string methods left-to-right like raw.strip().lower() for tidy code.',
      quiz: [
        {
          question: 'What does "  hi  ".strip() return?',
          options: ['"  hi"', '"hi  "', '"hi"', '"h i"'],
          answer: 2,
          explanation: '.strip() removes whitespace from both the start and end of a string.',
        },
        {
          question: 'What does "abc"[::-1] evaluate to?',
          options: ['"abc"', '"cba"', '"a"', '"bc"'],
          answer: 1,
          explanation: 'A step of -1 walks through the string backwards, reversing it.',
        },
      ],
    },
    {
      id: 'py-7',
      level: 'Intermediate',
      title: 'Basic Problem Solving',
      duration: '18 min',
      summary: 'Filter even numbers and count matching characters using loops and modulo.',
      concept:
        'The modulo operator (%) returns the remainder after division — if n % 2 == 0, the number is even. Combining loops, conditions, and collector lists lets you solve most coding interview warm-ups cleanly.',
      keyTerms: [
        { term: 'Modulo (%)', definition: 'Returns the remainder of dividing one number by another.' },
        { term: 'Filter Pattern', definition: 'Looping through items and collecting only those passing a rule.' },
        { term: 'len()', definition: 'Built-in function returning how many items are in a collection.' },
      ],
      code: `# Keep only even numbers from a list
numbers = [3, 8, 11, 14, 20, 7]
evens = []

for n in numbers:
    if n % 2 == 0:      # Remainder 0 means even
        evens.append(n)

print("Even numbers:", evens)
print("Count:", len(evens))`,
      tip: 'Test your logic on a small list of 3–5 numbers before running huge inputs.',
      quiz: [
        {
          question: 'What condition checks whether an integer n is even?',
          options: ['n / 2 == 0', 'n % 2 == 0', 'n % 2 == 1', 'n * 2 == 0'],
          answer: 1,
          explanation: 'Even numbers leave a remainder of 0 when divided by 2.',
        },
        {
          question: 'How many even numbers are in [3, 8, 11, 14, 20, 7]?',
          options: ['2', '3', '4', '5'],
          answer: 1,
          explanation: 'The even numbers are 8, 14, and 20 — 3 total.',
        },
      ],
    },
    // ADVANCED
    {
      id: 'py-8',
      level: 'Advanced',
      title: 'Dictionaries & Comprehensions',
      duration: '18 min',
      summary: 'Map keys to values fast and transform lists in a single expressive line.',
      concept:
        'Dictionaries store key: value pairs inside curly braces {} with fast lookup by key. List and dict comprehensions condense multi-line for loops into crisp, Pythonic one-liners that are easy to scan.',
      keyTerms: [
        { term: 'Dictionary', definition: 'Key-value mapping collection with fast average O(1) lookup.' },
        { term: 'Comprehension', definition: 'Compact syntax like [x*2 for x in nums if x > 0] to build collections.' },
        { term: '.get()', definition: 'Safely reads a dictionary key with a fallback default if missing.' },
      ],
      code: `# Dictionary mapping student names to XP
scores = {"Maya": 180, "Aarav": 240, "Riya": 120}
print("Maya XP:", scores.get("Maya", 0))

# List comprehension: keep students with 150+ XP
pro_students = [name for name, xp in scores.items() if xp >= 150]
print("Pro tier:", pro_students)

# Dict comprehension: award +20 bonus to everyone
boosted = {name: xp + 20 for name, xp in scores.items()}
print("Boosted:", boosted)`,
      tip: 'Keep comprehensions short and readable — switch to a normal loop if logic gets nested.',
      quiz: [
        {
          question: 'What does scores.get("Sam", 0) return if "Sam" is not in scores?',
          options: ['None', 'KeyError', '0', 'False'],
          answer: 2,
          explanation: 'The second argument to .get() is the default value returned when missing.',
        },
        {
          question: 'Which expression builds a list of squares for 1 through 4?',
          options: [
            '[x * x for x in range(1, 5)]',
            '{x * x for x in range(1, 4)}',
            'list(x * x)',
            '[x ^ 2 in range(4)]',
          ],
          answer: 0,
          explanation: 'range(1, 5) produces 1, 2, 3, 4 and square brackets create a list.',
        },
      ],
    },
    {
      id: 'py-9',
      level: 'Advanced',
      title: 'OOP: Classes & Inheritance',
      duration: '20 min',
      summary: 'Design clean custom objects with __init__, methods, and class inheritance.',
      concept:
        'Use class to create your own reusable data types. __init__ runs automatically when creating an object, and self refers to the current instance. Child classes inherit methods and can customize them with super().',
      keyTerms: [
        { term: '__init__', definition: 'Constructor method that initializes attributes on a new object.' },
        { term: 'self', definition: 'Reference to the specific object instance running a method.' },
        { term: 'super()', definition: 'Calls a method or constructor from the parent class.' },
      ],
      code: `# Base Student class
class Student:
    def __init__(self, name, xp=0):
        self.name = name
        self.xp = xp

    def earn(self, pts):
        self.xp += pts
        return f"{self.name}: {self.xp} XP"

# Subclass adding a mentor badge
class Mentor(Student):
    def __init__(self, name, xp=0, specialty="Python"):
        super().__init__(name, xp)
        self.specialty = specialty

m = Mentor("Kabir", 200, "AI")
print(m.earn(50), "|", m.specialty)`,
      tip: 'Always include self as the first parameter of regular instance methods.',
      quiz: [
        {
          question: 'Which special method runs automatically when you instantiate a Python class?',
          options: ['__main__', '__init__', '__new_obj__', '__create__'],
          answer: 1,
          explanation: '__init__ initializes instance attributes right after creation.',
        },
        {
          question: 'What does self represent inside a class method?',
          options: ['The entire module', 'The current object instance', 'The parent class', 'A global variable'],
          answer: 1,
          explanation: 'self points to the specific instance on which the method was called.',
        },
      ],
    },
    {
      id: 'py-10',
      level: 'Advanced',
      title: 'Exceptions, Decorators & Generators',
      duration: '22 min',
      summary: 'Handle errors safely, wrap functions with decorators, and yield values lazily.',
      concept:
        'Use try/except to catch errors without crashing. Decorators (@log) wrap functions to add shared behavior cleanly. Generators use yield instead of return to produce items one at a time, saving memory on huge sequences.',
      keyTerms: [
        { term: 'try / except', definition: 'Catches and handles runtime exceptions gracefully.' },
        { term: 'Decorator', definition: 'A function applied with @ that wraps or enhances another function.' },
        { term: 'Generator (yield)', definition: 'Produces values lazily one at a time instead of storing all in RAM.' },
      ],
      code: `# Generator yields countdown numbers one at a time
def countdown(n):
    while n > 0:
        yield n
        n -= 1

print("Launch:", list(countdown(3)))

# Safe error handling with try / except
try:
    ratio = 100 / 0
except ZeroDivisionError:
    print("Cannot divide by zero — handled cleanly!")`,
      tip: 'Use generators when processing large files or infinite streams to keep memory low.',
      quiz: [
        {
          question: 'Which keyword turns a Python function into a lazy generator?',
          options: ['return', 'yield', 'next', 'async'],
          answer: 1,
          explanation: 'yield pauses the function and produces one value at a time.',
        },
        {
          question: 'Which exception is caught in 100 / 0?',
          options: ['ValueError', 'ZeroDivisionError', 'TypeError', 'IndexError'],
          answer: 1,
          explanation: 'Dividing by zero raises ZeroDivisionError in Python.',
        },
      ],
    },
  ],
};

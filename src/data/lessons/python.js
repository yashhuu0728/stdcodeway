export const PYTHON_LESSONS = [
  {
    id: 'lesson-python-1',
    title: 'Printing & Comments',
    level: 'Beginner',
    summary: 'Display text and numbers cleanly with print() and document your code with # comments.',
    explanation:
      'Python is famous for its clean, readable syntax—no semicolons or curly braces required. Call print() with text wrapped in single or double quotes to display output. Lines starting with # are comments that Python ignores, making them great for short notes explaining what your code does.',
    codeExample: `# My first Python script
print("Hello, Python!")
print("2 + 3 =", 2 + 3)`,
    challengePrompt:
      'Add a third print() line showing your name and one thing you want to build with Python.',
    solutionHint:
      'Write print("I want to build a quiz bot!") on a new line below the existing print() calls.',
    starterCode: `# Edit and run this snippet
print("Hello, stdcodeway!")
print("Python version:", 3.12)`,
    expectedOutput: `Hello, stdcodeway!\nPython version: 3.12`,
    traceSteps: [
      'Skips the # comment on line 1.',
      'Prints "Hello, stdcodeway!" to stdout.',
      'Evaluates multiple comma-separated arguments in print() joined by a space.',
    ],
  },
  {
    id: 'lesson-python-2',
    title: 'Variables & f-Strings',
    level: 'Beginner',
    summary: 'Assign values without type keywords and format readable output with f-strings.',
    explanation:
      'In Python, you create a variable simply by assigning a value with =. Python infers the type automatically (strings, ints, floats, booleans). Prefix a string with f to create an f-string and drop variables or expressions directly inside curly braces { }.',
    codeExample: `name = "Riya"
level = 4
xp = 180
print(f"{name} is Level {level} with {xp} XP")`,
    challengePrompt:
      'Increase xp by 50 using xp = xp + 50 (or xp += 50) and print the updated f-string message.',
    solutionHint:
      'Add xp += 50 on a line right before print(f"...").',
    starterCode: `student = "Kabir"
xp = 100
xp += 25
print(f"{student} earned {xp} XP!")`,
    expectedOutput: `Kabir earned 125 XP!`,
    traceSteps: [
      'Binds student to "Kabir" and xp to 100.',
      'Updates xp to 100 + 25 = 125.',
      'Interpolates {student} and {xp} into the f-string and prints it.',
    ],
  },
  {
    id: 'lesson-python-3',
    title: 'Conditions & Indentation',
    level: 'Beginner',
    summary: 'Control flow using if, elif, and else blocks indented by 4 spaces.',
    explanation:
      'Python uses indentation (4 spaces by convention) instead of braces to group code blocks. Every if, elif, and else header must end with a colon (:). Always use == to compare equality, while single = assigns variables.',
    codeExample: `score = 88
if score >= 90:
    print("Grade: A+")
elif score >= 75:
    print("Grade: A")
else:
    print("Keep practicing!")`,
    challengePrompt:
      'Change score to 95 (or 60) and run the code to verify a different branch executes.',
    solutionHint:
      'Try setting score = 95 at the top—Python will enter the first if block and skip elif/else.',
    starterCode: `score = 82
if score >= 90:
    print("Top tier!")
elif score >= 70:
    print("Solid pass!")
else:
    print("Try again!")`,
    expectedOutput: `Solid pass!`,
    traceSteps: [
      'Assigns score = 82.',
      'Tests 82 >= 90 (False), skips first block.',
      'Tests 82 >= 70 (True), executes "Solid pass!" and skips else.',
    ],
  },
  {
    id: 'lesson-python-4',
    title: 'Lists & For Loops',
    level: 'Intermediate',
    summary: 'Store ordered collections in lists and iterate over items or ranges cleanly.',
    explanation:
      'A Python list holds multiple values inside square brackets [ ]. You can inspect its length with len(), add items with .append(), and loop over every item directly with `for item in items:`. For numeric counting, use `for i in range(start, stop):`.',
    codeExample: `languages = ["Python", "Java", "C"]
print("Count:", len(languages))
for lang in languages:
    print("Learning:", lang)`,
    challengePrompt:
      'Add "HTML" or "CSS" to the list (either inside [ ] or with .append()) and re-run the loop.',
    solutionHint:
      'Add topics.append("CSS") before the for loop to include it in both len() and iteration.',
    starterCode: `topics = ["Variables", "Loops", "Lists"]
topics.append("Functions")
print("Total topics:", len(topics))
for t in topics:
    print("-", t)`,
    expectedOutput: `Total topics: 4\n- Variables\n- Loops\n- Lists\n- Functions`,
    traceSteps: [
      'Creates list topics with 3 strings.',
      'Appends "Functions" to the end (length becomes 4).',
      'Loops through each item in order and prints it with a leading dash.',
    ],
  },
  {
    id: 'lesson-python-5',
    title: 'Math & NumPy Basics',
    level: 'Intermediate',
    summary: 'Import standard library modules like math and numeric tools like numpy.',
    explanation:
      'Python ships with a rich standard library and scientific packages. Use `import math` for helpers like math.sqrt() and math.floor(), or `import numpy as np` to compute fast array summaries with np.mean(), np.sum(), and np.max().',
    codeExample: `import math
import numpy as np

scores = np.array([70, 85, 95, 90])
print("Average:", np.mean(scores))
print("Sqrt(49):", math.sqrt(49))`,
    challengePrompt:
      'Also print the maximum score using np.max(scores) or the total using np.sum(scores).',
    solutionHint:
      'Add print("Max:", np.max(scores)) on the last line.',
    starterCode: `import math
import numpy as np

nums = np.array([10, 20, 30, 40])
print("Sum:", np.sum(nums))
print("Mean:", np.mean(nums))
print("Sqrt(16):", math.sqrt(16))`,
    expectedOutput: `Sum: 100\nMean: 25\nSqrt(16): 4`,
    traceSteps: [
      'Imports math and numpy as np.',
      'Creates array nums = [10, 20, 30, 40].',
      'Computes np.sum -> 100, np.mean -> 25, and math.sqrt(16) -> 4.',
    ],
  },
];

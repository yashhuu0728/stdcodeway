export const LANGUAGES = [
  {
    id: 'java',
    name: 'Java',
    shortCode: 'Jv',
    tagline: 'Object-oriented power for apps, games, and Android.',
    description:
      'Build rock-solid software with classes, arrays, strings, and strong typing — a favorite for university CS and real-world apps.',
    level: 'Beginner–Intermediate',
    duration: '8 hrs',
    accent: 'blue',
    badgeBg: 'bg-blue-600 text-white',
    softBg: 'bg-blue-500/10 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300',
    ringColor: 'group-hover:border-blue-500/50',
    barColor: 'bg-blue-600 dark:bg-blue-500',
    iconBg: 'from-blue-600 to-indigo-600',
    lessons: [
      {
        id: 'java-1',
        level: 'Beginner',
        title: 'Hello World & main()',
        duration: '10 min',
        summary: 'Every Java program starts inside a class and runs statements from its main method.',
        concept:
          'Java organizes code inside classes. The public static void main(String[] args) method is the entry point the JVM calls first, and System.out.println() prints a line to the console.',
        code: `public class Main {\n  public static void main(String[] args) {\n    System.out.println("Hello, stdcodeway!");\n    System.out.println("Let's build something cool.");\n  }\n}`,
        tip: 'Don’t forget the semicolon ; at the end of every Java statement!',
        quiz: [
          {
            question: 'Which method runs first when a Java program starts?',
            options: ['start()', 'main()', 'print()', 'run()'],
            answer: 1,
            explanation: 'Java always begins execution inside public static void main(String[] args).',
          },
          {
            question: 'What symbol ends most statements in Java?',
            options: [':', '.', ';', ','],
            answer: 2,
            explanation: 'Every statement in Java ends with a semicolon (;).',
          },
        ],
      },
      {
        id: 'java-2',
        level: 'Beginner',
        title: 'Variables & Data Types',
        duration: '12 min',
        summary: 'Store numbers, text, and booleans safely with Java’s explicit types.',
        concept:
          'Java is statically typed, which means you declare what kind of value a variable holds: int for whole numbers, double for decimals, boolean for true/false, and String for text.',
        code: `public class Main {\n  public static void main(String[] args) {\n    String name = "Aarav";\n    int level = 3;\n    double score = 94.5;\n    boolean active = true;\n\n    System.out.println(name + " is Level " + level);\n    System.out.println("Score: " + score + " | Active: " + active);\n  }\n}`,
        tip: 'Strings use double quotes (" "), while single char values use single quotes (\' \').',
        quiz: [
          {
            question: 'Which type stores decimal values like 94.5 in Java?',
            options: ['int', 'double', 'boolean', 'char'],
            answer: 1,
            explanation: 'double holds floating-point (decimal) numbers.',
          },
          {
            question: 'How do you write a String literal in Java?',
            options: ["'Hello'", '"Hello"', '`Hello`', '[Hello]'],
            answer: 1,
            explanation: 'Double quotes (" ") are used for Strings; single quotes are for single characters.',
          },
        ],
      },
      {
        id: 'java-3',
        level: 'Beginner',
        title: 'If / Else Decisions',
        duration: '14 min',
        summary: 'Teach your program to react differently based on conditions.',
        concept:
          'Use if, else if, and else to branch logic when a condition evaluates to true or false. Comparison operators like >=, ==, and != help evaluate scores and states.',
        code: `public class Main {\n  public static void main(String[] args) {\n    int xp = 180;\n\n    if (xp >= 200) {\n      System.out.println("Level Up Unlocked!");\n    } else if (xp >= 100) {\n      System.out.println("Halfway to the next level!");\n    } else {\n      System.out.println("Keep playing to earn XP.");\n    }\n  }\n}`,
        tip: 'Use .equals() to compare Strings in Java instead of ==.',
        quiz: [
          {
            question: 'If xp is 180 in the example above, what prints?',
            options: [
              'Level Up Unlocked!',
              'Halfway to the next level!',
              'Keep playing to earn XP.',
              'Nothing prints',
            ],
            answer: 1,
            explanation: '180 is not >= 200, so Java checks else if (xp >= 100), which is true.',
          },
          {
            question: 'How should you compare two String values in Java?',
            options: ['==', '=', '.equals()', '.match()'],
            answer: 2,
            explanation: '.equals() compares the actual text characters inside both Strings.',
          },
        ],
      },
      {
        id: 'java-4',
        level: 'Beginner',
        title: 'For Loops & Repetition',
        duration: '15 min',
        summary: 'Repeat actions cleanly without copying and pasting lines of code.',
        concept:
          'A for loop has three parts: start value, keep-going condition, and step update. It is ideal when you know how many times you want to repeat a task.',
        code: `public class Main {\n  public static void main(String[] args) {\n    for (int i = 1; i <= 5; i++) {\n      System.out.println("Combo hit #" + i);\n    }\n  }\n}`,
        tip: 'Watch out for off-by-one bugs: i <= 5 runs 5 times starting from 1.',
        quiz: [
          {
            question: 'How many times does for (int i = 1; i <= 5; i++) run?',
            options: ['4 times', '5 times', '6 times', 'Infinite'],
            answer: 1,
            explanation: 'It runs for i = 1, 2, 3, 4, and 5 — five iterations total.',
          },
          {
            question: 'What does i++ do at the end of each loop turn?',
            options: ['Resets i to 0', 'Adds 1 to i', 'Doubles i', 'Stops the loop'],
            answer: 1,
            explanation: 'i++ is shorthand for i = i + 1.',
          },
        ],
      },
      {
        id: 'java-5',
        level: 'Intermediate',
        title: 'Arrays & ArrayList',
        duration: '16 min',
        summary: 'Store many values in one place with fixed arrays or flexible ArrayLists.',
        concept:
          'A Java array like int[] scores holds a fixed number of items accessed starting at index 0. When you need a list that can grow or shrink, import java.util.ArrayList and use .add() and .size().',
        code: `import java.util.ArrayList;\n\npublic class Main {\n  public static void main(String[] args) {\n    int[] scores = {85, 92, 78};\n    System.out.println("First score: " + scores[0]);\n    System.out.println("Total items: " + scores.length);\n\n    ArrayList<String> badges = new ArrayList<>();\n    badges.add("First Step");\n    badges.add("Bug Hunter");\n    System.out.println("Badges earned: " + badges.size());\n  }\n}`,
        tip: 'Arrays use .length (no parentheses), while ArrayList uses .size()!',
        quiz: [
          {
            question: 'What index accesses the first element of a Java array?',
            options: ['0', '1', '-1', 'first'],
            answer: 0,
            explanation: 'Java arrays are zero-indexed, so the first element is at index 0.',
          },
          {
            question: 'Which method adds a new item to an ArrayList?',
            options: ['.push()', '.append()', '.add()', '.insert()'],
            answer: 2,
            explanation: 'ArrayList uses .add(item) to append a new element.',
          },
        ],
      },
      {
        id: 'java-6',
        level: 'Intermediate',
        title: 'Strings & Text Methods',
        duration: '15 min',
        summary: 'Measure, slice, and transform text cleanly with built-in String methods.',
        concept:
          'Java Strings are immutable objects packed with helpful methods: .length() counts characters, .toUpperCase() changes letter case, .substring(start, end) slices text, and .contains() checks if words appear inside.',
        code: `public class Main {\n  public static void main(String[] args) {\n    String title = "stdcodeway Java";\n    System.out.println("Length: " + title.length());\n    System.out.println("Upper: " + title.toUpperCase());\n    System.out.println("First word: " + title.substring(0, 10));\n    System.out.println("Has Java? " + title.contains("Java"));\n  }\n}`,
        tip: 'In substring(start, end), the start index is included and end is excluded.',
        quiz: [
          {
            question: 'What does "code".length() return in Java?',
            options: ['3', '4', '5', 'Error'],
            answer: 1,
            explanation: 'The word "code" has 4 characters: c, o, d, e.',
          },
          {
            question: 'Which characters are returned by "hello".substring(0, 2)?',
            options: ['"hel"', '"he"', '"el"', '"h"'],
            answer: 1,
            explanation: 'Index 0 (h) and index 1 (e) are included; index 2 is excluded.',
          },
        ],
      },
      {
        id: 'java-7',
        level: 'Intermediate',
        title: 'Basic Problem Solving',
        duration: '18 min',
        summary: 'Combine loops, arrays, and conditions to find totals and maximum scores.',
        concept:
          'A classic coding pattern is scanning an array with a tracking variable. Start sum at 0 (or max at the first element), visit every number in a loop, and update your tracker as you go.',
        code: `public class Main {\n  public static void main(String[] args) {\n    int[] points = {40, 75, 60, 95, 50};\n    int sum = 0;\n    int max = points[0];\n\n    for (int i = 0; i < points.length; i++) {\n      sum = sum + points[i];\n      if (points[i] > max) {\n        max = points[i];\n      }\n    }\n    System.out.println("Total: " + sum);\n    System.out.println("Highest score: " + max);\n  }\n}`,
        tip: 'Initializing max = points[0] works even when all numbers are negative.',
        quiz: [
          {
            question: 'Why initialize max to points[0] instead of 0?',
            options: [
              'Java forbids max = 0',
              'It works even if all numbers are negative',
              'It makes the loop faster',
              'It sorts the array',
            ],
            answer: 1,
            explanation: 'If every value is negative, starting at 0 would return the wrong maximum.',
          },
          {
            question: 'What is the highest score printed by the example?',
            options: ['75', '60', '95', '320'],
            answer: 2,
            explanation: '95 is the largest value inside {40, 75, 60, 95, 50}.',
          },
        ],
      },
    ],
  },
  {
    id: 'python',
    name: 'Python',
    shortCode: 'Py',
    tagline: 'Readable, playful syntax for AI, automation, and logic.',
    description:
      'Write clean code that reads like English. Solve puzzles fast with lists, slicing, strings, and problem solving.',
    level: 'Beginner–Intermediate',
    duration: '7 hrs',
    accent: 'emerald',
    badgeBg: 'bg-emerald-600 text-white',
    softBg: 'bg-emerald-500/10 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300',
    ringColor: 'group-hover:border-emerald-500/50',
    barColor: 'bg-emerald-500',
    iconBg: 'from-emerald-500 to-teal-600',
    lessons: [
      {
        id: 'py-1',
        level: 'Beginner',
        title: 'Print & Clean Syntax',
        duration: '8 min',
        summary: 'Say hello in one crisp line — no semicolons or boilerplate required.',
        concept:
          'Python focuses on readability. You can print text or math results straight away with print(), and Python uses indentation instead of curly braces to group code.',
        code: `print("Hello from Python!")\nprint("2 + 3 =", 2 + 3)\nprint("Coding feels like magic!")`,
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
          'Python automatically figures out variable types. Prefix a string with f to insert variables right inside curly braces — called an f-string.',
        code: `player = "Maya"\nscore = 420\nrank = "Coder"\n\nprint(f"{player} earned {score} pts ({rank})")\nprint("Double score:", score * 2)`,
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
          'A list keeps multiple values in order inside square brackets []. A for loop visits every item one by one without manual counters.',
        code: `languages = ["Java", "Python", "C", "HTML", "CSS"]\n\nfor lang in languages:\n    print("Learning:", lang)`,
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
          'Functions accept inputs (parameters), do work, and send back a result using return. They keep larger programs neat and easy to test.',
        code: `def calc_xp(lessons, games):\n    return lessons * 50 + games * 30\n\ntotal = calc_xp(4, 2)\nprint("Total XP:", total)`,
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
      {
        id: 'py-5',
        level: 'Intermediate',
        title: 'List Methods & Slicing',
        duration: '15 min',
        summary: 'Add items, grab slices, and inspect lists cleanly with Python shortcuts.',
        concept:
          'Python lists come with built-in methods like .append() to add items at the end and .remove() to delete values. Slicing list[start:stop] grabs a sub-list without modifying the original list.',
        code: `scores = [70, 85, 90, 95]\nscores.append(100)\n\ntop_two = scores[-2:]\nmiddle = scores[1:4]\n\nprint("All scores:", scores)\nprint("Top two:", top_two)\nprint("Middle slice:", middle)`,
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
          'Strings in Python have handy methods like .strip() to remove extra spaces, .lower() to normalize case, and .split() to break a sentence into a list of words. Using [::-1] reverses any string instantly.',
        code: `raw = "  Learn Python  "\nclean = raw.strip().lower()\nwords = clean.split(" ")\n\nword = "level"\nis_palindrome = word == word[::-1]\n\nprint("Words:", words)\nprint("Is 'level' a palindrome?", is_palindrome)`,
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
          'Breaking a problem into tiny steps makes coding feel easy. The modulo operator (%) gives the remainder after division — if n % 2 == 0, the number is even. You can combine loops, if checks, and counters to solve most beginner challenges.',
        code: `numbers = [3, 8, 11, 14, 20, 7]\nevens = []\n\nfor n in numbers:\n    if n % 2 == 0:\n        evens.append(n)\n\nprint("Even numbers:", evens)\nprint("Count:", len(evens))`,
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
    ],
  },
  {
    id: 'c',
    name: 'C',
    shortCode: 'C',
    tagline: 'Master how computers really work under the hood.',
    description:
      'Learn fast, low-level fundamentals including printf, strings, functions, and problem solving that unlock every language.',
    level: 'Beginner–Intermediate',
    duration: '9 hrs',
    accent: 'purple',
    badgeBg: 'bg-purple-600 text-white',
    softBg: 'bg-purple-500/10 text-purple-700 dark:bg-purple-500/15 dark:text-purple-300',
    ringColor: 'group-hover:border-purple-500/50',
    barColor: 'bg-purple-600 dark:bg-purple-500',
    iconBg: 'from-purple-600 to-violet-600',
    lessons: [
      {
        id: 'c-1',
        level: 'Beginner',
        title: 'Headers & printf()',
        duration: '10 min',
        summary: 'Include stdio.h and display formatted text from main().',
        concept:
          'C gives you direct control. To print text, include the standard input/output library with #include <stdio.h>, then call printf() and end lines with \\n.',
        code: `#include <stdio.h>\n\nint main() {\n  printf("Hello, C programmer!\\n");\n  printf("Fast, clean, foundational.\\n");\n  return 0;\n}`,
        tip: 'return 0; tells the operating system your program finished cleanly.',
        quiz: [
          {
            question: 'Which header declares printf() in C?',
            options: ['<math.h>', '<stdio.h>', '<string.h>', '<stdlib.h>'],
            answer: 1,
            explanation: 'Standard Input/Output (<stdio.h>) provides printf() and scanf().',
          },
          {
            question: 'What does \\n do inside printf()?',
            options: ['Prints a space', 'Starts a new line', 'Clears memory', 'Ends the program'],
            answer: 1,
            explanation: '\\n is the newline escape character.',
          },
        ],
      },
      {
        id: 'c-2',
        level: 'Beginner',
        title: 'Format Specifiers',
        duration: '12 min',
        summary: 'Print integers, floats, and characters with %d, %f, and %c.',
        concept:
          'Inside printf(), placeholders like %d (int), %.1f (float with 1 decimal), and %s (string) tell C how to format each variable.',
        code: `#include <stdio.h>\n\nint main() {\n  int age = 19;\n  float gpa = 3.8;\n  printf("Age: %d\\n", age);\n  printf("GPA: %.1f\\n", gpa);\n  return 0;\n}`,
        tip: 'Match each % specifier in order with the variable after the comma.',
        quiz: [
          {
            question: 'Which format specifier prints an integer (int)?',
            options: ['%f', '%s', '%d', '%c'],
            answer: 2,
            explanation: '%d formats signed decimal integers.',
          },
          {
            question: 'What does %.1f do when printing a float?',
            options: [
              'Prints 1 digit total',
              'Prints 1 decimal place',
              'Rounds to nearest 10',
              'Prints it as text',
            ],
            answer: 1,
            explanation: '.1 sets precision to one digit after the decimal point.',
          },
        ],
      },
      {
        id: 'c-3',
        level: 'Beginner',
        title: 'Conditions & Logic',
        duration: '14 min',
        summary: 'Combine comparisons with && (AND) and || (OR).',
        concept:
          'C evaluates conditions to non-zero (true) or 0 (false). Logical operators let you test multiple rules at the same time.',
        code: `#include <stdio.h>\n\nint main() {\n  int score = 88;\n  if (score >= 90) {\n    printf("Grade: A\\n");\n  } else if (score >= 75) {\n    printf("Grade: B\\n");\n  } else {\n    printf("Keep practicing!\\n");\n  }\n  return 0;\n}`,
        tip: 'Accidentally writing = instead of == assigns instead of comparing.',
        quiz: [
          {
            question: 'Which operator means "equal to" in a C condition?',
            options: ['=', '==', '===', 'eq'],
            answer: 1,
            explanation: 'Use == to compare values; a single = assigns a variable.',
          },
          {
            question: 'What does && represent in C?',
            options: ['Logical OR', 'Logical AND', 'Bit flip', 'Remainder'],
            answer: 1,
            explanation: '&& returns true only when both conditions are true.',
          },
        ],
      },
      {
        id: 'c-4',
        level: 'Beginner',
        title: 'Loops & Arrays',
        duration: '15 min',
        summary: 'Iterate over fixed-size arrays using index numbers.',
        concept:
          'Arrays in C hold elements of the same type right next to each other in memory. Indexing always starts at 0 and ends at length - 1.',
        code: `#include <stdio.h>\n\nint main() {\n  int scores[4] = {10, 20, 30, 40};\n  for (int i = 0; i < 4; i++) {\n    printf("Item %d = %d\\n", i, scores[i]);\n  }\n  return 0;\n}`,
        tip: 'Never read past the last index of an array in C.',
        quiz: [
          {
            question: 'What is the last valid index of int scores[4]?',
            options: ['4', '3', '2', '5'],
            answer: 1,
            explanation: 'Valid indexes for length 4 are 0, 1, 2, and 3.',
          },
          {
            question: 'What value is stored in scores[2] above?',
            options: ['10', '20', '30', '40'],
            answer: 2,
            explanation: 'scores[0]=10, scores[1]=20, scores[2]=30.',
          },
        ],
      },
      {
        id: 'c-5',
        level: 'Intermediate',
        title: 'Strings & Char Arrays',
        duration: '16 min',
        summary: 'Work with C strings using character arrays and <string.h>.',
        concept:
          'C does not have a built-in String type — strings are arrays of char ending with the null character \\0. Include <string.h> to use strlen() for length and strcmp() to compare two strings.',
        code: `#include <stdio.h>\n#include <string.h>\n\nint main() {\n  char lang[] = "C Language";\n  printf("Text: %s\\n", lang);\n  printf("Length: %lu\\n", strlen(lang));\n\n  if (strcmp(lang, "C Language") == 0) {\n    printf("Exact match!\\n");\n  }\n  return 0;\n}`,
        tip: 'strcmp(a, b) returns 0 when two strings are identical!',
        quiz: [
          {
            question: 'Which hidden character marks the end of a C string?',
            options: ['\\n', '\\t', '\\0', '\\s'],
            answer: 2,
            explanation: 'The null terminator \\0 tells C where a string ends in memory.',
          },
          {
            question: 'What does strcmp(a, b) return if both strings match?',
            options: ['1', '0', '-1', 'true'],
            answer: 1,
            explanation: 'strcmp returns 0 when the two strings have the exact same characters.',
          },
        ],
      },
      {
        id: 'c-6',
        level: 'Intermediate',
        title: 'Functions & Modular Code',
        duration: '16 min',
        summary: 'Split C programs into small, reusable functions with clear return types.',
        concept:
          'Declaring helper functions above main() keeps your code easy to read and debug. Always specify the return type (like int or void) and the type of every parameter.',
        code: `#include <stdio.h>\n\nint addXP(int current, int bonus) {\n  return current + bonus;\n}\n\nint main() {\n  int total = addXP(120, 50);\n  printf("Updated XP: %d\\n", total);\n  return 0;\n}`,
        tip: 'Use void as the return type when a function prints output and returns nothing.',
        quiz: [
          {
            question: 'Which return type means a C function returns no value?',
            options: ['none', 'null', 'void', 'empty'],
            answer: 2,
            explanation: 'void indicates that a function does not send back a value.',
          },
          {
            question: 'What does addXP(120, 50) return?',
            options: ['70', '120', '170', '50'],
            answer: 2,
            explanation: 'The function returns current + bonus, which is 120 + 50 = 170.',
          },
        ],
      },
      {
        id: 'c-7',
        level: 'Intermediate',
        title: 'Basic Problem Solving',
        duration: '18 min',
        summary: 'Swap variables cleanly and find the largest value in an array.',
        concept:
          'Two essential problem-solving patterns in C are swapping two values with a temporary variable (temp) and scanning an array with a loop to track the largest element.',
        code: `#include <stdio.h>\n\nint main() {\n  int a = 10, b = 25;\n  int temp = a;\n  a = b;\n  b = temp;\n  printf("Swapped: a=%d, b=%d\\n", a, b);\n\n  int nums[4] = {14, 42, 19, 31};\n  int max = nums[0];\n  for (int i = 1; i < 4; i++) {\n    if (nums[i] > max) max = nums[i];\n  }\n  printf("Max value: %d\\n", max);\n  return 0;\n}`,
        tip: 'Without temp, writing a = b first would overwrite and lose the original value of a.',
        quiz: [
          {
            question: 'Why do we use a temp variable when swapping a and b?',
            options: [
              'To save the original value of a before overwriting it',
              'C requires 3 variables in main()',
              'To print decimals',
              'To speed up printf()',
            ],
            answer: 0,
            explanation: 'temp holds a safely so b can receive it after a is updated to b.',
          },
          {
            question: 'What is Max value printed for {14, 42, 19, 31}?',
            options: ['14', '31', '42', '19'],
            answer: 2,
            explanation: '42 is the largest integer in the array.',
          },
        ],
      },
    ],
  },
  {
    id: 'html',
    name: 'HTML',
    shortCode: 'H5',
    tagline: 'Structure real web pages with semantic building blocks.',
    description:
      'Turn blank browser tabs into structured portfolios, validated forms, tables, and responsive web pages with HTML5.',
    level: 'Beginner–Intermediate',
    duration: '6 hrs',
    accent: 'blue',
    badgeBg: 'bg-blue-600 text-white',
    softBg: 'bg-sky-500/10 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300',
    ringColor: 'group-hover:border-sky-500/50',
    barColor: 'bg-sky-500',
    iconBg: 'from-sky-500 to-blue-600',
    lessons: [
      {
        id: 'html-1',
        level: 'Beginner',
        title: 'Headings, Text & Links',
        duration: '8 min',
        summary: 'Structure a readable page using semantic heading tags.',
        concept:
          'HTML uses tags wrapped in angle brackets. Use one <h1> per page for the main title, <h2> for sections, <p> for paragraphs, and <a> for clickable links.',
        code: `<main>\n  <h1>Welcome to My Page</h1>\n  <p>I am learning web dev on <strong>stdcodeway</strong>.</p>\n  <a href="https://example.com">Explore Resources</a>\n</main>`,
        tip: 'Always include meaningful alt text on images for accessibility.',
        quiz: [
          {
            question: 'How many <h1> headings should a typical page have?',
            options: ['One main <h1>', 'At least five', 'Zero', 'One per paragraph'],
            answer: 0,
            explanation: 'A single <h1> creates a clear top-level heading for SEO and screen readers.',
          },
          {
            question: 'Which attribute sets the destination URL of an <a> link?',
            options: ['src', 'href', 'url', 'link'],
            answer: 1,
            explanation: 'href specifies where clicking the anchor link takes the user.',
          },
        ],
      },
      {
        id: 'html-2',
        level: 'Beginner',
        title: 'Lists & Navigation',
        duration: '10 min',
        summary: 'Organize menu links and step-by-step lists cleanly.',
        concept:
          'Unordered lists (<ul>) create bullet groups, while ordered lists (<ol>) number each step. Wrap main menus inside a <nav> element.',
        code: `<nav>\n  <ul>\n    <li><a href="#home">Home</a></li>\n    <li><a href="#courses">Courses</a></li>\n    <li><a href="#games">Games</a></li>\n  </ul>\n</nav>`,
        tip: 'Using <header>, <nav>, <main>, and <footer> boosts SEO and readability.',
        quiz: [
          {
            question: 'Which tag creates a numbered list?',
            options: ['<ul>', '<ol>', '<li>', '<dl>'],
            answer: 1,
            explanation: '<ol> stands for Ordered List and automatically numbers each <li>.',
          },
          {
            question: 'Which semantic tag wraps a website’s main menu links?',
            options: ['<menu-bar>', '<nav>', '<list>', '<aside>'],
            answer: 1,
            explanation: '<nav> tells browsers and assistive tech where navigation lives.',
          },
        ],
      },
      {
        id: 'html-3',
        level: 'Beginner',
        title: 'Cards & Semantic Sections',
        duration: '12 min',
        summary: 'Group related content inside <article> and <section>.',
        concept:
          'Instead of nesting endless <div> tags, choose semantic elements like <article> for standalone cards and <section> for grouped themes.',
        code: `<article class="card">\n  <h2>Daily Coding Quest</h2>\n  <p>Solve 2 quick bugs and claim 50 XP.</p>\n  <button type="button">Start Quest</button>\n</article>`,
        tip: 'Set type="button" on buttons that do not submit a form.',
        quiz: [
          {
            question: 'Why prefer <article> over generic <div> tags for cards?',
            options: [
              'It adds automatic CSS colors',
              'It gives clearer meaning and accessibility',
              'div tags are deprecated',
              'It runs JavaScript faster',
            ],
            answer: 1,
            explanation: 'Semantic tags describe the role of content for browsers and screen readers.',
          },
          {
            question: 'Which attribute prevents a button from submitting a form?',
            options: ['type="button"', 'role="static"', 'submit="false"', 'action="none"'],
            answer: 0,
            explanation: 'Explicitly setting type="button" keeps it from acting as a submit button.',
          },
        ],
      },
      {
        id: 'html-4',
        level: 'Beginner',
        title: 'Forms & Inputs',
        duration: '14 min',
        summary: 'Collect student feedback, logins, and quiz answers.',
        concept:
          'Forms combine <label> and <input> elements. Connecting label for to an input id makes forms accessible and easy to click.',
        code: `<form>\n  <label for="username">Student Name</label>\n  <input id="username" type="text" placeholder="Enter your name" />\n  <button type="submit">Join Class</button>\n</form>`,
        tip: 'Use built-in input types like email, number, and password for free UX.',
        quiz: [
          {
            question: 'Which attribute links a <label> to its <input> id?',
            options: ['name', 'for', 'target', 'bind'],
            answer: 1,
            explanation: 'Matching label for="..." with input id="..." pairs them cleanly.',
          },
          {
            question: 'Which input type hides typed characters for passwords?',
            options: ['type="secret"', 'type="hidden"', 'type="password"', 'type="text"'],
            answer: 2,
            explanation: 'type="password" masks characters as dots or asterisks.',
          },
        ],
      },
      {
        id: 'html-5',
        level: 'Intermediate',
        title: 'Form Validation & Controls',
        duration: '15 min',
        summary: 'Validate user input in HTML with required, minlength, select, and textarea.',
        concept:
          'HTML5 lets you prevent bad form submissions before JavaScript even runs. Add required for mandatory fields, minlength for password length, <select> for dropdown choices, and <textarea> for multi-line messages.',
        code: `<form>\n  <label for="email">Student Email</label>\n  <input id="email" type="email" required placeholder="you@school.edu" />\n\n  <label for="track">Favorite Track</label>\n  <select id="track" name="track">\n    <option value="python">Python</option>\n    <option value="java">Java</option>\n    <option value="css">HTML &amp; CSS</option>\n  </select>\n\n  <textarea name="bio" minlength="10" placeholder="Short goal..."></textarea>\n  <button type="submit">Save Profile</button>\n</form>`,
        tip: 'Group related radio buttons or checkboxes inside <fieldset> with a <legend>.',
        quiz: [
          {
            question: 'Which attribute forces a user to fill in an input before submitting?',
            options: ['needed', 'required', 'validate', 'must'],
            answer: 1,
            explanation: 'Adding the boolean required attribute blocks empty submissions.',
          },
          {
            question: 'Which element creates a dropdown menu of choices?',
            options: ['<dropdown>', '<list>', '<select>', '<input type="list">'],
            answer: 2,
            explanation: '<select> paired with <option> tags renders a native dropdown.',
          },
        ],
      },
      {
        id: 'html-6',
        level: 'Intermediate',
        title: 'Tables & Data Markup',
        duration: '14 min',
        summary: 'Display scores, schedules, and comparisons with accessible HTML tables.',
        concept:
          'Use tables for structured rows and columns — never for page layouts. Separate headers inside <thead> and rows inside <tbody>, using <th scope="col"> so screen readers announce column titles properly.',
        code: `<table>\n  <thead>\n    <tr>\n      <th scope="col">Language</th>\n      <th scope="col">Lessons</th>\n      <th scope="col">Level</th>\n    </tr>\n  </thead>\n  <tbody>\n    <tr>\n      <td>Python</td>\n      <td>7</td>\n      <td>Beginner–Int</td>\n    </tr>\n  </tbody>\n</table>`,
        tip: 'Wrap wide tables in a div with overflow-x: auto so phones can scroll smoothly.',
        quiz: [
          {
            question: 'Which tag defines a table header cell?',
            options: ['<td>', '<th>', '<tr>', '<head>'],
            answer: 1,
            explanation: '<th> creates a header cell; <td> creates regular data cells.',
          },
          {
            question: 'What is the proper use of HTML <table> elements?',
            options: [
              'Page navigation bars',
              'Structured rows and columns of data',
              'Rounding card corners',
              'Centering buttons',
            ],
            answer: 1,
            explanation: 'Use Flexbox/Grid for layouts and reserve tables for tabular data.',
          },
        ],
      },
      {
        id: 'html-7',
        level: 'Intermediate',
        title: 'Responsive Media & Meta Tags',
        duration: '14 min',
        summary: 'Make web pages look crisp on phones with viewport meta and lazy images.',
        concept:
          'The viewport meta tag tells mobile browsers not to shrink desktop layouts into tiny text. You can also speed up loading with loading="lazy" on below-the-fold images and use <figure>/<figcaption> for captioned visuals.',
        code: `<meta name="viewport" content="width=device-width, initial-scale=1.0" />\n\n<figure>\n  <img\n    src="code-lab.jpg"\n    alt="Students practicing HTML on laptops"\n    loading="lazy"\n  />\n  <figcaption>Hands-on coding builds confidence fast.</figcaption>\n</figure>`,
        tip: 'Always include width, height, or CSS aspect-ratio on images to avoid layout jump.',
        quiz: [
          {
            question: 'Which tag tells mobile browsers to match the screen width?',
            options: [
              '<meta name="mobile" />',
              '<meta name="viewport" content="width=device-width, initial-scale=1.0" />',
              '<responsive />',
              '<link rel="mobile" />',
            ],
            answer: 1,
            explanation: 'The viewport meta tag enables proper responsive scaling on phones.',
          },
          {
            question: 'What does loading="lazy" do on an <img> element?',
            options: [
              'Blurs the image',
              'Delays loading until the user scrolls near it',
              'Converts it to SVG',
              'Hides it on mobile',
            ],
            answer: 1,
            explanation: 'Lazy loading saves bandwidth and makes initial page loads faster.',
          },
        ],
      },
    ],
  },
  {
    id: 'css',
    name: 'CSS',
    shortCode: 'C3',
    tagline: 'Style layouts, colors, and smooth playful animations.',
    description:
      'Bring HTML to life with Flexbox, CSS Grid, responsive media queries, variables, and crisp hover transitions.',
    level: 'Beginner–Intermediate',
    duration: '7 hrs',
    accent: 'emerald',
    badgeBg: 'bg-emerald-600 text-white',
    softBg: 'bg-violet-500/10 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300',
    ringColor: 'group-hover:border-violet-500/50',
    barColor: 'bg-violet-500',
    iconBg: 'from-violet-600 to-emerald-500',
    lessons: [
      {
        id: 'css-1',
        level: 'Beginner',
        title: 'Colors & Typography',
        duration: '8 min',
        summary: 'Pick clean fonts, comfortable spacing, and accessible contrast.',
        concept:
          'CSS rules target elements with selectors and apply property: value pairs. Good line-height (1.5–1.6) and strong color contrast make text effortless to read.',
        code: `body {\n  font-family: "Inter", sans-serif;\n  color: #0f172a;\n  background: #f6f8fc;\n  line-height: 1.6;\n}\n\nh1 {\n  font-size: 2.25rem;\n  letter-spacing: -0.025em;\n}`,
        tip: 'Use rem units for font sizes so text scales nicely for all users.',
        quiz: [
          {
            question: 'Which unit scales relative to the root font size?',
            options: ['px', 'rem', 'cm', 'pt'],
            answer: 1,
            explanation: 'rem (root em) scales cleanly when users adjust browser text size.',
          },
          {
            question: 'What is a comfortable line-height for body paragraphs?',
            options: ['0.8', '1.0', '1.5 to 1.6', '3.5'],
            answer: 2,
            explanation: 'A line-height of 1.5–1.6 gives text comfortable vertical breathing room.',
          },
        ],
      },
      {
        id: 'css-2',
        level: 'Beginner',
        title: 'Box Model & Rounded Cards',
        duration: '10 min',
        summary: 'Control padding, borders, margins, and soft shadows.',
        concept:
          'Every element is a box made of content, padding, border, and margin. Setting box-sizing: border-box prevents widths from unexpectedly growing.',
        code: `.card {\n  box-sizing: border-box;\n  padding: 24px;\n  border-radius: 20px;\n  background: #ffffff;\n  border: 1px solid #e2e8f0;\n  box-shadow: 0 10px 30px rgba(15, 23, 42, 0.06);\n}`,
        tip: 'Generous padding makes cards feel calm and uncluttered.',
        quiz: [
          {
            question: 'Which property adds breathing room *inside* a card’s border?',
            options: ['margin', 'padding', 'outline', 'offset'],
            answer: 1,
            explanation: 'padding sits between the content and the border.',
          },
          {
            question: 'What does border-radius: 20px do?',
            options: [
              'Makes text bigger',
              'Rounds the corners of the element',
              'Adds a thick border',
              'Moves the element right',
            ],
            answer: 1,
            explanation: 'border-radius curves all four corners smoothly.',
          },
        ],
      },
      {
        id: 'css-3',
        level: 'Beginner',
        title: 'Flexbox Alignment',
        duration: '12 min',
        summary: 'Line up buttons, navbars, and badges in one clean line.',
        concept:
          'display: flex turns a container into a flexible row or column. Use justify-content, align-items, and gap to align items without fragile hacks.',
        code: `.navbar {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 16px;\n}`,
        tip: 'Prefer gap over adding margins to every child item.',
        quiz: [
          {
            question: 'Which Flexbox property spaces items evenly to opposite ends?',
            options: [
              'align-items: center',
              'justify-content: space-between',
              'flex-wrap: nowrap',
              'gap: 0',
            ],
            answer: 1,
            explanation: 'space-between pushes the first item left and the last item right.',
          },
          {
            question: 'Which property adds clean space between flex children?',
            options: ['gap', 'padding', 'line-height', 'float'],
            answer: 0,
            explanation: 'gap creates consistent spacing between items without outer margins.',
          },
        ],
      },
      {
        id: 'css-4',
        level: 'Beginner',
        title: 'Grid & Hover Transitions',
        duration: '14 min',
        summary: 'Build responsive card grids and silky hover lifts.',
        concept:
          'CSS Grid creates adaptive multi-column layouts in two lines with repeat(auto-fit, minmax()). Pair transform with transition for smooth 60fps hover effects.',
        code: `.grid {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));\n  gap: 20px;\n}\n\n.card:hover {\n  transform: translateY(-4px);\n  transition: transform 0.25s ease;\n}`,
        tip: 'Animate transform and opacity for the smoothest performance.',
        quiz: [
          {
            question: 'What does translateY(-4px) do on hover?',
            options: [
              'Moves the card 4px up',
              'Moves the card 4px down',
              'Shrinks the card',
              'Rotates the card',
            ],
            answer: 0,
            explanation: 'Negative Y values lift an element upward smoothly.',
          },
          {
            question: 'Which two properties are best to animate for smooth 60fps UI?',
            options: ['width and top', 'transform and opacity', 'margin and border', 'height and left'],
            answer: 1,
            explanation: 'transform and opacity are GPU-friendly and avoid layout reflows.',
          },
        ],
      },
      {
        id: 'css-5',
        level: 'Intermediate',
        title: 'Responsive Media Queries',
        duration: '16 min',
        summary: 'Adapt layouts gracefully from phones to tablets and widescreens.',
        concept:
          'Start with clean mobile styles first, then layer larger layouts using @media (min-width: ...). That way phones get a crisp single column automatically and desktops expand neatly.',
        code: `.cards {\n  display: grid;\n  grid-template-columns: 1fr;\n  gap: 16px;\n}\n\n@media (min-width: 768px) {\n  .cards {\n    grid-template-columns: repeat(2, 1fr);\n  }\n}\n\n@media (min-width: 1024px) {\n  .cards {\n    grid-template-columns: repeat(3, 1fr);\n  }\n}`,
        tip: 'Mobile-first CSS (min-width) usually means less override code and cleaner breakpoints.',
        quiz: [
          {
            question: 'Which media query targets screens 768px wide and larger?',
            options: [
              '@media (max-width: 768px)',
              '@media (min-width: 768px)',
              '@media (width < 768px)',
              '@screen 768px',
            ],
            answer: 1,
            explanation: 'min-width: 768px applies styles when the viewport is at least 768px wide.',
          },
          {
            question: 'How many columns does .cards show on a 390px phone screen?',
            options: ['1 column', '2 columns', '3 columns', '4 columns'],
            answer: 0,
            explanation: 'Below 768px, the default mobile-first 1fr single-column rule applies.',
          },
        ],
      },
      {
        id: 'css-6',
        level: 'Intermediate',
        title: 'Flexbox Wrapping & Sizing',
        duration: '15 min',
        summary: 'Stop flex items from squishing on narrow screens with flex-wrap.',
        concept:
          'By default, Flexbox squeezes all items onto one row. Adding flex-wrap: wrap lets cards drop cleanly onto a new line. Pair it with flex: 1 1 240px so cards share space evenly and never shrink too narrow.',
        code: `.row {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 20px;\n}\n\n.tile {\n  flex: 1 1 240px;\n  padding: 20px;\n  border-radius: 16px;\n  background: #eff6ff;\n}`,
        tip: 'The shorthand flex: 1 1 240px sets grow=1, shrink=1, and base width=240px.',
        quiz: [
          {
            question: 'Which CSS property lets flex items move onto a new line?',
            options: ['flex-break: yes', 'flex-wrap: wrap', 'overflow: next', 'display: stack'],
            answer: 1,
            explanation: 'flex-wrap: wrap allows children to wrap cleanly onto multiple rows.',
          },
          {
            question: 'In flex: 1 1 240px, what does 240px represent?',
            options: ['Maximum height', 'Preferred base size', 'Margin width', 'Border thickness'],
            answer: 1,
            explanation: 'The third value (flex-basis) sets each item’s starting ideal size.',
          },
        ],
      },
      {
        id: 'css-7',
        level: 'Intermediate',
        title: 'CSS Variables & Themes',
        duration: '15 min',
        summary: 'Reuse colors cleanly and build instant dark/light themes with :root.',
        concept:
          'Custom properties (CSS variables) start with -- and are read using var(). Define your palette once inside :root, then swap those variables inside a .dark class to restyle the entire app in one line.',
        code: `:root {\n  --bg: #f6f8fc;\n  --text: #0f172a;\n  --accent: #2563eb;\n}\n\n.dark {\n  --bg: #0b1120;\n  --text: #f1f5f9;\n  --accent: #3b82f6;\n}\n\nbody {\n  background: var(--bg);\n  color: var(--text);\n}`,
        tip: 'Change --accent in one spot and every button using var(--accent) updates together.',
        quiz: [
          {
            question: 'What prefix must every CSS custom property (variable) start with?',
            options: ['$', '@', '--', 'var-'],
            answer: 2,
            explanation: 'CSS variables always start with double dashes, like --accent.',
          },
          {
            question: 'Which CSS function reads the value of --bg?',
            options: ['get(--bg)', 'var(--bg)', 'use(--bg)', 'css(--bg)'],
            answer: 1,
            explanation: 'Use var(--bg) wherever you want the variable’s value applied.',
          },
        ],
      },
    ],
  },
  {
    id: 'cpp',
    name: 'C++',
    shortCode: 'C+',
    tagline: 'Blazing-fast performance for games, systems, and DSA.',
    description:
      'Step up from C with iostream, clean strings, functions, and problem-solving skills loved in competitive coding and game engines.',
    level: 'Beginner Friendly',
    duration: '5 hrs',
    accent: 'blue',
    badgeBg: 'bg-indigo-600 text-white',
    softBg: 'bg-indigo-500/10 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300',
    ringColor: 'group-hover:border-indigo-500/50',
    barColor: 'bg-indigo-600 dark:bg-indigo-400',
    iconBg: 'from-indigo-600 to-blue-500',
    lessons: [
      {
        id: 'cpp-1',
        level: 'Beginner',
        title: 'Intro & Syntax',
        duration: '10 min',
        summary: 'Print text cleanly using <iostream> and cout.',
        concept:
          'C++ builds on C with modern tools for fast, structured programs. Include <iostream> to print to the screen with cout <<, and add using namespace std; so you can skip writing std:: before cout and endl.',
        code: `#include <iostream>\nusing namespace std;\n\nint main() {\n  cout << "Hello, C++ coder!" << endl;\n  cout << "Ready for stdcodeway." << endl;\n  return 0;\n}`,
        tip: 'Think of << as arrows pushing data out to the screen (cout).',
        quiz: [
          {
            question: 'Which header lets you use cout in C++?',
            options: ['<stdio.h>', '<iostream>', '<string>', '<vector>'],
            answer: 1,
            explanation: '<iostream> provides standard input/output streams like cout and cin.',
          },
          {
            question: 'Which operator sends text to cout in C++?',
            options: ['>>', '<<', '->', '::'],
            answer: 1,
            explanation: 'The insertion operator (<<) sends values into the output stream.',
          },
        ],
      },
      {
        id: 'cpp-2',
        level: 'Beginner',
        title: 'Variables & Data Types',
        duration: '12 min',
        summary: 'Store numbers, decimals, booleans, and real strings in C++.',
        concept:
          'Just like Java, C++ uses explicit types: int for whole numbers, double for decimals, bool for true/false, and string (via <string>) for text — much easier to work with than raw C char arrays.',
        code: `#include <iostream>\n#include <string>\nusing namespace std;\n\nint main() {\n  string player = "Riya";\n  int level = 4;\n  double accuracy = 92.5;\n  bool online = true;\n\n  cout << player << " | Level " << level << endl;\n  cout << "Accuracy: " << accuracy << "% | Online: " << online << endl;\n  return 0;\n}`,
        tip: 'By default, cout prints bool values as 1 (true) and 0 (false).',
        quiz: [
          {
            question: 'Which keyword declares a true/false variable in C++?',
            options: ['boolean', 'bool', 'bit', 'flag'],
            answer: 1,
            explanation: 'C++ spells the boolean type bool.',
          },
          {
            question: 'What does cout print for bool online = true; by default?',
            options: ['true', 'YES', '1', 'on'],
            answer: 2,
            explanation: 'Without boolalpha, C++ prints true as 1 and false as 0.',
          },
        ],
      },
      {
        id: 'cpp-3',
        level: 'Beginner',
        title: 'Loops & Conditions',
        duration: '14 min',
        summary: 'Combine if/else decisions with clean for loops in C++.',
        concept:
          'C++ uses if, else if, and else to branch logic and for loops to repeat blocks a set number of times. Put a condition inside a loop to react differently to every item or round.',
        code: `#include <iostream>\nusing namespace std;\n\nint main() {\n  for (int round = 1; round <= 4; round++) {\n    if (round == 4) {\n      cout << "Final Boss Round!" << endl;\n    } else {\n      cout << "Round " << round << " cleared" << endl;\n    }\n  }\n  return 0;\n}`,
        tip: 'Use == to compare values inside an if condition; single = assigns.',
        quiz: [
          {
            question: 'How many times does the loop above print output?',
            options: ['3 times', '4 times', '5 times', '1 time'],
            answer: 1,
            explanation: 'It runs for round = 1, 2, 3, and 4 — four lines total.',
          },
          {
            question: 'What prints when round equals 4?',
            options: ['Round 4 cleared', 'Final Boss Round!', 'Nothing', 'Error'],
            answer: 1,
            explanation: 'When round == 4 is true, the if branch runs instead of else.',
          },
        ],
      },
      {
        id: 'cpp-4',
        level: 'Beginner',
        title: 'Functions',
        duration: '14 min',
        summary: 'Write reusable C++ functions with return types and parameters.',
        concept:
          'Functions break big programs into named, testable pieces. Write the return type (like int or string), the function name, and typed parameters in parentheses, then send back a result using return.',
        code: `#include <iostream>\nusing namespace std;\n\nint calcXP(int lessons, int bonus) {\n  return lessons * 50 + bonus;\n}\n\nint main() {\n  int total = calcXP(3, 40);\n  cout << "Total XP: " << total << endl;\n  return 0;\n}`,
        tip: 'Define helper functions above main() so the compiler knows about them first.',
        quiz: [
          {
            question: 'What does calcXP(3, 40) return?',
            options: ['120', '150', '190', '200'],
            answer: 2,
            explanation: '3 * 50 + 40 = 150 + 40 = 190.',
          },
          {
            question: 'Which return type is used when a function returns nothing?',
            options: ['none', 'null', 'empty', 'void'],
            answer: 3,
            explanation: 'Use void when a function performs an action without returning a value.',
          },
        ],
      },
      {
        id: 'cpp-5',
        level: 'Beginner',
        title: 'Mini-Project: Score Tracker',
        duration: '18 min',
        summary: 'Build a small grade & score tracker using arrays, loops, and functions.',
        concept:
          'Put everything together! This mini-project stores quiz scores in an array, loops through them to calculate the total and average, and calls a helper function to award a student grade label.',
        code: `#include <iostream>\n#include <string>\nusing namespace std;\n\nstring getGrade(int avg) {\n  if (avg >= 90) return "A";\n  if (avg >= 75) return "B";\n  return "C";\n}\n\nint main() {\n  int scores[3] = {88, 94, 91};\n  int sum = 0;\n\n  for (int i = 0; i < 3; i++) {\n    sum += scores[i];\n  }\n\n  int avg = sum / 3;\n  cout << "Average: " << avg << endl;\n  cout << "Grade: " << getGrade(avg) << endl;\n  return 0;\n}`,
        tip: 'Try changing the scores in the Playground simulator to test grades A, B, and C!',
        quiz: [
          {
            question: 'What is the average printed for {88, 94, 91}?',
            options: ['88', '90', '91', '94'],
            answer: 2,
            explanation: '88 + 94 + 91 = 273, and 273 / 3 = 91.',
          },
          {
            question: 'Which grade does getGrade(82) return?',
            options: ['"A"', '"B"', '"C"', '"D"'],
            answer: 1,
            explanation: '82 is less than 90, so the second condition (avg >= 75) returns "B".',
          },
        ],
      },
    ],
  },
  {
    id: 'javascript',
    name: 'JavaScript',
    shortCode: 'JS',
    tagline: 'Bring websites to life with real interactive logic.',
    description:
      'Power buttons, games, APIs, and full-stack web apps with the language built directly into every browser.',
    level: 'Beginner Friendly',
    duration: '5 hrs',
    accent: 'emerald',
    badgeBg: 'bg-emerald-600 text-white',
    softBg: 'bg-emerald-500/10 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300',
    ringColor: 'group-hover:border-emerald-500/50',
    barColor: 'bg-emerald-500',
    iconBg: 'from-emerald-500 to-blue-600',
    lessons: [
      {
        id: 'js-1',
        level: 'Beginner',
        title: 'Intro & Syntax',
        duration: '8 min',
        summary: 'Print messages right in the browser console with console.log().',
        concept:
          'JavaScript runs right inside every web browser — no compiler needed! Use console.log() to inspect values, debug logic, and test code instantly. Single-line comments start with //.',
        code: `// My first JavaScript program\nconsole.log("Hello, stdcodeway!");\nconsole.log("2 + 3 =", 2 + 3);`,
        tip: 'Semicolons are optional in JS, though keeping them consistent prevents surprises.',
        quiz: [
          {
            question: 'Which command prints output to the browser console?',
            options: ['print()', 'cout <<', 'console.log()', 'System.out.println()'],
            answer: 2,
            explanation: 'JavaScript uses console.log(...) to output values.',
          },
          {
            question: 'How do you write a single-line comment in JavaScript?',
            options: ['# comment', '// comment', '<!-- comment -->', '** comment'],
            answer: 1,
            explanation: 'Two forward slashes (//) start a single-line comment.',
          },
        ],
      },
      {
        id: 'js-2',
        level: 'Beginner',
        title: 'Variables & Template Strings',
        duration: '10 min',
        summary: 'Store changing data with let, constants with const, and build strings cleanly.',
        concept:
          'Prefer const for values that should not be reassigned and let for values that change (like a score or counter). Wrap strings in backticks (`) to embed variables with ${name}.',
        code: `const student = "Kabir";\nlet xp = 120;\nxp = xp + 50;\n\nconsole.log(\`\${student} now has \${xp} XP!\`);`,
        tip: 'Avoid var in modern JavaScript — stick to const and let.',
        quiz: [
          {
            question: 'Which keyword declares a variable that cannot be reassigned?',
            options: ['let', 'const', 'var', 'mut'],
            answer: 1,
            explanation: 'const prevents reassigning the variable reference.',
          },
          {
            question: 'Which quotes enable ${variable} interpolation in JS?',
            options: ['Single quotes', 'Double quotes', 'Backticks ` `', 'Angle brackets'],
            answer: 2,
            explanation: 'Template literals use backticks (`) with ${...} placeholders.',
          },
        ],
      },
      {
        id: 'js-3',
        level: 'Beginner',
        title: 'Loops & Conditions',
        duration: '12 min',
        summary: 'Make smart decisions with === and repeat actions with for loops.',
        concept:
          'Use strict equality (===) in JavaScript so values must match both value and type. Pair if/else with for loops to process arrays and game rounds.',
        code: `const scores = [40, 85, 62];\n\nfor (let i = 0; i < scores.length; i++) {\n  if (scores[i] >= 60) {\n    console.log(\`Test \${i + 1}: Passed (\${scores[i]})\`);\n  } else {\n    console.log(\`Test \${i + 1}: Try again\`);\n  }\n}`,
        tip: 'Always prefer === over == to avoid sneaky type conversion bugs.',
        quiz: [
          {
            question: 'Why prefer === instead of == in JavaScript?',
            options: [
              '=== is shorter',
              '=== checks both value and type',
              '== only works on strings',
              '== causes syntax errors',
            ],
            answer: 1,
            explanation: 'Strict equality (===) ensures 5 === "5" is false instead of coercing types.',
          },
          {
            question: 'How many tests pass (>= 60) in [40, 85, 62]?',
            options: ['1', '2', '3', '0'],
            answer: 1,
            explanation: '85 and 62 are both >= 60, so 2 tests pass.',
          },
        ],
      },
      {
        id: 'js-4',
        level: 'Beginner',
        title: 'Functions & Arrow Syntax',
        duration: '14 min',
        summary: 'Write classic functions and short modern arrow functions.',
        concept:
          'Functions package reusable logic. Modern JavaScript also offers compact arrow functions like const double = (n) => n * 2 — super clean for callbacks and array helpers.',
        code: `function greet(name) {\n  return \`Welcome back, \${name}!\`;\n}\n\nconst addBonus = (xp, bonus) => xp + bonus;\n\nconsole.log(greet("Ananya"));\nconsole.log("Updated XP:", addBonus(100, 35));`,
        tip: 'Single-expression arrow functions return automatically without writing return.',
        quiz: [
          {
            question: 'What does const square = (n) => n * n; return for square(4)?',
            options: ['8', '16', '4', 'undefined'],
            answer: 1,
            explanation: '4 * 4 evaluates to 16 and returns automatically.',
          },
          {
            question: 'Which symbol defines an arrow function in JavaScript?',
            options: ['->', '=>', '::', '>>'],
            answer: 1,
            explanation: 'JavaScript arrow functions use the fat arrow (=>).',
          },
        ],
      },
      {
        id: 'js-5',
        level: 'Beginner',
        title: 'Mini-Project: XP Rank Calculator',
        duration: '16 min',
        summary: 'Combine arrays, loops, arrow functions, and conditions into a live rank tool.',
        concept:
          'This mini-project totals a list of quest rewards using a for...of loop, checks the player’s XP tier, and logs a personalized rank summary — run it live in the JS Playground!',
        code: `const quests = [50, 30, 80, 60];\n\nconst getTotal = (list) => {\n  let total = 0;\n  for (const pts of list) {\n    total += pts;\n  }\n  return total;\n};\n\nconst totalXP = getTotal(quests);\nconst rank = totalXP >= 200 ? "Pro Coder" : "Rising Star";\n\nconsole.log(\`Total XP: \${totalXP}\`);\nconsole.log(\`Rank unlocked: \${rank}\`);`,
        tip: 'Open this in the Playground to tweak quests and watch live JS output immediately!',
        quiz: [
          {
            question: 'What is totalXP for [50, 30, 80, 60]?',
            options: ['160', '200', '220', '240'],
            answer: 2,
            explanation: '50 + 30 + 80 + 60 = 220 XP.',
          },
          {
            question: 'Which rank is unlocked when totalXP is 220?',
            options: ['"Rising Star"', '"Pro Coder"', '"Beginner"', 'Nothing'],
            answer: 1,
            explanation: 'Since 220 >= 200, the ternary expression picks "Pro Coder".',
          },
        ],
      },
    ],
  },
];

export const TOTAL_LESSONS = LANGUAGES.reduce((sum, lang) => sum + lang.lessons.length, 0);

export function getLanguageById(id) {
  return LANGUAGES.find((l) => l.id === id) || LANGUAGES[0];
}

export const LANGUAGES = [
  {
    id: 'java',
    name: 'Java',
    shortCode: 'Jv',
    tagline: 'Object-oriented power for apps, games, and Android.',
    description:
      'Build rock-solid software with classes, loops, and strong typing — a favorite for university CS and real-world apps.',
    level: 'Beginner–Intermediate',
    duration: '6 hrs',
    accent: 'blue',
    badgeBg: 'bg-blue-600 text-white',
    softBg: 'bg-blue-500/10 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300',
    ringColor: 'group-hover:border-blue-500/50',
    barColor: 'bg-blue-600 dark:bg-blue-500',
    iconBg: 'from-blue-600 to-indigo-600',
    lessons: [
      {
        id: 'java-1',
        title: 'Hello World & main()',
        duration: '10 min',
        summary: 'Every Java program starts inside a class and runs statements from its main method.',
        concept:
          'Java organizes code inside classes. The public static void main(String[] args) method is the entry point the JVM calls first, and System.out.println() prints a line to the console.',
        code: `public class Main {\n  public static void main(String[] args) {\n    System.out.println("Hello, stdcodeway!");\n    System.out.println("Let's build something cool.");\n  }\n}`,
        tip: 'Don’t forget the semicolon ; at the end of every Java statement!',
      },
      {
        id: 'java-2',
        title: 'Variables & Data Types',
        duration: '12 min',
        summary: 'Store numbers, text, and booleans safely with Java’s explicit types.',
        concept:
          'Java is statically typed, which means you declare what kind of value a variable holds: int for whole numbers, double for decimals, boolean for true/false, and String for text.',
        code: `public class Main {\n  public static void main(String[] args) {\n    String name = "Aarav";\n    int level = 3;\n    double score = 94.5;\n    boolean active = true;\n\n    System.out.println(name + " is Level " + level);\n    System.out.println("Score: " + score + " | Active: " + active);\n  }\n}`,
        tip: 'Strings use double quotes (" "), while single char values use single quotes (\' \').',
      },
      {
        id: 'java-3',
        title: 'If / Else Decisions',
        duration: '14 min',
        summary: 'Teach your program to react differently based on conditions.',
        concept:
          'Use if, else if, and else to branch logic when a condition evaluates to true or false. Comparison operators like >=, ==, and != help evaluate scores and states.',
        code: `public class Main {\n  public static void main(String[] args) {\n    int xp = 180;\n\n    if (xp >= 200) {\n      System.out.println("Level Up Unlocked!");\n    } else if (xp >= 100) {\n      System.out.println("Halfway to the next level!");\n    } else {\n      System.out.println("Keep playing to earn XP.");\n    }\n  }\n}`,
        tip: 'Use .equals() to compare Strings in Java instead of ==.',
      },
      {
        id: 'java-4',
        title: 'For Loops & Repetition',
        duration: '15 min',
        summary: 'Repeat actions cleanly without copying and pasting lines of code.',
        concept:
          'A for loop has three parts: start value, keep-going condition, and step update. It is ideal when you know how many times you want to repeat a task.',
        code: `public class Main {\n  public static void main(String[] args) {\n    for (int i = 1; i <= 5; i++) {\n      System.out.println("Combo hit #" + i);\n    }\n  }\n}`,
        tip: 'Watch out for off-by-one bugs: i <= 5 runs 5 times starting from 1.',
      },
    ],
  },
  {
    id: 'python',
    name: 'Python',
    shortCode: 'Py',
    tagline: 'Readable, playful syntax for AI, automation, and logic.',
    description:
      'Write clean code that reads like English. Solve puzzles fast and explore lists, functions, and data science.',
    level: 'Beginner Friendly',
    duration: '5 hrs',
    accent: 'emerald',
    badgeBg: 'bg-emerald-600 text-white',
    softBg: 'bg-emerald-500/10 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300',
    ringColor: 'group-hover:border-emerald-500/50',
    barColor: 'bg-emerald-500',
    iconBg: 'from-emerald-500 to-teal-600',
    lessons: [
      {
        id: 'py-1',
        title: 'Print & Clean Syntax',
        duration: '8 min',
        summary: 'Say hello in one crisp line — no semicolons or boilerplate required.',
        concept:
          'Python focuses on readability. You can print text or math results straight away with print(), and Python uses indentation instead of curly braces to group code.',
        code: `print("Hello from Python!")\nprint("2 + 3 =", 2 + 3)\nprint("Coding feels like magic!")`,
        tip: 'You can pass multiple items to print() separated by commas.',
      },
      {
        id: 'py-2',
        title: 'Variables & f-Strings',
        duration: '10 min',
        summary: 'Create variables on the fly and embed them cleanly in messages.',
        concept:
          'Python automatically figures out variable types. Prefix a string with f to insert variables right inside curly braces — called an f-string.',
        code: `player = "Maya"\nscore = 420\nrank = "Coder"\n\nprint(f"{player} earned {score} pts ({rank})")\nprint("Double score:", score * 2)`,
        tip: 'Use snake_case (like high_score) for variable names in Python.',
      },
      {
        id: 'py-3',
        title: 'Lists & Loops',
        duration: '12 min',
        summary: 'Store collections of items and loop through them effortlessly.',
        concept:
          'A list keeps multiple values in order inside square brackets []. A for loop visits every item one by one without manual counters.',
        code: `languages = ["Java", "Python", "C", "HTML", "CSS"]\n\nfor lang in languages:\n    print("Learning:", lang)`,
        tip: 'Indented lines (4 spaces) belong inside the loop body.',
      },
      {
        id: 'py-4',
        title: 'Functions That Return',
        duration: '14 min',
        summary: 'Package reusable logic into named blocks with def.',
        concept:
          'Functions accept inputs (parameters), do work, and send back a result using return. They keep larger programs neat and easy to test.',
        code: `def calc_xp(lessons, games):\n    return lessons * 50 + games * 30\n\ntotal = calc_xp(4, 2)\nprint("Total XP:", total)`,
        tip: 'Write small functions that each do one clear job.',
      },
    ],
  },
  {
    id: 'c',
    name: 'C',
    shortCode: 'C',
    tagline: 'Master how computers really work under the hood.',
    description:
      'Learn fast, low-level fundamentals including printf, types, loops, and memory thinking that unlock every other language.',
    level: 'Core Foundations',
    duration: '7 hrs',
    accent: 'purple',
    badgeBg: 'bg-purple-600 text-white',
    softBg: 'bg-purple-500/10 text-purple-700 dark:bg-purple-500/15 dark:text-purple-300',
    ringColor: 'group-hover:border-purple-500/50',
    barColor: 'bg-purple-600 dark:bg-purple-500',
    iconBg: 'from-purple-600 to-violet-600',
    lessons: [
      {
        id: 'c-1',
        title: 'Headers & printf()',
        duration: '10 min',
        summary: 'Include stdio.h and display formatted text from main().',
        concept:
          'C gives you direct control. To print text, include the standard input/output library with #include <stdio.h>, then call printf() and end lines with \\n.',
        code: `#include <stdio.h>\n\nint main() {\n  printf("Hello, C programmer!\\n");\n  printf("Fast, clean, foundational.\\n");\n  return 0;\n}`,
        tip: 'return 0; tells the operating system your program finished cleanly.',
      },
      {
        id: 'c-2',
        title: 'Format Specifiers',
        duration: '12 min',
        summary: 'Print integers, floats, and characters with %d, %f, and %c.',
        concept:
          'Inside printf(), placeholders like %d (int), %.1f (float with 1 decimal), and %s (string) tell C how to format each variable.',
        code: `#include <stdio.h>\n\nint main() {\n  int age = 19;\n  float gpa = 3.8;\n  printf("Age: %d\\n", age);\n  printf("GPA: %.1f\\n", gpa);\n  return 0;\n}`,
        tip: 'Match each % specifier in order with the variable after the comma.',
      },
      {
        id: 'c-3',
        title: 'Conditions & Logic',
        duration: '14 min',
        summary: 'Combine comparisons with && (AND) and || (OR).',
        concept:
          'C evaluates conditions to non-zero (true) or 0 (false). Logical operators let you test multiple rules at the same time.',
        code: `#include <stdio.h>\n\nint main() {\n  int score = 88;\n  if (score >= 90) {\n    printf("Grade: A\\n");\n  } else if (score >= 75) {\n    printf("Grade: B\\n");\n  } else {\n    printf("Keep practicing!\\n");\n  }\n  return 0;\n}`,
        tip: 'Accidentally writing = instead of == assigns instead of comparing.',
      },
      {
        id: 'c-4',
        title: 'Loops & Arrays',
        duration: '15 min',
        summary: 'Iterate over fixed-size arrays using index numbers.',
        concept:
          'Arrays in C hold elements of the same type right next to each other in memory. Indexing always starts at 0 and ends at length - 1.',
        code: `#include <stdio.h>\n\nint main() {\n  int scores[4] = {10, 20, 30, 40};\n  for (int i = 0; i < 4; i++) {\n    printf("Item %d = %d\\n", i, scores[i]);\n  }\n  return 0;\n}`,
        tip: 'Never read past the last index of an array in C.',
      },
    ],
  },
  {
    id: 'html',
    name: 'HTML',
    shortCode: 'H5',
    tagline: 'Structure real web pages with semantic building blocks.',
    description:
      'Turn blank browser tabs into structured portfolios, cards, forms, and interactive layouts using modern HTML5.',
    level: 'Beginner Friendly',
    duration: '4 hrs',
    accent: 'blue',
    badgeBg: 'bg-blue-600 text-white',
    softBg: 'bg-sky-500/10 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300',
    ringColor: 'group-hover:border-sky-500/50',
    barColor: 'bg-sky-500',
    iconBg: 'from-sky-500 to-blue-600',
    lessons: [
      {
        id: 'html-1',
        title: 'Headings, Text & Links',
        duration: '8 min',
        summary: 'Structure a readable page using semantic heading tags.',
        concept:
          'HTML uses tags wrapped in angle brackets. Use one <h1> per page for the main title, <h2> for sections, <p> for paragraphs, and <a> for clickable links.',
        code: `<main>\n  <h1>Welcome to My Page</h1>\n  <p>I am learning web dev on <strong>stdcodeway</strong>.</p>\n  <a href="https://example.com">Explore Resources</a>\n</main>`,
        tip: 'Always include meaningful alt text on images for accessibility.',
      },
      {
        id: 'html-2',
        title: 'Lists & Navigation',
        duration: '10 min',
        summary: 'Organize menu links and step-by-step lists cleanly.',
        concept:
          'Unordered lists (<ul>) create bullet groups, while ordered lists (<ol>) number each step. Wrap main menus inside a <nav> element.',
        code: `<nav>\n  <ul>\n    <li><a href="#home">Home</a></li>\n    <li><a href="#courses">Courses</a></li>\n    <li><a href="#games">Games</a></li>\n  </ul>\n</nav>`,
        tip: 'Using <header>, <nav>, <main>, and <footer> boosts SEO and readability.',
      },
      {
        id: 'html-3',
        title: 'Cards & Semantic Sections',
        duration: '12 min',
        summary: 'Group related content inside <article> and <section>.',
        concept:
          'Instead of nesting endless <div> tags, choose semantic elements like <article> for standalone cards and <section> for grouped themes.',
        code: `<article class="card">\n  <h2>Daily Coding Quest</h2>\n  <p>Solve 2 quick bugs and claim 50 XP.</p>\n  <button type="button">Start Quest</button>\n</article>`,
        tip: 'Set type="button" on buttons that do not submit a form.',
      },
      {
        id: 'html-4',
        title: 'Forms & Inputs',
        duration: '14 min',
        summary: 'Collect student feedback, logins, and quiz answers.',
        concept:
          'Forms combine <label> and <input> elements. Connecting label htmlFor/for to an input id makes forms accessible and easy to click.',
        code: `<form>\n  <label for="username">Student Name</label>\n  <input id="username" type="text" placeholder="Enter your name" />\n  <button type="submit">Join Class</button>\n</form>`,
        tip: 'Use built-in input types like email, number, and password for free UX.',
      },
    ],
  },
  {
    id: 'css',
    name: 'CSS',
    shortCode: 'C3',
    tagline: 'Style layouts, colors, and smooth playful animations.',
    description:
      'Bring HTML to life with Flexbox, CSS Grid, responsive breakpoints, rounded cards, and crisp hover transitions.',
    level: 'Beginner Friendly',
    duration: '5 hrs',
    accent: 'emerald',
    badgeBg: 'bg-emerald-600 text-white',
    softBg: 'bg-violet-500/10 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300',
    ringColor: 'group-hover:border-violet-500/50',
    barColor: 'bg-violet-500',
    iconBg: 'from-violet-600 to-emerald-500',
    lessons: [
      {
        id: 'css-1',
        title: 'Colors & Typography',
        duration: '8 min',
        summary: 'Pick clean fonts, comfortable spacing, and accessible contrast.',
        concept:
          'CSS rules target elements with selectors and apply property: value pairs. Good line-height (1.5–1.6) and strong color contrast make text effortless to read.',
        code: `body {\n  font-family: "Inter", sans-serif;\n  color: #0f172a;\n  background: #f6f8fc;\n  line-height: 1.6;\n}\n\nh1 {\n  font-size: 2.25rem;\n  letter-spacing: -0.025em;\n}`,
        tip: 'Use rem units for font sizes so text scales nicely for all users.',
      },
      {
        id: 'css-2',
        title: 'Box Model & Rounded Cards',
        duration: '10 min',
        summary: 'Control padding, borders, margins, and soft shadows.',
        concept:
          'Every element is a box made of content, padding, border, and margin. Setting box-sizing: border-box prevents widths from unexpectedly growing.',
        code: `.card {\n  box-sizing: border-box;\n  padding: 24px;\n  border-radius: 20px;\n  background: #ffffff;\n  border: 1px solid #e2e8f0;\n  box-shadow: 0 10px 30px rgba(15, 23, 42, 0.06);\n}`,
        tip: 'Generous padding makes cards feel calm and uncluttered.',
      },
      {
        id: 'css-3',
        title: 'Flexbox Alignment',
        duration: '12 min',
        summary: 'Line up buttons, navbars, and badges in one clean line.',
        concept:
          'display: flex turns a container into a flexible row or column. Use justify-content, align-items, and gap to align items without fragile hacks.',
        code: `.navbar {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 16px;\n}`,
        tip: 'Prefer gap over adding margins to every child item.',
      },
      {
        id: 'css-4',
        title: 'Grid & Hover Transitions',
        duration: '14 min',
        summary: 'Build responsive card grids and silky hover lifts.',
        concept:
          'CSS Grid creates adaptive multi-column layouts in two lines with repeat(auto-fit, minmax()). Pair transform with transition for smooth 60fps hover effects.',
        code: `.grid {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));\n  gap: 20px;\n}\n\n.card:hover {\n  transform: translateY(-4px);\n  transition: transform 0.25s ease;\n}`,
        tip: 'Animate transform and opacity for the smoothest performance.',
      },
    ],
  },
];

export const TOTAL_LESSONS = LANGUAGES.reduce((sum, lang) => sum + lang.lessons.length, 0);

export function getLanguageById(id) {
  return LANGUAGES.find((l) => l.id === id) || LANGUAGES[0];
}

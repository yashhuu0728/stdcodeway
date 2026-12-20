export const CODE_TEMPLATES = {
  python: {
    label: 'Python',
    mode: 'simulator',
    filename: 'main.py',
    hint: 'Browser simulator supports print(), variables, f-strings, arithmetic, and simple for-range loops.',
    tiers: {
      basics: {
        title: 'Variables & f-Strings',
        summary: 'Store player info, print friendly output, and repeat a simple loop.',
        code: `name = "Student"
level = 2
xp = 150

print("Welcome to stdcodeway!")
print(f"{name} is Level {level} with {xp} XP")`,
        breakdown: [
          { token: 'name', kind: 'Variable', explanation: 'Dynamic string variable holding the student’s display name.', syntax: 'name = "Student"' },
          { token: 'level', kind: 'Variable', explanation: 'Integer variable storing the current rank number.', syntax: 'level = 2' },
          { token: 'print()', kind: 'Method', explanation: 'Built-in function displaying text or variables in the console.', syntax: 'print("Hello!")' },
          { token: 'f"..."', kind: 'Keyword', explanation: 'f-string literal that embeds {variables} right inside text.', syntax: 'f"{name} has {xp} XP"' },
          { token: '=', kind: 'Operator', explanation: 'Assignment operator storing the right-hand value into a name.', syntax: 'xp = 150' },
        ],
      },
      intermediate: {
        title: 'Loop Bonus Counter',
        summary: 'Use range() loops and arithmetic expressions to calculate XP bonuses.',
        code: `streak = 3
base = 25

print(f"Streak multiplier: {streak}x")

for i in range(1, 5):
    print(f"Day {i} bonus:", i * base * streak)`,
        breakdown: [
          { token: 'for', kind: 'Keyword', explanation: 'Starts a loop repeating indented lines for each value.', syntax: 'for i in range(1, 5):' },
          { token: 'in', kind: 'Keyword', explanation: 'Connects the loop variable to the sequence being iterated.', syntax: 'for item in items:' },
          { token: 'range(1, 5)', kind: 'Method', explanation: 'Generates numbers 1, 2, 3, 4 (stop value 5 is excluded).', syntax: 'range(start, stop)' },
          { token: 'i * base * streak', kind: 'Operator', explanation: 'Multiplies values together inside print() before displaying.', syntax: 'i * 25 * 3' },
          { token: ':', kind: 'Keyword', explanation: 'Required colon ending a for/if/def header before an indented block.', syntax: 'for i in range(3):' },
        ],
      },
      project: {
        title: 'Mini-Project: XP Report',
        summary: 'Generate a multi-round quest summary report with running bonuses.',
        code: `student = "Maya"
start_xp = 120
bonus = 40

print(f"=== {student}'s Quest Report ===")
print(f"Starting XP: {start_xp}")

for round_num in range(1, 4):
    print(f"Quest #{round_num} reward: +{round_num * bonus} XP")

print(f"Bonus after 3 quests: {bonus * 6} XP")`,
        breakdown: [
          { token: 'student', kind: 'Variable', explanation: 'Holds the learner name shown inside the formatted header banner.', syntax: 'student = "Maya"' },
          { token: 'start_xp', kind: 'Variable', explanation: 'Uses Python snake_case naming for a numeric starting score.', syntax: 'start_xp = 120' },
          { token: 'round_num', kind: 'Variable', explanation: 'Loop counter taking values 1, 2, and 3 across each quest line.', syntax: 'for round_num in range(1, 4):' },
          { token: 'range(1, 4)', kind: 'Method', explanation: 'Produces 3 iterations (1, 2, 3) to print each quest summary.', syntax: 'range(1, 4)' },
          { token: 'f"..."', kind: 'Keyword', explanation: 'Evaluates expressions like {round_num * bonus} directly in text.', syntax: 'f"Reward: +{round_num * bonus}"' },
          { token: 'print()', kind: 'Method', explanation: 'Outputs each formatted line of the quest report.', syntax: 'print(message)' },
        ],
      },
    },
  },
  java: {
    label: 'Java',
    mode: 'simulator',
    filename: 'Main.java',
    hint: 'Browser simulator supports System.out.println(), variables, string + concatenation, and simple for loops.',
    tiers: {
      basics: {
        title: 'Class & Hello World',
        summary: 'Standard Java class entry point with typed variables and println().',
        code: `public class Main {
  public static void main(String[] args) {
    String course = "Java Foundations";
    int xp = 120;

    System.out.println("Hello from " + course);
    System.out.println("Starting XP: " + xp);
  }
}`,
        breakdown: [
          { token: 'public class Main', kind: 'OOP Class', explanation: 'Declares the class blueprint matching Main.java; all Java code lives in classes.', syntax: 'public class Main { ... }' },
          { token: 'main(String[] args)', kind: 'Method', explanation: 'Entry-point method the JVM runs first when launching your program.', syntax: 'public static void main(String[] args)' },
          { token: 'String', kind: 'OOP Class', explanation: 'Built-in Java class representing immutable text inside double quotes.', syntax: 'String course = "Java";' },
          { token: 'int', kind: 'Keyword', explanation: 'Primitive data type storing whole numbers without decimals.', syntax: 'int xp = 120;' },
          { token: 'System.out.println()', kind: 'Method', explanation: 'Prints a message to the console followed by a newline.', syntax: 'System.out.println("Hi");' },
          { token: '+', kind: 'Operator', explanation: 'Joins (concatenates) text Strings and values together into one line.', syntax: '"XP: " + xp' },
        ],
      },
      intermediate: {
        title: 'Loop Practice Rounds',
        summary: 'Combine typed variables with a counter-based for loop.',
        code: `public class Main {
  public static void main(String[] args) {
    String player = "Aarav";
    int bonus = 25;

    System.out.println("Training log for " + player);
    for (int i = 1; i <= 4; i++) {
      System.out.println("Round #" + i + " earned " + bonus + " XP");
    }
  }
}`,
        breakdown: [
          { token: 'for', kind: 'Keyword', explanation: 'Counter-controlled loop with start (i=1), condition (i<=4), and step (i++).', syntax: 'for (int i = 1; i <= 4; i++)' },
          { token: 'i++', kind: 'Operator', explanation: 'Increments the loop counter i by 1 after each pass.', syntax: 'i++' },
          { token: 'static', kind: 'Keyword', explanation: 'Allows main() to run directly without creating a new Main object first.', syntax: 'public static void main(...)' },
          { token: 'void', kind: 'Keyword', explanation: 'Declares that the method performs an action and returns no value.', syntax: 'void main(...)' },
          { token: 'System.out', kind: 'Object', explanation: 'Standard output stream object connected to the console.', syntax: 'System.out.println(...);' },
        ],
      },
      project: {
        title: 'Mini-Project: Badge Log',
        summary: 'Generate a clean student achievement report for multiple Java milestones.',
        code: `public class Main {
  public static void main(String[] args) {
    String student = "Riya";
    int baseXP = 50;
    int total = 200;

    System.out.println("=== " + student + "'s Java Card ===");
    for (int i = 1; i <= 3; i++) {
      System.out.println("Lesson " + i + ": +" + baseXP + " XP");
    }
    System.out.println("Current Total: " + total + " XP");
  }
}`,
        breakdown: [
          { token: 'Main', kind: 'OOP Class', explanation: 'Top-level application class wrapping the badge log program.', syntax: 'public class Main { ... }' },
          { token: 'String student', kind: 'Object', explanation: 'String object instance storing the learner’s name.', syntax: 'String student = "Riya";' },
          { token: 'baseXP / total', kind: 'Variable', explanation: 'Whole-number int variables tracking reward size and cumulative XP.', syntax: 'int total = 200;' },
          { token: 'for (...) { ... }', kind: 'Keyword', explanation: 'Repeats the lesson line 3 times for i = 1, 2, and 3.', syntax: 'for (int i = 1; i <= 3; i++)' },
          { token: 'println()', kind: 'Method', explanation: 'Outputs each formatted row of the achievement summary.', syntax: 'System.out.println("Done");' },
          { token: ';', kind: 'Keyword', explanation: 'Statement terminator required at the end of every Java instruction.', syntax: 'int x = 10;' },
        ],
      },
    },
  },
  c: {
    label: 'C',
    mode: 'simulator',
    filename: 'main.c',
    hint: 'Browser simulator supports printf() with %d / %f / %s, numeric variables, and simple for loops.',
    tiers: {
      basics: {
        title: 'Headers & printf()',
        summary: 'Include stdio.h and format integer values with %d.',
        code: `#include <stdio.h>

int main() {
  int streak = 5;
  int score = 95;

  printf("stdcodeway C Lab\\n");
  printf("Streak: %d days | Score: %d\\n", streak, score);
  return 0;
}`,
        breakdown: [
          { token: '#include <stdio.h>', kind: 'Header', explanation: 'Loads the standard input/output declarations so printf() works.', syntax: '#include <stdio.h>' },
          { token: 'int main()', kind: 'Method', explanation: 'Required entry function where every C program starts executing.', syntax: 'int main() { return 0; }' },
          { token: 'int', kind: 'Keyword', explanation: 'Declares a whole-number integer variable stored in memory.', syntax: 'int score = 95;' },
          { token: 'printf()', kind: 'Method', explanation: 'Writes formatted text to the console using % placeholders.', syntax: 'printf("Score: %d\\n", score);' },
          { token: '%d', kind: 'Keyword', explanation: 'Format specifier placeholder replaced by an integer argument.', syntax: 'printf("%d", num);' },
          { token: 'return 0;', kind: 'Keyword', explanation: 'Exits main() and tells the OS the program succeeded cleanly.', syntax: 'return 0;' },
        ],
      },
      intermediate: {
        title: 'Loops & Precision',
        summary: 'Display formatted float decimals with %.1f and loop through levels.',
        code: `#include <stdio.h>

int main() {
  float avg = 92.5;
  printf("Average: %.1f%%\\n", avg);

  for (int i = 1; i <= 4; i++) {
    printf("Level %d cleared!\\n", i);
  }
  return 0;
}`,
        breakdown: [
          { token: 'float', kind: 'Keyword', explanation: 'Single-precision decimal number type in C.', syntax: 'float avg = 92.5;' },
          { token: '%.1f', kind: 'Keyword', explanation: 'Formats a float showing exactly 1 digit after the decimal point.', syntax: 'printf("%.1f", avg);' },
          { token: 'for', kind: 'Keyword', explanation: 'Repeats the printf() statement for i = 1 through 4.', syntax: 'for (int i = 1; i <= 4; i++)' },
          { token: '\\n', kind: 'Keyword', explanation: 'Newline escape sequence moving console output to the next line.', syntax: 'printf("Hi\\n");' },
          { token: 'i++', kind: 'Operator', explanation: 'Increments loop variable i by 1 after every iteration.', syntax: 'i++' },
        ],
      },
      project: {
        title: 'Mini-Project: Lab Scorecard',
        summary: 'Print a compact C lab report with weighted stats and round checkpoints.',
        code: `#include <stdio.h>

int main() {
  int quizzes = 4;
  int points = 180;
  float pct = 94.2;

  printf("=== C Lab Scorecard ===\\n");
  printf("Quizzes: %d | Points: %d\\n", quizzes, points);
  printf("Accuracy: %.1f\\n", pct);

  for (int i = 1; i <= 3; i++) {
    printf("Checkpoint %d passed\\n", i);
  }
  return 0;
}`,
        breakdown: [
          { token: '#include <stdio.h>', kind: 'Header', explanation: 'Standard I/O library declaring printf() for console output.', syntax: '#include <stdio.h>' },
          { token: 'quizzes / points', kind: 'Variable', explanation: 'Integer counters storing completed quiz count and total score.', syntax: 'int points = 180;' },
          { token: 'pct', kind: 'Variable', explanation: 'Floating-point variable tracking percentage accuracy.', syntax: 'float pct = 94.2;' },
          { token: '%d / %.1f', kind: 'Keyword', explanation: 'Placeholders matched left-to-right with variables passed to printf().', syntax: 'printf("%d %.1f", n, f);' },
          { token: 'for (...) { ... }', kind: 'Keyword', explanation: 'Prints three numbered checkpoints without repeating printf lines.', syntax: 'for (int i = 1; i <= 3; i++)' },
          { token: 'return 0;', kind: 'Keyword', explanation: 'Signals clean zero-error exit back to the operating system.', syntax: 'return 0;' },
        ],
      },
    },
  },
  cpp: {
    label: 'C++',
    mode: 'simulator',
    filename: 'main.cpp',
    hint: 'Browser simulator supports cout << with strings, variables, arithmetic, endl, and simple for loops.',
    tiers: {
      basics: {
        title: 'cout & std::string',
        summary: 'Print strings and variables cleanly with <iostream> streams.',
        code: `#include <iostream>
#include <string>
using namespace std;

int main() {
  string name = "Student";
  int xp = 180;

  cout << "Welcome to stdcodeway C++!" << endl;
  cout << name << " has " << xp << " XP" << endl;
  return 0;
}`,
        breakdown: [
          { token: '#include <iostream>', kind: 'Header', explanation: 'Loads C++ stream utilities like cout for console output.', syntax: '#include <iostream>' },
          { token: '#include <string>', kind: 'Header', explanation: 'Provides the modern std::string class for easy text handling.', syntax: '#include <string>' },
          { token: 'using namespace std;', kind: 'Keyword', explanation: 'Lets you write cout and endl directly without the std:: prefix.', syntax: 'using namespace std;' },
          { token: 'string', kind: 'OOP Class', explanation: 'C++ text object class that handles memory automatically.', syntax: 'string name = "Student";' },
          { token: 'cout <<', kind: 'Object', explanation: 'Standard output stream object pushing values right-to-left to screen.', syntax: 'cout << "Hi" << endl;' },
          { token: 'endl', kind: 'Keyword', explanation: 'Ends the current line and flushes buffered output.', syntax: 'cout << x << endl;' },
        ],
      },
      intermediate: {
        title: 'Bonus Loop & bool',
        summary: 'Print boolean flags and compute arithmetic bonuses inside a for loop.',
        code: `#include <iostream>
using namespace std;

int main() {
  bool active = true;
  cout << "Streak active: " << active << endl;

  for (int i = 1; i <= 4; i++) {
    cout << "Round " << i << " bonus: " << i * 20 << endl;
  }
  return 0;
}`,
        breakdown: [
          { token: 'bool', kind: 'Keyword', explanation: 'Stores true (prints as 1) or false (prints as 0) in C++.', syntax: 'bool active = true;' },
          { token: 'for', kind: 'Keyword', explanation: 'Loops counter i from 1 to 4 inclusive.', syntax: 'for (int i = 1; i <= 4; i++)' },
          { token: '<<', kind: 'Operator', explanation: 'Stream insertion operator chaining text, numbers, and endl.', syntax: 'cout << "Val: " << i;' },
          { token: 'i * 20', kind: 'Operator', explanation: 'Evaluates multiplication before streaming the result to cout.', syntax: 'i * 20' },
          { token: 'return 0;', kind: 'Keyword', explanation: 'Completes main() cleanly with success status 0.', syntax: 'return 0;' },
        ],
      },
      project: {
        title: 'Mini-Project: XP Dashboard',
        summary: 'Print a formatted C++ rank card across multiple practice rounds.',
        code: `#include <iostream>
#include <string>
using namespace std;

int main() {
  string coder = "Dev";
  int rank = 4;
  int xp = 620;

  cout << "=== " << coder << "'s C++ Stats ===" << endl;
  cout << "Rank: " << rank << " | XP: " << xp << endl;

  for (int i = 1; i <= 3; i++) {
    cout << "Challenge #" << i << ": +" << i * 30 << " XP" << endl;
  }
  return 0;
}`,
        breakdown: [
          { token: 'coder', kind: 'Object', explanation: 'string object storing the coder’s display name.', syntax: 'string coder = "Dev";' },
          { token: 'rank / xp', kind: 'Variable', explanation: 'Typed integer variables holding level and total experience points.', syntax: 'int xp = 620;' },
          { token: 'cout', kind: 'Object', explanation: 'Global C++ output stream object printing each dashboard row.', syntax: 'cout << value << endl;' },
          { token: 'for (...) { ... }', kind: 'Keyword', explanation: 'Repeats the challenge reward calculation for 3 rounds.', syntax: 'for (int i = 1; i <= 3; i++)' },
          { token: 'i * 30', kind: 'Operator', explanation: 'Scales challenge rewards cleanly on each iteration.', syntax: 'i * 30' },
          { token: 'endl', kind: 'Keyword', explanation: 'Inserts a newline after each formatted card line.', syntax: '<< endl;' },
        ],
      },
    },
  },
  javascript: {
    label: 'JavaScript',
    mode: 'js-live',
    filename: 'script.js',
    hint: 'Runs real JavaScript inside a sandboxed browser console! Use console.log() to inspect output.',
    tiers: {
      basics: {
        title: 'Variables & Template Strings',
        summary: 'Use const, let, and backtick template literals inside live JS.',
        code: `const student = "Kabir";
let xp = 120;
xp = xp + 50;

console.log("Hello from live JavaScript!");
console.log(\`\${student} now has \${xp} XP!\`);`,
        breakdown: [
          { token: 'const', kind: 'Keyword', explanation: 'Declares a variable binding that cannot be reassigned later.', syntax: 'const student = "Kabir";' },
          { token: 'let', kind: 'Keyword', explanation: 'Declares a block-scoped variable whose value can change.', syntax: 'let xp = 120;' },
          { token: 'console.log()', kind: 'Method', explanation: 'Outputs messages and values directly into the console panel.', syntax: 'console.log("Hi!");' },
          { token: '`...${}...`', kind: 'Keyword', explanation: 'Template literal embedding JS variables cleanly inside backticks.', syntax: '`XP: ${xp}`' },
          { token: '+', kind: 'Operator', explanation: 'Adds numbers together (120 + 50 = 170).', syntax: 'xp = xp + 50;' },
        ],
      },
      intermediate: {
        title: 'Arrays: filter, map & reduce',
        summary: 'Chain modern functional array methods and arrow functions.',
        code: `const quests = [50, 30, 80, 60];

const bigQuests = quests.filter((q) => q >= 50);
const doubled = bigQuests.map((q) => q * 2);
const total = doubled.reduce((sum, n) => sum + n, 0);

console.log("Big quests:", bigQuests);
console.log("Doubled:", doubled);
console.log("Total XP:", total);`,
        breakdown: [
          { token: '=>', kind: 'Keyword', explanation: 'Arrow function syntax for short, readable callback functions.', syntax: '(q) => q * 2' },
          { token: '.filter()', kind: 'Method', explanation: 'Returns a new array containing only items passing a condition.', syntax: 'arr.filter((x) => x >= 50)' },
          { token: '.map()', kind: 'Method', explanation: 'Transforms every item into a new array of the same length.', syntax: 'arr.map((x) => x * 2)' },
          { token: '.reduce()', kind: 'Method', explanation: 'Folds an entire array down into a single combined value.', syntax: 'arr.reduce((sum, n) => sum + n, 0)' },
          { token: 'quests', kind: 'Object', explanation: 'Array object holding four numeric quest reward scores.', syntax: 'const quests = [50, 30, 80, 60];' },
        ],
      },
      project: {
        title: 'Mini-Project: Student Class & Async',
        summary: 'Combine OOP classes, methods, destructuring, and async/await Promises.',
        code: `class Student {
  constructor(name, xp = 0) {
    this.name = name;
    this.xp = xp;
  }
  earn(points) {
    this.xp += points;
    return \`\${this.name}: \${this.xp} XP\`;
  }
}

async function runDemo() {
  const player = new Student("Ananya", 150);
  const reward = await Promise.resolve(75);
  console.log("Reward received:", reward);
  console.log(player.earn(reward));
}

runDemo();`,
        breakdown: [
          { token: 'class Student', kind: 'OOP Class', explanation: 'ES6 class blueprint combining student state and behavior.', syntax: 'class Student { constructor() {} }' },
          { token: 'constructor()', kind: 'Method', explanation: 'Runs automatically when creating an instance with new Student().', syntax: 'constructor(name, xp = 0)' },
          { token: 'this', kind: 'Keyword', explanation: 'Refers to the specific Student object instance running the method.', syntax: 'this.xp += points;' },
          { token: 'new', kind: 'Keyword', explanation: 'Instantiates a brand-new object from the Student class.', syntax: 'new Student("Ananya", 150)' },
          { token: 'player', kind: 'Object', explanation: 'Object instance created from Student with earn() method.', syntax: 'player.earn(75)' },
          { token: 'async / await', kind: 'Keyword', explanation: 'Lets asynchronous Promises read cleanly top-to-bottom.', syntax: 'const x = await Promise.resolve(75);' },
          { token: 'Promise.resolve()', kind: 'Method', explanation: 'Creates an immediately fulfilled Promise wrapping a value.', syntax: 'Promise.resolve(75)' },
        ],
      },
    },
  },
};

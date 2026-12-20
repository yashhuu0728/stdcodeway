export const JAVASCRIPT_TRACK = {
  id: 'javascript',
  name: 'JavaScript',
  shortCode: 'JS',
  tagline: 'Bring websites to life with real interactive logic.',
  description:
    'Master modern JS from variables and arrow functions to array methods, DOM manipulation, Promises, async/await, and localStorage.',
  level: 'Beginner → Advanced',
  duration: '10 hrs',
  accent: 'emerald',
  badgeBg: 'bg-emerald-600 text-white',
  softBg: 'bg-emerald-500/10 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300',
  ringColor: 'group-hover:border-emerald-500/50',
  barColor: 'bg-emerald-500',
  iconBg: 'from-emerald-500 to-blue-600',
  lessons: [
    // BEGINNER
    {
      id: 'js-1',
      level: 'Beginner',
      title: 'Intro & Syntax',
      duration: '8 min',
      summary: 'Print messages right in the browser console with console.log().',
      concept:
        'JavaScript runs natively in every web browser — no compiler setup needed. Use console.log() to output messages and debug values, and start single-line comments with //.',
      keyTerms: [
        { term: 'console.log()', definition: 'Prints values to the browser console for quick debugging.' },
        { term: 'Comment (//)', definition: 'Note ignored by JavaScript when executing code.' },
        { term: 'Expression', definition: 'Piece of code that evaluates to a value (like 2 + 3).' },
      ],
      code: `// My first JavaScript program
console.log("Hello, stdcodeway!");
console.log("2 + 3 =", 2 + 3);`,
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
        'Use const by default for values you will not reassign and let for counters or changing state. Wrap text in backticks (`) to interpolate variables directly with ${name}.',
      keyTerms: [
        { term: 'const', definition: 'Declares a variable binding that cannot be reassigned.' },
        { term: 'let', definition: 'Declares a block-scoped variable whose value can change.' },
        { term: 'Template Literal', definition: 'Backtick string supporting ${expression} placeholders.' },
      ],
      code: `// Prefer const unless the value needs to change
const student = "Kabir";
let xp = 120;
xp = xp + 50;

// Backticks allow clean inline variables
console.log(\`\${student} now has \${xp} XP!\`);`,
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
        'Always use strict equality (===) in JavaScript so values must match both value and type. Combine if/else branches with for loops to process lists and score rounds reliably.',
      keyTerms: [
        { term: 'Strict Equality (===)', definition: 'Checks value AND type with no sneaky coercion.' },
        { term: 'Array.length', definition: 'Property giving how many items an array currently holds.' },
        { term: 'Branching', definition: 'Running alternate code paths via if / else if / else.' },
      ],
      code: `const scores = [40, 85, 62];

// Check each test score in the array
for (let i = 0; i < scores.length; i++) {
  if (scores[i] >= 60) {
    console.log(\`Test \${i + 1}: Passed (\${scores[i]})\`);
  } else {
    console.log(\`Test \${i + 1}: Try again\`);
  }
}`,
      tip: 'Always prefer === over == to avoid sneaky type conversion bugs.',
      quiz: [
        {
          question: 'Why prefer === instead of == in JavaScript?',
          options: ['=== is shorter', '=== checks both value and type', '== only works on strings', '== causes syntax errors'],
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
        'Functions encapsulate reusable logic. Modern JavaScript also provides arrow functions (const fn = (x) => x * 2) with implicit returns for crisp single-expression helpers.',
      keyTerms: [
        { term: 'Arrow Function', definition: 'Compact function syntax using => instead of function.' },
        { term: 'Implicit Return', definition: 'Omitting braces & return in a one-line arrow function.' },
        { term: 'Argument', definition: 'Actual value passed into a function when calling it.' },
      ],
      code: `// Classic function declaration
function greet(name) {
  return \`Welcome back, \${name}!\`;
}

// Compact arrow function with implicit return
const addBonus = (xp, bonus) => xp + bonus;

console.log(greet("Ananya"));
console.log("Updated XP:", addBonus(100, 35));`,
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
    // INTERMEDIATE
    {
      id: 'js-5',
      level: 'Intermediate',
      title: 'Mini-Project: XP Rank Calculator',
      duration: '16 min',
      summary: 'Combine arrays, loops, arrow functions, and conditions into a live rank tool.',
      concept:
        'This mini-project totals quest rewards with a for...of loop, evaluates the player’s XP tier using a ternary operator, and prints a rank summary directly in the live JS Playground.',
      keyTerms: [
        { term: 'for...of', definition: 'Clean loop visiting each value of an array directly.' },
        { term: 'Ternary (? :)', definition: 'Compact one-line if/else expression returning a value.' },
        { term: 'Accumulator', definition: 'Running total variable (total) updated on every loop step.' },
      ],
      code: `const quests = [50, 30, 80, 60];

// Sum every quest reward in the array
const getTotal = (list) => {
  let total = 0;
  for (const pts of list) {
    total += pts;
  }
  return total;
};

const totalXP = getTotal(quests);
const rank = totalXP >= 200 ? "Pro Coder" : "Rising Star";

console.log(\`Total XP: \${totalXP}\`);
console.log(\`Rank unlocked: \${rank}\`);`,
      tip: 'Click Try in Playground to tweak quests and watch live JS output immediately!',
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
    {
      id: 'js-6',
      level: 'Intermediate',
      title: 'Arrays: map, filter & reduce',
      duration: '18 min',
      summary: 'Transform, filter, and summarize arrays cleanly without mutating them.',
      concept:
        'Modern JS apps rarely write manual index loops for array transforms. Use .map() to transform every item, .filter() to keep matching items, and .reduce() to combine an entire array into one total or object.',
      keyTerms: [
        { term: '.map()', definition: 'Returns a new array with each item transformed by a callback.' },
        { term: '.filter()', definition: 'Returns a new array keeping only items passing a test.' },
        { term: '.reduce()', definition: 'Folds all array items down into a single accumulated value.' },
      ],
      code: `const scores = [45, 80, 95, 55, 70];

// Keep passing scores, then add a 5-pt bonus
const boosted = scores
  .filter((s) => s >= 60)
  .map((s) => s + 5);

// Sum the boosted scores into a single total
const total = boosted.reduce((sum, s) => sum + s, 0);

console.log("Boosted:", boosted);
console.log("Total:", total);`,
      tip: 'None of map, filter, or reduce mutates the original scores array.',
      quiz: [
        {
          question: 'Which method creates a new array with fewer (matching) items?',
          options: ['.map()', '.filter()', '.push()', '.sort()'],
          answer: 1,
          explanation: '.filter() keeps only items where the callback returns true.',
        },
        {
          question: 'What does [1, 2, 3].reduce((acc, n) => acc + n, 0) return?',
          options: ['[1, 2, 3]', '3', '6', '0'],
          answer: 2,
          explanation: 'reduce accumulates 0 + 1 + 2 + 3 = 6.',
        },
      ],
    },
    {
      id: 'js-7',
      level: 'Intermediate',
      title: 'Objects & Destructuring',
      duration: '16 min',
      summary: 'Model structured records cleanly and unpack values with destructuring.',
      concept:
        'Objects group named properties inside curly braces {}. Destructuring ({ name, xp } = user) pulls out values concisely, and the spread operator (...) clones or updates objects without mutating the original.',
      keyTerms: [
        { term: 'Object', definition: 'Collection of key: value properties representing one entity.' },
        { term: 'Destructuring', definition: 'Shorthand syntax unpacking object or array values into variables.' },
        { term: 'Spread (...)', definition: 'Copies properties into a fresh object or array cleanly.' },
      ],
      code: `const student = {
  name: "Riya",
  xp: 250,
  track: "JavaScript",
};

// Unpack properties cleanly
const { name, track } = student;

// Create an updated copy without mutating student
const updated = { ...student, xp: student.xp + 50 };

console.log(\`\${name} is learning \${track}\`);
console.log("New XP:", updated.xp, "| Old XP:", student.xp);`,
      tip: 'Immutable updates with { ...obj, key: newVal } are standard in React state.',
      quiz: [
        {
          question: 'What does const { name } = student; create?',
          options: ['A new object', 'A variable name set to student.name', 'An array', 'A copy of student'],
          answer: 1,
          explanation: 'Destructuring extracts the name property directly into a variable.',
        },
        {
          question: 'Does { ...student, xp: 300 } change student.xp?',
          options: ['Yes', 'No, it creates a new shallow copy', 'Throws an error', 'Deletes student'],
          answer: 1,
          explanation: 'Spread creates a new object leaving the original untouched.',
        },
      ],
    },
    // ADVANCED
    {
      id: 'js-8',
      level: 'Advanced',
      title: 'DOM Manipulation & Events',
      duration: '20 min',
      summary: 'Select HTML elements, react to clicks, and update pages dynamically.',
      concept:
        'The Document Object Model (DOM) represents every HTML tag as a live JavaScript object. Use document.querySelector() to find elements, addEventListener() to respond to clicks or typing, and textContent to update text safely.',
      keyTerms: [
        { term: 'DOM', definition: 'Tree of live objects the browser builds from your HTML.' },
        { term: 'querySelector()', definition: 'Finds the first element matching a CSS selector.' },
        { term: 'addEventListener()', definition: 'Attaches a callback that runs on events like click or input.' },
      ],
      code: `// Simulated example of updating DOM elements on click
// const btn = document.querySelector("#xp-btn");
// const label = document.querySelector("#xp-count");
// btn.addEventListener("click", () => {
//   label.textContent = "XP: 100";
// });

// Try the event callback logic live in console!
const handleClick = (currentXP) => {
  const next = currentXP + 50;
  return \`DOM updated -> XP: \${next}\`;
};
console.log(handleClick(50));
console.log(handleClick(100));`,
      tip: 'Prefer element.textContent over innerHTML for plain text to prevent XSS bugs.',
      quiz: [
        {
          question: 'Which method attaches a click handler to a DOM button?',
          options: ['.onClickAdd()', '.addEventListener("click", fn)', '.listen("tap", fn)', '.bindClick(fn)'],
          answer: 1,
          explanation: 'addEventListener("click", callback) is the standard event API.',
        },
        {
          question: 'Why prefer textContent over innerHTML when displaying user text?',
          options: ['textContent is bold', 'Prevents accidental HTML/script injection (XSS)', 'innerHTML is slower only on mobile', 'No difference'],
          answer: 1,
          explanation: 'textContent treats input strictly as plain text rather than executable markup.',
        },
      ],
    },
    {
      id: 'js-9',
      level: 'Advanced',
      title: 'Promises & async / await',
      duration: '22 min',
      summary: 'Handle asynchronous timers and API calls cleanly with async/await.',
      concept:
        'Network requests and timers take time, so JavaScript represents future results with Promises. Marking a function async lets you pause inside it with await until a Promise resolves — reading like clean top-to-bottom code.',
      keyTerms: [
        { term: 'Promise', definition: 'Object representing a future value: pending, fulfilled, or rejected.' },
        { term: 'async', definition: 'Declares a function that always returns a Promise and enables await.' },
        { term: 'await', definition: 'Pauses an async function until a Promise settles.' },
      ],
      code: `// Helper returning a Promise that resolves with user XP
const fetchXP = () => Promise.resolve({ student: "Maya", xp: 420 });

// async/await lets async code read synchronously
async function loadDashboard() {
  try {
    const data = await fetchXP();
    console.log(\`Loaded \${data.student}: \${data.xp} XP\`);
  } catch (err) {
    console.error("Failed to load:", err.message);
  }
}

loadDashboard();`,
      tip: 'Always wrap await calls in try/catch so rejected Promises are handled gracefully.',
      quiz: [
        {
          question: 'Which keyword must mark a function to use await inside it?',
          options: ['promise', 'defer', 'async', 'wait'],
          answer: 2,
          explanation: 'await is valid inside async functions (or top-level ES modules).',
        },
        {
          question: 'What are the three states of a JavaScript Promise?',
          options: ['start, run, end', 'pending, fulfilled, rejected', 'open, closed, idle', 'true, false, null'],
          answer: 1,
          explanation: 'Every Promise starts pending and settles as fulfilled or rejected.',
        },
      ],
    },
    {
      id: 'js-10',
      level: 'Advanced',
      title: 'Error Handling & localStorage',
      duration: '18 min',
      summary: 'Persist student data across browser reloads with JSON and localStorage.',
      concept:
        'localStorage saves string key-value pairs directly in the browser even after refreshing. Use JSON.stringify() to serialize objects before saving and JSON.parse() inside try/catch when reading them back safely.',
      keyTerms: [
        { term: 'localStorage', definition: 'Browser key-value storage persisted across page reloads.' },
        { term: 'JSON.stringify()', definition: 'Converts a JS object or array into a JSON string.' },
        { term: 'JSON.parse()', definition: 'Parses a JSON string back into a live JS object.' },
      ],
      code: `// Safe serialize/parse round-trip (works anywhere!)
const progress = { level: 3, xp: 480, streak: 5 };

try {
  // Store as string in localStorage (or memory)
  const serialized = JSON.stringify(progress);
  const restored = JSON.parse(serialized);
  console.log("Saved JSON:", serialized);
  console.log("Restored level:", restored.level, "| Streak:", restored.streak);
} catch (err) {
  console.error("Corrupted save data:", err.message);
}`,
      tip: 'Wrap JSON.parse() in try/catch because corrupted storage strings can throw SyntaxError.',
      quiz: [
        {
          question: 'What data type can localStorage store directly?',
          options: ['Only objects', 'Only strings', 'Only numbers', 'Any binary file'],
          answer: 1,
          explanation: 'localStorage only accepts strings — use JSON.stringify() for objects.',
        },
        {
          question: 'Which method turns a JSON string back into a JavaScript object?',
          options: ['JSON.decode()', 'JSON.parse()', 'JSON.toObject()', 'JSON.load()'],
          answer: 1,
          explanation: 'JSON.parse() converts valid JSON text into a live JS value.',
        },
      ],
    },
  ],
};

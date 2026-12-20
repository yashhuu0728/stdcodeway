export const CPP_TRACK = {
  id: 'cpp',
  name: 'C++',
  shortCode: 'C+',
  tagline: 'Blazing-fast performance for games, systems, and DSA.',
  description:
    'Progress from iostream and functions to OOP, references & pointers, STL containers (vector, map, sort), and modern smart pointers.',
  level: 'Beginner → Advanced',
  duration: '12 hrs',
  accent: 'blue',
  badgeBg: 'bg-indigo-600 text-white',
  softBg: 'bg-indigo-500/10 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300',
  ringColor: 'group-hover:border-indigo-500/50',
  barColor: 'bg-indigo-600 dark:bg-indigo-400',
  iconBg: 'from-indigo-600 to-blue-500',
  lessons: [
    // BEGINNER
    {
      id: 'cpp-1',
      level: 'Beginner',
      title: 'Intro & Syntax',
      duration: '10 min',
      summary: 'Print text cleanly using <iostream> and cout.',
      concept:
        'C++ builds on C with modern tools for fast, structured programs. Include <iostream> to print with cout <<, and add using namespace std; so you can write cout and endl cleanly without repeating std::.',
      keyTerms: [
        { term: '<iostream>', definition: 'Standard C++ header for stream input (cin) and output (cout).' },
        { term: 'cout <<', definition: 'Output stream operator sending text and values to the console.' },
        { term: 'endl', definition: 'Inserts a newline and flushes the output stream buffer.' },
      ],
      code: `#include <iostream>
using namespace std;

int main() {
  // Send formatted lines to standard output
  cout << "Hello, C++ coder!" << endl;
  cout << "Ready for stdcodeway." << endl;
  return 0;
}`,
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
        'C++ uses explicit static types: int for integers, double for decimals, bool for true/false, and std::string (via <string>) for safe, easy-to-use text.',
      keyTerms: [
        { term: 'std::string', definition: 'Modern C++ text type that manages memory automatically.' },
        { term: 'bool', definition: 'Stores true (1) or false (0) values.' },
        { term: 'Static Type', definition: 'Checked at compile time for maximum speed and safety.' },
      ],
      code: `#include <iostream>
#include <string>
using namespace std;

int main() {
  string player = "Riya";   // Text
  int level = 4;            // Whole number
  double accuracy = 92.5;   // Decimal
  bool online = true;       // Prints as 1 by default

  cout << player << " | Level " << level << endl;
  cout << "Accuracy: " << accuracy << "% | Online: " << online << endl;
  return 0;
}`,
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
        'C++ uses if, else if, and else to branch execution and for loops to repeat blocks. Nesting a condition inside a loop lets each round or array element behave differently.',
      keyTerms: [
        { term: 'if / else', definition: 'Chooses which code block runs based on a boolean test.' },
        { term: 'for Loop', definition: 'Counter-controlled loop with init, condition, and step.' },
        { term: 'Equality (==)', definition: 'Tests whether two values match without assigning.' },
      ],
      code: `#include <iostream>
using namespace std;

int main() {
  // Play 4 rounds with a special boss check on round 4
  for (int round = 1; round <= 4; round++) {
    if (round == 4) {
      cout << "Final Boss Round!" << endl;
    } else {
      cout << "Round " << round << " cleared" << endl;
    }
  }
  return 0;
}`,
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
        'Functions split complex logic into small, named blocks. Specify the return type (like int, string, or void), list typed parameters, and return a computed value with return.',
      keyTerms: [
        { term: 'Return Type', definition: 'Data type sent back to the caller (use void if returning nothing).' },
        { term: 'Parameter', definition: 'Typed input variable declared inside a function’s parentheses.' },
        { term: 'Scope', definition: 'Variables declared inside a function exist only while it runs.' },
      ],
      code: `#include <iostream>
using namespace std;

// Helper function defined above main()
int calcXP(int lessons, int bonus) {
  return lessons * 50 + bonus;
}

int main() {
  int total = calcXP(3, 40);
  cout << "Total XP: " << total << endl;
  return 0;
}`,
      tip: 'Define helper functions above main() so the compiler knows their signature first.',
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
    // INTERMEDIATE
    {
      id: 'cpp-5',
      level: 'Intermediate',
      title: 'Mini-Project: Score Tracker',
      duration: '18 min',
      summary: 'Build a small grade & score tracker using arrays, loops, and functions.',
      concept:
        'Combine everything from Beginner! This mini-project stores quiz scores in a fixed array, loops to sum and average them, and delegates grade classification to a helper function.',
      keyTerms: [
        { term: 'Array', definition: 'Fixed-size sequence of elements stored contiguously in memory.' },
        { term: 'Integer Division', definition: 'Dividing two ints drops any fractional decimal part.' },
        { term: 'Helper Function', definition: 'Small focused function keeping main() clean and readable.' },
      ],
      code: `#include <iostream>
#include <string>
using namespace std;

// Determine letter grade from average score
string getGrade(int avg) {
  if (avg >= 90) return "A";
  if (avg >= 75) return "B";
  return "C";
}

int main() {
  int scores[3] = {88, 94, 91};
  int sum = 0;

  for (int i = 0; i < 3; i++) {
    sum += scores[i];
  }

  int avg = sum / 3;
  cout << "Average: " << avg << endl;
  cout << "Grade: " << getGrade(avg) << endl;
  return 0;
}`,
      tip: 'Use double avg = sum / 3.0; if you want exact decimal averages.',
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
    {
      id: 'cpp-6',
      level: 'Intermediate',
      title: 'References & Pointers',
      duration: '18 min',
      summary: 'Avoid expensive copies and modify variables in place using & references.',
      concept:
        'A reference (int &ref = x) creates a safe alias to an existing variable without pointer syntax or null risks. Pass large objects by const reference (const string &s) to keep functions fast and safe.',
      keyTerms: [
        { term: 'Reference (&)', definition: 'A permanent non-null alias pointing to another existing variable.' },
        { term: 'const Reference', definition: 'Passes big objects without copying while blocking edits.' },
        { term: 'Pass by Reference', definition: 'Lets a function directly update the caller’s variable.' },
      ],
      code: `#include <iostream>
using namespace std;

// Reference parameter updates caller's variable directly
void levelUp(int &xp) {
  xp += 50;
}

int main() {
  int myXP = 150;
  levelUp(myXP); // No copy made!
  cout << "Updated XP: " << myXP << endl;
  return 0;
}`,
      tip: 'Prefer references (&) over raw pointers in modern C++ whenever an object cannot be null.',
      quiz: [
        {
          question: 'What does int &xp in void levelUp(int &xp) allow?',
          options: ['Hiding xp', 'Modifying the caller’s variable directly', 'Copying xp twice', 'Making xp constant'],
          answer: 1,
          explanation: 'Passing by reference binds xp directly to myXP in main().',
        },
        {
          question: 'Why pass a large string as const string &text?',
          options: ['Allows mutation', 'Avoids copying while preventing edits', 'Converts it to int', 'Prints it automatically'],
          answer: 1,
          explanation: 'const reference gives zero-copy speed with read-only safety.',
        },
      ],
    },
    {
      id: 'cpp-7',
      level: 'Intermediate',
      title: 'OOP: Classes & Encapsulation',
      duration: '20 min',
      summary: 'Build fast reusable objects with private fields, constructors, and methods.',
      concept:
        'Classes encapsulate data (private) and expose safe actions (public). A constructor initializes members cleanly using an initializer list, guaranteeing every object starts in a valid state.',
      keyTerms: [
        { term: 'private / public', definition: 'Access specifiers controlling which code can touch members.' },
        { term: 'Initializer List', definition: 'Syntax : name(n), xp(x) initializing members efficiently.' },
        { term: 'Method', definition: 'A member function defined inside a class.' },
      ],
      code: `#include <iostream>
#include <string>
using namespace std;

class Coder {
private:
  string name;
  int xp;

public:
  Coder(string n, int startXP) : name(n), xp(startXP) {}

  void completeLesson() { xp += 50; }
  void printStatus() const {
    cout << name << ": " << xp << " XP" << endl;
  }
};

int main() {
  Coder c("Aarav", 100);
  c.completeLesson();
  c.printStatus();
  return 0;
}`,
      tip: 'Mark getter/print methods const to promise they won’t modify the object.',
      quiz: [
        {
          question: 'What does marking fields private accomplish?',
          options: ['Makes code slower', 'Protects data from accidental outside edits', 'Shares them globally', 'Deletes them'],
          answer: 1,
          explanation: 'Encapsulation keeps internal invariants safe behind public methods.',
        },
        {
          question: 'What XP does c.printStatus() display above?',
          options: ['50', '100', '150', '200'],
          answer: 2,
          explanation: 'Starts at 100 XP, then completeLesson() adds 50 → 150 XP.',
        },
      ],
    },
    // ADVANCED
    {
      id: 'cpp-8',
      level: 'Advanced',
      title: 'STL: vector & sort()',
      duration: '20 min',
      summary: 'Harness the Standard Template Library for dynamic arrays and fast sorting.',
      concept:
        'std::vector is C++’s go-to resizable array — safe, fast, and memory-managed. Pair it with <algorithm> utilities like std::sort(v.begin(), v.end()) for O(n log n) sorting in one line.',
      keyTerms: [
        { term: 'STL', definition: 'Standard Template Library of fast generic containers and algorithms.' },
        { term: 'std::vector', definition: 'Dynamic contiguous array that grows automatically via push_back().' },
        { term: 'Iterator', definition: 'Pointer-like marker (begin()/end()) used by STL algorithms.' },
      ],
      code: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int main() {
  vector<int> scores = {92, 65, 88, 74};
  scores.push_back(100); // Grow dynamically

  // Sort ascending in O(n log n)
  sort(scores.begin(), scores.end());

  for (int s : scores) {
    cout << s << " ";
  }
  cout << endl;
  return 0;
}`,
      tip: 'Always prefer std::vector over raw C arrays for modern C++ problem solving.',
      quiz: [
        {
          question: 'Which method appends a new element to a std::vector?',
          options: ['.add()', '.push_back()', '.append()', '.insertEnd()'],
          answer: 1,
          explanation: 'std::vector uses push_back(value) to append efficiently.',
        },
        {
          question: 'Which header provides std::sort()?',
          options: ['<vector>', '<iostream>', '<algorithm>', '<string>'],
          answer: 2,
          explanation: 'std::sort lives in the <algorithm> header.',
        },
      ],
    },
    {
      id: 'cpp-9',
      level: 'Advanced',
      title: 'STL: unordered_map & Frequency',
      duration: '20 min',
      summary: 'Count frequencies and look up keys in O(1) average time with hash maps.',
      concept:
        'unordered_map<K, V> is a hash table ideal for competitive programming and real apps. Accessing counts[key]++ automatically initializes missing integers to 0 and increments them in a single line.',
      keyTerms: [
        { term: 'unordered_map', definition: 'Hash-table container mapping keys to values in O(1) average time.' },
        { term: 'Key-Value Pair', definition: 'Entry storing a lookup key (.first) and associated value (.second).' },
        { term: 'auto', definition: 'Asks the compiler to deduce the exact variable type automatically.' },
      ],
      code: `#include <iostream>
#include <unordered_map>
#include <string>
using namespace std;

int main() {
  unordered_map<string, int> xp;
  xp["C++"] = 200;
  xp["Python"] += 150; // Missing key defaults to 0!

  // Iterate cleanly with structured binding (C++17)
  for (const auto& [lang, pts] : xp) {
    cout << lang << ": " << pts << " XP" << endl;
  }
  return 0;
}`,
      tip: 'Use std::map instead if you need keys kept automatically in sorted order.',
      quiz: [
        {
          question: 'What is the average lookup time of unordered_map?',
          options: ['O(n²)', 'O(n)', 'O(log n)', 'O(1)'],
          answer: 3,
          explanation: 'Hash tables offer constant average-time lookup O(1).',
        },
        {
          question: 'What happens if you run xp["JS"] += 50 when "JS" is not in the map?',
          options: ['Crashes', 'Defaults to 0 and sets it to 50', 'Returns -1', 'Ignored'],
          answer: 1,
          explanation: 'operator[] value-initializes missing int values to 0 before adding 50.',
        },
      ],
    },
    {
      id: 'cpp-10',
      level: 'Advanced',
      title: 'Templates & Smart Pointers',
      duration: '22 min',
      summary: 'Write generic functions with templates and eliminate leaks with unique_ptr.',
      concept:
        'Templates let one function work safely with int, double, or string. Smart pointers like std::unique_ptr from <memory> automatically free heap memory when leaving scope (RAII) — no manual delete needed.',
      keyTerms: [
        { term: 'template<typename T>', definition: 'Generates type-safe generic code for any data type T.' },
        { term: 'unique_ptr', definition: 'Smart pointer owning a heap object and deleting it automatically.' },
        { term: 'RAII', definition: 'Resource Acquisition Is Initialization — tie cleanup to object lifetime.' },
      ],
      code: `#include <iostream>
#include <memory>
using namespace std;

// Generic max helper works for int, double, char...
template <typename T>
T pickMax(T a, T b) {
  return (a > b) ? a : b;
}

int main() {
  cout << "Max int: " << pickMax(12, 27) << endl;
  cout << "Max double: " << pickMax(3.4, 2.9) << endl;

  // Smart pointer automatically frees memory at scope exit
  auto score = make_unique<int>(99);
  cout << "Smart score: " << *score << endl;
  return 0;
}`,
      tip: 'Use make_unique instead of raw new/delete in modern C++.',
      quiz: [
        {
          question: 'What problem does std::unique_ptr solve?',
          options: ['Slow printing', 'Forgetting to delete heap memory (memory leaks)', 'Syntax highlighting', 'Sorting arrays'],
          answer: 1,
          explanation: 'unique_ptr automatically frees owned memory when it goes out of scope.',
        },
        {
          question: 'What does template <typename T> let pickMax(a, b) do?',
          options: ['Run on multiple threads', 'Work with multiple types like int and double', 'Skip compilation', 'Store files'],
          answer: 1,
          explanation: 'Templates enable generic, type-safe functions reused across types.',
        },
      ],
    },
  ],
};

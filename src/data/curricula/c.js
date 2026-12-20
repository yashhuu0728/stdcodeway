export const C_TRACK = {
  id: 'c',
  name: 'C',
  shortCode: 'C',
  tagline: 'Master how computers really work under the hood.',
  description:
    'Learn core C fundamentals from printf and arrays to pointers, structs, dynamic memory (malloc/free), file I/O, and recursion.',
  level: 'Beginner → Advanced',
  duration: '13 hrs',
  accent: 'purple',
  badgeBg: 'bg-purple-600 text-white',
  softBg: 'bg-purple-500/10 text-purple-700 dark:bg-purple-500/15 dark:text-purple-300',
  ringColor: 'group-hover:border-purple-500/50',
  barColor: 'bg-purple-600 dark:bg-purple-500',
  iconBg: 'from-purple-600 to-violet-600',
  lessons: [
    // BEGINNER
    {
      id: 'c-1',
      level: 'Beginner',
      title: 'Headers & printf()',
      duration: '10 min',
      summary: 'Include stdio.h and display formatted text from main().',
      concept:
        'C is a fast, foundational language close to hardware. To print text, include the standard I/O header (#include <stdio.h>), write your statements inside int main(), use \\n for new lines, and return 0 to indicate success.',
      keyTerms: [
        { term: '#include', definition: 'Preprocessor directive that loads declarations from a header file.' },
        { term: 'stdio.h', definition: 'Standard Input/Output header providing printf() and scanf().' },
        { term: 'return 0;', definition: 'Signals to the operating system that the program exited cleanly.' },
      ],
      code: `// Load standard input/output library
#include <stdio.h>

int main() {
  // \\n moves the cursor to the next line
  printf("Hello, C programmer!\\n");
  printf("Fast, clean, foundational.\\n");
  return 0;
}`,
      tip: 'return 0; tells the operating system your program finished without errors.',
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
        'Inside printf(), placeholders starting with % tell C what kind of data to format: %d for int, %f (or %.1f for 1 decimal) for floats, %c for a single char, and %s for a C string.',
      keyTerms: [
        { term: 'Format Specifier', definition: 'Placeholder like %d or %.1f matched in order with printf arguments.' },
        { term: 'Precision', definition: 'Using .N (like %.2f) to control decimal places printed.' },
        { term: 'char', definition: 'Stores a single ASCII character inside single quotes.' },
      ],
      code: `#include <stdio.h>

int main() {
  int age = 19;        // Whole number
  float gpa = 3.8f;    // Decimal number

  // Match %d with int and %.1f with float
  printf("Age: %d\\n", age);
  printf("GPA: %.1f\\n", gpa);
  return 0;
}`,
      tip: 'Match each % specifier in exact order with the variable after the comma.',
      quiz: [
        {
          question: 'Which format specifier prints an integer (int)?',
          options: ['%f', '%s', '%d', '%c'],
          answer: 2,
          explanation: '%d formats signed decimal integers.',
        },
        {
          question: 'What does %.1f do when printing a float?',
          options: ['Prints 1 digit total', 'Prints 1 decimal place', 'Rounds to nearest 10', 'Prints it as text'],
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
        'In C, 0 means false and any non-zero value means true. Combine comparisons with && (both must be true), || (at least one true), and ! (negation) to build clear decision trees.',
      keyTerms: [
        { term: '== vs =', definition: '== compares two values; = assigns a value into a variable.' },
        { term: 'Logical AND (&&)', definition: 'True only when both left and right conditions are true.' },
        { term: 'Logical OR (||)', definition: 'True when at least one side of the condition is true.' },
      ],
      code: `#include <stdio.h>

int main() {
  int score = 88;

  // Evaluate branches top to bottom
  if (score >= 90) {
    printf("Grade: A\\n");
  } else if (score >= 75) {
    printf("Grade: B\\n");
  } else {
    printf("Keep practicing!\\n");
  }
  return 0;
}`,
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
        'Arrays in C store values of the same type side-by-side in contiguous memory. Indexing starts at 0 and ends at length - 1. Always keep your loop bound strictly below the array size.',
      keyTerms: [
        { term: 'Contiguous Memory', definition: 'Array elements live right next to each other in RAM.' },
        { term: 'Bounds', definition: 'Valid index range from 0 up to size - 1.' },
        { term: 'Undefined Behavior', definition: 'Unpredictable crash or garbage data from reading out of bounds.' },
      ],
      code: `#include <stdio.h>

int main() {
  int scores[4] = {10, 20, 30, 40};

  // Loop safely from index 0 to 3
  for (int i = 0; i < 4; i++) {
    printf("Item %d = %d\\n", i, scores[i]);
  }
  return 0;
}`,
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
    // INTERMEDIATE
    {
      id: 'c-5',
      level: 'Intermediate',
      title: 'Strings & Char Arrays',
      duration: '16 min',
      summary: 'Work with C strings using character arrays and <string.h>.',
      concept:
        'C has no built-in String object — strings are char arrays ending with the null character \\0. Include <string.h> for utilities like strlen() (character count) and strcmp() (text comparison).',
      keyTerms: [
        { term: 'Null Terminator (\\0)', definition: 'Zero byte marking the end of a C string in memory.' },
        { term: 'strlen()', definition: 'Counts characters before the null terminator \\0.' },
        { term: 'strcmp()', definition: 'Returns 0 when two C strings contain identical text.' },
      ],
      code: `#include <stdio.h>
#include <string.h>

int main() {
  char lang[] = "C Language"; // Ends with hidden '\\0'
  printf("Text: %s\\n", lang);
  printf("Length: %lu\\n", strlen(lang));

  // strcmp returns 0 on an exact match
  if (strcmp(lang, "C Language") == 0) {
    printf("Exact match!\\n");
  }
  return 0;
}`,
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
        'Declaring helper functions above main() makes C code readable and easy to test. Always declare the return type (such as int or void) and type every parameter explicitly.',
      keyTerms: [
        { term: 'Prototype', definition: 'A function’s signature declaring its name, return type, and parameters.' },
        { term: 'Pass by Value', definition: 'C copies argument values into parameters by default.' },
        { term: 'void', definition: 'Return type meaning the function returns no value.' },
      ],
      code: `#include <stdio.h>

// Helper function declared above main()
int addXP(int current, int bonus) {
  return current + bonus;
}

int main() {
  int total = addXP(120, 50);
  printf("Updated XP: %d\\n", total);
  return 0;
}`,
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
        'Swapping two variables requires a temporary variable so you do not overwrite the first value before copying it. Pair that mindset with a single-pass loop tracking max to solve classic array problems efficiently.',
      keyTerms: [
        { term: 'Temp Variable', definition: 'Temporary storage slot used while exchanging two values.' },
        { term: 'Max Scan', definition: 'Comparing each element against the largest value seen so far.' },
        { term: 'Time Complexity', definition: 'How runtime grows with input size; a single loop is O(n).' },
      ],
      code: `#include <stdio.h>

int main() {
  int a = 10, b = 25;
  int temp = a; // Save 'a' first
  a = b;
  b = temp;
  printf("Swapped: a=%d, b=%d\\n", a, b);

  int nums[4] = {14, 42, 19, 31};
  int max = nums[0];
  for (int i = 1; i < 4; i++) {
    if (nums[i] > max) max = nums[i];
  }
  printf("Max value: %d\\n", max);
  return 0;
}`,
      tip: 'Without temp, writing a = b first would overwrite and lose the original value of a.',
      quiz: [
        {
          question: 'Why do we use a temp variable when swapping a and b?',
          options: ['To save the original value of a before overwriting it', 'C requires 3 variables in main()', 'To print decimals', 'To speed up printf()'],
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
    // ADVANCED
    {
      id: 'c-8',
      level: 'Advanced',
      title: 'Pointers & Memory Addresses',
      duration: '22 min',
      summary: 'Read and modify variables directly through their memory addresses.',
      concept:
        'A pointer stores the memory address of another variable. Use & to get a variable’s address, declare a pointer with *, and dereference it with *ptr to read or modify the original value directly — enabling true pass-by-reference in C.',
      keyTerms: [
        { term: 'Pointer (*)', definition: 'Variable that holds the memory address of another variable.' },
        { term: 'Address-of (&)', definition: 'Operator that retrieves where a variable lives in RAM.' },
        { term: 'Dereference', definition: 'Using *ptr to access or update the value stored at that address.' },
      ],
      code: `#include <stdio.h>

// Modify caller's variable directly using a pointer
void boostScore(int *scorePtr) {
  *scorePtr = *scorePtr + 25;
}

int main() {
  int score = 75;
  int *ptr = &score; // Store address of score

  boostScore(ptr);
  printf("Score after boost: %d\\n", score);
  return 0;
}`,
      tip: 'Always initialize pointers (or set them to NULL) so they never point to random memory.',
      quiz: [
        {
          question: 'Which operator gets the memory address of variable x?',
          options: ['*x', '&x', '#x', '@x'],
          answer: 1,
          explanation: '&x evaluates to the RAM address where x is stored.',
        },
        {
          question: 'What does *scorePtr = *scorePtr + 25; modify?',
          options: ['Only a local copy', 'The original score variable in main()', 'The pointer address itself', 'Nothing'],
          answer: 1,
          explanation: 'Dereferencing writes directly to the memory location of score.',
        },
      ],
    },
    {
      id: 'c-9',
      level: 'Advanced',
      title: 'Structs & Dynamic Memory',
      duration: '22 min',
      summary: 'Group custom fields with struct and allocate heap memory using malloc/free.',
      concept:
        'A struct bundles related variables of different types under one name (like a student’s id and xp). When array size isn’t known until runtime, allocate heap memory with malloc() from <stdlib.h> — and always release it with free() to prevent memory leaks.',
      keyTerms: [
        { term: 'struct', definition: 'Custom record type grouping multiple fields together.' },
        { term: 'malloc()', definition: 'Allocates a requested number of bytes on the heap at runtime.' },
        { term: 'free()', definition: 'Releases heap memory back to the OS to avoid leaks.' },
      ],
      code: `#include <stdio.h>
#include <stdlib.h>

struct Student {
  int id;
  int xp;
};

int main() {
  // Allocate one Student struct on the heap
  struct Student *s = malloc(sizeof(struct Student));
  if (s == NULL) return 1;

  s->id = 101;
  s->xp = 450;
  printf("ID %d has %d XP\\n", s->id, s->xp);

  free(s); // Always free heap memory!
  return 0;
}`,
      tip: 'Use the arrow operator (->) to access fields through a struct pointer.',
      quiz: [
        {
          question: 'Which function releases memory allocated by malloc()?',
          options: ['delete()', 'clear()', 'free()', 'release()'],
          answer: 2,
          explanation: 'Pair every malloc() with free() once you finish using the memory.',
        },
        {
          question: 'Which operator accesses struct fields through a pointer s?',
          options: ['.', '->', '::', '=>'],
          answer: 1,
          explanation: 's->xp is shorthand for (*s).xp.',
        },
      ],
    },
    {
      id: 'c-10',
      level: 'Advanced',
      title: 'Recursion & File I/O',
      duration: '20 min',
      summary: 'Solve self-similar problems recursively and persist data with FILE pointers.',
      concept:
        'A recursive function calls itself on a smaller sub-problem until it reaches a base case (preventing infinite loops). For persistent storage, C reads and writes files using FILE *fp = fopen("name.txt", "w"), fprintf(), and fclose().',
      keyTerms: [
        { term: 'Base Case', definition: 'Stopping condition in recursion that ends further self-calls.' },
        { term: 'Call Stack', definition: 'Memory area storing each active function call frame.' },
        { term: 'fopen / fclose', definition: 'Opens a file stream and flushes/closes it safely afterward.' },
      ],
      code: `#include <stdio.h>

// Recursive factorial: n! = n * (n - 1)!
int factorial(int n) {
  if (n <= 1) return 1;        // Base case stops recursion
  return n * factorial(n - 1); // Recursive step
}

int main() {
  int result = factorial(5);
  printf("5! = %d\\n", result);

  // Example file write pattern (skipped in simulator)
  // FILE *fp = fopen("score.txt", "w");
  // if (fp) { fprintf(fp, "%d", result); fclose(fp); }
  return 0;
}`,
      tip: 'Always check if (fp != NULL) before writing to a file returned by fopen().',
      quiz: [
        {
          question: 'What happens if a recursive function has no base case?',
          options: ['It returns 0', 'Stack overflow from infinite calls', 'It runs faster', 'Compiler converts it to a loop'],
          answer: 1,
          explanation: 'Without a base case, recursion keeps pushing frames until the stack overflows.',
        },
        {
          question: 'What does factorial(5) return?',
          options: ['25', '60', '120', '15'],
          answer: 2,
          explanation: '5 * 4 * 3 * 2 * 1 = 120.',
        },
      ],
    },
  ],
};

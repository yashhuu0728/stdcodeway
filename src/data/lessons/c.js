export const C_LESSONS = [
  {
    id: 'lesson-c-1',
    title: 'Hello World & stdio.h',
    level: 'Beginner',
    summary: 'Include <stdio.h>, write main(), and print formatted text using printf().',
    explanation:
      'Every C program starts execution inside `int main()`. To print text to the console, include the standard input/output header `#include <stdio.h>` at the top and call `printf()`. Returning `0` tells the operating system that the program succeeded.',
    codeExample: `#include <stdio.h>

int main() {
  printf("Hello, C programming!\\n");
  puts("Powered by stdio.h");
  return 0;
}`,
    challengePrompt:
      'Edit the message inside printf() so it prints your own greeting, keeping the semicolon and quotes intact.',
    solutionHint:
      'Remember every C statement inside main() must end with a semicolon (;).',
    starterCode: `#include <stdio.h>

int main() {
  printf("Hello, stdcodeway!\\n");
  return 0;
}`,
    expectedOutput: `Hello, stdcodeway!`,
    traceSteps: [
      'Preprocessor loads <stdio.h> declarations for printf() and puts().',
      'Execution begins at int main().',
      'printf() writes the string, then return 0 exits successfully.',
    ],
  },
  {
    id: 'lesson-c-2',
    title: 'Variables & Format Specifiers',
    level: 'Beginner',
    summary: 'Match int, float, and double values with %d and %.2f placeholders in printf().',
    explanation:
      'C requires explicit types like `int` (whole numbers) and `double` or `float` (decimals). When printing them with `printf()`, insert format specifiers into the format string: `%d` for integers and `%.2f` for floating-point numbers rounded to 2 decimal places.',
    codeExample: `#include <stdio.h>

int main() {
  int level = 5;
  double accuracy = 94.5;
  printf("Level: %d\\n", level);
  printf("Accuracy: %.1f%%\\n", accuracy);
  return 0;
}`,
    challengePrompt:
      'Change level and accuracy, or add a second integer variable and print both inside one printf() call.',
    solutionHint:
      'Make sure the count of %d / %f placeholders matches the exact number of comma-separated arguments.',
    starterCode: `#include <stdio.h>

int main() {
  int score = 88;
  double bonus = 12.5;
  printf("Score: %d, Bonus: %.1f\\n", score, bonus);
  return 0;
}`,
    expectedOutput: `Score: 88, Bonus: 12.5`,
    traceSteps: [
      'Declares int score = 88 and double bonus = 12.5.',
      'Replaces %d with 88 and %.1f with 12.5 inside printf().',
      'Returns 0 to complete execution.',
    ],
  },
  {
    id: 'lesson-c-3',
    title: 'For Loops & Accumulators',
    level: 'Beginner',
    summary: 'Repeat statements and accumulate running sums with a C for loop.',
    explanation:
      'A C `for` loop initializes a counter (`int i = 1`), checks a condition (`i <= 5`), and updates the counter (`i++`). Combining a loop with an accumulator variable (`total += i;`) lets you compute totals, averages, and sequences efficiently.',
    codeExample: `#include <stdio.h>

int main() {
  int total = 0;
  for (int i = 1; i <= 4; i++) {
    total += i;
    printf("i=%d total=%d\\n", i, total);
  }
  return 0;
}`,
    challengePrompt:
      'Update the loop end condition from 4 to 5 and observe the running total after each pass.',
    solutionHint:
      'Change i <= 4 to i <= 5 in the for loop header.',
    starterCode: `#include <stdio.h>

int main() {
  int sum = 0;
  for (int i = 1; i <= 3; i++) {
    sum += i;
    printf("Step %d: sum = %d\\n", i, sum);
  }
  return 0;
}`,
    expectedOutput: `Step 1: sum = 1\nStep 2: sum = 3\nStep 3: sum = 6`,
    traceSteps: [
      'Initializes sum = 0.',
      'Pass 1 (i=1): sum becomes 1.',
      'Pass 2 (i=2): sum becomes 3.',
      'Pass 3 (i=3): sum becomes 6, loop terminates.',
    ],
  },
  {
    id: 'lesson-c-4',
    title: 'Arrays & Indexed Values',
    level: 'Intermediate',
    summary: 'Group values of the same type inside fixed-size zero-indexed C arrays.',
    explanation:
      'An array like `int scores[3] = {10, 20, 30};` stores elements side by side in memory. Indexing always starts at `0`, so the first element is `scores[0]` and the last is `scores[2]`. Arrays pair naturally with `for` loops.',
    codeExample: `#include <stdio.h>

int main() {
  int scores[3] = {10, 20, 30};
  printf("First: %d\\n", scores[0]);
  printf("Third: %d\\n", scores[2]);
  return 0;
}`,
    challengePrompt:
      'Print the sum of the first and last element (`scores[0] + scores[2]`) using printf().',
    solutionHint:
      'Try printf("Sum: %d\\n", scores[0] + scores[2]); before return 0;.',
    starterCode: `#include <stdio.h>

int main() {
  int nums[4] = {5, 10, 15, 20};
  printf("nums[0] = %d\\n", nums[0]);
  printf("nums[3] = %d\\n", nums[3]);
  return 0;
}`,
    expectedOutput: `nums[0] = 5\nnums[3] = 20`,
    traceSteps: [
      'Allocates 4 contiguous integers in nums[].',
      'Reads index 0 -> 5.',
      'Reads index 3 -> 20.',
    ],
  },
  {
    id: 'lesson-c-5',
    title: 'Math & String Libraries',
    level: 'Intermediate',
    summary: 'Use <math.h> and <string.h> functions like sqrt(), pow(), and strlen().',
    explanation:
      'C stays small by putting specialized utilities in headers. Include `<math.h>` for `sqrt()`, `pow()`, `ceil()`, and `floor()`, and `<string.h>` for `strlen()` and `strcmp()`. Always match each return type with the right printf() specifier (`%.1f` for doubles, `%d` for lengths).',
    codeExample: `#include <stdio.h>
#include <math.h>
#include <string.h>

int main() {
  printf("sqrt(25) = %.1f\\n", sqrt(25));
  printf("len('code') = %d\\n", strlen("code"));
  return 0;
}`,
    challengePrompt:
      'Try computing `pow(2, 5)` or checking `strlen("stdcodeway")` with an extra printf() statement.',
    solutionHint:
      'Add printf("2^5 = %.0f\\n", pow(2, 5)); inside main().',
    starterCode: `#include <stdio.h>
#include <math.h>
#include <string.h>

int main() {
  printf("sqrt(49) = %.1f\\n", sqrt(49));
  printf("Length = %d\\n", strlen("Hello"));
  return 0;
}`,
    expectedOutput: `sqrt(49) = 7.0\nLength = 5`,
    traceSteps: [
      'Includes <stdio.h>, <math.h>, and <string.h>.',
      'Evaluates sqrt(49) -> 7.0 formatted with %.1f.',
      'Evaluates strlen("Hello") -> 5 formatted with %d.',
    ],
  },
];

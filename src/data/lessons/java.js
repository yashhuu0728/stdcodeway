export const JAVA_LESSONS = [
  {
    id: 'lesson-java-1',
    title: 'Hello World & Main Method',
    level: 'Beginner',
    summary: 'Learn how every Java program starts inside a class and prints text with System.out.println().',
    explanation:
      'In Java, all executable code lives inside a class whose name begins with an uppercase letter. The Java Virtual Machine (JVM) starts running your program from the exact entry method: public static void main(String[] args). Use System.out.println() to print a line and move to a new line, and end every statement with a semicolon (;).',
    codeExample: `public class Main {
  public static void main(String[] args) {
    System.out.println("Hello, Java!");
    System.out.println("Welcome to stdcodeway.");
  }
}`,
    challengePrompt:
      'Change the second print statement so it prints your own name or favorite coding goal on a new line.',
    solutionHint:
      'Keep the double quotes around your text and make sure the line ends with a semicolon (;), e.g., System.out.println("Building cool apps!");',
    starterCode: `public class Main {
  public static void main(String[] args) {
    System.out.println("Hello, Java!");
    System.out.println("I am learning Java");
  }
}`,
    expectedOutput: `Hello, Java!\nI am learning Java`,
    traceSteps: [
      'JVM locates class Main and calls main(String[] args).',
      'First println() writes "Hello, Java!" followed by a newline.',
      'Second println() writes the next message and exits cleanly.',
    ],
  },
  {
    id: 'lesson-java-2',
    title: 'Variables & Primitive Types',
    level: 'Beginner',
    summary: 'Store numbers, text, and booleans using strongly typed Java declarations.',
    explanation:
      'Java is statically typed, which means you declare each variable’s type before using it. Common types include int for whole numbers, double for decimals, boolean for true/false flags, and String (capital S) for text wrapped in double quotes. You can combine text and variables in println() using the + operator.',
    codeExample: `public class Main {
  public static void main(String[] args) {
    String student = "Aarav";
    int level = 3;
    double score = 92.5;
    System.out.println(student + " is Level " + level);
    System.out.println("Score: " + score);
  }
}`,
    challengePrompt:
      'Add a boolean variable or update level and score to reflect your own stats, then print the updated values.',
    solutionHint:
      'Declare boolean active = true; (lowercase true/false) and join it inside println() with +.',
    starterCode: `public class Main {
  public static void main(String[] args) {
    String name = "Maya";
    int xp = 120;
    System.out.println(name + " has " + xp + " XP");
  }
}`,
    expectedOutput: `Maya has 120 XP`,
    traceSteps: [
      'String name allocates text "Maya".',
      'int xp stores integer 120.',
      'println() concatenates text and numeric values into one line.',
    ],
  },
  {
    id: 'lesson-java-3',
    title: 'Conditional Decisions (if)',
    level: 'Beginner',
    summary: 'Branch program behavior based on numeric comparisons inside if statements.',
    explanation:
      'An if statement checks a boolean condition inside parentheses ( ). Always use double equals (==) to compare values for equality—single = is for assignment. You can also compare numbers with >, >=, <, <=, and !=. Statements inside the curly braces { } execute only when the condition is true.',
    codeExample: `public class Main {
  public static void main(String[] args) {
    int score = 85;
    if (score >= 80) {
      System.out.println("Great job! Badge unlocked.");
    }
    System.out.println("Current score: " + score);
  }
}`,
    challengePrompt:
      'Adjust the score variable or the threshold condition so the congratulatory message prints for scores >= 50.',
    solutionHint:
      'Change >= 80 to >= 50, or update int score = 60; and click Run Code to test.',
    starterCode: `public class Main {
  public static void main(String[] args) {
    int score = 72;
    if (score >= 50) {
      System.out.println("Passed the challenge!");
    }
    System.out.println("Done checking score.");
  }
}`,
    expectedOutput: `Passed the challenge!\nDone checking score.`,
    traceSteps: [
      'Initializes score to 72.',
      'Evaluates 72 >= 50 -> true, so the if block runs.',
      'Continues to the final println() outside the braces.',
    ],
  },
  {
    id: 'lesson-java-4',
    title: 'For Loops & Counters',
    level: 'Intermediate',
    summary: 'Repeat actions cleanly using initialization, condition, and increment expressions.',
    explanation:
      'Java’s classic for loop bundles three parts inside parentheses: a starting variable (int i = 1), a continuation check (i <= 5), and an update step (i++). Each pass runs the block inside { } until the condition becomes false. Loops are ideal for counting, printing tables, or accumulating totals.',
    codeExample: `public class Main {
  public static void main(String[] args) {
    for (int i = 1; i <= 4; i++) {
      System.out.println("Step #" + i);
    }
  }
}`,
    challengePrompt:
      'Modify the loop bounds so it counts from 1 up to 6 and prints each step number.',
    solutionHint:
      'Change i <= 4 to i <= 6 inside the for loop header.',
    starterCode: `public class Main {
  public static void main(String[] args) {
    for (int i = 1; i <= 3; i++) {
      System.out.println("Round " + i);
    }
  }
}`,
    expectedOutput: `Round 1\nRound 2\nRound 3`,
    traceSteps: [
      'Starts with i = 1 and checks 1 <= 3 (true).',
      'Prints "Round 1", then increments i to 2.',
      'Repeats for i = 2 and i = 3, then stops when i becomes 4.',
    ],
  },
  {
    id: 'lesson-java-5',
    title: 'Math Utility & Inline Output',
    level: 'Intermediate',
    summary: 'Use java.lang.Math helpers and combine System.out.print() with println().',
    explanation:
      'Java includes java.lang.Math automatically—no import needed. Methods like Math.max(a, b), Math.min(a, b), Math.sqrt(x), and Math.pow(base, exp) handle common math cleanly. Notice the difference between System.out.print() (stays on the same line) and System.out.println() (ends the line).',
    codeExample: `public class Main {
  public static void main(String[] args) {
    int a = 12;
    int b = 28;
    System.out.print("Larger value: ");
    System.out.println(Math.max(a, b));
    System.out.println("Square root of 81: " + Math.sqrt(81));
  }
}`,
    challengePrompt:
      'Use Math.min(a, b) or Math.sqrt(64) to print a second calculated result on its own line.',
    solutionHint:
      'Add System.out.println("Min: " + Math.min(a, b)); before the closing brace of main().',
    starterCode: `public class Main {
  public static void main(String[] args) {
    int x = 15;
    int y = 42;
    System.out.print("Max: ");
    System.out.println(Math.max(x, y));
    System.out.println("Sqrt(64): " + Math.sqrt(64));
  }
}`,
    expectedOutput: `Max: 42\nSqrt(64): 8`,
    traceSteps: [
      'Sets x = 15 and y = 42.',
      'print("Max: ") buffers inline text without a newline.',
      'println(Math.max(x, y)) finishes the line with 42.',
      'Math.sqrt(64) evaluates to 8 and prints on line 2.',
    ],
  },
];

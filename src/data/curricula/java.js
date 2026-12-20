export const JAVA_TRACK = {
  id: 'java',
  name: 'Java',
  shortCode: 'Jv',
  tagline: 'Object-oriented power for apps, games, and backend APIs.',
  description:
    'Go from Hello World and loops to OOP, Collections, Streams, and exception handling — structured for college CS and real-world software.',
  level: 'Beginner → Advanced',
  duration: '12 hrs',
  accent: 'blue',
  badgeBg: 'bg-blue-600 text-white',
  softBg: 'bg-blue-500/10 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300',
  ringColor: 'group-hover:border-blue-500/50',
  barColor: 'bg-blue-600 dark:bg-blue-500',
  iconBg: 'from-blue-600 to-indigo-600',
  lessons: [
    // BEGINNER
    {
      id: 'java-1',
      level: 'Beginner',
      title: 'Hello World & main()',
      duration: '10 min',
      summary: 'Every Java program starts inside a class and executes from its main method.',
      concept:
        'Java organizes all code inside classes. When you run a program, the Java Virtual Machine (JVM) searches for public static void main(String[] args) and executes statements inside it line by line. Use System.out.println() to print text followed by a new line.',
      keyTerms: [
        { term: 'class', definition: 'A blueprint container that groups Java variables and methods together.' },
        { term: 'main()', definition: 'The entry-point method the JVM calls first to start your program.' },
        { term: 'JVM', definition: 'Java Virtual Machine — runs compiled Java bytecode on any OS.' },
      ],
      code: `// Every Java file defines a class matching its filename
public class Main {
  // Program execution begins inside main()
  public static void main(String[] args) {
    // Print two lines to the console
    System.out.println("Hello, stdcodeway!");
    System.out.println("Let's build something cool.");
  }
}`,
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
        'Java is statically typed, meaning you declare what kind of data each variable holds before using it. Use int for whole numbers, double for decimals, boolean for true/false flags, and String for text. Strong typing catches type mistakes early before your app runs.',
      keyTerms: [
        { term: 'Static Typing', definition: 'Variable types are declared and checked before the program executes.' },
        { term: 'Primitive Type', definition: 'Built-in simple value types like int, double, char, and boolean.' },
        { term: 'String', definition: 'An object representing a sequence of characters inside double quotes.' },
      ],
      code: `// Declaring typed variables in Java
public class Main {
  public static void main(String[] args) {
    String name = "Aarav";     // Text value
    int level = 3;             // Whole number
    double score = 94.5;       // Decimal number
    boolean active = true;     // True/false flag

    // Combine text and variables with +
    System.out.println(name + " is Level " + level);
    System.out.println("Score: " + score + " | Active: " + active);
  }
}`,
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
        'Use if, else if, and else to choose which block of code runs based on a boolean condition. Comparison operators (>=, <=, ==, !=) compare values, and logical operators (&&, ||, !) combine multiple checks into readable rules.',
      keyTerms: [
        { term: 'Condition', definition: 'An expression that evaluates to either true or false.' },
        { term: 'Branching', definition: 'Running different code paths depending on a condition result.' },
        { term: '.equals()', definition: 'String method that safely compares the characters inside two Strings.' },
      ],
      code: `// Branching logic with if / else if / else
public class Main {
  public static void main(String[] args) {
    int xp = 180;

    // Checked from top to bottom; first true branch runs
    if (xp >= 200) {
      System.out.println("Level Up Unlocked!");
    } else if (xp >= 100) {
      System.out.println("Halfway to the next level!");
    } else {
      System.out.println("Keep playing to earn XP.");
    }
  }
}`,
      tip: 'Always use .equals() to compare Strings in Java instead of ==.',
      quiz: [
        {
          question: 'If xp is 180 in the example above, what prints?',
          options: ['Level Up Unlocked!', 'Halfway to the next level!', 'Keep playing to earn XP.', 'Nothing prints'],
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
        'A for loop has three parts: initialization (int i = 1), continuation condition (i <= 5), and step update (i++). It is perfect when you know how many times an action should repeat, such as counting game rounds or stepping through indexes.',
      keyTerms: [
        { term: 'Iteration', definition: 'One complete pass through a loop’s body.' },
        { term: 'Loop Counter', definition: 'A variable (often i) tracking how many times the loop has run.' },
        { term: 'Off-by-One', definition: 'A common bug where a loop runs one time too many or too few.' },
      ],
      code: `// Repeat an action 5 times using a for loop
public class Main {
  public static void main(String[] args) {
    // start i at 1; keep going while i <= 5; add 1 each turn
    for (int i = 1; i <= 5; i++) {
      System.out.println("Combo hit #" + i);
    }
  }
}`,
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
    // INTERMEDIATE
    {
      id: 'java-5',
      level: 'Intermediate',
      title: 'Arrays & ArrayList',
      duration: '16 min',
      summary: 'Store many values in one place with fixed arrays or flexible ArrayLists.',
      concept:
        'A Java array like int[] scores holds a fixed number of elements accessed starting at index 0. When your collection needs to grow or shrink dynamically, import java.util.ArrayList and use methods like .add(), .get(), and .size().',
      keyTerms: [
        { term: 'Array', definition: 'A fixed-size ordered sequence of elements of the same type.' },
        { term: 'ArrayList', definition: 'A resizable list class in java.util that grows automatically.' },
        { term: 'Zero-Indexed', definition: 'Indexing starts at 0, so the last valid index is length - 1.' },
      ],
      code: `import java.util.ArrayList;

public class Main {
  public static void main(String[] args) {
    // Fixed-size array of scores
    int[] scores = {85, 92, 78};
    System.out.println("First score: " + scores[0]);
    System.out.println("Total items: " + scores.length);

    // Resizable ArrayList of badge names
    ArrayList<String> badges = new ArrayList<>();
    badges.add("First Step");
    badges.add("Bug Hunter");
    System.out.println("Badges earned: " + badges.size());
  }
}`,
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
        'Java Strings are immutable objects — every method returns a new String without modifying the original. Commonly used methods include .length() to count characters, .toUpperCase() for case changes, .substring(start, end) to slice, and .contains() to search.',
      keyTerms: [
        { term: 'Immutable', definition: 'Cannot be changed in place; methods return a new String copy.' },
        { term: 'substring()', definition: 'Extracts text from start (inclusive) up to end (exclusive).' },
        { term: 'Method Chaining', definition: 'Calling one method directly on the result of another.' },
      ],
      code: `public class Main {
  public static void main(String[] args) {
    String title = "stdcodeway Java";

    // Inspect and transform text
    System.out.println("Length: " + title.length());
    System.out.println("Upper: " + title.toUpperCase());
    System.out.println("First word: " + title.substring(0, 10));
    System.out.println("Has Java? " + title.contains("Java"));
  }
}`,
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
      summary: 'Combine loops, arrays, and conditions to compute totals and maximum values.',
      concept:
        'A classic algorithm pattern is scanning an array while updating accumulator variables. Start sum at 0 and max at the first element (points[0]), inspect every item inside a loop, and update max whenever you spot a larger number.',
      keyTerms: [
        { term: 'Accumulator', definition: 'A variable (like sum) that builds up a combined result across loop turns.' },
        { term: 'Linear Scan', definition: 'Visiting each element once from start to finish in O(n) time.' },
        { term: 'Edge Case', definition: 'Unusual input like negative numbers or an empty array.' },
      ],
      code: `public class Main {
  public static void main(String[] args) {
    int[] points = {40, 75, 60, 95, 50};
    int sum = 0;
    int max = points[0]; // Safe even for negative numbers

    for (int i = 0; i < points.length; i++) {
      sum = sum + points[i];
      if (points[i] > max) {
        max = points[i];
      }
    }
    System.out.println("Total: " + sum);
    System.out.println("Highest score: " + max);
  }
}`,
      tip: 'Initializing max = points[0] works even when every number in the array is negative.',
      quiz: [
        {
          question: 'Why initialize max to points[0] instead of 0?',
          options: ['Java forbids max = 0', 'It works even if all numbers are negative', 'It makes the loop faster', 'It sorts the array'],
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
    // ADVANCED
    {
      id: 'java-8',
      level: 'Advanced',
      title: 'OOP: Classes, Objects & Inheritance',
      duration: '20 min',
      summary: 'Model real-world entities with encapsulation, constructors, and inheritance.',
      concept:
        'Object-Oriented Programming (OOP) bundles data (fields) and behavior (methods) into classes. Use private fields for encapsulation, constructors to initialize objects, and extends to build child classes that reuse or @Override parent behavior (polymorphism).',
      keyTerms: [
        { term: 'Encapsulation', definition: 'Hiding internal fields with private and exposing controlled methods.' },
        { term: 'Constructor', definition: 'Special method called with new to initialize a fresh object.' },
        { term: 'Inheritance', definition: 'Reusing and extending a parent class using the extends keyword.' },
      ],
      code: `// Base class modeling any student
class Student {
  private String name;
  protected int xp;

  // Constructor sets initial values
  Student(String name, int xp) {
    this.name = name;
    this.xp = xp;
  }

  public String getRole() {
    return name + " (Learner, " + xp + " XP)";
  }
}

// Child class inheriting from Student
class Mentor extends Student {
  Mentor(String name, int xp) {
    super(name, xp); // Call parent constructor
  }

  @Override
  public String getRole() {
    return "Mentor with " + xp + " XP";
  }
}

public class Main {
  public static void main(String[] args) {
    Student a = new Student("Riya", 150);
    Student b = new Mentor("Dev", 600);
    System.out.println(a.getRole());
    System.out.println(b.getRole());
  }
}`,
      tip: 'Always mark overridden methods with @Override so the compiler catches typos.',
      quiz: [
        {
          question: 'Which keyword lets a Java class inherit from another class?',
          options: ['inherits', 'extends', 'implements', 'super'],
          answer: 1,
          explanation: 'Use extends for class inheritance; implements is used for interfaces.',
        },
        {
          question: 'What does super(name, xp) do inside Mentor’s constructor?',
          options: ['Deletes the parent class', 'Calls the Student parent constructor', 'Creates a static copy', 'Overrides main()'],
          answer: 1,
          explanation: 'super(...) delegates initialization to the parent class constructor.',
        },
      ],
    },
    {
      id: 'java-9',
      level: 'Advanced',
      title: 'Collections: HashMap & HashSet',
      duration: '18 min',
      summary: 'Store key-value pairs and unique items with fast O(1) average lookups.',
      concept:
        'Java’s Collections Framework gives you specialized data structures beyond ArrayList. HashMap<K, V> maps unique keys to values (perfect for student scores or word counts), while HashSet<T> stores unique elements with zero duplicates and instant membership checks.',
      keyTerms: [
        { term: 'HashMap', definition: 'Stores key-value pairs with fast average-time lookup by key.' },
        { term: 'HashSet', definition: 'An unordered collection that automatically ignores duplicate items.' },
        { term: 'Generics', definition: 'Angle-bracket types like <String, Integer> ensuring type safety.' },
      ],
      code: `import java.util.HashMap;
import java.util.HashSet;

public class Main {
  public static void main(String[] args) {
    // Map each language name to XP earned
    HashMap<String, Integer> xpByLang = new HashMap<>();
    xpByLang.put("Java", 200);
    xpByLang.put("Python", 350);
    System.out.println("Python XP: " + xpByLang.get("Python"));

    // HashSet automatically removes duplicates
    HashSet<String> tags = new HashSet<>();
    tags.add("OOP");
    tags.add("Collections");
    tags.add("OOP"); // Ignored duplicate
    System.out.println("Unique tags: " + tags.size());
  }
}`,
      tip: 'Use xpByLang.getOrDefault("C++", 0) to avoid null checks on missing keys.',
      quiz: [
        {
          question: 'What is tags.size() after adding "OOP", "Collections", and "OOP" to a HashSet?',
          options: ['1', '2', '3', 'Error'],
          answer: 1,
          explanation: 'HashSet rejects duplicates, so only "OOP" and "Collections" are stored.',
        },
        {
          question: 'Which method inserts a key-value pair into a HashMap?',
          options: ['.add()', '.set()', '.put()', '.insert()'],
          answer: 2,
          explanation: 'HashMap uses .put(key, value) to add or update an entry.',
        },
      ],
    },
    {
      id: 'java-10',
      level: 'Advanced',
      title: 'Exceptions & Streams API',
      duration: '20 min',
      summary: 'Handle runtime errors safely with try/catch and process lists cleanly with Streams.',
      concept:
        'Wrap risky operations (like parsing user input or dividing numbers) inside try/catch blocks so errors are handled gracefully instead of crashing your program. For data pipelines, Java Streams let you chain .filter(), .map(), and .toList() cleanly without mutating the source list.',
      keyTerms: [
        { term: 'try / catch', definition: 'Catches runtime exceptions so your app can recover cleanly.' },
        { term: 'Stream API', definition: 'Declarative pipeline for filtering, transforming, and reducing collections.' },
        { term: 'Lambda', definition: 'Concise inline function syntax like n -> n >= 50.' },
      ],
      code: `import java.util.List;

public class Main {
  public static void main(String[] args) {
    // Gracefully handle invalid number parsing
    try {
      int parsed = Integer.parseInt("abc");
      System.out.println(parsed);
    } catch (NumberFormatException err) {
      System.out.println("Invalid number input handled safely!");
    }

    // Stream pipeline: filter high scores and double bonus
    List<Integer> scores = List.of(40, 85, 92, 55);
    List<Integer> passed = scores.stream()
      .filter(s -> s >= 60)
      .toList();
    System.out.println("Passed scores: " + passed);
  }
}`,
      tip: 'Always catch the most specific exception type instead of generic Exception.',
      quiz: [
        {
          question: 'What happens when Integer.parseInt("abc") runs inside the try block?',
          options: ['Returns 0', 'Jumps to the catch block', 'Prints "abc"', 'Compiles incorrectly'],
          answer: 1,
          explanation: 'Parsing non-numeric text throws NumberFormatException, caught by catch.',
        },
        {
          question: 'Which Stream method keeps only elements matching a condition?',
          options: ['.map()', '.filter()', '.limit()', '.sort()'],
          answer: 1,
          explanation: '.filter(predicate) keeps items for which the lambda returns true.',
        },
      ],
    },
  ],
};

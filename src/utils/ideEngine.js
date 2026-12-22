// Shared VS Code-style Live IDE Intelligence Engine for stdcodeway.
// Powers Terminal (Windows CMD multi-language editors + Linux/Windows CLI hints),
// Playground (C, C++, Java, Python, JavaScript, HTML, CSS), and Games.
//
// Features:
//  - Inline autocomplete suggestions & ghost text (accepted via Tab or Enter)
//  - User symbol extraction (variables, functions, classes, HTML ids/classes, CSS vars)
//  - Floating parameter/signature hints for functions, methods, and CLI commands
//  - Live red diagnostic underline spans (via codeAssistant + strictValidator)
//  - Green valid/fixed token highlighting & diff preview helpers
//  - Smart auto-indentation, auto-closing brackets/quotes/tags, and code formatting

import { analyzeCodeInput } from './codeAssistant.js';
import { analyzeTerminalInput } from './terminalAssistant.js';

// ---------------------------------------------------------------------------
// 1. Language Metadata & Indentation Config
// ---------------------------------------------------------------------------

export const IDE_INDENT_UNIT = {
  python: '    ',
  javascript: '  ',
  java: '  ',
  c: '  ',
  cpp: '  ',
  html: '  ',
  css: '  ',
  linux: '  ',
  windows: '  ',
};

export const HTML_VOID_TAGS = new Set([
  'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta',
  'param', 'source', 'track', 'wbr',
]);

// ---------------------------------------------------------------------------
// 2. Autocomplete Catalogs (all 7 languages + Linux Bash & Windows CMD)
// ---------------------------------------------------------------------------

export const IDE_COMPLETIONS = {
  python: [
    { label: 'print', insertText: 'print()', cursorOffset: 6, kind: 'function', detail: 'Print values to stdout', signature: 'print(*values, sep=" ", end="\\n")' },
    { label: 'input', insertText: 'input("")', cursorOffset: 7, kind: 'function', detail: 'Read a line from user input', signature: 'input(prompt="")' },
    { label: 'len', insertText: 'len()', cursorOffset: 4, kind: 'function', detail: 'Return length of object', signature: 'len(obj)' },
    { label: 'range', insertText: 'range()', cursorOffset: 6, kind: 'function', detail: 'Generate sequence of integers', signature: 'range(start, stop, step=1)' },
    { label: 'type', insertText: 'type()', cursorOffset: 5, kind: 'function', detail: 'Return object type', signature: 'type(object)' },
    { label: 'int', insertText: 'int()', cursorOffset: 4, kind: 'function', detail: 'Convert value to integer', signature: 'int(value, base=10)' },
    { label: 'float', insertText: 'float()', cursorOffset: 6, kind: 'function', detail: 'Convert value to float', signature: 'float(value)' },
    { label: 'str', insertText: 'str()', cursorOffset: 4, kind: 'function', detail: 'Convert value to string', signature: 'str(object="")' },
    { label: 'list', insertText: 'list()', cursorOffset: 5, kind: 'function', detail: 'Create a list', signature: 'list(iterable)' },
    { label: 'dict', insertText: 'dict()', cursorOffset: 5, kind: 'function', detail: 'Create a dictionary', signature: 'dict(**kwargs)' },
    { label: 'set', insertText: 'set()', cursorOffset: 4, kind: 'function', detail: 'Create a set', signature: 'set(iterable)' },
    { label: 'sum', insertText: 'sum()', cursorOffset: 4, kind: 'function', detail: 'Sum items in iterable', signature: 'sum(iterable, start=0)' },
    { label: 'max', insertText: 'max()', cursorOffset: 4, kind: 'function', detail: 'Largest item', signature: 'max(*args, key=None)' },
    { label: 'min', insertText: 'min()', cursorOffset: 4, kind: 'function', detail: 'Smallest item', signature: 'min(*args, key=None)' },
    { label: 'sorted', insertText: 'sorted()', cursorOffset: 7, kind: 'function', detail: 'Return sorted list', signature: 'sorted(iterable, reverse=False)' },
    { label: 'enumerate', insertText: 'enumerate()', cursorOffset: 10, kind: 'function', detail: 'Yield (index, value) pairs', signature: 'enumerate(iterable, start=0)' },
    { label: 'zip', insertText: 'zip()', cursorOffset: 4, kind: 'function', detail: 'Iterate in parallel', signature: 'zip(*iterables)' },
    { label: 'append', insertText: 'append()', cursorOffset: 7, kind: 'function', detail: 'Append item to list', signature: 'list.append(item)' },
    { label: 'upper', insertText: 'upper()', cursorOffset: 7, kind: 'function', detail: 'Convert string to uppercase', signature: 'str.upper()' },
    { label: 'lower', insertText: 'lower()', cursorOffset: 7, kind: 'function', detail: 'Convert string to lowercase', signature: 'str.lower()' },
    { label: 'split', insertText: 'split()', cursorOffset: 6, kind: 'function', detail: 'Split string into list', signature: 'str.split(sep=None)' },
    { label: 'def', insertText: 'def func_name():\n    ', kind: 'keyword', detail: 'Define a function' },
    { label: 'for', insertText: 'for i in range():', cursorOffset: 15, kind: 'keyword', detail: 'For loop header' },
    { label: 'while', insertText: 'while :', cursorOffset: 6, kind: 'keyword', detail: 'While loop header' },
    { label: 'if', insertText: 'if :', cursorOffset: 3, kind: 'keyword', detail: 'Conditional branch' },
    { label: 'elif', insertText: 'elif :', cursorOffset: 5, kind: 'keyword', detail: 'Else-if branch' },
    { label: 'else', insertText: 'else:\n    ', kind: 'keyword', detail: 'Else branch' },
    { label: 'return', insertText: 'return ', kind: 'keyword', detail: 'Return value from function' },
    { label: 'import', insertText: 'import ', kind: 'keyword', detail: 'Import module' },
    { label: 'from', insertText: 'from ', kind: 'keyword', detail: 'Import symbol from module' },
    { label: 'class', insertText: 'class Name:\n    ', kind: 'keyword', detail: 'Define a class' },
    { label: 'try', insertText: 'try:\n    \nexcept Exception as e:\n    print(e)', kind: 'snippet', detail: 'Try / except block' },
    { label: 'True', insertText: 'True', kind: 'keyword', detail: 'Boolean true' },
    { label: 'False', insertText: 'False', kind: 'keyword', detail: 'Boolean false' },
    { label: 'None', insertText: 'None', kind: 'keyword', detail: 'Null value' },
    { label: 'and', insertText: 'and', kind: 'keyword', detail: 'Logical AND' },
    { label: 'or', insertText: 'or', kind: 'keyword', detail: 'Logical OR' },
    { label: 'not', insertText: 'not', kind: 'keyword', detail: 'Logical NOT' },
    { label: 'in', insertText: 'in', kind: 'keyword', detail: 'Membership operator' },
    { label: 'break', insertText: 'break', kind: 'keyword', detail: 'Exit loop' },
    { label: 'continue', insertText: 'continue', kind: 'keyword', detail: 'Skip to next iteration' },
    { label: 'lambda', insertText: 'lambda x: x', kind: 'keyword', detail: 'Anonymous function' },
    { label: 'fprint', insertText: 'print(f"")', cursorOffset: 8, kind: 'snippet', detail: 'Print formatted f-string' },
    { label: 'main', insertText: 'if __name__ == "__main__":\n    ', kind: 'snippet', detail: 'Script entry guard' },
  ],

  javascript: [
    { label: 'console.log', insertText: 'console.log()', cursorOffset: 12, kind: 'function', detail: 'Log output to console', signature: 'console.log(...data)' },
    { label: 'console.warn', insertText: 'console.warn()', cursorOffset: 13, kind: 'function', detail: 'Log warning message', signature: 'console.warn(...data)' },
    { label: 'console.error', insertText: 'console.error()', cursorOffset: 14, kind: 'function', detail: 'Log error message', signature: 'console.error(...data)' },
    { label: 'const', insertText: 'const ', kind: 'keyword', detail: 'Block-scoped constant' },
    { label: 'let', insertText: 'let ', kind: 'keyword', detail: 'Block-scoped variable' },
    { label: 'function', insertText: 'function name() {\n  \n}', cursorOffset: 9, kind: 'keyword', detail: 'Declare a function' },
    { label: 'return', insertText: 'return ', kind: 'keyword', detail: 'Return value' },
    { label: 'if', insertText: 'if () {\n  \n}', cursorOffset: 4, kind: 'keyword', detail: 'If condition' },
    { label: 'else', insertText: 'else {\n  \n}', cursorOffset: 9, kind: 'keyword', detail: 'Else block' },
    { label: 'for', insertText: 'for (let i = 0; i < n; i++) {\n  \n}', cursorOffset: 20, kind: 'snippet', detail: 'Classic for loop' },
    { label: 'while', insertText: 'while () {\n  \n}', cursorOffset: 7, kind: 'keyword', detail: 'While loop' },
    { label: 'switch', insertText: 'switch () {\n  case :\n    break;\n}', cursorOffset: 8, kind: 'snippet', detail: 'Switch statement' },
    { label: 'try', insertText: 'try {\n  \n} catch (err) {\n  console.error(err);\n}', cursorOffset: 8, kind: 'snippet', detail: 'Try / catch block' },
    { label: 'async', insertText: 'async ', kind: 'keyword', detail: 'Async function modifier' },
    { label: 'await', insertText: 'await ', kind: 'keyword', detail: 'Await promise resolution' },
    { label: 'true', insertText: 'true', kind: 'keyword', detail: 'Boolean true' },
    { label: 'false', insertText: 'false', kind: 'keyword', detail: 'Boolean false' },
    { label: 'null', insertText: 'null', kind: 'keyword', detail: 'Empty value' },
    { label: 'undefined', insertText: 'undefined', kind: 'keyword', detail: 'Undefined value' },
    { label: 'map', insertText: 'map((x) => x)', cursorOffset: 5, kind: 'function', detail: 'Transform array items', signature: 'array.map((item, index) => newItem)' },
    { label: 'filter', insertText: 'filter((x) => x)', cursorOffset: 8, kind: 'function', detail: 'Filter array items', signature: 'array.filter((item, index) => condition)' },
    { label: 'reduce', insertText: 'reduce((acc, x) => acc + x, 0)', cursorOffset: 7, kind: 'function', detail: 'Reduce array to one value', signature: 'array.reduce((acc, item) => nextAcc, initialValue)' },
    { label: 'forEach', insertText: 'forEach((x) => {})', cursorOffset: 16, kind: 'function', detail: 'Loop over array', signature: 'array.forEach((item, index) => void)' },
    { label: 'push', insertText: 'push()', cursorOffset: 5, kind: 'function', detail: 'Add item to end of array', signature: 'array.push(...items)' },
    { label: 'slice', insertText: 'slice()', cursorOffset: 6, kind: 'function', detail: 'Extract slice', signature: 'slice(start, end)' },
    { label: 'length', insertText: 'length', kind: 'property', detail: 'Length of array or string' },
    { label: 'JSON.stringify', insertText: 'JSON.stringify()', cursorOffset: 15, kind: 'function', detail: 'Serialize to JSON string', signature: 'JSON.stringify(value, replacer, space)' },
    { label: 'JSON.parse', insertText: 'JSON.parse()', cursorOffset: 11, kind: 'function', detail: 'Parse JSON string', signature: 'JSON.parse(text)' },
    { label: 'Math.max', insertText: 'Math.max()', cursorOffset: 9, kind: 'function', detail: 'Maximum number', signature: 'Math.max(...values)' },
    { label: 'Math.min', insertText: 'Math.min()', cursorOffset: 9, kind: 'function', detail: 'Minimum number', signature: 'Math.min(...values)' },
    { label: 'Math.floor', insertText: 'Math.floor()', cursorOffset: 11, kind: 'function', detail: 'Round down to integer', signature: 'Math.floor(x)' },
    { label: 'Math.random', insertText: 'Math.random()', kind: 'function', detail: 'Random float in [0, 1)', signature: 'Math.random()' },
    { label: 'parseInt', insertText: 'parseInt()', cursorOffset: 9, kind: 'function', detail: 'Parse integer string', signature: 'parseInt(string, radix=10)' },
    { label: 'setTimeout', insertText: 'setTimeout(() => {\n  \n}, 1000);', cursorOffset: 21, kind: 'function', detail: 'Delay execution', signature: 'setTimeout(callback, delayMs)' },
    { label: 'document.querySelector', insertText: 'document.querySelector("")', cursorOffset: 24, kind: 'function', detail: 'Select first matching element', signature: 'document.querySelector(selector)' },
    { label: 'addEventListener', insertText: 'addEventListener("click", () => {})', cursorOffset: 18, kind: 'function', detail: 'Attach DOM event listener', signature: 'addEventListener(type, listener, options)' },
    { label: 'alert', insertText: 'alert("")', cursorOffset: 7, kind: 'function', detail: 'Show browser alert dialog', signature: 'alert(message)' },
    { label: 'class', insertText: 'class Name {\n  constructor() {\n    \n  }\n}', cursorOffset: 6, kind: 'keyword', detail: 'ES6 class declaration' },
    { label: 'arrow', insertText: 'const fn = () => {\n  \n};', cursorOffset: 6, kind: 'snippet', detail: 'Arrow function snippet' },
    { label: 'log', insertText: 'console.log()', cursorOffset: 12, kind: 'snippet', detail: 'Quick console.log()' },
  ],

  java: [
    { label: 'System.out.println', insertText: 'System.out.println();', cursorOffset: 19, kind: 'function', detail: 'Print line to console', signature: 'System.out.println(Object x)' },
    { label: 'System.out.print', insertText: 'System.out.print();', cursorOffset: 17, kind: 'function', detail: 'Print without newline', signature: 'System.out.print(Object x)' },
    { label: 'System.out.printf', insertText: 'System.out.printf("%d\\n", );', cursorOffset: 26, kind: 'function', detail: 'Formatted print', signature: 'System.out.printf(String format, Object... args)' },
    { label: 'public', insertText: 'public ', kind: 'keyword', detail: 'Public access modifier' },
    { label: 'private', insertText: 'private ', kind: 'keyword', detail: 'Private access modifier' },
    { label: 'static', insertText: 'static ', kind: 'keyword', detail: 'Class-level member' },
    { label: 'void', insertText: 'void ', kind: 'keyword', detail: 'No return value' },
    { label: 'class', insertText: 'public class Main {\n  public static void main(String[] args) {\n    \n  }\n}', cursorOffset: 67, kind: 'snippet', detail: 'Main class boilerplate' },
    { label: 'main', insertText: 'public static void main(String[] args) {\n  \n}', cursorOffset: 43, kind: 'snippet', detail: 'Entry point method' },
    { label: 'sout', insertText: 'System.out.println();', cursorOffset: 19, kind: 'snippet', detail: 'Shorthand for println()' },
    { label: 'String', insertText: 'String ', kind: 'keyword', detail: 'Text string class' },
    { label: 'int', insertText: 'int ', kind: 'keyword', detail: '32-bit integer' },
    { label: 'double', insertText: 'double ', kind: 'keyword', detail: '64-bit decimal' },
    { label: 'float', insertText: 'float ', kind: 'keyword', detail: '32-bit decimal' },
    { label: 'boolean', insertText: 'boolean ', kind: 'keyword', detail: 'True / false type' },
    { label: 'char', insertText: 'char ', kind: 'keyword', detail: 'Single character' },
    { label: 'for', insertText: 'for (int i = 0; i < n; i++) {\n  \n}', cursorOffset: 20, kind: 'snippet', detail: 'For loop' },
    { label: 'while', insertText: 'while () {\n  \n}', cursorOffset: 7, kind: 'keyword', detail: 'While loop' },
    { label: 'if', insertText: 'if () {\n  \n}', cursorOffset: 4, kind: 'keyword', detail: 'If branch' },
    { label: 'else', insertText: 'else {\n  \n}', cursorOffset: 9, kind: 'keyword', detail: 'Else branch' },
    { label: 'return', insertText: 'return ', kind: 'keyword', detail: 'Return statement' },
    { label: 'import', insertText: 'import java.util.*;', kind: 'keyword', detail: 'Import package' },
    { label: 'Scanner', insertText: 'Scanner sc = new Scanner(System.in);', kind: 'function', detail: 'Console input reader', signature: 'new Scanner(InputStream source)' },
    { label: 'ArrayList', insertText: 'ArrayList<> list = new ArrayList<>();', cursorOffset: 10, kind: 'keyword', detail: 'Dynamic array list' },
    { label: 'Math.max', insertText: 'Math.max(, )', cursorOffset: 9, kind: 'function', detail: 'Return larger value', signature: 'Math.max(a, b)' },
    { label: 'Math.min', insertText: 'Math.min(, )', cursorOffset: 9, kind: 'function', detail: 'Return smaller value', signature: 'Math.min(a, b)' },
    { label: 'Math.sqrt', insertText: 'Math.sqrt()', cursorOffset: 10, kind: 'function', detail: 'Square root', signature: 'Math.sqrt(double a)' },
    { label: 'length', insertText: 'length', kind: 'property', detail: 'Array length' },
    { label: 'true', insertText: 'true', kind: 'keyword', detail: 'Boolean true' },
    { label: 'false', insertText: 'false', kind: 'keyword', detail: 'Boolean false' },
    { label: 'new', insertText: 'new ', kind: 'keyword', detail: 'Instantiate object' },
  ],

  c: [
    { label: '#include <stdio.h>', insertText: '#include <stdio.h>\n', kind: 'snippet', detail: 'Standard I/O header' },
    { label: '#include <stdlib.h>', insertText: '#include <stdlib.h>\n', kind: 'snippet', detail: 'Standard library header' },
    { label: '#include <string.h>', insertText: '#include <string.h>\n', kind: 'snippet', detail: 'String utilities header' },
    { label: '#include <math.h>', insertText: '#include <math.h>\n', kind: 'snippet', detail: 'Math functions header' },
    { label: 'printf', insertText: 'printf("%d\\n", );', cursorOffset: 15, kind: 'function', detail: 'Formatted stdout print', signature: 'int printf(const char *format, ...)' },
    { label: 'scanf', insertText: 'scanf("%d", &);', cursorOffset: 13, kind: 'function', detail: 'Read formatted stdin input', signature: 'int scanf(const char *format, ...)' },
    { label: 'puts', insertText: 'puts("");', cursorOffset: 6, kind: 'function', detail: 'Print string with newline', signature: 'int puts(const char *str)' },
    { label: 'strlen', insertText: 'strlen()', cursorOffset: 7, kind: 'function', detail: 'Length of C string', signature: 'size_t strlen(const char *s)' },
    { label: 'strcpy', insertText: 'strcpy(, )', cursorOffset: 7, kind: 'function', detail: 'Copy C string', signature: 'char *strcpy(char *dest, const char *src)' },
    { label: 'strcmp', insertText: 'strcmp(, )', cursorOffset: 7, kind: 'function', detail: 'Compare two C strings', signature: 'int strcmp(const char *s1, const char *s2)' },
    { label: 'malloc', insertText: 'malloc()', cursorOffset: 7, kind: 'function', detail: 'Allocate heap memory', signature: 'void *malloc(size_t size)' },
    { label: 'free', insertText: 'free();', cursorOffset: 5, kind: 'function', detail: 'Free allocated memory', signature: 'void free(void *ptr)' },
    { label: 'main', insertText: '#include <stdio.h>\n\nint main() {\n  \n  return 0;\n}', cursorOffset: 36, kind: 'snippet', detail: 'C program template' },
    { label: 'int', insertText: 'int ', kind: 'keyword', detail: 'Integer type' },
    { label: 'float', insertText: 'float ', kind: 'keyword', detail: 'Float type' },
    { label: 'double', insertText: 'double ', kind: 'keyword', detail: 'Double precision float' },
    { label: 'char', insertText: 'char ', kind: 'keyword', detail: 'Character type' },
    { label: 'void', insertText: 'void ', kind: 'keyword', detail: 'No value type' },
    { label: 'const', insertText: 'const ', kind: 'keyword', detail: 'Constant qualifier' },
    { label: 'struct', insertText: 'struct Name {\n  \n};', cursorOffset: 7, kind: 'keyword', detail: 'Struct definition' },
    { label: 'for', insertText: 'for (int i = 0; i < n; i++) {\n  \n}', cursorOffset: 20, kind: 'snippet', detail: 'For loop' },
    { label: 'while', insertText: 'while () {\n  \n}', cursorOffset: 7, kind: 'keyword', detail: 'While loop' },
    { label: 'if', insertText: 'if () {\n  \n}', cursorOffset: 4, kind: 'keyword', detail: 'If branch' },
    { label: 'else', insertText: 'else {\n  \n}', cursorOffset: 9, kind: 'keyword', detail: 'Else branch' },
    { label: 'return', insertText: 'return 0;', kind: 'keyword', detail: 'Return statement' },
    { label: 'sizeof', insertText: 'sizeof()', cursorOffset: 7, kind: 'function', detail: 'Byte size of type/expr', signature: 'sizeof(type_or_expr)' },
  ],

  cpp: [
    { label: '#include <iostream>', insertText: '#include <iostream>\n', kind: 'snippet', detail: 'C++ stream I/O header' },
    { label: '#include <vector>', insertText: '#include <vector>\n', kind: 'snippet', detail: 'Dynamic array container' },
    { label: '#include <string>', insertText: '#include <string>\n', kind: 'snippet', detail: 'std::string header' },
    { label: '#include <algorithm>', insertText: '#include <algorithm>\n', kind: 'snippet', detail: 'STL algorithms header' },
    { label: 'using namespace std;', insertText: 'using namespace std;\n', kind: 'snippet', detail: 'Bring std into scope' },
    { label: 'cout', insertText: 'cout <<  << endl;', cursorOffset: 8, kind: 'function', detail: 'Output stream', signature: 'std::cout << value << std::endl' },
    { label: 'cin', insertText: 'cin >> ;', cursorOffset: 7, kind: 'function', detail: 'Input stream', signature: 'std::cin >> variable' },
    { label: 'endl', insertText: 'endl', kind: 'keyword', detail: 'Newline + flush stream' },
    { label: 'std::cout', insertText: 'std::cout <<  << std::endl;', cursorOffset: 13, kind: 'function', detail: 'Qualified output stream' },
    { label: 'std::vector', insertText: 'std::vector<int> ', kind: 'keyword', detail: 'Resizable vector' },
    { label: 'std::string', insertText: 'std::string ', kind: 'keyword', detail: 'C++ string type' },
    { label: 'std::getline', insertText: 'std::getline(cin, )', cursorOffset: 18, kind: 'function', detail: 'Read full line', signature: 'std::getline(istream &is, string &str)' },
    { label: 'std::sort', insertText: 'std::sort(v.begin(), v.end());', kind: 'function', detail: 'Sort range ascending', signature: 'std::sort(first, last, comp)' },
    { label: 'std::max', insertText: 'std::max(, )', cursorOffset: 9, kind: 'function', detail: 'Return larger value', signature: 'std::max(a, b)' },
    { label: 'std::min', insertText: 'std::min(, )', cursorOffset: 9, kind: 'function', detail: 'Return smaller value', signature: 'std::min(a, b)' },
    { label: 'main', insertText: '#include <iostream>\nusing namespace std;\n\nint main() {\n  \n  return 0;\n}', cursorOffset: 58, kind: 'snippet', detail: 'C++ program template' },
    { label: 'vector', insertText: 'vector<int> v = {};', cursorOffset: 17, kind: 'keyword', detail: 'STL dynamic array' },
    { label: 'string', insertText: 'string ', kind: 'keyword', detail: 'C++ string' },
    { label: 'auto', insertText: 'auto ', kind: 'keyword', detail: 'Type inference' },
    { label: 'int', insertText: 'int ', kind: 'keyword', detail: 'Integer type' },
    { label: 'double', insertText: 'double ', kind: 'keyword', detail: 'Double decimal' },
    { label: 'bool', insertText: 'bool ', kind: 'keyword', detail: 'Boolean type' },
    { label: 'for', insertText: 'for (int i = 0; i < n; i++) {\n  \n}', cursorOffset: 20, kind: 'snippet', detail: 'For loop' },
    { label: 'while', insertText: 'while () {\n  \n}', cursorOffset: 7, kind: 'keyword', detail: 'While loop' },
    { label: 'if', insertText: 'if () {\n  \n}', cursorOffset: 4, kind: 'keyword', detail: 'If branch' },
    { label: 'else', insertText: 'else {\n  \n}', cursorOffset: 9, kind: 'keyword', detail: 'Else branch' },
    { label: 'return', insertText: 'return 0;', kind: 'keyword', detail: 'Return value' },
    { label: 'class', insertText: 'class Name {\npublic:\n  \n};', cursorOffset: 6, kind: 'keyword', detail: 'Class declaration' },
    { label: 'printf', insertText: 'printf("%d\\n", );', cursorOffset: 15, kind: 'function', detail: 'C formatted print', signature: 'int printf(const char *format, ...)' },
  ],

  html: [
    { label: 'div', insertText: '<div></div>', cursorOffset: 5, kind: 'tag', detail: 'Block container element' },
    { label: 'span', insertText: '<span></span>', cursorOffset: 6, kind: 'tag', detail: 'Inline text container' },
    { label: 'h1', insertText: '<h1></h1>', cursorOffset: 4, kind: 'tag', detail: 'Main heading (level 1)' },
    { label: 'h2', insertText: '<h2></h2>', cursorOffset: 4, kind: 'tag', detail: 'Section heading (level 2)' },
    { label: 'h3', insertText: '<h3></h3>', cursorOffset: 4, kind: 'tag', detail: 'Subsection heading (level 3)' },
    { label: 'p', insertText: '<p></p>', cursorOffset: 3, kind: 'tag', detail: 'Paragraph text' },
    { label: 'a', insertText: '<a href="#"></a>', cursorOffset: 12, kind: 'tag', detail: 'Hyperlink anchor', signature: '<a href="url" target="_blank">text</a>' },
    { label: 'button', insertText: '<button type="button"></button>', cursorOffset: 22, kind: 'tag', detail: 'Clickable button', signature: '<button type="button|submit" disabled>' },
    { label: 'img', insertText: '<img src="" alt="">', cursorOffset: 10, kind: 'tag', detail: 'Image (void tag)', signature: '<img src="url" alt="description" width height>' },
    { label: 'input', insertText: '<input type="text" placeholder="">', cursorOffset: 32, kind: 'tag', detail: 'Form input (void tag)', signature: '<input type="text|email|password" name placeholder>' },
    { label: 'label', insertText: '<label for=""></label>', cursorOffset: 14, kind: 'tag', detail: 'Input label' },
    { label: 'form', insertText: '<form>\n  \n</form>', cursorOffset: 9, kind: 'tag', detail: 'Interactive form' },
    { label: 'ul', insertText: '<ul>\n  <li></li>\n</ul>', cursorOffset: 11, kind: 'tag', detail: 'Unordered bullet list' },
    { label: 'ol', insertText: '<ol>\n  <li></li>\n</ol>', cursorOffset: 11, kind: 'tag', detail: 'Ordered numbered list' },
    { label: 'li', insertText: '<li></li>', cursorOffset: 4, kind: 'tag', detail: 'List item' },
    { label: 'nav', insertText: '<nav>\n  \n</nav>', cursorOffset: 8, kind: 'tag', detail: 'Navigation links' },
    { label: 'header', insertText: '<header>\n  \n</header>', cursorOffset: 11, kind: 'tag', detail: 'Header landmark' },
    { label: 'main', insertText: '<main>\n  \n</main>', cursorOffset: 9, kind: 'tag', detail: 'Main page content' },
    { label: 'section', insertText: '<section>\n  \n</section>', cursorOffset: 12, kind: 'tag', detail: 'Thematic section' },
    { label: 'article', insertText: '<article>\n  \n</article>', cursorOffset: 12, kind: 'tag', detail: 'Self-contained article' },
    { label: 'footer', insertText: '<footer>\n  \n</footer>', cursorOffset: 11, kind: 'tag', detail: 'Footer landmark' },
    { label: 'br', insertText: '<br>', kind: 'tag', detail: 'Line break (void tag)' },
    { label: 'hr', insertText: '<hr>', kind: 'tag', detail: 'Horizontal divider' },
    { label: 'strong', insertText: '<strong></strong>', cursorOffset: 8, kind: 'tag', detail: 'Strong bold text' },
    { label: 'em', insertText: '<em></em>', cursorOffset: 4, kind: 'tag', detail: 'Emphasized italic text' },
    { label: 'code', insertText: '<code></code>', cursorOffset: 6, kind: 'tag', detail: 'Inline code snippet' },
    { label: 'table', insertText: '<table>\n  <tr>\n    <td></td>\n  </tr>\n</table>', cursorOffset: 23, kind: 'snippet', detail: 'Basic HTML table' },
    { label: 'html5', insertText: '<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="UTF-8">\n  <title>Page</title>\n</head>\n<body>\n  \n</body>\n</html>', cursorOffset: 105, kind: 'snippet', detail: 'HTML5 document boilerplate' },
    { label: 'class', insertText: 'class=""', cursorOffset: 7, kind: 'property', detail: 'CSS class attribute' },
    { label: 'id', insertText: 'id=""', cursorOffset: 4, kind: 'property', detail: 'Unique element ID' },
    { label: 'href', insertText: 'href=""', cursorOffset: 6, kind: 'property', detail: 'Link destination URL' },
    { label: 'src', insertText: 'src=""', cursorOffset: 5, kind: 'property', detail: 'Media source URL' },
    { label: 'alt', insertText: 'alt=""', cursorOffset: 5, kind: 'property', detail: 'Accessible image description' },
    { label: 'style', insertText: 'style=""', cursorOffset: 7, kind: 'property', detail: 'Inline CSS styles' },
  ],

  css: [
    { label: 'display', insertText: 'display: flex;', cursorOffset: 13, kind: 'property', detail: 'Layout display mode' },
    { label: 'display: flex', insertText: 'display: flex;', kind: 'snippet', detail: 'Enable Flexbox container' },
    { label: 'display: grid', insertText: 'display: grid;', kind: 'snippet', detail: 'Enable CSS Grid container' },
    { label: 'justify-content', insertText: 'justify-content: center;', cursorOffset: 23, kind: 'property', detail: 'Main-axis alignment' },
    { label: 'align-items', insertText: 'align-items: center;', cursorOffset: 19, kind: 'property', detail: 'Cross-axis alignment' },
    { label: 'flex-direction', insertText: 'flex-direction: row;', cursorOffset: 19, kind: 'property', detail: 'Flex main axis direction' },
    { label: 'flex-wrap', insertText: 'flex-wrap: wrap;', kind: 'property', detail: 'Allow wrapping flex items' },
    { label: 'gap', insertText: 'gap: 12px;', cursorOffset: 7, kind: 'property', detail: 'Space between flex/grid items' },
    { label: 'grid-template-columns', insertText: 'grid-template-columns: repeat(3, 1fr);', kind: 'property', detail: 'Grid column tracks' },
    { label: 'color', insertText: 'color: #38bdf8;', cursorOffset: 14, kind: 'property', detail: 'Text color' },
    { label: 'background', insertText: 'background: #0f172a;', cursorOffset: 19, kind: 'property', detail: 'Background shorthand' },
    { label: 'background-color', insertText: 'background-color: #1e293b;', cursorOffset: 25, kind: 'property', detail: 'Background fill color' },
    { label: 'padding', insertText: 'padding: 16px;', cursorOffset: 11, kind: 'property', detail: 'Inner spacing' },
    { label: 'margin', insertText: 'margin: 0 auto;', cursorOffset: 14, kind: 'property', detail: 'Outer spacing' },
    { label: 'border', insertText: 'border: 1px solid #334155;', kind: 'property', detail: 'Element border' },
    { label: 'border-radius', insertText: 'border-radius: 12px;', cursorOffset: 17, kind: 'property', detail: 'Rounded corners' },
    { label: 'font-size', insertText: 'font-size: 16px;', cursorOffset: 13, kind: 'property', detail: 'Text size' },
    { label: 'font-weight', insertText: 'font-weight: 700;', cursorOffset: 16, kind: 'property', detail: 'Text boldness' },
    { label: 'font-family', insertText: 'font-family: sans-serif;', kind: 'property', detail: 'Font stack' },
    { label: 'text-align', insertText: 'text-align: center;', cursorOffset: 18, kind: 'property', detail: 'Horizontal text alignment' },
    { label: 'line-height', insertText: 'line-height: 1.5;', kind: 'property', detail: 'Line spacing multiplier' },
    { label: 'width', insertText: 'width: 100%;', cursorOffset: 10, kind: 'property', detail: 'Element width' },
    { label: 'height', insertText: 'height: auto;', cursorOffset: 12, kind: 'property', detail: 'Element height' },
    { label: 'max-width', insertText: 'max-width: 100%;', kind: 'property', detail: 'Maximum width' },
    { label: 'min-height', insertText: 'min-height: 100vh;', kind: 'property', detail: 'Minimum height' },
    { label: 'position', insertText: 'position: relative;', cursorOffset: 18, kind: 'property', detail: 'Positioning scheme' },
    { label: 'box-shadow', insertText: 'box-shadow: 0 10px 24px rgba(0, 0, 0, 0.2);', kind: 'property', detail: 'Drop shadow' },
    { label: 'box-sizing', insertText: 'box-sizing: border-box;', kind: 'property', detail: 'Include padding in width' },
    { label: 'opacity', insertText: 'opacity: 0.9;', kind: 'property', detail: 'Element transparency' },
    { label: 'cursor', insertText: 'cursor: pointer;', kind: 'property', detail: 'Mouse cursor style' },
    { label: 'transition', insertText: 'transition: all 0.2s ease;', kind: 'property', detail: 'Smooth property transitions' },
    { label: 'transform', insertText: 'transform: translateY(-2px);', kind: 'property', detail: '2D/3D transform' },
    { label: 'overflow', insertText: 'overflow: hidden;', kind: 'property', detail: 'Overflow handling' },
    { label: 'z-index', insertText: 'z-index: 10;', kind: 'property', detail: 'Stacking order' },
    { label: 'flex-start', insertText: 'flex-start', kind: 'value', detail: 'Align items to start' },
    { label: 'flex-end', insertText: 'flex-end', kind: 'value', detail: 'Align items to end' },
    { label: 'center', insertText: 'center', kind: 'value', detail: 'Align items to center' },
    { label: 'space-between', insertText: 'space-between', kind: 'value', detail: 'Even space between items' },
    { label: 'space-around', insertText: 'space-around', kind: 'value', detail: 'Equal space around items' },
    { label: 'space-evenly', insertText: 'space-evenly', kind: 'value', detail: 'Equal gap everywhere' },
    { label: 'rgb', insertText: 'rgb(56, 189, 248)', cursorOffset: 4, kind: 'function', detail: 'RGB color function', signature: 'rgb(red, green, blue)' },
    { label: 'rgba', insertText: 'rgba(56, 189, 248, 0.5)', cursorOffset: 5, kind: 'function', detail: 'RGBA color with alpha', signature: 'rgba(red, green, blue, alpha)' },
    { label: 'repeat', insertText: 'repeat(3, 1fr)', cursorOffset: 7, kind: 'function', detail: 'Repeat grid tracks', signature: 'repeat(count, track-size)' },
    { label: 'minmax', insertText: 'minmax(120px, 1fr)', cursorOffset: 7, kind: 'function', detail: 'Flexible track range', signature: 'minmax(min, max)' },
    { label: 'calc', insertText: 'calc(100% - 20px)', cursorOffset: 5, kind: 'function', detail: 'Dynamic CSS calculation', signature: 'calc(expression)' },
    { label: 'linear-gradient', insertText: 'linear-gradient(135deg, #38bdf8, #8b5cf6)', cursorOffset: 16, kind: 'function', detail: 'Linear color gradient', signature: 'linear-gradient(angle, color-stop1, color-stop2)' },
  ],

  linux: [
    { label: 'ls', insertText: 'ls -la', kind: 'command', detail: 'List directory contents', signature: 'ls [-l] [-a] [-h] [-R] [path]' },
    { label: 'pwd', insertText: 'pwd', kind: 'command', detail: 'Print working directory', signature: 'pwd' },
    { label: 'cd', insertText: 'cd ', kind: 'command', detail: 'Change directory', signature: 'cd <dir | .. | ~>' },
    { label: 'mkdir', insertText: 'mkdir ', kind: 'command', detail: 'Create directory', signature: 'mkdir [-p] <dirname>' },
    { label: 'touch', insertText: 'touch ', kind: 'command', detail: 'Create empty file', signature: 'touch <filename>' },
    { label: 'cat', insertText: 'cat ', kind: 'command', detail: 'Print file contents', signature: 'cat [-n] <file>' },
    { label: 'echo', insertText: 'echo ""', cursorOffset: 6, kind: 'command', detail: 'Print text to stdout', signature: 'echo "<text>" [> file]' },
    { label: 'rm', insertText: 'rm ', kind: 'command', detail: 'Remove files/folders', signature: 'rm [-r] [-f] <target>' },
    { label: 'rmdir', insertText: 'rmdir ', kind: 'command', detail: 'Remove empty folder', signature: 'rmdir <dir>' },
    { label: 'cp', insertText: 'cp ', kind: 'command', detail: 'Copy file or directory', signature: 'cp [-r] <source> <dest>' },
    { label: 'mv', insertText: 'mv ', kind: 'command', detail: 'Move or rename', signature: 'mv <source> <dest>' },
    { label: 'head', insertText: 'head -n 10 ', kind: 'command', detail: 'Show first N lines', signature: 'head [-n count] <file>' },
    { label: 'tail', insertText: 'tail -n 10 ', kind: 'command', detail: 'Show last N lines', signature: 'tail [-n count] <file>' },
    { label: 'wc', insertText: 'wc -l ', kind: 'command', detail: 'Count lines/words/bytes', signature: 'wc [-l|-w|-c] <file>' },
    { label: 'grep', insertText: 'grep "" ', cursorOffset: 6, kind: 'command', detail: 'Search text pattern', signature: 'grep [-i] [-n] [-r] "<pattern>" <file>' },
    { label: 'find', insertText: 'find . -name ""', cursorOffset: 14, kind: 'command', detail: 'Find files by name/type', signature: 'find <path> -name "<pattern>"' },
    { label: 'chmod', insertText: 'chmod 755 ', kind: 'command', detail: 'Change permissions', signature: 'chmod <mode|+x> <file>' },
    { label: 'tree', insertText: 'tree', kind: 'command', detail: 'Show directory tree', signature: 'tree [path]' },
    { label: 'ps', insertText: 'ps aux', kind: 'command', detail: 'List running processes', signature: 'ps aux' },
    { label: 'kill', insertText: 'kill ', kind: 'command', detail: 'Send signal to PID', signature: 'kill [-9] <PID>' },
    { label: 'ping', insertText: 'ping -c 4 ', kind: 'command', detail: 'Test host reachability', signature: 'ping [-c count] <host>' },
    { label: 'ip', insertText: 'ip addr', kind: 'command', detail: 'Show network interfaces', signature: 'ip addr | ip route' },
    { label: 'ifconfig', insertText: 'ifconfig', kind: 'command', detail: 'Network interface config', signature: 'ifconfig' },
    { label: 'curl', insertText: 'curl -I ', kind: 'command', detail: 'Transfer URL data', signature: 'curl [-I|-s|-L] <url>' },
    { label: 'uname', insertText: 'uname -a', kind: 'command', detail: 'System & kernel info', signature: 'uname [-a|-r|-s|-m]' },
    { label: 'df', insertText: 'df -h', kind: 'command', detail: 'Disk space usage', signature: 'df [-h]' },
    { label: 'free', insertText: 'free -h', kind: 'command', detail: 'RAM memory usage', signature: 'free [-h|-m|-g]' },
    { label: 'whoami', insertText: 'whoami', kind: 'command', detail: 'Current username', signature: 'whoami' },
    { label: 'history', insertText: 'history', kind: 'command', detail: 'Show command history', signature: 'history' },
    { label: 'apt', insertText: 'sudo apt update', kind: 'command', detail: 'Package manager', signature: 'sudo apt <update|install|search|remove> [pkg]' },
    { label: 'sudo', insertText: 'sudo ', kind: 'command', detail: 'Run with superuser privileges', signature: 'sudo <command>' },
    { label: 'tar', insertText: 'tar -czf ', kind: 'command', detail: 'Archive/extract files', signature: 'tar [-czf|-xzf|-tf] <archive> [target]' },
    { label: 'clear', insertText: 'clear', kind: 'command', detail: 'Clear terminal screen', signature: 'clear' },
    { label: 'help', insertText: 'help', kind: 'command', detail: 'Show available commands', signature: 'help' },
  ],

  windows: [
    { label: 'dir', insertText: 'dir', kind: 'command', detail: 'List directory contents', signature: 'dir [/a] [/w] [/s] [/b] [path]' },
    { label: 'cd', insertText: 'cd ', kind: 'command', detail: 'Change or print folder', signature: 'cd [/d] <path | ..>' },
    { label: 'cls', insertText: 'cls', kind: 'command', detail: 'Clear CMD screen', signature: 'cls' },
    { label: 'mkdir', insertText: 'mkdir ', kind: 'command', detail: 'Create directory', signature: 'mkdir <folder>' },
    { label: 'md', insertText: 'md ', kind: 'command', detail: 'Short for mkdir', signature: 'md <folder>' },
    { label: 'type', insertText: 'type ', kind: 'command', detail: 'Print file contents', signature: 'type <filename>' },
    { label: 'echo', insertText: 'echo ', kind: 'command', detail: 'Print message', signature: 'echo <text>' },
    { label: 'copy', insertText: 'copy ', kind: 'command', detail: 'Copy file', signature: 'copy <source> <dest>' },
    { label: 'xcopy', insertText: 'xcopy ', kind: 'command', detail: 'Copy directory tree', signature: 'xcopy <src> <dst> [/s] [/e] [/y]' },
    { label: 'move', insertText: 'move ', kind: 'command', detail: 'Move or rename file', signature: 'move <source> <dest>' },
    { label: 'ren', insertText: 'ren ', kind: 'command', detail: 'Rename file', signature: 'ren <oldname> <newname>' },
    { label: 'del', insertText: 'del ', kind: 'command', detail: 'Delete file', signature: 'del [/f] [/q] [/s] <file>' },
    { label: 'rd', insertText: 'rd /s /q ', kind: 'command', detail: 'Remove directory', signature: 'rd [/s] [/q] <folder>' },
    { label: 'findstr', insertText: 'findstr "" ', cursorOffset: 9, kind: 'command', detail: 'Search text inside files', signature: 'findstr [/i] [/n] [/s] "<text>" <file>' },
    { label: 'tree', insertText: 'tree /f', kind: 'command', detail: 'Display folder tree', signature: 'tree [/f] [/a] [path]' },
    { label: 'ipconfig', insertText: 'ipconfig /all', kind: 'command', detail: 'Show IP configuration', signature: 'ipconfig [/all | /flushdns | /release | /renew]' },
    { label: 'ping', insertText: 'ping -n 4 ', kind: 'command', detail: 'Test host reachability', signature: 'ping [-n count] [-t] <host>' },
    { label: 'tracert', insertText: 'tracert ', kind: 'command', detail: 'Trace network route', signature: 'tracert [-d] <host>' },
    { label: 'netstat', insertText: 'netstat -ano', kind: 'command', detail: 'Active network ports', signature: 'netstat [-ano | -an | -r]' },
    { label: 'systeminfo', insertText: 'systeminfo', kind: 'command', detail: 'Detailed OS & hardware info', signature: 'systeminfo' },
    { label: 'tasklist', insertText: 'tasklist', kind: 'command', detail: 'List running tasks', signature: 'tasklist [/v | /fi <filter>]' },
    { label: 'taskkill', insertText: 'taskkill /PID ', kind: 'command', detail: 'Terminate process', signature: 'taskkill </PID id | /IM name> [/F]' },
    { label: 'where', insertText: 'where ', kind: 'command', detail: 'Locate executable path', signature: 'where <command>' },
    { label: 'whoami', insertText: 'whoami', kind: 'command', detail: 'Current user account', signature: 'whoami' },
    { label: 'ver', insertText: 'ver', kind: 'command', detail: 'Show Windows version', signature: 'ver' },
    { label: 'gcc', insertText: 'gcc Projects\\main.c -o main.exe', kind: 'command', detail: 'Compile C source file', signature: 'gcc <file.c> -o <out.exe>' },
    { label: 'g++', insertText: 'g++ Projects\\main.cpp -o main.exe', kind: 'command', detail: 'Compile C++ source file', signature: 'g++ <file.cpp> -o <out.exe>' },
    { label: 'javac', insertText: 'javac Main.java', kind: 'command', detail: 'Compile Java source', signature: 'javac <ClassName.java>' },
    { label: 'java', insertText: 'java -version', kind: 'command', detail: 'Run Java bytecode', signature: 'java <ClassName> | java -version' },
    { label: 'python', insertText: 'python Projects\\hello.py', kind: 'command', detail: 'Run Python 3.12 script', signature: 'python <script.py> | python --version' },
    { label: 'pip', insertText: 'pip list', kind: 'command', detail: 'Python package manager', signature: 'pip <list | install pkg | freeze>' },
    { label: 'node', insertText: 'node -v', kind: 'command', detail: 'Run JavaScript (Node.js)', signature: 'node <script.js> | node -v' },
    { label: 'npm', insertText: 'npm -v', kind: 'command', detail: 'Node package manager', signature: 'npm <init | install | run | -v>' },
    { label: 'help', insertText: 'help', kind: 'command', detail: 'Show available commands', signature: 'help' },
  ],
};

// ---------------------------------------------------------------------------
// 3. Floating Parameter / Signature Hints Catalog
// ---------------------------------------------------------------------------

export const PARAMETER_SIGNATURES = {
  python: {
    print: { signature: 'print(*values, sep=" ", end="\\n")', params: ['*values', 'sep=" "', 'end="\\n"'], doc: 'Prints objects to stdout separated by sep.', example: 'print("Score:", 100)' },
    range: { signature: 'range(start, stop, step=1)', params: ['start', 'stop', 'step=1'], doc: 'Generates integers from start up to (not including) stop.', example: 'for i in range(0, 10, 2):' },
    input: { signature: 'input(prompt="")', params: ['prompt=""'], doc: 'Reads a line of text from the user as a string.', example: 'name = input("Your name: ")' },
    len: { signature: 'len(obj)', params: ['obj'], doc: 'Returns the number of items in a sequence or container.', example: 'len([10, 20, 30])  # 3' },
    int: { signature: 'int(value, base=10)', params: ['value', 'base=10'], doc: 'Converts a number or string into an integer.', example: 'int("42")' },
    float: { signature: 'float(value)', params: ['value'], doc: 'Converts a number or string into a floating-point number.', example: 'float("3.14")' },
    str: { signature: 'str(object="")', params: ['object=""'], doc: 'Converts any value into its string representation.', example: 'str(2026)' },
    sum: { signature: 'sum(iterable, start=0)', params: ['iterable', 'start=0'], doc: 'Adds all numeric items in an iterable.', example: 'sum([2, 4, 6])  # 12' },
    sorted: { signature: 'sorted(iterable, key=None, reverse=False)', params: ['iterable', 'key=None', 'reverse=False'], doc: 'Returns a new sorted list from an iterable.', example: 'sorted(nums, reverse=True)' },
    enumerate: { signature: 'enumerate(iterable, start=0)', params: ['iterable', 'start=0'], doc: 'Returns (index, value) pairs while looping.', example: 'for i, v in enumerate(items):' },
    append: { signature: 'list.append(item)', params: ['item'], doc: 'Adds a single item to the end of a list.', example: 'scores.append(95)' },
    split: { signature: 'str.split(sep=None, maxsplit=-1)', params: ['sep=None', 'maxsplit=-1'], doc: 'Splits a string into a list of substrings.', example: '"a,b,c".split(",")' },
    replace: { signature: 'str.replace(old, new, count=-1)', params: ['old', 'new', 'count=-1'], doc: 'Replaces occurrences of old with new.', example: 'text.replace("bug", "fix")' },
    round: { signature: 'round(number, ndigits=None)', params: ['number', 'ndigits=None'], doc: 'Rounds a number to ndigits decimal places.', example: 'round(3.14159, 2)' },
  },
  javascript: {
    'console.log': { signature: 'console.log(...data)', params: ['...data'], doc: 'Prints one or more values to the console.', example: 'console.log("XP:", xp);' },
    'console.warn': { signature: 'console.warn(...data)', params: ['...data'], doc: 'Prints a warning message to the console.', example: 'console.warn("Low memory");' },
    'console.error': { signature: 'console.error(...data)', params: ['...data'], doc: 'Prints an error message to the console.', example: 'console.error("Failed!");' },
    map: { signature: 'array.map(callback(item, index))', params: ['callback(item, index)'], doc: 'Creates a new array by transforming every element.', example: 'nums.map((x) => x * 2)' },
    filter: { signature: 'array.filter(callback(item, index))', params: ['callback(item, index)'], doc: 'Creates a new array containing only items passing the test.', example: 'nums.filter((x) => x > 10)' },
    reduce: { signature: 'array.reduce(callback(acc, item), initialValue)', params: ['callback(acc, item)', 'initialValue'], doc: 'Reduces an array into a single accumulated value.', example: 'nums.reduce((a, b) => a + b, 0)' },
    forEach: { signature: 'array.forEach(callback(item, index))', params: ['callback(item, index)'], doc: 'Runs a function once for each item in an array.', example: 'items.forEach((item) => console.log(item));' },
    push: { signature: 'array.push(...items)', params: ['...items'], doc: 'Appends one or more elements to the end of an array.', example: 'arr.push(4);' },
    slice: { signature: 'slice(start, end)', params: ['start', 'end'], doc: 'Returns a shallow portion from start up to (not including) end.', example: 'arr.slice(1, 3)' },
    parseInt: { signature: 'parseInt(string, radix=10)', params: ['string', 'radix=10'], doc: 'Parses a string and returns an integer.', example: 'parseInt("42", 10)' },
    setTimeout: { signature: 'setTimeout(callback, delayMs)', params: ['callback', 'delayMs'], doc: 'Runs callback once after delayMs milliseconds.', example: 'setTimeout(() => done(), 500);' },
    'JSON.stringify': { signature: 'JSON.stringify(value, replacer, space)', params: ['value', 'replacer', 'space'], doc: 'Converts a JS object or value to a JSON string.', example: 'JSON.stringify(user, null, 2)' },
    'Math.max': { signature: 'Math.max(...values)', params: ['...values'], doc: 'Returns the largest of the given numbers.', example: 'Math.max(4, 12, 9)' },
    'Math.min': { signature: 'Math.min(...values)', params: ['...values'], doc: 'Returns the smallest of the given numbers.', example: 'Math.min(4, 12, 9)' },
    'document.querySelector': { signature: 'document.querySelector(selector)', params: ['selector'], doc: 'Returns the first DOM element matching a CSS selector.', example: 'document.querySelector(".card")' },
    addEventListener: { signature: 'addEventListener(type, listener, options)', params: ['type', 'listener', 'options'], doc: 'Registers an event handler on the target element.', example: 'btn.addEventListener("click", onClick);' },
  },
  java: {
    'System.out.println': { signature: 'System.out.println(Object x)', params: ['Object x'], doc: 'Prints x followed by a newline.', example: 'System.out.println("Hello!");' },
    'System.out.print': { signature: 'System.out.print(Object x)', params: ['Object x'], doc: 'Prints x without adding a newline.', example: 'System.out.print("A");' },
    'System.out.printf': { signature: 'System.out.printf(String format, Object... args)', params: ['String format', 'Object... args'], doc: 'Prints formatted text using %d, %s, %f placeholders.', example: 'System.out.printf("Score: %d\\n", score);' },
    'Math.max': { signature: 'Math.max(a, b)', params: ['a', 'b'], doc: 'Returns the greater of two numeric values.', example: 'Math.max(10, 20)' },
    'Math.min': { signature: 'Math.min(a, b)', params: ['a', 'b'], doc: 'Returns the smaller of two numeric values.', example: 'Math.min(10, 20)' },
    'Math.pow': { signature: 'Math.pow(base, exponent)', params: ['base', 'exponent'], doc: 'Raises base to the power of exponent.', example: 'Math.pow(2, 3)' },
    'Math.sqrt': { signature: 'Math.sqrt(double a)', params: ['double a'], doc: 'Returns the positive square root of a.', example: 'Math.sqrt(25)' },
    substring: { signature: 'str.substring(int beginIndex, int endIndex)', params: ['int beginIndex', 'int endIndex'], doc: 'Returns a slice of a String.', example: '"hello".substring(0, 3)' },
    equals: { signature: 'str.equals(Object other)', params: ['Object other'], doc: 'Compares string contents safely instead of ==.', example: 'name.equals("Maya")' },
    Scanner: { signature: 'new Scanner(InputStream source)', params: ['InputStream source'], doc: 'Creates a scanner to read keyboard or file input.', example: 'new Scanner(System.in)' },
  },
  c: {
    printf: { signature: 'int printf(const char *format, ...)', params: ['const char *format', '...args'], doc: 'Prints formatted output (%d int, %f float, %c char, %s string).', example: 'printf("Age: %d\\n", age);' },
    scanf: { signature: 'int scanf(const char *format, &var, ...)', params: ['const char *format', '&var...'], doc: 'Reads formatted input into variable addresses (use &).', example: 'scanf("%d", &num);' },
    puts: { signature: 'int puts(const char *str)', params: ['const char *str'], doc: 'Writes a string followed by a newline to stdout.', example: 'puts("Hello C!");' },
    strlen: { signature: 'size_t strlen(const char *s)', params: ['const char *s'], doc: 'Returns the length of a null-terminated string.', example: 'strlen(name)' },
    strcpy: { signature: 'char *strcpy(char *dest, const char *src)', params: ['char *dest', 'const char *src'], doc: 'Copies string src into buffer dest.', example: 'strcpy(copy, original);' },
    strcmp: { signature: 'int strcmp(const char *s1, const char *s2)', params: ['const char *s1', 'const char *s2'], doc: 'Returns 0 if two strings are equal.', example: 'strcmp(a, b) == 0' },
    malloc: { signature: 'void *malloc(size_t size)', params: ['size_t size'], doc: 'Allocates size bytes on the heap.', example: 'malloc(n * sizeof(int))' },
    free: { signature: 'void free(void *ptr)', params: ['void *ptr'], doc: 'Releases memory previously allocated by malloc.', example: 'free(arr);' },
    sizeof: { signature: 'sizeof(type_or_expr)', params: ['type_or_expr'], doc: 'Compile-time byte size of a type or variable.', example: 'sizeof(int)' },
  },
  cpp: {
    printf: { signature: 'int printf(const char *format, ...)', params: ['const char *format', '...args'], doc: 'C-style formatted output.', example: 'printf("Val: %d\\n", val);' },
    'std::getline': { signature: 'std::getline(istream &is, string &str)', params: ['istream &is', 'string &str'], doc: 'Reads an entire line (including spaces) into str.', example: 'std::getline(cin, name);' },
    getline: { signature: 'getline(istream &is, string &str)', params: ['istream &is', 'string &str'], doc: 'Reads an entire line (including spaces) into str.', example: 'getline(cin, line);' },
    'std::max': { signature: 'std::max(a, b)', params: ['a', 'b'], doc: 'Returns the larger of two values.', example: 'std::max(a, b)' },
    max: { signature: 'max(a, b)', params: ['a', 'b'], doc: 'Returns the larger of two values.', example: 'max(a, b)' },
    'std::min': { signature: 'std::min(a, b)', params: ['a', 'b'], doc: 'Returns the smaller of two values.', example: 'std::min(a, b)' },
    min: { signature: 'min(a, b)', params: ['a', 'b'], doc: 'Returns the smaller of two values.', example: 'min(a, b)' },
    'std::sort': { signature: 'std::sort(first, last, comp)', params: ['first', 'last', 'comp'], doc: 'Sorts elements in [first, last) ascending.', example: 'std::sort(v.begin(), v.end());' },
    sort: { signature: 'sort(first, last, comp)', params: ['first', 'last', 'comp'], doc: 'Sorts elements in [first, last) ascending.', example: 'sort(v.begin(), v.end());' },
    push_back: { signature: 'vec.push_back(value)', params: ['value'], doc: 'Appends an element to the end of a vector.', example: 'nums.push_back(42);' },
  },
  css: {
    rgb: { signature: 'rgb(red, green, blue)', params: ['red (0-255)', 'green (0-255)', 'blue (0-255)'], doc: 'Defines an opaque sRGB color.', example: 'color: rgb(56, 189, 248);' },
    rgba: { signature: 'rgba(red, green, blue, alpha)', params: ['red', 'green', 'blue', 'alpha (0-1)'], doc: 'Defines an sRGB color with opacity.', example: 'background: rgba(15, 23, 42, 0.8);' },
    hsl: { signature: 'hsl(hue, saturation, lightness)', params: ['hue (0-360)', 'saturation (%)', 'lightness (%)'], doc: 'Defines a color using hue, saturation, and lightness.', example: 'color: hsl(199, 95%, 60%);' },
    calc: { signature: 'calc(expression)', params: ['expression'], doc: 'Performs math mixing CSS units (spaces around + and -).', example: 'width: calc(100% - 32px);' },
    repeat: { signature: 'repeat(count, track-size)', params: ['count', 'track-size'], doc: 'Repeats grid track definitions.', example: 'grid-template-columns: repeat(3, 1fr);' },
    minmax: { signature: 'minmax(min, max)', params: ['min', 'max'], doc: 'Defines a flexible grid track size range.', example: 'minmax(180px, 1fr)' },
    'linear-gradient': { signature: 'linear-gradient(angle, color1, color2, ...)', params: ['angle', 'color1', 'color2'], doc: 'Creates a smooth directional gradient image.', example: 'linear-gradient(135deg, #38bdf8, #8b5cf6)' },
    var: { signature: 'var(--custom-prop, fallback)', params: ['--custom-prop', 'fallback'], doc: 'Reads a CSS custom property value.', example: 'color: var(--accent, #38bdf8);' },
  },
};

const CLI_COMMAND_MAP = {};
for (const os of ['linux', 'windows']) {
  CLI_COMMAND_MAP[os] = Object.fromEntries(
    IDE_COMPLETIONS[os].map((c) => [c.label.toLowerCase(), c])
  );
}

// ---------------------------------------------------------------------------
// 4. User Symbol Extractor (so autocomplete suggests user's variables!)
// ---------------------------------------------------------------------------

export function extractSymbols(lang, code) {
  if (!code || lang === 'linux' || lang === 'windows') return [];
  const symbols = new Map();

  const addSym = (name, kind, detail) => {
    if (!name || name.length < 2 || symbols.has(name)) return;
    symbols.set(name, { label: name, insertText: name, kind, detail });
  };

  if (lang === 'python') {
    for (const m of code.matchAll(/^\s*def\s+([a-zA-Z_]\w*)\s*\(([^)]*)\)/gm)) {
      addSym(m[1], 'function', 'User function');
      for (const p of m[2].split(',')) {
        const pn = p.trim().split(/[=:]/)[0].trim();
        addSym(pn, 'variable', 'Function parameter');
      }
    }
    for (const m of code.matchAll(/^\s*class\s+([a-zA-Z_]\w*)/gm)) {
      addSym(m[1], 'variable', 'User class');
    }
    for (const m of code.matchAll(/^\s*([a-zA-Z_]\w*)\s*=(?!=)/gm)) {
      addSym(m[1], 'variable', 'Local variable');
    }
    for (const m of code.matchAll(/\bfor\s+([a-zA-Z_]\w*)\s+in\b/g)) {
      addSym(m[1], 'variable', 'Loop variable');
    }
  } else if (lang === 'javascript') {
    for (const m of code.matchAll(/\b(?:const|let|var)\s+([a-zA-Z_$][\w$]*)/g)) {
      addSym(m[1], 'variable', 'Variable');
    }
    for (const m of code.matchAll(/\bfunction\s+([a-zA-Z_$][\w$]*)\s*\(([^)]*)\)/g)) {
      addSym(m[1], 'function', 'User function');
      for (const p of m[2].split(',')) {
        const pn = p.trim().split('=')[0].trim();
        addSym(pn, 'variable', 'Parameter');
      }
    }
  } else if (lang === 'java' || lang === 'c' || lang === 'cpp') {
    for (const m of code.matchAll(/\b(?:int|double|float|long|char|bool|boolean|String|string|auto)\s+([a-zA-Z_]\w*)\s*(?:=|;|,|\[)/g)) {
      addSym(m[1], 'variable', 'Declared variable');
    }
    for (const m of code.matchAll(/\b(?:class|struct)\s+([a-zA-Z_]\w*)/g)) {
      addSym(m[1], 'variable', 'Declared type');
    }
  } else if (lang === 'html') {
    for (const m of code.matchAll(/\bid\s*=\s*"([^"]+)"/g)) {
      addSym(`#${m[1]}`, 'variable', 'HTML element id');
    }
    for (const m of code.matchAll(/\bclass\s*=\s*"([^"]+)"/g)) {
      for (const cls of m[1].split(/\s+/)) addSym(cls, 'property', 'HTML class');
    }
  } else if (lang === 'css') {
    for (const m of code.matchAll(/(--[a-zA-Z0-9-_]+)\s*:/g)) {
      addSym(m[1], 'variable', 'CSS custom property');
    }
  }

  return Array.from(symbols.values());
}

// ---------------------------------------------------------------------------
// 5. Prefix Detection, Autocomplete Ranking & Ghost Suggestion
// ---------------------------------------------------------------------------

export function getWordContextAtCursor(lang, code, cursorPos) {
  const safeCursor = Math.max(0, Math.min(cursorPos ?? code.length, code.length));
  const before = code.slice(0, safeCursor);
  const after = code.slice(safeCursor);

  if (lang === 'html') {
    // Check if inside an HTML tag name right after `<` or `</`
    const tagMatch = before.match(/<(\/?)([a-zA-Z][a-zA-Z0-9-]*)$/);
    if (tagMatch) {
      return {
        prefix: tagMatch[2],
        start: safeCursor - tagMatch[2].length,
        end: safeCursor,
        mode: tagMatch[1] ? 'html-close-tag' : 'html-tag',
      };
    }
    // Check bare `<`
    if (before.endsWith('<')) {
      return { prefix: '', start: safeCursor, end: safeCursor, mode: 'html-tag' };
    }
  }

  if (lang === 'linux' || lang === 'windows') {
    const trimmedStart = before.length - before.trimStart().length;
    const leadPart = before.slice(trimmedStart);
    const spaceIdx = leadPart.indexOf(' ');
    if (spaceIdx === -1) {
      return {
        prefix: leadPart,
        start: trimmedStart,
        end: safeCursor,
        mode: 'cli-cmd',
      };
    }
    const lastWordMatch = before.match(/([-/][a-zA-Z0-9]*)$/);
    if (lastWordMatch) {
      return {
        prefix: lastWordMatch[1],
        start: safeCursor - lastWordMatch[1].length,
        end: safeCursor,
        mode: 'cli-flag',
      };
    }
    return { prefix: '', start: safeCursor, end: safeCursor, mode: 'none' };
  }

  // C/C++ #include prefix
  if (lang === 'c' || lang === 'cpp') {
    const incMatch = before.match(/(#include\s*<?[a-zA-Z0-9._]*|#in[a-zA-Z]*)$/);
    if (incMatch) {
      return {
        prefix: incMatch[1],
        start: safeCursor - incMatch[1].length,
        end: safeCursor,
        mode: 'code',
      };
    }
  }

  // Dotted identifier (console.l, System.out.p, Math.m, std::m)
  const dotMatch = before.match(/([a-zA-Z_$#][\w$.:-]*)$/);
  if (!dotMatch) {
    return { prefix: '', start: safeCursor, end: safeCursor, mode: 'none' };
  }
  const prefix = dotMatch[1];
  // Don't interrupt mid-word editing when cursor is right before identifier chars
  const nextIsWord = /^[a-zA-Z0-9_]/.test(after);
  if (nextIsWord) {
    return { prefix: '', start: safeCursor, end: safeCursor, mode: 'none' };
  }
  return {
    prefix,
    start: safeCursor - prefix.length,
    end: safeCursor,
    mode: 'code',
  };
}

export function getCompletions(lang, code, cursorPos, limit = 7) {
  const ctx = getWordContextAtCursor(lang, code, cursorPos);
  if (ctx.mode === 'none') return { items: [], context: ctx };

  // Don't spam suggestions on empty input for normal code editors (except right after `<` in HTML)
  if (!ctx.prefix && ctx.mode !== 'html-tag') {
    return { items: [], context: ctx };
  }

  if (ctx.mode === 'html-close-tag') {
    const openTags = findUnclosedHtmlTags(code.slice(0, ctx.start));
    const matches = openTags
      .slice()
      .reverse()
      .filter((t) => t.toLowerCase().startsWith(ctx.prefix.toLowerCase()))
      .slice(0, limit)
      .map((tag) => ({
        label: `</${tag}>`,
        insertText: `${tag}>`,
        kind: 'tag',
        detail: `Close <${tag}>`,
      }));
    return { items: matches, context: ctx };
  }

  if (ctx.mode === 'cli-flag') {
    const cmdName = code.trim().split(/\s+/)[0].toLowerCase();
    const cmdMeta = CLI_COMMAND_MAP[lang]?.[cmdName];
    const flagMatches = [];
    if (cmdMeta?.signature) {
      const re = lang === 'windows' ? /\/[a-zA-Z]+|-[a-zA-Z]+/g : /-[a-zA-Z0-9]+/g;
      const found = Array.from(new Set(cmdMeta.signature.match(re) || []));
      for (const flag of found) {
        if (flag.toLowerCase().startsWith(ctx.prefix.toLowerCase()) && flag.toLowerCase() !== ctx.prefix.toLowerCase()) {
          flagMatches.push({
            label: flag,
            insertText: flag,
            kind: 'flag',
            detail: `Flag for ${cmdName}`,
          });
        }
      }
    }
    return { items: flagMatches.slice(0, limit), context: ctx };
  }

  const catalog = IDE_COMPLETIONS[lang] || [];
  const userSymbols = extractSymbols(lang, code);
  const pool = [...catalog];
  const seen = new Set(pool.map((i) => i.label));
  for (const sym of userSymbols) {
    if (!seen.has(sym.label)) {
      seen.add(sym.label);
      pool.push(sym);
    }
  }

  const q = ctx.prefix;
  const qLow = q.toLowerCase();

  if (ctx.mode === 'html-tag' && !q) {
    return {
      items: catalog.filter((i) => i.kind === 'tag').slice(0, limit),
      context: ctx,
    };
  }

  const exactPrefix = [];
  const ciPrefix = [];
  const contains = [];

  for (const item of pool) {
    if (ctx.mode === 'html-tag' && item.kind !== 'tag') continue;
    const label = item.label;
    const labelLow = label.toLowerCase();
    if (label === q) continue; // already fully typed
    if (label.startsWith(q)) {
      exactPrefix.push(item);
    } else if (labelLow.startsWith(qLow)) {
      ciPrefix.push(item);
    } else if (q.length >= 2 && labelLow.includes(qLow)) {
      contains.push(item);
    }
  }

  const ranked = [...exactPrefix, ...ciPrefix, ...contains].slice(0, limit);
  return { items: ranked, context: ctx };
}

export function getGhostSuggestion(lang, code, cursorPos) {
  const safeCursor = Math.max(0, Math.min(cursorPos ?? code.length, code.length));
  const after = code.slice(safeCursor);
  // Only render inline ghost text at end of line (so it never visually collides with existing text)
  if (after.length > 0 && after[0] !== '\n' && after[0] !== '\r') {
    return null;
  }

  const { items, context } = getCompletions(lang, code, safeCursor, 1);
  if (!items.length) return null;
  const top = items[0];
  const prefix = context.prefix || '';
  if (!prefix && context.mode !== 'html-tag') return null;

  // Compute remaining suffix from top completion's label (or single-line insertText for CLI)
  if (lang === 'linux' || lang === 'windows') {
    const candidate = top.insertText || top.label;
    if (candidate.toLowerCase().startsWith(prefix.toLowerCase()) && candidate.length > prefix.length) {
      return {
        text: candidate.slice(prefix.length),
        item: top,
        context,
      };
    }
    if (top.label.toLowerCase().startsWith(prefix.toLowerCase()) && top.label.length > prefix.length) {
      return {
        text: top.label.slice(prefix.length),
        item: top,
        context,
      };
    }
    return null;
  }

  const candidate = top.label;
  if (candidate.toLowerCase().startsWith(prefix.toLowerCase()) && candidate.length > prefix.length) {
    return {
      text: candidate.slice(prefix.length),
      item: top,
      context,
    };
  }
  return null;
}

export function applyCompletionItem(code, item, context) {
  const start = context?.start ?? code.length;
  const end = context?.end ?? code.length;
  const rawInsert = item.insertText ?? item.label;
  const nextCode = code.slice(0, start) + rawInsert + code.slice(end);
  const nextCursor =
    typeof item.cursorOffset === 'number'
      ? start + item.cursorOffset
      : start + rawInsert.length;
  return {
    code: nextCode,
    cursor: Math.max(0, Math.min(nextCursor, nextCode.length)),
    insertedStart: start,
    insertedEnd: start + rawInsert.length,
    insertedText: rawInsert,
  };
}

// ---------------------------------------------------------------------------
// 6. Floating Parameter / Signature Hints
// ---------------------------------------------------------------------------

export function getParameterHint(lang, code, cursorPos) {
  if (!code) return null;
  const safeCursor = Math.max(0, Math.min(cursorPos ?? code.length, code.length));
  const before = code.slice(0, safeCursor);

  // CLI command signature hint
  if (lang === 'linux' || lang === 'windows') {
    const trimmed = before.trimStart();
    if (!trimmed) return null;
    const parts = trimmed.split(/\s+/);
    const head = parts[0].toLowerCase();
    const meta = CLI_COMMAND_MAP[lang]?.[head];
    if (!meta?.signature) return null;
    return {
      name: meta.label,
      signature: meta.signature,
      params: [],
      activeParam: 0,
      doc: meta.detail,
      example: meta.insertText.trim(),
    };
  }

  // Find active enclosing '(' by walking backward, ignoring closed pairs and strings
  const sigTable = PARAMETER_SIGNATURES[lang];
  if (!sigTable) return null;

  let parenDepth = 0;
  let commaCount = 0;
  let inSingle = false;
  let inDouble = false;
  let inTick = false;

  for (let i = before.length - 1; i >= 0; i--) {
    const ch = before[i];
    const prev = before[i - 1];
    if (prev === '\\') continue;

    if (ch === "'" && !inDouble && !inTick) { inSingle = !inSingle; continue; }
    if (ch === '"' && !inSingle && !inTick) { inDouble = !inDouble; continue; }
    if (ch === '`' && lang === 'javascript' && !inSingle && !inDouble) { inTick = !inTick; continue; }
    if (inSingle || inDouble || inTick) continue;

    if (ch === ')') {
      parenDepth++;
    } else if (ch === '(') {
      if (parenDepth === 0) {
        const left = before.slice(0, i).trimEnd();
        const fnMatch = left.match(/([a-zA-Z_$][a-zA-Z0-9_$.:-]*)$/);
        if (!fnMatch) return null;
        const fullName = fnMatch[1];
        const shortName = fullName.includes('.') ? fullName.split('.').pop() : fullName;
        const hit = sigTable[fullName] || sigTable[shortName];
        if (!hit) return null;
        return {
          name: fullName,
          signature: hit.signature,
          params: hit.params || [],
          activeParam: Math.min(commaCount, Math.max(0, (hit.params?.length || 1) - 1)),
          doc: hit.doc,
          example: hit.example,
        };
      }
      parenDepth--;
    } else if (ch === ',' && parenDepth === 0) {
      commaCount++;
    } else if (ch === '\n' && parenDepth === 0 && !['c', 'cpp', 'java', 'javascript', 'css'].includes(lang)) {
      break;
    } else if (ch === ';' && parenDepth === 0) {
      break;
    }
  }
  return null;
}

// ---------------------------------------------------------------------------
// 7. Live Diagnostics with Exact Character Spans (Red Underline + Green Diff)
// ---------------------------------------------------------------------------

function lineColToOffset(code, line, col) {
  const lines = code.split('\n');
  const safeLine = Math.max(1, Math.min(line, lines.length));
  let offset = 0;
  for (let i = 0; i < safeLine - 1; i++) {
    offset += lines[i].length + 1;
  }
  const safeCol = Math.max(1, Math.min(col, lines[safeLine - 1].length + 1));
  return offset + safeCol - 1;
}

export function getDiagnosticSpan(code, hint) {
  if (!hint || !code) return null;
  const start = lineColToOffset(code, hint.line || 1, hint.column || 1);
  const tokLen = hint.token ? Math.max(1, hint.token.length) : 1;
  const safeStart = Math.max(0, Math.min(start, Math.max(0, code.length - 1)));
  let safeEnd = Math.min(code.length, safeStart + tokLen);
  if (safeEnd <= safeStart) {
    safeEnd = Math.min(code.length, safeStart + 1);
  }
  // Never span across a newline for crisp visual underlines
  const nlIdx = code.indexOf('\n', safeStart);
  if (nlIdx !== -1 && nlIdx < safeEnd) safeEnd = nlIdx;
  if (safeEnd <= safeStart && safeStart > 0 && code[safeStart] === '\n') {
    return { start: safeStart - 1, end: safeStart, line: hint.line || 1 };
  }
  return { start: safeStart, end: safeEnd, line: hint.line || 1 };
}

export function computeFixDiffRange(prevCode, nextCode) {
  if (!prevCode || !nextCode || prevCode === nextCode) return null;
  let start = 0;
  const minLen = Math.min(prevCode.length, nextCode.length);
  while (start < minLen && prevCode[start] === nextCode[start]) start++;
  let endPrev = prevCode.length;
  let endNext = nextCode.length;
  while (endPrev > start && endNext > start && prevCode[endPrev - 1] === nextCode[endNext - 1]) {
    endPrev--;
    endNext--;
  }
  if (endNext <= start) {
    // Pure deletion: briefly highlight the surrounding character in green
    const anchor = Math.max(0, Math.min(start, nextCode.length - 1));
    return { start: anchor, end: Math.min(nextCode.length, anchor + 1) };
  }
  return { start, end: endNext };
}

export function analyzeCodeDiagnostics(lang, code) {
  const normalized = String(code ?? '').replace(/\r\n/g, '\n');
  if (!normalized.trim()) {
    return { primaryHint: null, spans: [], isClean: true };
  }
  const hint = analyzeCodeInput(lang, normalized);
  if (!hint) {
    return { primaryHint: null, spans: [], isClean: true };
  }
  const span = getDiagnosticSpan(normalized, hint);
  return {
    primaryHint: hint,
    spans: span ? [{ ...span, kind: hint.kind, message: hint.reason, suggestion: hint.suggestion }] : [],
    isClean: false,
  };
}

export function analyzeCliDiagnostics(os, rawInput) {
  const input = String(rawInput ?? '');
  if (!input.trim()) return { hint: null, spans: [], isClean: true };

  const hint = analyzeTerminalInput(input, os);
  if (!hint) return { hint: null, spans: [], isClean: true };

  const trimmedStart = input.length - input.trimStart().length;
  const trimmed = input.trim();
  const parts = trimmed.split(/\s+/);
  let start = trimmedStart;
  let end = trimmedStart + parts[0].length;

  if (hint.kind === 'invalid-flag') {
    const flagMatch = trimmed.match(/\s([-/][^\s]+)/);
    if (flagMatch) {
      start = trimmedStart + flagMatch.index + 1;
      end = start + flagMatch[1].length;
    }
  } else if (hint.kind === 'syntax') {
    start = trimmedStart;
    end = trimmedStart + trimmed.length;
  }

  return {
    hint,
    spans: [{ start, end, kind: hint.kind }],
    isClean: false,
  };
}

// ---------------------------------------------------------------------------
// 8. HTML Tag Stack Helper + Smart Indentation & Auto-Close Engine
// ---------------------------------------------------------------------------

function findUnclosedHtmlTags(codeUpToCursor) {
  const stack = [];
  const re = /<!--[\s\S]*?-->|<(\/?)([a-zA-Z][a-zA-Z0-9-]*)([^>]*)>/g;
  let m;
  while ((m = re.exec(codeUpToCursor)) !== null) {
    if (!m[2]) continue;
    const isClose = m[1] === '/';
    const tag = m[2].toLowerCase();
    const rest = m[3] || '';
    const isSelfClose = rest.trim().endsWith('/');
    if (HTML_VOID_TAGS.has(tag) || isSelfClose) continue;
    if (isClose) {
      for (let i = stack.length - 1; i >= 0; i--) {
        if (stack[i] === tag) {
          stack.splice(i, 1);
          break;
        }
      }
    } else {
      stack.push(tag);
    }
  }
  return stack;
}

const AUTO_PAIRS = {
  '(': ')',
  '[': ']',
  '{': '}',
  '"': '"',
  "'": "'",
};

export function handleSmartTyping({ lang, code, selectionStart, selectionEnd, key }) {
  const unit = IDE_INDENT_UNIT[lang] || '  ';
  const start = selectionStart;
  const end = selectionEnd;
  const hasSelection = end > start;
  const before = code.slice(0, start);
  const selected = code.slice(start, end);
  const after = code.slice(end);
  const nextChar = after[0] || '';
  const prevChar = before[before.length - 1] || '';

  // 1. Smart Enter: preserve indent + indent after { : ( [ <tag> + split pairs
  if (key === 'Enter') {
    const lineStart = before.lastIndexOf('\n') + 1;
    const currentLineBefore = before.slice(lineStart);
    const baseIndent = (currentLineBefore.match(/^[ \t]*/) || [''])[0];
    const trimmedBefore = currentLineBefore.trimEnd();
    const trimmedAfter = after.trimStart();

    // Split pair: `{|}`, `(|)`, `[|]`, or `<tag>|</tag>`
    const isBracketPair =
      (trimmedBefore.endsWith('{') && trimmedAfter.startsWith('}')) ||
      (trimmedBefore.endsWith('(') && trimmedAfter.startsWith(')')) ||
      (trimmedBefore.endsWith('[') && trimmedAfter.startsWith(']'));

    const openTagMatch =
      lang === 'html' && trimmedBefore.match(/<([a-zA-Z][a-zA-Z0-9-]*)(?:\s[^>]*)?>$/);
    const openTagName = openTagMatch ? openTagMatch[1].toLowerCase() : null;
    const isHtmlTagPair =
      openTagName &&
      !HTML_VOID_TAGS.has(openTagName) &&
      trimmedAfter.startsWith(`</${openTagName}>`);

    if (isBracketPair || isHtmlTagPair) {
      const insert = `\n${baseIndent}${unit}\n${baseIndent}`;
      return {
        code: `${before}${insert}${after}`,
        cursor: start + 1 + baseIndent.length + unit.length,
        handled: true,
      };
    }

    const shouldIndentMore =
      (lang === 'python' && /:\s*$/.test(trimmedBefore)) ||
      (lang !== 'html' && /[{([]\s*$/.test(trimmedBefore)) ||
      (openTagName && !HTML_VOID_TAGS.has(openTagName) && !trimmedBefore.endsWith('/>'));

    const extra = shouldIndentMore ? unit : '';
    const insert = `\n${baseIndent}${extra}`;
    return {
      code: `${before}${insert}${after}`,
      cursor: start + insert.length,
      handled: true,
    };
  }

  // 2. Smart Backspace: delete empty matching pair `(|)`, `"{|}"`, `{|}`
  if (key === 'Backspace' && !hasSelection && AUTO_PAIRS[prevChar] && AUTO_PAIRS[prevChar] === nextChar) {
    return {
      code: before.slice(0, -1) + after.slice(1),
      cursor: start - 1,
      handled: true,
    };
  }

  // 3. Smart Outdent when typing `}` on an indented blank line
  if (key === '}' && !hasSelection && lang !== 'html' && lang !== 'python') {
    const lineStart = before.lastIndexOf('\n') + 1;
    const currentLineBefore = before.slice(lineStart);
    if (/^[ ]+$/.test(currentLineBefore) && currentLineBefore.length >= unit.length) {
      const outdented = currentLineBefore.slice(0, currentLineBefore.length - unit.length);
      return {
        code: `${code.slice(0, lineStart)}${outdented}}${after}`,
        cursor: lineStart + outdented.length + 1,
        handled: true,
      };
    }
  }

  // 4. Skip over existing closing delimiter or quote
  if (!hasSelection && [')', ']', '}', '"', "'", '`'].includes(key) && nextChar === key) {
    return {
      code,
      cursor: start + 1,
      handled: true,
    };
  }

  // 5. Auto-close quotes/brackets (and wrap selection!)
  const pairMap = lang === 'javascript' ? { ...AUTO_PAIRS, '`': '`' } : AUTO_PAIRS;
  if (pairMap[key]) {
    // Avoid auto-pairing single quote as apostrophe in English words
    if ((key === "'" || key === '"') && !hasSelection && /[a-zA-Z0-9_]/.test(prevChar) && lang !== 'python') {
      return { handled: false };
    }
    const closer = pairMap[key];
    return {
      code: `${before}${key}${selected}${closer}${after}`,
      cursor: hasSelection ? start + 1 + selected.length + 1 : start + 1,
      handled: true,
    };
  }

  // 6. Auto-close HTML opening tags when typing `>`
  if (key === '>' && lang === 'html' && !hasSelection) {
    const m = before.match(/<([a-zA-Z][a-zA-Z0-9-]*)(?:\s[^<>]*)?$/);
    if (m) {
      const tag = m[1].toLowerCase();
      const isSelfClose = before.trimEnd().endsWith('/');
      if (!HTML_VOID_TAGS.has(tag) && !isSelfClose && !after.startsWith(`</${tag}>`)) {
        const closing = `</${tag}>`;
        return {
          code: `${before}>${closing}${after}`,
          cursor: start + 1,
          handled: true,
        };
      }
    }
  }

  return { handled: false };
}

// Race-free post-input transformer: runs inside onChange AFTER the browser inserts
// a single printable character, eliminating double-insertion on IMEs, mobile, and CDP.
export function applySmartPostInput({ lang, code, cursor, char, selectionWrap = null }) {
  if (!char || char.length !== 1) return { code, cursor, changed: false };
  const unit = IDE_INDENT_UNIT[lang] || '  ';
  const pairMap = lang === 'javascript' ? { ...AUTO_PAIRS, '`': '`' } : AUTO_PAIRS;

  // A. Wrap non-empty selection saved during keydown
  if (selectionWrap && selectionWrap.end > selectionWrap.start && selectionWrap.key === char && pairMap[char]) {
    const { prevCode, start, end } = selectionWrap;
    const selected = prevCode.slice(start, end);
    const closer = pairMap[char];
    return {
      code: `${prevCode.slice(0, start)}${char}${selected}${closer}${prevCode.slice(end)}`,
      cursor: end + 2,
      changed: true,
    };
  }

  const safeCursor = Math.max(1, Math.min(cursor ?? code.length, code.length));
  const before = code.slice(0, safeCursor); // ends with `char`
  const beforeChar = code.slice(0, safeCursor - 1);
  const after = code.slice(safeCursor);
  const prevChar = beforeChar[beforeChar.length - 1] || '';
  const nextChar = after[0] || '';

  // B. Outdent when typing `}` on an indented line
  if (char === '}' && lang !== 'html' && lang !== 'python') {
    const lineStart = beforeChar.lastIndexOf('\n') + 1;
    const lineLead = beforeChar.slice(lineStart);
    if (/^[ ]+$/.test(lineLead) && lineLead.length >= unit.length) {
      const outdented = lineLead.slice(0, lineLead.length - unit.length);
      return {
        code: `${code.slice(0, lineStart)}${outdented}}${after}`,
        cursor: lineStart + outdented.length + 1,
        changed: true,
      };
    }
  }

  // C. Skip over existing closing delimiter or quote (collapse duplicate)
  if ([')', ']', '}', '"', "'", '`'].includes(char) && nextChar === char) {
    return {
      code: `${before}${after.slice(1)}`,
      cursor: safeCursor,
      changed: true,
    };
  }

  // D. Auto-close quotes and brackets
  if (pairMap[char]) {
    if ((char === "'" || char === '"') && /[a-zA-Z0-9_]/.test(prevChar) && lang !== 'python') {
      return { code, cursor: safeCursor, changed: false };
    }
    const closer = pairMap[char];
    return {
      code: `${before}${closer}${after}`,
      cursor: safeCursor,
      changed: true,
    };
  }

  // E. Auto-close HTML opening tags when typing `>`
  if (char === '>' && lang === 'html') {
    const m = beforeChar.match(/<([a-zA-Z][a-zA-Z0-9-]*)(?:\s[^<>]*)?$/);
    if (m) {
      const tag = m[1].toLowerCase();
      const isSelfClose = beforeChar.trimEnd().endsWith('/');
      if (!HTML_VOID_TAGS.has(tag) && !isSelfClose && !after.startsWith(`</${tag}>`)) {
        return {
          code: `${before}</${tag}>${after}`,
          cursor: safeCursor,
          changed: true,
        };
      }
    }
  }

  return { code, cursor: safeCursor, changed: false };
}

// ---------------------------------------------------------------------------
// 9. Clean Code Auto-Formatter (all 7 languages)
// ---------------------------------------------------------------------------

export function formatCodeSnippet(lang, rawCode) {
  const code = String(rawCode ?? '').replace(/\r\n/g, '\n');
  if (!code.trim()) return code;
  const unit = IDE_INDENT_UNIT[lang] || '  ';
  const lines = code.split('\n');

  if (lang === 'python') {
    const out = [];
    let level = 0;
    for (const raw of lines) {
      const trimmed = raw.trim();
      if (!trimmed) { out.push(''); continue; }
      if (/^(elif|else|except|finally)\b/.test(trimmed)) {
        level = Math.max(0, level - 1);
      }
      // Keep intentional dedent if user already moved outward less than computed
      const normalized = trimmed.replace(/\t/g, unit);
      out.push(`${unit.repeat(level)}${normalized}`);
      if (/:\s*(?:#.*)?$/.test(normalized) && !normalized.startsWith('#')) {
        level++;
      }
    }
    return out.join('\n').trimEnd();
  }

  if (lang === 'html') {
    const out = [];
    let level = 0;
    for (const raw of lines) {
      const trimmed = raw.trim();
      if (!trimmed) { out.push(''); continue; }
      if (/^<\/[a-zA-Z]/.test(trimmed)) {
        level = Math.max(0, level - 1);
      }
      out.push(`${unit.repeat(level)}${trimmed}`);
      // Count net opens on this line
      const openM = trimmed.match(/^<([a-zA-Z][a-zA-Z0-9-]*)(?:\s[^>]*)?>/);
      if (openM) {
        const tag = openM[1].toLowerCase();
        const selfClose = trimmed.endsWith('/>') || HTML_VOID_TAGS.has(tag);
        const closedSameLine = new RegExp(`</${tag}>\\s*$`, 'i').test(trimmed);
        if (!selfClose && !closedSameLine) {
          level++;
        }
      }
    }
    return out.join('\n').trimEnd();
  }

  // C, C++, Java, JavaScript, CSS brace-based formatting
  const out = [];
  let level = 0;
  for (const raw of lines) {
    let trimmed = raw.trim();
    if (!trimmed) { out.push(''); continue; }
    // Clean spacing around CSS colons on property declarations
    if (lang === 'css' && level > 0 && !trimmed.includes('{') && !trimmed.includes('}') && trimmed.includes(':')) {
      trimmed = trimmed.replace(/^([a-zA-Z-]+)\s*:\s*/, '$1: ');
    }
    if (trimmed.startsWith('}') || trimmed.startsWith(']') || trimmed.startsWith(')')) {
      level = Math.max(0, level - 1);
    }
    out.push(`${unit.repeat(level)}${trimmed}`);
    const opens = (trimmed.match(/\{/g) || []).length;
    const closes = (trimmed.match(/\}/g) || []).length;
    const startCloseOffset = trimmed.startsWith('}') ? 1 : 0;
    level = Math.max(0, level + opens - (closes - startCloseOffset));
  }
  return out.join('\n').trimEnd();
}

// ---------------------------------------------------------------------------
// 10. Lightweight Syntax Tokenizer (for mirror layer with green valid hints)
// ---------------------------------------------------------------------------

const KEYWORD_SETS = {
  python: new Set(['def', 'class', 'for', 'while', 'if', 'elif', 'else', 'return', 'import', 'from', 'as', 'try', 'except', 'finally', 'with', 'in', 'not', 'and', 'or', 'True', 'False', 'None', 'break', 'continue', 'pass', 'lambda', 'yield']),
  javascript: new Set(['const', 'let', 'var', 'function', 'return', 'if', 'else', 'for', 'while', 'switch', 'case', 'break', 'continue', 'default', 'try', 'catch', 'finally', 'throw', 'new', 'class', 'extends', 'async', 'await', 'true', 'false', 'null', 'undefined', 'import', 'export', 'typeof']),
  java: new Set(['public', 'private', 'protected', 'static', 'void', 'class', 'final', 'new', 'return', 'if', 'else', 'for', 'while', 'switch', 'case', 'break', 'continue', 'import', 'package', 'int', 'double', 'float', 'long', 'char', 'boolean', 'String', 'true', 'false', 'null', 'this']),
  c: new Set(['int', 'float', 'double', 'char', 'void', 'long', 'short', 'const', 'struct', 'typedef', 'return', 'if', 'else', 'for', 'while', 'do', 'switch', 'case', 'break', 'continue', 'sizeof', 'unsigned']),
  cpp: new Set(['int', 'float', 'double', 'char', 'void', 'bool', 'auto', 'const', 'class', 'struct', 'public', 'private', 'namespace', 'using', 'return', 'if', 'else', 'for', 'while', 'do', 'switch', 'case', 'break', 'continue', 'true', 'false', 'nullptr', 'std', 'cout', 'cin', 'endl', 'vector', 'string']),
};

export function getTokenClass(lang, text) {
  if (!text) return 'text-slate-100';
  if (lang === 'html') {
    if (text.startsWith('<!--')) return 'text-slate-500 italic';
    if (text.startsWith('</') || text.startsWith('<')) return 'text-sky-300';
    return 'text-slate-100';
  }
  if (text.startsWith('//') || text.startsWith('#') && lang === 'python' || text.startsWith('/*')) {
    return 'text-slate-500 italic';
  }
  if (text.startsWith('"') || text.startsWith("'") || text.startsWith('`')) {
    return 'text-emerald-300';
  }
  if (/^\d+(?:\.\d+)?(?:px|rem|em|%|vh|vw|fr|s|ms)?$/.test(text)) {
    return 'text-amber-300';
  }
  if (lang === 'css') {
    if (text.startsWith('#') && /^[#][0-9a-fA-F]{3,8}$/.test(text)) return 'text-amber-300';
    if (text.endsWith(':')) return 'text-sky-300';
    return 'text-slate-100';
  }
  if (KEYWORD_SETS[lang]?.has(text)) {
    return 'text-sky-300 font-semibold';
  }
  if (lang === 'c' || lang === 'cpp') {
    if (text.startsWith('#')) return 'text-pink-300 font-semibold';
  }
  return 'text-slate-100';
}

export function tokenizeCodeSegment(lang, segment) {
  if (!segment) return [];
  let re;
  if (lang === 'python') {
    re = /(#[^\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\b[a-zA-Z_]\w*\b|\b\d+(?:\.\d+)?\b)/g;
  } else if (lang === 'html') {
    re = /(<!--[\s\S]*?-->|<\/?[a-zA-Z!][a-zA-Z0-9-]*|\/?>|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')/g;
  } else if (lang === 'css') {
    re = /(\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|#[0-9a-fA-F]{3,8}\b|[a-zA-Z-]+\s*:|\b\d+(?:\.\d+)?(?:px|rem|em|%|vh|vw|fr|s|ms)?\b)/g;
  } else {
    re = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|#[a-zA-Z]+|\b[a-zA-Z_]\w*\b|\b\d+(?:\.\d+)?\b)/g;
  }

  const tokens = [];
  let lastIdx = 0;
  let m;
  while ((m = re.exec(segment)) !== null) {
    if (m.index > lastIdx) {
      tokens.push({ text: segment.slice(lastIdx, m.index), cls: 'text-slate-100' });
    }
    const tok = m[0];
    let cls = getTokenClass(lang, tok);
    if (lang === 'html' && (tok.startsWith('"') || tok.startsWith("'"))) {
      cls = 'text-emerald-300';
    } else if (lang === 'html' && (tok === '>' || tok === '/>')) {
      cls = 'text-sky-300';
    }
    tokens.push({ text: tok, cls });
    lastIdx = m.index + tok.length;
  }
  if (lastIdx < segment.length) {
    tokens.push({ text: segment.slice(lastIdx), cls: 'text-slate-100' });
  }
  return tokens;
}

export const CLI_COMMANDS_VALID = {
  linux: new Set(IDE_COMPLETIONS.linux.map((c) => c.label.toLowerCase())),
  windows: new Set(IDE_COMPLETIONS.windows.map((c) => c.label.toLowerCase())),
};

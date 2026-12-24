export const HTML_LESSONS = [
  {
    id: 'lesson-html-1',
    title: 'Headings, Paragraphs & Emphasis',
    level: 'Beginner',
    summary: 'Structure readable page content using semantic headings, paragraphs, and bold text.',
    explanation:
      'HTML uses paired tags like `<h1>...</h1>` and `<p>...</p>` to give meaning and hierarchy to text. Use a single `<h1>` for the main title, `<h2>` for subsections, and `<strong>` to emphasize important words. Always close every non-void tag with a matching slash tag.',
    codeExample: `<h1>Welcome to HTML</h1>
<p>Learn how <strong>semantic tags</strong> shape every web page.</p>
<h2>Why HTML Matters</h2>
<p>Browsers and screen readers rely on clean structure.</p>`,
    challengePrompt:
      'Add an `<h2>` subheading and a short `<p>` paragraph introducing your own mini webpage.',
    solutionHint:
      'Wrap headings in `<h2>...</h2>` and body text in `<p>...</p>`, checking that every opening tag is closed.',
    starterCode: `<h1>My First Page</h1>
<p>I am learning <strong>HTML5</strong> inside stdcodeway!</p>`,
  },
  {
    id: 'lesson-html-2',
    title: 'Background Colors & Legacy Attributes',
    level: 'Beginner',
    summary: 'Explore HTML page backgrounds using <body bgcolor="..."> and modern inline styles.',
    explanation:
      'Classic HTML attributes like `<body bgcolor="#0f172a" text="white">` and `<center>` still render inside real web browsers, while modern HTML prefers inline or stylesheet CSS like `style="background: #0f172a; color: white;"`. Try either inside the live iframe preview!',
    codeExample: `<body bgcolor="#0f172a" text="#f8fafc">
  <center>
    <h1>Colorful Canvas</h1>
    <p>Both legacy bgcolor and modern CSS work in a real browser!</p>
  </center>
</body>`,
    challengePrompt:
      'Change `bgcolor="#0f172a"` to another color (like `"teal"`, `"navy"`, or `"#fef3c7"` with dark text).',
    solutionHint:
      'Update both `bgcolor` and `text` so text stays easy to read against your chosen background.',
    starterCode: `<body bgcolor="#1e3a8a" text="#ffffff">
  <center>
    <h1>Blue Sky Page</h1>
    <p>Try changing bgcolor to see the live preview update!</p>
  </center>
</body>`,
  },
  {
    id: 'lesson-html-3',
    title: 'Links & Lists',
    level: 'Beginner',
    summary: 'Build navigation lists with <ul>, <li>, and clickable <a> anchor tags.',
    explanation:
      'Unordered lists (`<ul>`) wrap bullet items (`<li>`), and anchor tags (`<a href="...">`) create links. Always pair `href` with a clear label between `<a>` and `</a>` so visitors know where the link leads.',
    codeExample: `<h2>Study Roadmap</h2>
<ul>
  <li><a href="#html">HTML Basics</a></li>
  <li><a href="#css">CSS Styling</a></li>
  <li><a href="#js">JavaScript Logic</a></li>
</ul>`,
    challengePrompt:
      'Add a fourth `<li>` item with a link or text for your next coding topic (like Python or C).',
    solutionHint:
      'Copy one `<li><a href="#python">Python</a></li>` line right before `</ul>`.',
    starterCode: `<h2>Quick Links</h2>
<ul>
  <li><a href="#courses">Courses</a></li>
  <li><a href="#playground">Playground</a></li>
</ul>`,
  },
  {
    id: 'lesson-html-4',
    title: 'Structured Data Tables',
    level: 'Intermediate',
    summary: 'Organize rows and columns cleanly using <table>, <tr>, <th>, and <td>.',
    explanation:
      'HTML tables present tabular data with rows (`<tr>`), header cells (`<th>`), and data cells (`<td>`). Adding border, cellpadding, or CSS styling makes columns crisp and readable.',
    codeExample: `<table border="1" cellpadding="8">
  <tr>
    <th>Language</th>
    <th>Level</th>
  </tr>
  <tr>
    <td>HTML</td>
    <td>Beginner</td>
  </tr>
  <tr>
    <td>CSS</td>
    <td>Intermediate</td>
  </tr>
</table>`,
    challengePrompt:
      'Add a third row showing Java or Python with its difficulty level.',
    solutionHint:
      'Add `<tr><td>Python</td><td>Beginner</td></tr>` before `</table>`.',
    starterCode: `<table border="1" cellpadding="8">
  <tr>
    <th>Track</th>
    <th>Lessons</th>
  </tr>
  <tr>
    <td>Java</td>
    <td>5</td>
  </tr>
  <tr>
    <td>Python</td>
    <td>5</td>
  </tr>
</table>`,
  },
  {
    id: 'lesson-html-5',
    title: 'Forms, Labels & Controls',
    level: 'Intermediate',
    summary: 'Collect user input accessibly using <form>, <label>, <input>, and <button>.',
    explanation:
      'Forms group interactive controls together. Linking a `<label for="email">` to an `<input id="email">` improves both accessibility and click target size. Void tags like `<input>` and `<br>` never take a closing tag.',
    codeExample: `<form>
  <label for="student">Student Name:</label><br>
  <input id="student" type="text" placeholder="Enter name"><br><br>
  <button type="button">Save Profile</button>
</form>`,
    challengePrompt:
      'Add an email input (`type="email"`) with a matching `<label>` right above the button.',
    solutionHint:
      'Add `<label for="email">Email:</label><br><input id="email" type="email" placeholder="you@school.edu"><br><br>`.',
    starterCode: `<form>
  <label for="name">Name:</label><br>
  <input id="name" type="text" placeholder="Aarav"><br><br>
  <button type="button">Join Track</button>
</form>`,
  },
];

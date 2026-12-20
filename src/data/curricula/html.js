export const HTML_TRACK = {
  id: 'html',
  name: 'HTML',
  shortCode: 'H5',
  tagline: 'Structure real web pages with semantic building blocks.',
  description:
    'Master HTML5 from headings and forms to semantic landmarks, accessibility (ARIA), multimedia, and SEO-ready meta tags.',
  level: 'Beginner → Advanced',
  duration: '9 hrs',
  accent: 'blue',
  badgeBg: 'bg-blue-600 text-white',
  softBg: 'bg-sky-500/10 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300',
  ringColor: 'group-hover:border-sky-500/50',
  barColor: 'bg-sky-500',
  iconBg: 'from-sky-500 to-blue-600',
  lessons: [
    // BEGINNER
    {
      id: 'html-1',
      level: 'Beginner',
      title: 'Headings, Text & Links',
      duration: '8 min',
      summary: 'Structure a readable page using semantic heading tags.',
      concept:
        'HTML wraps content in opening and closing tags. Use one <h1> per page for the primary title, <h2> for major sections, <p> for paragraphs, <strong> for emphasis, and <a href="..."> for clickable links.',
      keyTerms: [
        { term: 'Tag', definition: 'Angle-bracket marker like <p> or <h1> describing content meaning.' },
        { term: 'Attribute', definition: 'Extra info inside an opening tag, such as href or alt.' },
        { term: 'Heading Hierarchy', definition: 'Ordering <h1> → <h2> → <h3> logically without skipping levels.' },
      ],
      code: `<!-- Main content wrapper -->
<main>
  <h1>Welcome to My Page</h1>
  <p>I am learning web dev on <strong>stdcodeway</strong>.</p>
  <!-- Anchor tag linking to an external page -->
  <a href="https://example.com">Explore Resources</a>
</main>`,
      tip: 'Always include meaningful alt text on images for accessibility.',
      quiz: [
        {
          question: 'How many <h1> headings should a typical page have?',
          options: ['One main <h1>', 'At least five', 'Zero', 'One per paragraph'],
          answer: 0,
          explanation: 'A single <h1> creates a clear top-level heading for SEO and screen readers.',
        },
        {
          question: 'Which attribute sets the destination URL of an <a> link?',
          options: ['src', 'href', 'url', 'link'],
          answer: 1,
          explanation: 'href specifies where clicking the anchor link takes the user.',
        },
      ],
    },
    {
      id: 'html-2',
      level: 'Beginner',
      title: 'Lists & Navigation',
      duration: '10 min',
      summary: 'Organize menu links and step-by-step lists cleanly.',
      concept:
        'Unordered lists (<ul>) group bulleted items, while ordered lists (<ol>) number steps automatically. Wrap primary navigation links inside a <nav> element so browsers and assistive tech spot the menu instantly.',
      keyTerms: [
        { term: '<ul> / <ol>', definition: 'Unordered (bulleted) and Ordered (numbered) list containers.' },
        { term: '<li>', definition: 'Represents one individual list item inside <ul> or <ol>.' },
        { term: '<nav>', definition: 'Semantic landmark for major site navigation links.' },
      ],
      code: `<!-- Primary site navigation menu -->
<nav aria-label="Main menu">
  <ul>
    <li><a href="#home">Home</a></li>
    <li><a href="#courses">Courses</a></li>
    <li><a href="#games">Games</a></li>
  </ul>
</nav>`,
      tip: 'Using <header>, <nav>, <main>, and <footer> boosts SEO and readability.',
      quiz: [
        {
          question: 'Which tag creates a numbered list?',
          options: ['<ul>', '<ol>', '<li>', '<dl>'],
          answer: 1,
          explanation: '<ol> stands for Ordered List and automatically numbers each <li>.',
        },
        {
          question: 'Which semantic tag wraps a website’s main menu links?',
          options: ['<menu-bar>', '<nav>', '<list>', '<aside>'],
          answer: 1,
          explanation: '<nav> tells browsers and assistive tech where navigation lives.',
        },
      ],
    },
    {
      id: 'html-3',
      level: 'Beginner',
      title: 'Cards & Semantic Sections',
      duration: '12 min',
      summary: 'Group related content inside <article> and <section>.',
      concept:
        'Instead of wrapping everything in generic <div> tags, pick semantic elements that describe purpose: <article> for standalone cards/posts and <section> for themed groups.',
      keyTerms: [
        { term: '<article>', definition: 'Self-contained content item like a course card or blog post.' },
        { term: '<section>', definition: 'Thematic grouping of related content, usually with a heading.' },
        { term: 'type="button"', definition: 'Stops a button from accidentally submitting a surrounding form.' },
      ],
      code: `<!-- Standalone reusable quest card -->
<article class="card">
  <h2>Daily Coding Quest</h2>
  <p>Solve 2 quick bugs and claim 50 XP.</p>
  <button type="button">Start Quest</button>
</article>`,
      tip: 'Set type="button" on buttons that do not submit a form.',
      quiz: [
        {
          question: 'Why prefer <article> over generic <div> tags for cards?',
          options: ['It adds automatic CSS colors', 'It gives clearer meaning and accessibility', 'div tags are deprecated', 'It runs JavaScript faster'],
          answer: 1,
          explanation: 'Semantic tags describe the role of content for browsers and screen readers.',
        },
        {
          question: 'Which attribute prevents a button from submitting a form?',
          options: ['type="button"', 'role="static"', 'submit="false"', 'action="none"'],
          answer: 0,
          explanation: 'Explicitly setting type="button" keeps it from acting as a submit button.',
        },
      ],
    },
    {
      id: 'html-4',
      level: 'Beginner',
      title: 'Forms & Inputs',
      duration: '14 min',
      summary: 'Collect student feedback, logins, and quiz answers.',
      concept:
        'Forms pair <label> elements with <input> controls. Connecting a label’s for attribute to an input’s id enlarges the clickable target and lets screen readers announce each field clearly.',
      keyTerms: [
        { term: '<form>', definition: 'Container that groups input controls for submission.' },
        { term: '<label>', definition: 'Accessible text caption linked to a form input via for/id.' },
        { term: 'placeholder', definition: 'Short hint shown inside an empty input (not a label replacement).' },
      ],
      code: `<!-- Accessible student join form -->
<form>
  <label for="username">Student Name</label>
  <input id="username" type="text" placeholder="Enter your name" />
  <button type="submit">Join Class</button>
</form>`,
      tip: 'Use built-in input types like email, number, and password for free mobile keyboards.',
      quiz: [
        {
          question: 'Which attribute links a <label> to its <input> id?',
          options: ['name', 'for', 'target', 'bind'],
          answer: 1,
          explanation: 'Matching label for="..." with input id="..." pairs them cleanly.',
        },
        {
          question: 'Which input type hides typed characters for passwords?',
          options: ['type="secret"', 'type="hidden"', 'type="password"', 'type="text"'],
          answer: 2,
          explanation: 'type="password" masks characters as dots or asterisks.',
        },
      ],
    },
    // INTERMEDIATE
    {
      id: 'html-5',
      level: 'Intermediate',
      title: 'Form Validation & Controls',
      duration: '15 min',
      summary: 'Validate user input in HTML with required, minlength, select, and textarea.',
      concept:
        'HTML5 prevents invalid submissions natively before JavaScript runs. Add required for mandatory fields, minlength for length rules, <select> for dropdown choices, and <textarea> for multi-line answers.',
      keyTerms: [
        { term: 'required', definition: 'Boolean attribute blocking submission when a field is empty.' },
        { term: '<select>', definition: 'Native dropdown menu populated with <option> tags.' },
        { term: '<textarea>', definition: 'Multi-line text input box ideal for notes or bios.' },
      ],
      code: `<form>
  <!-- Built-in email & required validation -->
  <label for="email">Student Email</label>
  <input id="email" type="email" required placeholder="you@school.edu" />

  <!-- Dropdown selector -->
  <label for="track">Favorite Track</label>
  <select id="track" name="track">
    <option value="python">Python</option>
    <option value="java">Java</option>
    <option value="js">JavaScript</option>
  </select>

  <!-- Multi-line input with minimum length -->
  <textarea name="bio" minlength="10" placeholder="Short goal..."></textarea>
  <button type="submit">Save Profile</button>
</form>`,
      tip: 'Group related radio buttons or checkboxes inside <fieldset> with a <legend>.',
      quiz: [
        {
          question: 'Which attribute forces a user to fill in an input before submitting?',
          options: ['needed', 'required', 'validate', 'must'],
          answer: 1,
          explanation: 'Adding the boolean required attribute blocks empty submissions.',
        },
        {
          question: 'Which element creates a dropdown menu of choices?',
          options: ['<dropdown>', '<list>', '<select>', '<input type="list">'],
          answer: 2,
          explanation: '<select> paired with <option> tags renders a native dropdown.',
        },
      ],
    },
    {
      id: 'html-6',
      level: 'Intermediate',
      title: 'Tables & Data Markup',
      duration: '14 min',
      summary: 'Display scores, schedules, and comparisons with accessible HTML tables.',
      concept:
        'Reserve tables strictly for structured rows and columns — never page layout. Group header rows inside <thead>, data inside <tbody>, and add scope="col" on <th> headers for screen readers.',
      keyTerms: [
        { term: '<thead> / <tbody>', definition: 'Semantic sections separating column headers from data rows.' },
        { term: '<th>', definition: 'Table header cell announcing a row or column title.' },
        { term: 'scope="col"', definition: 'Tells assistive tools a header describes the column below it.' },
      ],
      code: `<!-- Accessible score table -->
<table>
  <thead>
    <tr>
      <th scope="col">Language</th>
      <th scope="col">Lessons</th>
      <th scope="col">Level</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Python</td>
      <td>10</td>
      <td>Beginner → Adv</td>
    </tr>
  </tbody>
</table>`,
      tip: 'Wrap wide tables in a div with overflow-x: auto so phones can scroll smoothly.',
      quiz: [
        {
          question: 'Which tag defines a table header cell?',
          options: ['<td>', '<th>', '<tr>', '<head>'],
          answer: 1,
          explanation: '<th> creates a header cell; <td> creates regular data cells.',
        },
        {
          question: 'What is the proper use of HTML <table> elements?',
          options: ['Page navigation bars', 'Structured rows and columns of data', 'Rounding card corners', 'Centering buttons'],
          answer: 1,
          explanation: 'Use Flexbox/Grid for layouts and reserve tables for tabular data.',
        },
      ],
    },
    {
      id: 'html-7',
      level: 'Intermediate',
      title: 'Responsive Media & Meta Tags',
      duration: '14 min',
      summary: 'Make web pages look crisp on phones with viewport meta and lazy images.',
      concept:
        'The viewport meta tag keeps mobile browsers from zooming out desktop layouts. Speed up loading with loading="lazy" on off-screen images and pair visuals with <figure> and <figcaption>.',
      keyTerms: [
        { term: 'viewport meta', definition: 'Sets initial mobile scaling to match device width cleanly.' },
        { term: 'loading="lazy"', definition: 'Defers image downloads until the user scrolls near them.' },
        { term: '<figure>', definition: 'Semantic container pairing media with a <figcaption>.' },
      ],
      code: `<!-- Enable proper mobile scaling -->
<meta name="viewport" content="width=device-width, initial-scale=1.0" />

<!-- Captioned lazy-loaded image -->
<figure>
  <img
    src="code-lab.jpg"
    alt="Students practicing HTML on laptops"
    loading="lazy"
  />
  <figcaption>Hands-on coding builds confidence fast.</figcaption>
</figure>`,
      tip: 'Always include width, height, or CSS aspect-ratio on images to avoid layout shift.',
      quiz: [
        {
          question: 'Which tag tells mobile browsers to match the screen width?',
          options: [
            '<meta name="mobile" />',
            '<meta name="viewport" content="width=device-width, initial-scale=1.0" />',
            '<responsive />',
            '<link rel="mobile" />',
          ],
          answer: 1,
          explanation: 'The viewport meta tag enables proper responsive scaling on phones.',
        },
        {
          question: 'What does loading="lazy" do on an <img> element?',
          options: ['Blurs the image', 'Delays loading until the user scrolls near it', 'Converts it to SVG', 'Hides it on mobile'],
          answer: 1,
          explanation: 'Lazy loading saves bandwidth and makes initial page loads faster.',
        },
      ],
    },
    // ADVANCED
    {
      id: 'html-8',
      level: 'Advanced',
      title: 'Semantic HTML5 Landmarks',
      duration: '16 min',
      summary: 'Architect complete documents using header, main, aside, and footer.',
      concept:
        'Modern HTML5 landmarks map out a full page outline for search engines and screen-reader users who jump straight between regions. Place your primary content inside a single <main>, supplementary sidebars in <aside>, and closing info in <footer>.',
      keyTerms: [
        { term: 'Landmark Region', definition: 'Major structural area like <header>, <nav>, <main>, <aside>, or <footer>.' },
        { term: '<main>', definition: 'Unique primary content of the page (only one visible per document).' },
        { term: '<aside>', definition: 'Related side info such as tips, callouts, or table of contents.' },
      ],
      code: `<!-- Full semantic document skeleton -->
<header>
  <h1>stdcodeway Blog</h1>
  <nav aria-label="Site"><a href="/courses">Courses</a></nav>
</header>

<main>
  <article>
    <h2>Why Semantics Matter</h2>
    <p>Clear structure helps every user and search engine.</p>
  </article>
  <aside aria-label="Quick tip">
    <p>Tip: Use only one &lt;main&gt; per page.</p>
  </aside>
</main>

<footer><p>Made for Students</p></footer>`,
      tip: 'Keyboard and screen-reader users can jump straight to <main> in a single shortcut.',
      quiz: [
        {
          question: 'How many visible <main> elements should a page contain?',
          options: ['One', 'Two', 'One per card', 'None'],
          answer: 0,
          explanation: 'A document should have a single primary <main> landmark.',
        },
        {
          question: 'Which landmark best wraps a sidebar of helpful tips?',
          options: ['<footer>', '<aside>', '<nav>', '<title>'],
          answer: 1,
          explanation: '<aside> marks tangentially related or supplementary content.',
        },
      ],
    },
    {
      id: 'html-9',
      level: 'Advanced',
      title: 'Accessibility & ARIA',
      duration: '18 min',
      summary: 'Make interactive UI inclusive with native semantics, keyboard focus, and ARIA.',
      concept:
        'Accessibility (a11y) ensures everyone — including keyboard and screen-reader users — can use your site. Always prefer native HTML elements first, then add ARIA attributes like aria-label, aria-expanded, and role="alert" for dynamic custom widgets.',
      keyTerms: [
        { term: 'ARIA', definition: 'Accessible Rich Internet Applications attributes explaining dynamic UI.' },
        { term: 'aria-label', definition: 'Provides a readable name for icon-only buttons.' },
        { term: 'role="alert"', definition: 'Announces urgent status or error messages immediately.' },
      ],
      code: `<!-- Icon-only button with an accessible label -->
<button type="button" aria-label="Toggle dark mode" aria-pressed="false">
  🌙
</button>

<!-- Dynamic notification announced to screen readers -->
<div role="alert" aria-live="polite">
  Lesson marked complete — +50 XP earned!
</div>`,
      tip: 'First rule of ARIA: never use ARIA when a native HTML element already does the job.',
      quiz: [
        {
          question: 'Which attribute gives a screen-reader name to an icon-only button?',
          options: ['alt', 'aria-label', 'hint', 'caption'],
          answer: 1,
          explanation: 'aria-label supplies an accessible name when no visible text exists.',
        },
        {
          question: 'What does role="alert" do on a message container?',
          options: ['Turns text red', 'Announces important updates to assistive tech', 'Opens a browser popup', 'Prevents clicking'],
          answer: 1,
          explanation: 'role="alert" triggers immediate screen-reader announcements for errors/updates.',
        },
      ],
    },
    {
      id: 'html-10',
      level: 'Advanced',
      title: 'SEO Meta, Open Graph & Details',
      duration: '16 min',
      summary: 'Boost link previews with Open Graph tags and build zero-JS accordions.',
      concept:
        'Meta tags in <head> tell search engines and social apps how to display your page title, description, and preview card (Open Graph). For interactive FAQs right in HTML, <details> and <summary> work with zero JavaScript.',
      keyTerms: [
        { term: 'Open Graph (og:)', definition: 'Meta tags controlling rich preview cards when links are shared.' },
        { term: 'Meta Description', definition: 'Short summary search engines often display beneath your link.' },
        { term: '<details>', definition: 'Native collapsible disclosure widget paired with <summary>.' },
      ],
      code: `<!-- SEO and social share tags inside <head> -->
<meta name="description" content="Learn to Code by Playing on stdcodeway." />
<meta property="og:title" content="stdcodeway — Interactive Coding" />
<meta property="og:type" content="website" />

<!-- Native zero-JavaScript accordion -->
<details>
  <summary>Is stdcodeway free for students?</summary>
  <p>Yes! Learn Java, Python, C, C++, JS, HTML, and CSS right in your browser.</p>
</details>`,
      tip: 'Keep meta descriptions concise (120–155 characters) and genuinely descriptive.',
      quiz: [
        {
          question: 'Which HTML elements create a collapsible FAQ without JavaScript?',
          options: ['<accordion> & <item>', '<details> & <summary>', '<open> & <text>', '<toggle> & <p>'],
          answer: 1,
          explanation: '<details> paired with <summary> creates a native accessible toggle.',
        },
        {
          question: 'What are Open Graph (og:*) meta tags used for?',
          options: ['Styling fonts', 'Rich link previews when shared on social/chat apps', 'Running animations', 'Database storage'],
          answer: 1,
          explanation: 'Open Graph tags define title, description, and image for shared links.',
        },
      ],
    },
  ],
};

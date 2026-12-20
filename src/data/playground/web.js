export const WEB_TEMPLATES = {
  html: {
    label: 'HTML',
    mode: 'web',
    filename: 'index.html',
    hint: 'Edit the HTML below — the live preview updates in real time!',
    tiers: {
      basics: {
        title: 'Profile Card',
        summary: 'Core tags for headings, paragraphs, emphasis, and clickable buttons.',
        code: `<div class="hero-card">
  <span class="tag">Student Project</span>
  <h1>Hello, stdcodeway!</h1>
  <p>Edit this <strong>HTML card</strong> and watch it update live.</p>
  <button class="btn" type="button" onclick="alert('Nice! You clicked your button!')">
    Click Me
  </button>
</div>`,
        companionCss: `body {
  font-family: system-ui, -apple-system, sans-serif;
  background: linear-gradient(135deg, #eff6ff, #f5f3ff 55%, #ecfdf5);
  min-height: 100vh; margin: 0; display: grid; place-items: center; padding: 24px; box-sizing: border-box;
}
.hero-card { background: #fff; border-radius: 24px; padding: 32px; max-width: 380px; text-align: center; box-shadow: 0 20px 50px rgba(37,99,235,0.12); border: 1px solid #e2e8f0; }
.tag { display: inline-block; font-size: 12px; font-weight: 700; color: #2563eb; background: #dbeafe; padding: 4px 12px; border-radius: 999px; margin-bottom: 12px; }
h1 { margin: 0 0 10px; color: #0f172a; font-size: 26px; }
p { margin: 0 0 20px; color: #475569; line-height: 1.5; }
.btn { background: linear-gradient(90deg, #2563eb, #7c3aed); color: #fff; border: none; padding: 12px 24px; border-radius: 14px; font-weight: 600; cursor: pointer; }`,
        breakdown: [
          { token: '<div>', kind: 'HTML Tag', explanation: 'Generic block container used to group related card elements together.', syntax: '<div class="hero-card">...</div>' },
          { token: '.hero-card', kind: 'CSS Class', explanation: 'Links this element to rounded card styling (padding, shadow, centered text).', syntax: 'class="hero-card"' },
          { token: '<span>', kind: 'HTML Tag', explanation: 'Inline wrapper ideal for short pills, tags, or highlighted words.', syntax: '<span class="tag">Label</span>' },
          { token: '<h1>', kind: 'HTML Tag', explanation: 'Primary heading tag defining the main visible title of the page.', syntax: '<h1>Main Title</h1>' },
          { token: '<p>', kind: 'HTML Tag', explanation: 'Paragraph element holding readable body text with vertical spacing.', syntax: '<p>Your text here.</p>' },
          { token: '<strong>', kind: 'HTML Tag', explanation: 'Marks text as important — rendered bold and emphasized by screen readers.', syntax: '<strong>HTML card</strong>' },
          { token: '<button>', kind: 'HTML Tag', explanation: 'Clickable control. type="button" keeps it from submitting forms.', syntax: '<button type="button">Click</button>' },
          { token: 'onclick', kind: 'Keyword', explanation: 'HTML event attribute running a quick JS action when clicked.', syntax: 'onclick="alert(\'Hi!\')"' },
        ],
      },
      intermediate: {
        title: 'Accessible Join Form',
        summary: 'Semantic form controls with linked labels, email validation, and dropdown.',
        code: `<section class="form-card">
  <h2>Join Study Group</h2>
  <form onsubmit="event.preventDefault(); alert('Welcome aboard!');">
    <label for="name">Full Name</label>
    <input id="name" type="text" required placeholder="Aarav Sharma" />

    <label for="email">Email</label>
    <input id="email" type="email" required placeholder="you@school.edu" />

    <label for="track">Language Track</label>
    <select id="track">
      <option value="python">Python</option>
      <option value="js">JavaScript</option>
      <option value="cpp">C++</option>
    </select>
    <button type="submit">Join Now</button>
  </form>
</section>`,
        companionCss: `body { font-family: system-ui, sans-serif; background: #f1f5f9; margin: 0; min-height: 100vh; display: grid; place-items: center; padding: 20px; box-sizing: border-box; }
.form-card { background: #fff; border-radius: 20px; padding: 28px; width: 100%; max-width: 340px; box-shadow: 0 12px 30px rgba(15,23,42,0.08); }
h2 { margin: 0 0 16px; color: #0f172a; font-size: 20px; }
form { display: grid; gap: 10px; }
label { font-size: 12px; font-weight: 700; color: #334155; }
input, select { padding: 10px 12px; border: 1px solid #cbd5e1; border-radius: 10px; font-size: 14px; }
button { margin-top: 6px; background: #2563eb; color: #fff; border: none; padding: 11px; border-radius: 12px; font-weight: 700; cursor: pointer; }`,
        breakdown: [
          { token: '<section>', kind: 'HTML Tag', explanation: 'Semantic wrapper grouping a thematic block with a heading.', syntax: '<section class="form-card">...</section>' },
          { token: '<form>', kind: 'HTML Tag', explanation: 'Collects inputs and handles submission as a single logical unit.', syntax: '<form onsubmit="...">...</form>' },
          { token: '<label>', kind: 'HTML Tag', explanation: 'Accessible caption tied to an input via matching for and id values.', syntax: '<label for="email">Email</label>' },
          { token: '<input>', kind: 'HTML Tag', explanation: 'Self-closing field accepting user input (text, email, password, etc.).', syntax: '<input id="email" type="email" required />' },
          { token: 'required', kind: 'Keyword', explanation: 'Built-in HTML5 validation blocking empty form submissions.', syntax: '<input required />' },
          { token: '<select>', kind: 'HTML Tag', explanation: 'Native dropdown selector containing <option> choices.', syntax: '<select><option value="js">JS</option></select>' },
          { token: 'preventDefault()', kind: 'Method', explanation: 'Stops the browser from reloading the page when submitting a form.', syntax: 'event.preventDefault();' },
        ],
      },
      project: {
        title: 'Mini-Project: Study Board',
        summary: 'Semantic landmarks combining header, quest articles, and collapsible FAQ.',
        code: `<main class="board">
  <header class="top">
    <h1>Daily Study Board</h1>
    <span class="pill">Streak: 5d</span>
  </header>

  <article class="quest">
    <h2>JavaScript Async Lab</h2>
    <p>Practice Promises and <code>async/await</code> for +50 XP.</p>
  </article>

  <details class="faq">
    <summary>How do I earn a certificate?</summary>
    <p>Complete 100% of any language track to unlock your PNG certificate!</p>
  </details>
</main>`,
        companionCss: `body { font-family: system-ui, sans-serif; background: #0f172a; color: #f8fafc; margin: 0; min-height: 100vh; display: grid; place-items: center; padding: 20px; box-sizing: border-box; }
.board { width: 100%; max-width: 440px; display: grid; gap: 14px; }
.top { display: flex; align-items: center; justify-content: space-between; }
h1 { margin: 0; font-size: 22px; }
.pill { background: rgba(16,185,129,0.2); color: #6ee7b7; padding: 4px 12px; border-radius: 999px; font-size: 12px; font-weight: 700; }
.quest, .faq { background: #1e293b; border: 1px solid #334155; border-radius: 16px; padding: 16px; }
h2 { margin: 0 0 6px; font-size: 16px; color: #93c5fd; }
p { margin: 0; font-size: 13px; color: #cbd5e1; line-height: 1.5; }
summary { cursor: pointer; font-weight: 700; color: #c4b5fd; font-size: 14px; }
code { background: #0f172a; padding: 2px 6px; border-radius: 6px; color: #6ee7b7; }`,
        breakdown: [
          { token: '<main>', kind: 'HTML Tag', explanation: 'Semantic landmark holding the single primary content area of the page.', syntax: '<main class="board">...</main>' },
          { token: '<header>', kind: 'HTML Tag', explanation: 'Top banner section inside a page or article for title and status badges.', syntax: '<header class="top">...</header>' },
          { token: '<article>', kind: 'HTML Tag', explanation: 'Self-contained item like a quest card that makes sense on its own.', syntax: '<article class="quest">...</article>' },
          { token: '<code>', kind: 'HTML Tag', explanation: 'Inline semantic tag styled in monospace for short code snippets.', syntax: '<code>async/await</code>' },
          { token: '<details>', kind: 'HTML Tag', explanation: 'Native expandable accordion widget requiring zero JavaScript.', syntax: '<details><summary>Q</summary><p>A</p></details>' },
          { token: '<summary>', kind: 'HTML Tag', explanation: 'Clickable heading row that toggles the surrounding <details> content.', syntax: '<summary>Question text</summary>' },
          { token: '.pill', kind: 'CSS Class', explanation: 'Reusable rounded badge class styling the streak status indicator.', syntax: 'class="pill"' },
        ],
      },
    },
  },
  css: {
    label: 'CSS',
    mode: 'web',
    filename: 'styles.css',
    hint: 'Tweak colors, border-radius, gap, or transforms — preview updates live!',
    tiers: {
      basics: {
        title: 'Color Tile Grid',
        summary: 'Box model, CSS Grid columns, rounded corners, and smooth hover lifts.',
        code: `body {
  font-family: system-ui, sans-serif;
  background: #0f172a;
  color: #f8fafc;
  min-height: 100vh;
  margin: 0;
  display: grid;
  place-items: center;
}
.grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 14px;
  width: 90%;
  max-width: 440px;
}
.tile {
  padding: 22px 14px;
  border-radius: 18px;
  text-align: center;
  font-weight: 700;
  transition: transform 0.25s ease;
}
.tile:hover { transform: translateY(-6px); }
.blue { background: #2563eb; }
.purple { background: #7c3aed; }
.green { background: #10b981; }`,
        companionHtml: `<div class="grid">
  <div class="tile blue">Electric</div>
  <div class="tile purple">Purple</div>
  <div class="tile green">Emerald</div>
</div>`,
        breakdown: [
          { token: 'display: grid', kind: 'CSS Property', explanation: 'Turns a container into a 2D row-and-column layout system.', syntax: 'display: grid;' },
          { token: 'grid-template-columns', kind: 'CSS Property', explanation: 'Defines column sizes; repeat(3, 1fr) makes 3 equal columns.', syntax: 'grid-template-columns: repeat(3, 1fr);' },
          { token: 'gap', kind: 'CSS Property', explanation: 'Sets clean uniform space between grid items without outer margins.', syntax: 'gap: 14px;' },
          { token: 'border-radius', kind: 'CSS Property', explanation: 'Rounds all four corners of a card or button smoothly.', syntax: 'border-radius: 18px;' },
          { token: '.tile', kind: 'CSS Class', explanation: 'Class selector targeting all three colorful badge tiles.', syntax: '.tile { padding: 22px 14px; }' },
          { token: 'transition', kind: 'CSS Property', explanation: 'Animates property changes (like transform) smoothly over time.', syntax: 'transition: transform 0.25s ease;' },
          { token: ':hover', kind: 'Keyword', explanation: 'Pseudo-class applying styles while the cursor rests on an element.', syntax: '.tile:hover { transform: translateY(-6px); }' },
        ],
      },
      intermediate: {
        title: 'Flexbox Navbar',
        summary: 'Responsive wrapping navigation bar using Flexbox and CSS custom properties.',
        code: `:root {
  --bg: #eff6ff;
  --accent: #2563eb;
  --ink: #0f172a;
}
body {
  font-family: system-ui, sans-serif;
  background: var(--bg);
  margin: 0;
  padding: 28px;
}
.navbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  background: #ffffff;
  padding: 14px 20px;
  border-radius: 16px;
  box-shadow: 0 8px 24px rgba(15, 23, 42, 0.08);
}
.brand { font-weight: 800; color: var(--ink); }
.cta {
  background: var(--accent);
  color: #fff;
  padding: 8px 16px;
  border-radius: 10px;
  font-weight: 700;
  font-size: 13px;
}`,
        companionHtml: `<nav class="navbar">
  <span class="brand">stdcodeway</span>
  <span class="cta">Start Learning</span>
</nav>`,
        breakdown: [
          { token: ':root', kind: 'Keyword', explanation: 'Targets the document root so custom CSS variables are available everywhere.', syntax: ':root { --accent: #2563eb; }' },
          { token: 'var(--accent)', kind: 'Method', explanation: 'Reads a reusable custom property defined in :root.', syntax: 'background: var(--accent);' },
          { token: 'display: flex', kind: 'CSS Property', explanation: 'Arranges direct children smoothly along a flexible row or column.', syntax: 'display: flex;' },
          { token: 'flex-wrap', kind: 'CSS Property', explanation: 'Lets items wrap onto a new line instead of overflowing on phones.', syntax: 'flex-wrap: wrap;' },
          { token: 'justify-content', kind: 'CSS Property', explanation: 'Controls horizontal spacing (space-between pushes ends apart).', syntax: 'justify-content: space-between;' },
          { token: 'align-items', kind: 'CSS Property', explanation: 'Aligns flex children vertically across the cross axis.', syntax: 'align-items: center;' },
          { token: 'box-shadow', kind: 'CSS Property', explanation: 'Adds soft layered depth underneath cards and floating bars.', syntax: 'box-shadow: 0 8px 24px rgba(15,23,42,0.08);' },
        ],
      },
      project: {
        title: 'Mini-Project: Floating XP Card',
        summary: 'Fluid clamp() typography, gradient borders, and smooth @keyframes motion.',
        code: `@keyframes float {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-8px); }
}
body {
  font-family: system-ui, sans-serif;
  background: #0b1120;
  min-height: 100vh;
  margin: 0;
  display: grid;
  place-items: center;
}
.xp-card {
  width: min(90%, 340px);
  padding: 28px;
  border-radius: 24px;
  background: linear-gradient(135deg, #2563eb, #7c3aed 55%, #10b981);
  color: #ffffff;
  text-align: center;
  animation: float 4s ease-in-out infinite;
  box-shadow: 0 24px 48px rgba(124, 58, 237, 0.35);
}
.xp-value {
  font-size: clamp(2rem, 6vw, 3rem);
  font-weight: 900;
  margin: 6px 0;
}`,
        companionHtml: `<div class="xp-card">
  <div>CURRENT RANK</div>
  <div class="xp-value">750 XP</div>
  <div>Level 4 Coder</div>
</div>`,
        breakdown: [
          { token: '@keyframes', kind: 'Keyword', explanation: 'Defines percentage steps for a reusable multi-stage CSS animation.', syntax: '@keyframes float { 0% {...} 50% {...} }' },
          { token: 'animation', kind: 'CSS Property', explanation: 'Runs a @keyframes sequence with duration, easing, and repeat count.', syntax: 'animation: float 4s ease-in-out infinite;' },
          { token: 'linear-gradient()', kind: 'Method', explanation: 'Blends multiple colors smoothly across an angle (like 135deg).', syntax: 'linear-gradient(135deg, #2563eb, #10b981)' },
          { token: 'clamp()', kind: 'Method', explanation: 'Scales values fluidly between a minimum and maximum size.', syntax: 'font-size: clamp(2rem, 6vw, 3rem);' },
          { token: 'min()', kind: 'Method', explanation: 'Picks whichever size is smaller for responsive max-width sizing.', syntax: 'width: min(90%, 340px);' },
          { token: '.xp-card', kind: 'CSS Class', explanation: 'Main card selector combining gradient, rounded frame, and float motion.', syntax: '.xp-card { border-radius: 24px; }' },
          { token: 'place-items', kind: 'CSS Property', explanation: 'Grid shorthand centering items both horizontally and vertically.', syntax: 'place-items: center;' },
        ],
      },
    },
  },
};

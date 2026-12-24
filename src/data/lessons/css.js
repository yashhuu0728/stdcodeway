export const CSS_LESSONS = [
  {
    id: 'lesson-css-1',
    title: 'Colors & Backgrounds',
    level: 'Beginner',
    summary: 'Style text color, solid backgrounds, and linear gradients using CSS properties.',
    explanation:
      'CSS rules target elements with a selector (`body`, `.card`, `#title`) followed by curly braces containing `property: value;` declarations. Use `color` for text, `background-color` for solid fills, and `background: linear-gradient(...)` for rich modern gradients.',
    codeExample: `body {
  background: linear-gradient(135deg, #0f172a, #1d4ed8);
  color: #f8fafc;
  font-family: system-ui, sans-serif;
  padding: 20px;
}
h2 {
  color: #38bdf8;
}`,
    challengePrompt:
      'Change the background gradient or solid `background-color` to your favorite color palette.',
    solutionHint:
      'Try `background: linear-gradient(135deg, #064e3b, #0d9488);` or `background-color: #312e81;`.',
    starterCode: `body {
  background-color: #0f172a;
  color: #e2e8f0;
  font-family: system-ui, sans-serif;
  padding: 20px;
}
.card {
  background-color: #1e293b;
  padding: 16px;
  border-radius: 12px;
}`,
    companionHtml: `<div class="card">
  <h2>Styled with CSS</h2>
  <p>Edit background-color and color to see live changes!</p>
</div>`,
  },
  {
    id: 'lesson-css-2',
    title: 'The CSS Box Model',
    level: 'Beginner',
    summary: 'Control breathing room inside and outside elements with padding, border, and margin.',
    explanation:
      'Every HTML element is a rectangular box made of four layers: content, `padding` (inner space), `border` (outline frame), and `margin` (outer spacing between elements). Combining `border-radius` softens corners into modern cards.',
    codeExample: `.card {
  background-color: #eff6ff;
  color: #0f172a;
  padding: 24px;
  border: 3px solid #2563eb;
  border-radius: 16px;
  margin: 12px;
}`,
    challengePrompt:
      'Increase `padding` to `30px` and change the `border` color to `#10b981` (emerald green).',
    solutionHint:
      'Update `padding: 30px;` and `border: 3px solid #10b981;` inside `.card`.',
    starterCode: `.card {
  background-color: #f8fafc;
  color: #0f172a;
  padding: 16px;
  border: 2px solid #3b82f6;
  border-radius: 12px;
  margin: 8px;
}`,
    companionHtml: `<div class="card">
  <h2>Box Model Card</h2>
  <p>Notice padding inside the border and margin outside it.</p>
</div>`,
  },
  {
    id: 'lesson-css-3',
    title: 'Typography & Spacing',
    level: 'Beginner',
    summary: 'Improve readability using font-size, font-weight, line-height, and text-align.',
    explanation:
      'Good typography makes interfaces effortless to read. Adjust hierarchy with `font-size` and `font-weight`, give paragraphs vertical air with `line-height: 1.6;`, and use `letter-spacing` sparingly on headings or uppercase labels.',
    codeExample: `.card {
  font-family: system-ui, sans-serif;
  text-align: center;
  padding: 20px;
}
h2 {
  font-size: 26px;
  font-weight: 800;
  color: #1e293b;
}
p {
  font-size: 15px;
  line-height: 1.6;
  color: #475569;
}`,
    challengePrompt:
      'Try setting `text-align: left;` and increasing `h2` `font-size` to `30px`.',
    solutionHint:
      'Edit `text-align` inside `.card` and `font-size` inside `h2`—remember the semicolon!',
    starterCode: `.card {
  font-family: system-ui, sans-serif;
  text-align: center;
  padding: 16px;
}
h2 {
  font-size: 22px;
  font-weight: 700;
  color: #0f172a;
}
p {
  font-size: 14px;
  line-height: 1.5;
  color: #475569;
}`,
    companionHtml: `<div class="card">
  <h2>Crisp Typography</h2>
  <p>Readable font sizes and generous line height make every lesson shine.</p>
</div>`,
  },
  {
    id: 'lesson-css-4',
    title: 'Flexbox Layout',
    level: 'Intermediate',
    summary: 'Align items cleanly along rows or columns using display: flex and gap.',
    explanation:
      'Setting `display: flex;` turns a container into a flexible row (by default). Use `justify-content` (`center`, `space-between`, `flex-end`) to distribute items horizontally, `align-items` to align them vertically, and `gap` for even spacing.',
    codeExample: `.row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  padding: 16px;
  background-color: #f1f5f9;
  border-radius: 12px;
}
.pill {
  background-color: #2563eb;
  color: #ffffff;
  padding: 10px 16px;
  border-radius: 10px;
  font-weight: 700;
}`,
    challengePrompt:
      'Change `justify-content` from `space-between` to `center` and increase `gap` to `20px`.',
    solutionHint:
      'Inside `.row`, update `justify-content: center;` and `gap: 20px;`.',
    starterCode: `.row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  padding: 14px;
  background-color: #e2e8f0;
  border-radius: 12px;
}
.pill {
  background-color: #0ea5e9;
  color: #ffffff;
  padding: 8px 14px;
  border-radius: 10px;
  font-family: system-ui, sans-serif;
  font-weight: 700;
}`,
    companionHtml: `<div class="row">
  <div class="pill">Java</div>
  <div class="pill">Python</div>
  <div class="pill">CSS</div>
</div>`,
  },
  {
    id: 'lesson-css-5',
    title: 'CSS Grid Cards',
    level: 'Intermediate',
    summary: 'Create balanced multi-column layouts using display: grid and repeat().',
    explanation:
      'CSS Grid excels at two-dimensional layouts. With `grid-template-columns: repeat(3, 1fr);`, the browser automatically creates 3 equal-width flexible columns separated by `gap`.',
    codeExample: `.grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
  padding: 12px;
}
.tile {
  background: linear-gradient(135deg, #6366f1, #ec4899);
  color: #ffffff;
  padding: 16px;
  border-radius: 12px;
  text-align: center;
  font-weight: 700;
}`,
    challengePrompt:
      'Change `repeat(3, 1fr)` to `repeat(2, 1fr)` to see the cards reflow into a 2-column grid.',
    solutionHint:
      'Replace `3` with `2` in `grid-template-columns: repeat(2, 1fr);`.',
    starterCode: `.grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
  padding: 10px;
}
.tile {
  background-color: #10b981;
  color: #ffffff;
  padding: 16px;
  border-radius: 12px;
  text-align: center;
  font-family: system-ui, sans-serif;
  font-weight: 700;
}`,
    companionHtml: `<div class="grid">
  <div class="tile">1</div>
  <div class="tile">2</div>
  <div class="tile">3</div>
  <div class="tile">4</div>
</div>`,
  },
];

export const CSS_TRACK = {
  id: 'css',
  name: 'CSS',
  shortCode: 'C3',
  tagline: 'Style layouts, colors, and smooth playful animations.',
  description:
    'Go from typography and rounded cards to Flexbox, CSS Grid template areas, keyframe animations, clamp(), and container queries.',
  level: 'Beginner → Advanced',
  duration: '10 hrs',
  accent: 'emerald',
  badgeBg: 'bg-emerald-600 text-white',
  softBg: 'bg-violet-500/10 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300',
  ringColor: 'group-hover:border-violet-500/50',
  barColor: 'bg-violet-500',
  iconBg: 'from-violet-600 to-emerald-500',
  lessons: [
    // BEGINNER
    {
      id: 'css-1',
      level: 'Beginner',
      title: 'Colors & Typography',
      duration: '8 min',
      summary: 'Pick clean fonts, comfortable spacing, and accessible contrast.',
      concept:
        'CSS rules match elements with selectors and apply property: value pairs. Pairing clear font choices with comfortable line-height (1.5–1.6) and strong color contrast makes pages effortless to read.',
      keyTerms: [
        { term: 'Selector', definition: 'Targets which HTML elements a CSS rule applies to.' },
        { term: 'rem', definition: 'Font-size unit relative to the root html element for clean scaling.' },
        { term: 'line-height', definition: 'Vertical spacing between lines of text.' },
      ],
      code: `/* Base readable page typography */
body {
  font-family: "Inter", sans-serif;
  color: #0f172a;
  background: #f6f8fc;
  line-height: 1.6;
}

/* Tighter tracking for bold headings */
h1 {
  font-size: 2.25rem;
  letter-spacing: -0.025em;
}`,
      tip: 'Use rem units for font sizes so text scales nicely for every user.',
      quiz: [
        {
          question: 'Which unit scales relative to the root font size?',
          options: ['px', 'rem', 'cm', 'pt'],
          answer: 1,
          explanation: 'rem (root em) scales cleanly when users adjust browser text size.',
        },
        {
          question: 'What is a comfortable line-height for body paragraphs?',
          options: ['0.8', '1.0', '1.5 to 1.6', '3.5'],
          answer: 2,
          explanation: 'A line-height of 1.5–1.6 gives text comfortable vertical breathing room.',
        },
      ],
    },
    {
      id: 'css-2',
      level: 'Beginner',
      title: 'Box Model & Rounded Cards',
      duration: '10 min',
      summary: 'Control padding, borders, margins, and soft shadows.',
      concept:
        'Every HTML element is a box composed of content, padding (inner space), border, and margin (outer space). Adding box-sizing: border-box keeps widths predictable even when you add padding.',
      keyTerms: [
        { term: 'Box Model', definition: 'Content + padding + border + margin wrapping every element.' },
        { term: 'padding', definition: 'Inner breathing room between content and border.' },
        { term: 'border-box', definition: 'Includes padding and border inside an element’s declared width.' },
      ],
      code: `/* Clean modern rounded card */
.card {
  box-sizing: border-box;
  padding: 24px;
  border-radius: 20px;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  box-shadow: 0 10px 30px rgba(15, 23, 42, 0.06);
}`,
      tip: 'Generous padding makes cards feel calm and uncluttered.',
      quiz: [
        {
          question: 'Which property adds breathing room *inside* a card’s border?',
          options: ['margin', 'padding', 'outline', 'offset'],
          answer: 1,
          explanation: 'padding sits between the content and the border.',
        },
        {
          question: 'What does border-radius: 20px do?',
          options: ['Makes text bigger', 'Rounds the corners of the element', 'Adds a thick border', 'Moves the element right'],
          answer: 1,
          explanation: 'border-radius curves all four corners smoothly.',
        },
      ],
    },
    {
      id: 'css-3',
      level: 'Beginner',
      title: 'Flexbox Alignment',
      duration: '12 min',
      summary: 'Line up buttons, navbars, and badges in one clean line.',
      concept:
        'display: flex turns a container into a flexible row or column. Use justify-content along the main axis, align-items along the cross axis, and gap for clean uniform spacing between children.',
      keyTerms: [
        { term: 'justify-content', definition: 'Aligns flex items horizontally (in row layout).' },
        { term: 'align-items', definition: 'Aligns flex items vertically (in row layout).' },
        { term: 'gap', definition: 'Adds consistent space between children without outer margins.' },
      ],
      code: `/* Single-row navigation bar layout */
.navbar {
  display: flex;
  align-items: center;          /* Vertically centered */
  justify-content: space-between; /* Ends pushed apart */
  gap: 16px;
}`,
      tip: 'Prefer gap over adding margins to every child item.',
      quiz: [
        {
          question: 'Which Flexbox property spaces items evenly to opposite ends?',
          options: ['align-items: center', 'justify-content: space-between', 'flex-wrap: nowrap', 'gap: 0'],
          answer: 1,
          explanation: 'space-between pushes the first item left and the last item right.',
        },
        {
          question: 'Which property adds clean space between flex children?',
          options: ['gap', 'padding', 'line-height', 'float'],
          answer: 0,
          explanation: 'gap creates consistent spacing between items without outer margins.',
        },
      ],
    },
    {
      id: 'css-4',
      level: 'Beginner',
      title: 'Grid & Hover Transitions',
      duration: '14 min',
      summary: 'Build responsive card grids and silky hover lifts.',
      concept:
        'CSS Grid builds multi-column layouts cleanly with repeat(auto-fit, minmax()). Combine transform with transition to create smooth 60fps hover lifts without shifting surrounding layout.',
      keyTerms: [
        { term: 'CSS Grid', definition: 'Two-dimensional layout system for rows and columns.' },
        { term: 'auto-fit / minmax', definition: 'Automatically wraps columns based on available screen width.' },
        { term: 'transition', definition: 'Smoothly animates property changes like transform or opacity.' },
      ],
      code: `/* Adaptive responsive card grid */
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 20px;
}

/* Smooth hover lift using GPU-friendly transform */
.card:hover {
  transform: translateY(-4px);
  transition: transform 0.25s ease;
}`,
      tip: 'Animate transform and opacity for the smoothest performance.',
      quiz: [
        {
          question: 'What does translateY(-4px) do on hover?',
          options: ['Moves the card 4px up', 'Moves the card 4px down', 'Shrinks the card', 'Rotates the card'],
          answer: 0,
          explanation: 'Negative Y values lift an element upward smoothly.',
        },
        {
          question: 'Which two properties are best to animate for smooth 60fps UI?',
          options: ['width and top', 'transform and opacity', 'margin and border', 'height and left'],
          answer: 1,
          explanation: 'transform and opacity are GPU-friendly and avoid layout reflows.',
        },
      ],
    },
    // INTERMEDIATE
    {
      id: 'css-5',
      level: 'Intermediate',
      title: 'Responsive Media Queries',
      duration: '16 min',
      summary: 'Adapt layouts gracefully from phones to tablets and widescreens.',
      concept:
        'Start mobile-first with clean single-column defaults, then layer wider layouts using @media (min-width: ...). Phones stay readable automatically while tablets and desktops expand smoothly.',
      keyTerms: [
        { term: 'Mobile-First', definition: 'Styling narrow phone layouts first, then enhancing wider screens.' },
        { term: 'Breakpoint', definition: 'Viewport width (like 768px or 1024px) where layout adapts.' },
        { term: 'min-width', definition: 'Applies rules when screen width is equal to or larger than the threshold.' },
      ],
      code: `/* Mobile-first: 1 column by default */
.cards {
  display: grid;
  grid-template-columns: 1fr;
  gap: 16px;
}

/* Tablet breakpoint: 2 columns */
@media (min-width: 768px) {
  .cards {
    grid-template-columns: repeat(2, 1fr);
  }
}

/* Desktop breakpoint: 3 columns */
@media (min-width: 1024px) {
  .cards {
    grid-template-columns: repeat(3, 1fr);
  }
}`,
      tip: 'Mobile-first CSS (min-width) usually means less override code and cleaner breakpoints.',
      quiz: [
        {
          question: 'Which media query targets screens 768px wide and larger?',
          options: ['@media (max-width: 768px)', '@media (min-width: 768px)', '@media (width < 768px)', '@screen 768px'],
          answer: 1,
          explanation: 'min-width: 768px applies styles when the viewport is at least 768px wide.',
        },
        {
          question: 'How many columns does .cards show on a 390px phone screen?',
          options: ['1 column', '2 columns', '3 columns', '4 columns'],
          answer: 0,
          explanation: 'Below 768px, the default mobile-first 1fr single-column rule applies.',
        },
      ],
    },
    {
      id: 'css-6',
      level: 'Intermediate',
      title: 'Flexbox Wrapping & Sizing',
      duration: '15 min',
      summary: 'Stop flex items from squishing on narrow screens with flex-wrap.',
      concept:
        'By default, Flexbox squeezes items onto one row. Add flex-wrap: wrap so cards drop neatly onto a new row. Pair it with flex: 1 1 240px so items share extra space evenly without shrinking below 240px.',
      keyTerms: [
        { term: 'flex-wrap', definition: 'Allows flex items to flow across multiple lines.' },
        { term: 'flex-grow', definition: 'Controls how much spare horizontal space an item claims.' },
        { term: 'flex-basis', definition: 'Preferred starting size of a flex item before growing/shrinking.' },
      ],
      code: `/* Wrapping card row that never squishes items */
.row {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
}

.tile {
  flex: 1 1 240px; /* grow: 1, shrink: 1, basis: 240px */
  padding: 20px;
  border-radius: 16px;
  background: #eff6ff;
}`,
      tip: 'The shorthand flex: 1 1 240px sets grow=1, shrink=1, and base width=240px.',
      quiz: [
        {
          question: 'Which CSS property lets flex items move onto a new line?',
          options: ['flex-break: yes', 'flex-wrap: wrap', 'overflow: next', 'display: stack'],
          answer: 1,
          explanation: 'flex-wrap: wrap allows children to wrap cleanly onto multiple rows.',
        },
        {
          question: 'In flex: 1 1 240px, what does 240px represent?',
          options: ['Maximum height', 'Preferred base size', 'Margin width', 'Border thickness'],
          answer: 1,
          explanation: 'The third value (flex-basis) sets each item’s starting ideal size.',
        },
      ],
    },
    {
      id: 'css-7',
      level: 'Intermediate',
      title: 'CSS Variables & Themes',
      duration: '15 min',
      summary: 'Reuse colors cleanly and build instant dark/light themes with :root.',
      concept:
        'Custom properties (CSS variables) start with -- and are read with var(). Define your palette once inside :root, then swap those values under a .dark class to re-theme an entire app instantly.',
      keyTerms: [
        { term: ':root', definition: 'Top-level pseudo-class targeting the document root (html).' },
        { term: 'Custom Property', definition: 'Reusable CSS value named with double dashes like --accent.' },
        { term: 'var()', definition: 'Reads a CSS custom property value with an optional fallback.' },
      ],
      code: `/* Light theme tokens */
:root {
  --bg: #f6f8fc;
  --text: #0f172a;
  --accent: #2563eb;
}

/* Override tokens when .dark is active */
.dark {
  --bg: #0b1120;
  --text: #f1f5f9;
  --accent: #3b82f6;
}

body {
  background: var(--bg);
  color: var(--text);
}`,
      tip: 'Change --accent in one spot and every button using var(--accent) updates together.',
      quiz: [
        {
          question: 'What prefix must every CSS custom property (variable) start with?',
          options: ['$', '@', '--', 'var-'],
          answer: 2,
          explanation: 'CSS variables always start with double dashes, like --accent.',
        },
        {
          question: 'Which CSS function reads the value of --bg?',
          options: ['get(--bg)', 'var(--bg)', 'use(--bg)', 'css(--bg)'],
          answer: 1,
          explanation: 'Use var(--bg) wherever you want the variable’s value applied.',
        },
      ],
    },
    // ADVANCED
    {
      id: 'css-8',
      level: 'Advanced',
      title: 'Grid Template Areas',
      duration: '18 min',
      summary: 'Draw entire responsive page skeletons visually with named Grid areas.',
      concept:
        'grid-template-areas lets you map out header, sidebar, main, and footer layouts right inside your CSS using readable strings. Rearranging the layout for mobile becomes as easy as rewriting the ASCII map inside a media query.',
      keyTerms: [
        { term: 'grid-template-areas', definition: 'Defines a visual 2D layout map using named regions.' },
        { term: 'grid-area', definition: 'Assigns a child element to a named slot in the grid map.' },
        { term: 'fr Unit', definition: 'Represents one fraction of remaining available grid space.' },
      ],
      code: `/* Named desktop layout skeleton */
.layout {
  display: grid;
  grid-template-areas:
    "header  header"
    "sidebar main"
    "footer  footer";
  grid-template-columns: 240px 1fr;
  gap: 16px;
}

/* Assign elements to named areas */
.header  { grid-area: header; }
.sidebar { grid-area: sidebar; }
.main    { grid-area: main; }
.footer  { grid-area: footer; }`,
      tip: 'Use a dot (.) inside grid-template-areas to leave an intentional empty cell.',
      quiz: [
        {
          question: 'What does 1fr mean in grid-template-columns: 240px 1fr?',
          options: ['1 pixel', '1 fraction of remaining space', '1% of screen', '1 font row'],
          answer: 1,
          explanation: 'The second column takes all remaining space after the 240px sidebar.',
        },
        {
          question: 'Which property assigns an element into a named grid region?',
          options: ['grid-slot', 'grid-area', 'grid-name', 'area-id'],
          answer: 1,
          explanation: 'grid-area: sidebar places the element inside the "sidebar" cells.',
        },
      ],
    },
    {
      id: 'css-9',
      level: 'Advanced',
      title: 'Keyframe Animations',
      duration: '18 min',
      summary: 'Choreograph playful multi-step motion while respecting reduced-motion users.',
      concept:
        '@keyframes define named animation stages from 0% to 100%. Attach them with animation: float 4s ease-in-out infinite. Always respect prefers-reduced-motion so users sensitive to motion get calm static UI.',
      keyTerms: [
        { term: '@keyframes', definition: 'Defines multi-step style states across an animation timeline.' },
        { term: 'ease-in-out', definition: 'Timing curve that starts gently, speeds up, and lands softly.' },
        { term: 'prefers-reduced-motion', definition: 'Media query disabling heavy motion for accessibility.' },
      ],
      code: `/* Gentle floating keyframe sequence */
@keyframes float {
  0%, 100% { transform: translateY(0); }
  50%      { transform: translateY(-8px); }
}

.badge {
  animation: float 4s ease-in-out infinite;
}

/* Respect accessibility motion preferences */
@media (prefers-reduced-motion: reduce) {
  .badge { animation: none; }
}`,
      tip: 'Subtle animations (200ms–400ms transitions) feel snappier and more premium than long bounces.',
      quiz: [
        {
          question: 'Which at-rule declares custom multi-step CSS animations?',
          options: ['@animate', '@keyframes', '@motion', '@steps'],
          answer: 1,
          explanation: '@keyframes holds percentage stops like 0%, 50%, and 100%.',
        },
        {
          question: 'Why include @media (prefers-reduced-motion: reduce)?',
          options: ['Faster CSS download', 'Accessibility for users sensitive to motion', 'Older IE support', 'Dark mode styling'],
          answer: 1,
          explanation: 'It lets users opt out of distracting or uncomfortable animations.',
        },
      ],
    },
    {
      id: 'css-10',
      level: 'Advanced',
      title: 'Fluid clamp() & Modern CSS',
      duration: '18 min',
      summary: 'Scale typography seamlessly without breakpoints using clamp() and :has().',
      concept:
        'clamp(min, preferred, max) lets headings grow fluidly with viewport width (vw) while staying clamped between safe minimum and maximum sizes. Combine with modern selectors like :has() to style parent cards based on their child state.',
      keyTerms: [
        { term: 'clamp()', definition: 'Constrains a fluid value between a minimum and maximum limit.' },
        { term: 'vw', definition: 'Viewport width unit — 1vw equals 1% of the browser width.' },
        { term: ':has()', definition: 'Parent selector matching elements that contain a specific child state.' },
      ],
      code: `/* Fluid hero title: min 2rem, preferred 5vw, max 4rem */
.hero-title {
  font-size: clamp(2rem, 5vw, 4rem);
  line-height: 1.08;
}

/* Highlight card whenever a checkbox inside it is checked */
.task-card:has(input:checked) {
  border-color: #10b981;
  background: #ecfdf5;
}`,
      tip: 'Using clamp() eliminates awkward font-size jumps between tablet and desktop breakpoints.',
      quiz: [
        {
          question: 'What is the largest font size clamp(2rem, 5vw, 4rem) can ever render?',
          options: ['2rem', '4rem', '5vw', 'Unlimited'],
          answer: 1,
          explanation: 'The third argument (4rem) caps the maximum rendered value.',
        },
        {
          question: 'What makes the :has() selector uniquely powerful in CSS?',
          options: ['It animates colors', 'It can style a parent based on its children', 'It imports fonts', 'It replaces media queries'],
          answer: 1,
          explanation: ':has() acts as a long-awaited parent selector in modern CSS.',
        },
      ],
    },
  ],
};

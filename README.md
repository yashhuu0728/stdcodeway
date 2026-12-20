# stdcodeway

**Learn to Code by Playing** — A modern, responsive online coding learning platform built for students to master programming fundamentals through interactive lessons, a live code playground, coding mini-games, daily streaks, and completion certificates.

**Live Demo:** [https://stdcodeway.vercel.app](https://stdcodeway.vercel.app)

## Features

- **7 Core Languages & 70 Structured Lessons**
  - Comprehensive **Beginner**, **Intermediate**, and **Advanced** modules for **Java**, **Python**, **C**, **HTML**, **CSS**, **C++**, and **JavaScript** (10 lessons per track).
  - Covers basics through OOP, pointers, structs, STL, collections, DOM, Promises/`async`/`await`, Flexbox/Grid, semantic HTML5, and ARIA.
  - Each lesson features a clear explanation, **defined key terms**, a **commented syntax-highlighted code example** with a **Copy** button, a **Try in Playground** button that preloads the code, and a **2-question interactive quiz**.
- **Interactive Code Playground**
  - Live sandboxed browser preview for **HTML** and **CSS** that updates as you type.
  - Safe client-side simulator for beginner **Python**, **Java**, and **C** snippets supporting prints, variables, arithmetic, and simple `for` loops.
- **5 Coding Mini-Games**
  - **Output Predictor**: Predict the exact printed output of short Python, Java, or C snippets before a 20-second timer runs out.
  - **CSS Flexbox Frog**: Choose the right `justify-content` and `align-items` values to guide a cute frog onto glowing lilypads across 6 progressive puzzles (including twin frogs with `space-between`).
  - **Code Quiz Blitz**: Timed-style multiple-choice questions across all 5 languages with streak bonuses.
  - **Bug Buster**: Spot and tap the broken line in real code snippets.
  - **Syntax Match**: Pair code tags and keywords with their meanings.
  - Score above **80%** in both **Output Predictor** and **CSS Flexbox Frog** to unlock the **`Game Master`** badge (+100 bonus XP).
- **XP, Daily Streaks, Badges & Certificates**
  - **XP & Ranks**: Earn XP for completing lessons, running playground experiments, and playing mini-games — persisted locally with `localStorage`.
  - **Daily Learning Streak**: Tracks consecutive days you complete a lesson or mini-game, complete with a **7-day visual strip**, *Active Today* status, and best streak record.
  - **Completion Certificates**: Unlocks automatically once you finish **100%** of any single language track. Enter your name, preview a styled certificate with a unique ID, and **download as PNG** (with SVG fallback) or **print** straight from the browser.
- **Student-Friendly Design**
  - Clean, responsive layout for desktop and mobile with rounded cards, smooth hover animations, vibrant electric blue / purple / emerald green accents, and a persistent **Dark / Light Mode** toggle.

## Tech Stack

- **Frontend:** [React 19](https://react.dev/) & [Vite 8](https://vite.dev/)
- **Styling:** [Tailwind CSS v4](https://tailwindcss.com/) (`@tailwindcss/vite`)
- **Routing:** [React Router DOM v7](https://reactrouter.com/)
- **Icons:** [Lucide React](https://lucide.dev/)
- **Persistence:** Browser `localStorage` (no backend required)
- **Hosting:** [Vercel](https://vercel.com/) with SPA rewrite rules ([`vercel.json`](./vercel.json))

## Folder Structure

```text
src/
├── components/
│   ├── games/             # OutputPredictorGame, FlexboxFrogGame
│   ├── CertificateGenerator.jsx
│   ├── CodeBlock.jsx      # Syntax highlighting & Copy button
│   ├── Footer.jsx
│   ├── HeroIllustration.jsx
│   ├── LanguageCard.jsx
│   ├── LessonQuiz.jsx     # 2-question quiz at the end of each lesson
│   ├── Navbar.jsx
│   └── ThemeToggle.jsx
├── context/               # ThemeContext & ProgressContext (localStorage)
├── data/                  # languages (35 lessons), playgroundTemplates, gamesData
├── pages/                 # Home, Courses, Playground, Games, Progress
├── utils/                 # Safe client-side code simulator (codeRunner.js)
├── App.jsx
├── main.jsx
└── index.css
```

## Run Locally

1. **Clone the repository**
   ```bash
   git clone https://github.com/yashhuu0728/stdcodeway.git
   cd stdcodeway
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```
   Open the local URL shown in your terminal (typically `http://localhost:5173`).

### Firebase Authentication Setup (Optional)

Guest users can use **stdcodeway** immediately with `localStorage`. To enable **Google Sign-In**, **Email/Password** accounts, and cross-device **Firestore** progress sync:

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
2. Fill in your Firebase project values (`VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID`).
3. Enable **Google** and **Email/Password** sign-in providers in Firebase Authentication, and create a Cloud Firestore database (storing progress at `users/{uid}`).
4. Never commit your `.env` file (it is already ignored by `.gitignore`).

### Other Scripts

```bash
npm run build      # Create a production build in dist/
npm run preview    # Preview the production build locally
npm run lint       # Run oxlint checks
```

---

Made for Students with ♥ by [yashh](https://github.com/yashhuu0728).
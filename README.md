# stdcodeway

**Learn to Code by Playing** — A modern, responsive online coding learning platform for students built with **React (Vite)** and **Tailwind CSS v4**.

## Features

- **Dark / Light Mode Toggle**: Persisted in `localStorage` with flash-free initialization and matching hero artwork.
- **Home Page**: Hero section with *"Learn to Code by Playing"* tagline, *Start Learning* button, and a responsive grid of 5 language cards: **Java**, **Python**, **C**, **HTML**, and **CSS**.
- **Courses**: Interactive syllabus and lesson viewer (20 lessons across 5 languages) with copy-ready code blocks, quick tips, and XP tracking.
- **Playground**: Live sandboxed preview for **HTML** & **CSS** plus a safe browser simulator for beginner **Python**, **Java**, and **C** snippets.
- **Games**: Playable **Code Quiz Blitz**, **Bug Buster**, and **Syntax Match** mini-games that award XP and record high scores.
- **Progress**: Student rank, XP bar, day streak, per-language completion bars, unlockable badges, and recent activity log persisted locally.

## Folder Structure

```text
src/
├── components/      # Navbar, Footer, ThemeToggle, HeroIllustration, LanguageCard, CodeBlock
├── context/         # ThemeContext & ProgressContext (localStorage)
├── data/            # Languages/lessons, playground templates, games data
├── pages/           # Home, Courses, Playground, Games, Progress
├── utils/           # Safe client-side code simulator
├── App.jsx
├── main.jsx
└── index.css
```

## Getting Started

```bash
npm install
npm run dev
```

To build for production:

```bash
npm run build
```

Made for Students with ♥ by **stdcodeway**.
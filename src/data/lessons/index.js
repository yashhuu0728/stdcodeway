import { JAVA_LESSONS } from './java.js';
import { PYTHON_LESSONS } from './python.js';
import { C_LESSONS } from './c.js';
import { HTML_LESSONS } from './html.js';
import { CSS_LESSONS } from './css.js';

export const LESSON_TRACKS = {
  java: {
    id: 'java',
    name: 'Java',
    shortCode: 'Jv',
    filename: 'Main.java',
    mode: 'simulated',
    accent: 'from-amber-500 to-orange-600',
    barColor: 'bg-amber-500',
    badgeClass: 'bg-amber-500/15 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300',
    description: 'Master classes, types, conditions, loops, and Math utilities step by step.',
    lessons: JAVA_LESSONS,
  },
  python: {
    id: 'python',
    name: 'Python',
    shortCode: 'Py',
    filename: 'main.py',
    mode: 'simulated',
    accent: 'from-sky-500 to-blue-600',
    barColor: 'bg-sky-500',
    badgeClass: 'bg-sky-500/15 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300',
    description: 'Write clean Python with f-strings, indentation, lists, loops, and NumPy basics.',
    lessons: PYTHON_LESSONS,
  },
  c: {
    id: 'c',
    name: 'C',
    shortCode: 'C',
    filename: 'main.c',
    mode: 'simulated',
    accent: 'from-indigo-500 to-violet-600',
    barColor: 'bg-indigo-500',
    badgeClass: 'bg-indigo-500/15 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300',
    description: 'Understand stdio.h, format specifiers, loops, arrays, math.h, and string.h.',
    lessons: C_LESSONS,
  },
  html: {
    id: 'html',
    name: 'HTML',
    shortCode: 'H5',
    filename: 'index.html',
    mode: 'web',
    accent: 'from-rose-500 to-orange-500',
    barColor: 'bg-rose-500',
    badgeClass: 'bg-rose-500/15 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300',
    description: 'Structure semantic webpages, bgcolor canvases, links, tables, and forms.',
    lessons: HTML_LESSONS,
  },
  css: {
    id: 'css',
    name: 'CSS',
    shortCode: 'C3',
    filename: 'styles.css',
    mode: 'web',
    accent: 'from-emerald-500 to-teal-600',
    barColor: 'bg-emerald-500',
    badgeClass: 'bg-emerald-500/15 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300',
    description: 'Style layouts with colors, gradients, the box model, typography, Flexbox, and Grid.',
    lessons: CSS_LESSONS,
  },
};

export const LESSON_LANGUAGE_ORDER = ['java', 'python', 'c', 'html', 'css'];

export const LESSON_TRACK_LIST = LESSON_LANGUAGE_ORDER.map((id) => LESSON_TRACKS[id]);

export const TOTAL_LESSONS = LESSON_TRACK_LIST.reduce(
  (sum, track) => sum + track.lessons.length,
  0
);

export function getLessonTrack(id) {
  return LESSON_TRACKS[id] || LESSON_TRACKS.java;
}

export function getAllLessons() {
  return LESSON_TRACK_LIST.flatMap((track) => track.lessons);
}

export { JAVA_LESSONS, PYTHON_LESSONS, C_LESSONS, HTML_LESSONS, CSS_LESSONS };

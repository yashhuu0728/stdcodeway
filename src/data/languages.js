import { JAVA_TRACK } from './curricula/java.js';
import { PYTHON_TRACK } from './curricula/python.js';
import { C_TRACK } from './curricula/c.js';
import { HTML_TRACK } from './curricula/html.js';
import { CSS_TRACK } from './curricula/css.js';
import { CPP_TRACK } from './curricula/cpp.js';
import { JAVASCRIPT_TRACK } from './curricula/javascript.js';
import { LINUX_TRACK } from './curricula/linux.js';
import { WINDOWS_TRACK } from './curricula/windows.js';

export const MODULE_LEVELS = ['Beginner', 'Intermediate', 'Advanced'];

export const LANGUAGES = [
  JAVA_TRACK,
  PYTHON_TRACK,
  C_TRACK,
  HTML_TRACK,
  CSS_TRACK,
  CPP_TRACK,
  JAVASCRIPT_TRACK,
  LINUX_TRACK,
  WINDOWS_TRACK,
];

export const TOTAL_LESSONS = LANGUAGES.reduce((sum, lang) => sum + lang.lessons.length, 0);

export function getLanguageById(id) {
  return LANGUAGES.find((l) => l.id === id) || LANGUAGES[0];
}

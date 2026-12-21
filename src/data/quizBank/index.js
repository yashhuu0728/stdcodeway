import { JAVA_QUIZ_BANK } from './java.js';
import { PYTHON_QUIZ_BANK } from './python.js';
import { C_QUIZ_BANK } from './c.js';
import { CPP_QUIZ_BANK } from './cpp.js';
import { HTML_QUIZ_BANK } from './html.js';
import { CSS_QUIZ_BANK } from './css.js';
import { JAVASCRIPT_QUIZ_BANK } from './javascript.js';
import { LINUX_QUIZ_BANK } from './linux.js';
import { WINDOWS_QUIZ_BANK } from './windows.js';

const SEEN_STORAGE_KEY = 'stdcodeway-quiz-seen-v1';

const COURSE_META = {
  java: { label: 'Java', raw: JAVA_QUIZ_BANK },
  python: { label: 'Python', raw: PYTHON_QUIZ_BANK },
  c: { label: 'C', raw: C_QUIZ_BANK },
  cpp: { label: 'C++', raw: CPP_QUIZ_BANK },
  html: { label: 'HTML', raw: HTML_QUIZ_BANK },
  css: { label: 'CSS', raw: CSS_QUIZ_BANK },
  javascript: { label: 'JavaScript', raw: JAVASCRIPT_QUIZ_BANK },
  linux: { label: 'Linux', raw: LINUX_QUIZ_BANK },
  windows: { label: 'Windows', raw: WINDOWS_QUIZ_BANK },
};

export const QUIZ_COURSE_IDS = Object.keys(COURSE_META);

export const QUIZ_BANKS = Object.fromEntries(
  Object.entries(COURSE_META).map(([courseId, meta]) => [
    courseId,
    meta.raw.map(([question, options, answer, explanation], idx) => ({
      id: `${courseId}-${idx + 1}`,
      courseId,
      language: meta.label,
      prompt: question,
      question,
      options,
      answer,
      explanation,
    })),
  ])
);

export const ALL_QUIZ_QUESTIONS = Object.values(QUIZ_BANKS).flat();

export function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function shuffleQuestionOptions(q) {
  const tagged = q.options.map((text, idx) => ({ text, isCorrect: idx === q.answer }));
  const shuffled = shuffleArray(tagged);
  return {
    ...q,
    options: shuffled.map((t) => t.text),
    answer: shuffled.findIndex((t) => t.isCorrect),
  };
}

function readSeenMap() {
  try {
    const raw = localStorage.getItem(SEEN_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function writeSeenMap(map) {
  try {
    localStorage.setItem(SEEN_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota errors
  }
}

export function getQuizBankStats(courseId = 'all') {
  const pool = courseId === 'all' ? ALL_QUIZ_QUESTIONS : QUIZ_BANKS[courseId] || [];
  const seenMap = readSeenMap();
  const seenList = Array.isArray(seenMap[courseId]) ? seenMap[courseId] : [];
  const poolIds = new Set(pool.map((q) => q.id));
  const seenCount = seenList.filter((id) => poolIds.has(id)).length;
  return { seenCount, total: pool.length };
}

export function drawQuizQuestions(courseId = 'all', count = 6, excludeIds = []) {
  const pool = courseId === 'all' ? ALL_QUIZ_QUESTIONS : QUIZ_BANKS[courseId] || [];
  if (!pool.length) return [];

  const seenMap = readSeenMap();
  const seenSet = new Set(Array.isArray(seenMap[courseId]) ? seenMap[courseId] : []);
  const excludeSet = new Set(excludeIds);

  let unseen = pool.filter((q) => !seenSet.has(q.id) && !excludeSet.has(q.id));

  // If fewer unseen questions remain than requested, cycle cleanly without repeating current excludeSet
  if (unseen.length < count) {
    const remainingUnseen = shuffleArray(unseen);
    const needed = count - remainingUnseen.length;
    const pickedIds = new Set(remainingUnseen.map((q) => q.id));
    seenSet.clear();
    const freshPool = shuffleArray(
      pool.filter((q) => !pickedIds.has(q.id) && !excludeSet.has(q.id))
    );
    const combined = [...remainingUnseen, ...freshPool.slice(0, needed)];
    for (const q of combined) seenSet.add(q.id);
    seenMap[courseId] = Array.from(seenSet);
    writeSeenMap(seenMap);
    return combined.map(shuffleQuestionOptions);
  }

  const picked = shuffleArray(unseen).slice(0, count);
  for (const q of picked) seenSet.add(q.id);
  seenMap[courseId] = Array.from(seenSet);
  writeSeenMap(seenMap);
  return picked.map(shuffleQuestionOptions);
}

export function resetSeenQuestions(courseId = 'all') {
  const seenMap = readSeenMap();
  delete seenMap[courseId];
  writeSeenMap(seenMap);
}

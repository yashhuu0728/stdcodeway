import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const ProgressContext = createContext(null);

const STORAGE_KEY = 'stdcodeway-progress-v1';

function getLocalDateKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function addDays(dateKey, delta) {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + delta);
  return getLocalDateKey(dt);
}

function computeStreakStats(activeDates = []) {
  const unique = Array.from(new Set(activeDates)).sort();
  if (unique.length === 0) {
    return { streak: 0, longestStreak: 0, qualifiedToday: false, last7Days: buildLast7Days(new Set()) };
  }

  const dateSet = new Set(unique);
  const today = getLocalDateKey();
  const yesterday = addDays(today, -1);
  const qualifiedToday = dateSet.has(today);

  // Current streak stays alive if the student qualified today OR yesterday
  let streak = 0;
  let cursor = qualifiedToday ? today : dateSet.has(yesterday) ? yesterday : null;
  while (cursor && dateSet.has(cursor)) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }

  // Longest historical consecutive streak
  let longestStreak = 1;
  let run = 1;
  for (let i = 1; i < unique.length; i++) {
    if (unique[i] === addDays(unique[i - 1], 1)) {
      run += 1;
      if (run > longestStreak) longestStreak = run;
    } else {
      run = 1;
    }
  }

  return {
    streak,
    longestStreak: Math.max(longestStreak, streak),
    qualifiedToday,
    last7Days: buildLast7Days(dateSet),
  };
}

function buildLast7Days(dateSet) {
  const today = getLocalDateKey();
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const days = [];
  for (let offset = -6; offset <= 0; offset++) {
    const key = addDays(today, offset);
    const [y, m, d] = key.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    days.push({
      key,
      label: dayNames[dt.getDay()],
      dayNum: d,
      active: dateSet.has(key),
      isToday: offset === 0,
    });
  }
  return days;
}

const DEFAULT_STATE = {
  completedLessons: [],
  xp: 0,
  activeDates: [],
  lastActiveDate: getLocalDateKey(),
  studentName: '',
  playgroundRuns: 0,
  gameHighScores: {
    quiz: 0,
    bugBuster: 0,
    syntaxMatch: 0,
    outputPredictor: 0,
    flexboxPuzzle: 0,
  },
  gameBestPct: {
    outputPredictor: 0,
    flexboxPuzzle: 0,
  },
  gamesPlayed: 0,
  activityLog: [
    {
      id: 'welcome',
      type: 'milestone',
      title: 'Welcome to stdcodeway',
      detail: 'Pick a language or play a game to earn your first XP.',
      xp: 0,
      timestamp: new Date().toISOString(),
    },
  ],
};

function computeLevel(xp) {
  const xpPerLevel = 200;
  const level = Math.floor(xp / xpPerLevel) + 1;
  const currentLevelXp = xp % xpPerLevel;
  const progressPct = Math.min(100, Math.round((currentLevelXp / xpPerLevel) * 100));
  return { level, currentLevelXp, nextLevelXp: xpPerLevel, progressPct };
}

export function ProgressProvider({ children }) {
  const [state, setState] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return DEFAULT_STATE;
      const parsed = JSON.parse(raw);
      const today = getLocalDateKey();

      // Backfill activeDates cleanly if upgrading from older stored progress
      let activeDates = Array.isArray(parsed.activeDates) ? parsed.activeDates : [];
      if (
        activeDates.length === 0 &&
        ((parsed.completedLessons?.length || 0) > 0 || (parsed.gamesPlayed || 0) > 0)
      ) {
        activeDates = [parsed.lastActiveDate || today];
      }

      return {
        ...DEFAULT_STATE,
        ...parsed,
        activeDates,
        lastActiveDate: today,
        gameHighScores: {
          ...DEFAULT_STATE.gameHighScores,
          ...(parsed.gameHighScores || {}),
        },
        gameBestPct: {
          ...DEFAULT_STATE.gameBestPct,
          ...(parsed.gameBestPct || {}),
        },
      };
    } catch {
      return DEFAULT_STATE;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage errors
    }
  }, [state]);

  const addActivity = (prev, entry) => [
    {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      timestamp: new Date().toISOString(),
      ...entry,
    },
    ...(prev.activityLog || []),
  ].slice(0, 16);

  const appendToday = (prevDates = []) => {
    const today = getLocalDateKey();
    if (prevDates.includes(today)) return prevDates;
    return [...prevDates, today].slice(-90);
  };

  const toggleLessonComplete = (lessonId, lessonTitle, languageName) => {
    setState((prev) => {
      const exists = prev.completedLessons.includes(lessonId);
      const completedLessons = exists
        ? prev.completedLessons.filter((id) => id !== lessonId)
        : [...prev.completedLessons, lessonId];
      const xpDelta = exists ? -50 : 50;
      const xp = Math.max(0, prev.xp + xpDelta);
      return {
        ...prev,
        completedLessons,
        xp,
        activeDates: exists ? prev.activeDates : appendToday(prev.activeDates),
        lastActiveDate: getLocalDateKey(),
        activityLog: exists
          ? prev.activityLog
          : addActivity(prev, {
              type: 'lesson',
              title: `Completed ${lessonTitle}`,
              detail: `${languageName} course lesson`,
              xp: 50,
            }),
      };
    });
  };

  const recordPlaygroundRun = (languageName) => {
    setState((prev) => {
      const nextRuns = prev.playgroundRuns + 1;
      const bonus = nextRuns <= 10 || nextRuns % 5 === 0 ? 10 : 0;
      return {
        ...prev,
        playgroundRuns: nextRuns,
        xp: prev.xp + bonus,
        activityLog:
          nextRuns === 1 || nextRuns % 5 === 0
            ? addActivity(prev, {
                type: 'playground',
                title: `Ran code in ${languageName}`,
                detail: `Playground run #${nextRuns}`,
                xp: bonus,
              })
            : prev.activityLog,
      };
    });
  };

  const recordGameResult = (gameKey, gameLabel, score, xpEarned, pct) => {
    setState((prev) => {
      const prevBest = prev.gameHighScores[gameKey] || 0;
      const newBest = Math.max(prevBest, score);
      const prevBestPct = prev.gameBestPct || DEFAULT_STATE.gameBestPct;
      const nextBestPct =
        typeof pct === 'number' && gameKey in prevBestPct
          ? {
              ...prevBestPct,
              [gameKey]: Math.max(prevBestPct[gameKey] || 0, pct),
            }
          : prevBestPct;

      const wasGameMaster =
        (prevBestPct.outputPredictor || 0) > 80 && (prevBestPct.flexboxPuzzle || 0) > 80;
      const isNowGameMaster =
        (nextBestPct.outputPredictor || 0) > 80 && (nextBestPct.flexboxPuzzle || 0) > 80;

      const pctNote = typeof pct === 'number' ? ` (${pct}%)` : '';
      let nextLog = addActivity(prev, {
        type: 'game',
        title: `Played ${gameLabel}`,
        detail:
          score > prevBest
            ? `New high score: ${score} pts${pctNote}!`
            : `Scored ${score} pts${pctNote}`,
        xp: xpEarned,
      });

      if (!wasGameMaster && isNowGameMaster) {
        nextLog = [
          {
            id: `${Date.now()}-gm`,
            timestamp: new Date().toISOString(),
            type: 'milestone',
            title: 'Badge Unlocked: Game Master!',
            detail: 'Scored above 80% in both Output Predictor and Flexbox Frog Puzzle.',
            xp: 100,
          },
          ...nextLog,
        ].slice(0, 16);
      }

      return {
        ...prev,
        xp: prev.xp + xpEarned + (!wasGameMaster && isNowGameMaster ? 100 : 0),
        gamesPlayed: prev.gamesPlayed + 1,
        activeDates: appendToday(prev.activeDates),
        lastActiveDate: getLocalDateKey(),
        gameHighScores: {
          ...prev.gameHighScores,
          [gameKey]: newBest,
        },
        gameBestPct: nextBestPct,
        activityLog: nextLog,
      };
    });
  };

  const setStudentName = (name) => {
    setState((prev) => ({ ...prev, studentName: name }));
  };

  const resetProgress = () => {
    setState({
      ...DEFAULT_STATE,
      lastActiveDate: getLocalDateKey(),
    });
  };

  const value = useMemo(() => {
    const levelInfo = computeLevel(state.xp);
    const streakInfo = computeStreakStats(state.activeDates);
    const bestPct = state.gameBestPct || DEFAULT_STATE.gameBestPct;
    const isGameMaster =
      (bestPct.outputPredictor || 0) > 80 && (bestPct.flexboxPuzzle || 0) > 80;
    return {
      ...state,
      ...streakInfo,
      gameBestPct: bestPct,
      isGameMaster,
      ...levelInfo,
      isLessonComplete: (id) => state.completedLessons.includes(id),
      toggleLessonComplete,
      recordPlaygroundRun,
      recordGameResult,
      setStudentName,
      resetProgress,
    };
  }, [state]);

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress() {
  const ctx = useContext(ProgressContext);
  if (!ctx) throw new Error('useProgress must be used inside ProgressProvider');
  return ctx;
}

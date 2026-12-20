import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const ProgressContext = createContext(null);

const STORAGE_KEY = 'stdcodeway-progress-v1';

const DEFAULT_STATE = {
  completedLessons: [],
  xp: 0,
  streak: 1,
  lastActiveDate: new Date().toISOString().slice(0, 10),
  playgroundRuns: 0,
  gameHighScores: {
    quiz: 0,
    bugBuster: 0,
    syntaxMatch: 0,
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

function getDateDiffDays(isoA, isoB) {
  const a = new Date(isoA + 'T00:00:00Z');
  const b = new Date(isoB + 'T00:00:00Z');
  return Math.round((b - a) / (1000 * 60 * 60 * 24));
}

export function ProgressProvider({ children }) {
  const [state, setState] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return DEFAULT_STATE;
      const parsed = JSON.parse(raw);
      const today = new Date().toISOString().slice(0, 10);
      const diff = getDateDiffDays(parsed.lastActiveDate || today, today);
      let streak = parsed.streak || 1;
      if (diff === 1) streak += 1;
      else if (diff > 1) streak = 1;
      return {
        ...DEFAULT_STATE,
        ...parsed,
        streak,
        lastActiveDate: today,
        gameHighScores: {
          ...DEFAULT_STATE.gameHighScores,
          ...(parsed.gameHighScores || {}),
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

  const recordGameResult = (gameKey, gameLabel, score, xpEarned) => {
    setState((prev) => {
      const prevBest = prev.gameHighScores[gameKey] || 0;
      const newBest = Math.max(prevBest, score);
      return {
        ...prev,
        xp: prev.xp + xpEarned,
        gamesPlayed: prev.gamesPlayed + 1,
        gameHighScores: {
          ...prev.gameHighScores,
          [gameKey]: newBest,
        },
        activityLog: addActivity(prev, {
          type: 'game',
          title: `Played ${gameLabel}`,
          detail: score > prevBest ? `New high score: ${score} pts!` : `Scored ${score} pts`,
          xp: xpEarned,
        }),
      };
    });
  };

  const resetProgress = () => {
    setState({
      ...DEFAULT_STATE,
      lastActiveDate: new Date().toISOString().slice(0, 10),
    });
  };

  const value = useMemo(() => {
    const levelInfo = computeLevel(state.xp);
    return {
      ...state,
      ...levelInfo,
      isLessonComplete: (id) => state.completedLessons.includes(id),
      toggleLessonComplete,
      recordPlaygroundRun,
      recordGameResult,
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

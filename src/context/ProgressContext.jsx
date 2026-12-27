import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../firebase';
import { useAuth } from './AuthContext';
import { sanitizeProgressPayload, storageSyncRateLimiter } from '../utils/security';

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

function computeStreakStats(activeDates = []) {
  const unique = Array.from(new Set(activeDates)).sort();
  if (unique.length === 0) {
    return {
      streak: 0,
      longestStreak: 0,
      qualifiedToday: false,
      last7Days: buildLast7Days(new Set()),
    };
  }

  const dateSet = new Set(unique);
  const today = getLocalDateKey();
  const yesterday = addDays(today, -1);
  const qualifiedToday = dateSet.has(today);

  let streak = 0;
  let cursor = qualifiedToday ? today : dateSet.has(yesterday) ? yesterday : null;
  while (cursor && dateSet.has(cursor)) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }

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

const DEFAULT_STATE = {
  completedLessons: [],
  xp: 0,
  activeDates: [],
  lastActiveDate: getLocalDateKey(),
  studentName: '',
  playgroundRuns: 0,
  gameHighScores: {
    codeFixer: 0,
    bugHunterArcade: 0,
    logicVisualizer: 0,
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

function readLocalState(key = STORAGE_KEY) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw);
    const today = getLocalDateKey();

    const sanitized = sanitizeProgressPayload(parsed, DEFAULT_STATE);
    let activeDates = sanitized.activeDates;
    if (
      activeDates.length === 0 &&
      ((sanitized.completedLessons?.length || 0) > 0 || (sanitized.gamesPlayed || 0) > 0)
    ) {
      activeDates = [sanitized.lastActiveDate || today];
    }

    return {
      ...sanitized,
      activeDates,
      lastActiveDate: today,
    };
  } catch {
    return DEFAULT_STATE;
  }
}

function mergeProgress(localState, cloudState, fallbackName = '') {
  const completedLessons = Array.from(
    new Set([...(localState.completedLessons || []), ...(cloudState.completedLessons || [])])
  );
  const activeDates = Array.from(
    new Set([...(localState.activeDates || []), ...(cloudState.activeDates || [])])
  ).sort();

  const gameHighScores = { ...DEFAULT_STATE.gameHighScores };
  for (const key of Object.keys(gameHighScores)) {
    gameHighScores[key] = Math.max(
      localState.gameHighScores?.[key] || 0,
      cloudState.gameHighScores?.[key] || 0
    );
  }

  const gameBestPct = { ...DEFAULT_STATE.gameBestPct };
  for (const key of Object.keys(gameBestPct)) {
    gameBestPct[key] = Math.max(
      localState.gameBestPct?.[key] || 0,
      cloudState.gameBestPct?.[key] || 0
    );
  }

  // Merge activity log entries uniquely by id, newest first
  const logMap = new Map();
  for (const entry of [...(cloudState.activityLog || []), ...(localState.activityLog || [])]) {
    if (entry?.id && !logMap.has(entry.id)) {
      logMap.set(entry.id, entry);
    }
  }
  const activityLog = Array.from(logMap.values())
    .sort((a, b) => new Date(b.timestamp || 0) - new Date(a.timestamp || 0))
    .slice(0, 16);

  return {
    ...DEFAULT_STATE,
    completedLessons,
    xp: Math.max(localState.xp || 0, cloudState.xp || 0),
    activeDates,
    lastActiveDate: getLocalDateKey(),
    studentName: cloudState.studentName || localState.studentName || fallbackName || '',
    playgroundRuns: Math.max(localState.playgroundRuns || 0, cloudState.playgroundRuns || 0),
    gamesPlayed: Math.max(localState.gamesPlayed || 0, cloudState.gamesPlayed || 0),
    gameHighScores,
    gameBestPct,
    activityLog: activityLog.length ? activityLog : DEFAULT_STATE.activityLog,
  };
}

export function ProgressProvider({ children }) {
  const { user, loading: authLoading } = useAuth();
  const [state, setState] = useState(() => readLocalState(STORAGE_KEY));
  const [syncStatus, setSyncStatus] = useState('guest'); // 'guest' | 'syncing' | 'synced' | 'offline'
  const hydratedUidRef = useRef(null);
  const localHydratedUidRef = useRef(null);
  const saveTimerRef = useRef(null);

  const storageKey = user ? `${STORAGE_KEY}-${user.uid}` : STORAGE_KEY;

  // Cache progress locally, but never overwrite a signed-in user's saved
  // progress with the initial guest/default state before cloud hydration.
  // (That overwrite-on-reload race reset XP/lessons/streak after refresh.)
  useEffect(() => {
    if (authLoading) return;
    if (user && localHydratedUidRef.current !== user.uid) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify(state));
      if (!user) localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage errors
    }
  }, [state, storageKey, user, authLoading]);

  // Hydrate & merge progress from Cloud Firestore when user signs in
  useEffect(() => {
    let cancelled = false;

    if (!user) {
      hydratedUidRef.current = null;
      return;
    }

    if (!isFirebaseConfigured || !db) {
      hydratedUidRef.current = user.uid;
      return;
    }

    const hydrate = async () => {
      // Local-first: merge guest + per-user local progress immediately so
      // progress survives reload even if Firestore is slow/unreachable.
      const localGuest = readLocalState(STORAGE_KEY);
      const localUser = readLocalState(`${STORAGE_KEY}-${user.uid}`);
      const baseLocal = mergeProgress(localGuest, localUser, user.displayName || '');
      if (!cancelled) {
        localHydratedUidRef.current = user.uid;
        setState((prev) =>
          sanitizeProgressPayload(mergeProgress(prev, baseLocal, user.displayName || ''), DEFAULT_STATE)
        );
      }
      setSyncStatus('syncing');
      try {
        const userDocRef = doc(db, 'users', user.uid);
        const snap = await Promise.race([
          getDoc(userDocRef),
          new Promise((_, reject) => setTimeout(() => reject(new Error('firestore-timeout')), 8000)),
        ]);
        let nextState = sanitizeProgressPayload(baseLocal, DEFAULT_STATE);
        if (snap.exists()) {
          const cleanCloud = sanitizeProgressPayload(snap.data(), DEFAULT_STATE);
          nextState = sanitizeProgressPayload(
            mergeProgress(baseLocal, cleanCloud, user.displayName || ''),
            DEFAULT_STATE
          );
        }
        if (cancelled) return;
        hydratedUidRef.current = user.uid;
        setState((prev) =>
          sanitizeProgressPayload(mergeProgress(prev, nextState, user.displayName || ''), DEFAULT_STATE)
        );
        if (storageSyncRateLimiter.check().allowed) {
          await Promise.race([
            setDoc(userDocRef, { ...nextState, updatedAt: new Date().toISOString() }, { merge: true }),
            new Promise((_, reject) => setTimeout(() => reject(new Error('firestore-timeout')), 8000)),
          ]);
        }
        if (!cancelled) setSyncStatus('synced');
      } catch {
        if (!cancelled) {
          hydratedUidRef.current = user.uid;
          setSyncStatus('offline');
        }
      }
    };

    hydrate();
    return () => {
      cancelled = true;
    };
  }, [user]);

  // Debounced cloud sync whenever signed-in progress changes
  useEffect(() => {
    if (!user || !isFirebaseConfigured || !db) return;
    if (hydratedUidRef.current !== user.uid) return;

    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);

    saveTimerRef.current = setTimeout(async () => {
      if (!storageSyncRateLimiter.check().allowed) return;
      setSyncStatus('syncing');
      try {
        const cleanPayload = sanitizeProgressPayload(state, DEFAULT_STATE);
        const userDocRef = doc(db, 'users', user.uid);
        await Promise.race([
          setDoc(userDocRef, { ...cleanPayload, updatedAt: new Date().toISOString() }, { merge: true }),
          new Promise((_, reject) => setTimeout(() => reject(new Error('firestore-timeout')), 8000)),
        ]);
        setSyncStatus('synced');
      } catch {
        setSyncStatus('offline');
      }
    }, 600);

    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, [state, user]);

  const addActivity = (prev, entry) =>
    [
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

  const value = useMemo(() => {
    const levelInfo = computeLevel(state.xp);
    const streakInfo = computeStreakStats(state.activeDates);
    const bestPct = state.gameBestPct || DEFAULT_STATE.gameBestPct;
    const isGameMaster =
      (bestPct.outputPredictor || 0) > 80 && (bestPct.flexboxPuzzle || 0) > 80;
    const effectiveSyncStatus = !user
      ? 'guest'
      : !isFirebaseConfigured || !db
        ? 'offline'
        : syncStatus;
    const resetProgress = () => {
      setState({
        ...DEFAULT_STATE,
        studentName: user?.displayName || '',
        lastActiveDate: getLocalDateKey(),
      });
    };
    return {
      ...state,
      ...streakInfo,
      syncStatus: effectiveSyncStatus,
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
  }, [state, syncStatus, user]);

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress() {
  const ctx = useContext(ProgressContext);
  if (!ctx) throw new Error('useProgress must be used inside ProgressProvider');
  return ctx;
}

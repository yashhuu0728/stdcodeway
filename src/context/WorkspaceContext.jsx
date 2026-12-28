import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  readWorkspaceIndexedDb,
  readWorkspaceLocalSync,
  writeWorkspaceIndexedDb,
  writeWorkspaceLocalSync,
} from '../utils/workspaceStore';

const WorkspaceContext = createContext(null);

export function WorkspaceProvider({ children }) {
  const [workspace, setWorkspace] = useState(() => readWorkspaceLocalSync());
  const [storageReady, setStorageReady] = useState(false);
  const idbTimerRef = useRef(null);
  const latestRef = useRef(workspace);

  useEffect(() => {
    latestRef.current = workspace;
  }, [workspace]);

  // Hydrate newer IndexedDB snapshot if available (e.g. if localStorage hit quota on big sessions)
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const idbSnap = await readWorkspaceIndexedDb();
      if (cancelled) return;
      if (idbSnap && idbSnap.updatedAt) {
        const localTs = latestRef.current?.updatedAt ? Date.parse(latestRef.current.updatedAt) : 0;
        const idbTs = Date.parse(idbSnap.updatedAt) || 0;
        if (idbTs > localTs) {
          setWorkspace(idbSnap);
          writeWorkspaceLocalSync(idbSnap);
        }
      }
      setStorageReady(true);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // Persist synchronously to localStorage & debounced async mirror to IndexedDB
  useEffect(() => {
    writeWorkspaceLocalSync(workspace);
    if (idbTimerRef.current) window.clearTimeout(idbTimerRef.current);
    idbTimerRef.current = window.setTimeout(() => {
      writeWorkspaceIndexedDb(workspace);
    }, 280);
    return () => {
      if (idbTimerRef.current) window.clearTimeout(idbTimerRef.current);
    };
  }, [workspace]);

  // Best-effort flush on tab close/reload
  useEffect(() => {
    const flush = () => {
      writeWorkspaceLocalSync(latestRef.current);
    };
    window.addEventListener('beforeunload', flush);
    return () => window.removeEventListener('beforeunload', flush);
  }, []);

  const updateTerminal = useCallback((updater) => {
    setWorkspace((prev) => {
      const nextTerminal = typeof updater === 'function' ? updater(prev.terminal) : { ...prev.terminal, ...updater };
      return { ...prev, terminal: nextTerminal, updatedAt: new Date().toISOString() };
    });
  }, []);

  const updatePlayground = useCallback((updater) => {
    setWorkspace((prev) => {
      const nextPg = typeof updater === 'function' ? updater(prev.playground) : { ...prev.playground, ...updater };
      return { ...prev, playground: nextPg, updatedAt: new Date().toISOString() };
    });
  }, []);

  const updateLessons = useCallback((updater) => {
    setWorkspace((prev) => {
      const nextLessons = typeof updater === 'function' ? updater(prev.lessons) : { ...prev.lessons, ...updater };
      return { ...prev, lessons: nextLessons, updatedAt: new Date().toISOString() };
    });
  }, []);

  const updateVisualizer = useCallback((updater) => {
    setWorkspace((prev) => {
      const nextViz = typeof updater === 'function' ? updater(prev.visualizer) : { ...prev.visualizer, ...updater };
      return { ...prev, visualizer: nextViz, updatedAt: new Date().toISOString() };
    });
  }, []);

  const value = useMemo(
    () => ({
      workspace,
      storageReady,
      updateTerminal,
      updatePlayground,
      updateLessons,
      updateVisualizer,
    }),
    [workspace, storageReady, updateTerminal, updatePlayground, updateLessons, updateVisualizer]
  );

  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
}

export function useWorkspace() {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) throw new Error('useWorkspace must be used inside WorkspaceProvider');
  return ctx;
}

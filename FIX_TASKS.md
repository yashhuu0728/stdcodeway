# StdCodeWay Fix Tasks (from live test, 27 Dec 2026)

## P1 — Progress resets after reload (FIXED in this copy)
- Symptom: XP, completed lessons, streak, games played revert after refresh; "Syncing…" stuck.
- Root cause: `src/context/ProgressContext.jsx` initial state is read from the guest key, and the local-cache effect immediately wrote that guest/default state into the signed-in user's key (`stdcodeway-progress-v1-<uid>`) before Firestore hydration read it — clobbering saved progress on every reload.
- Fix applied: local-cache effect now waits for auth to finish loading and, for signed-in users, waits until hydration for that uid completes before writing.
- Verify: sign in, complete a lesson (+50 XP), reload, confirm XP/lesson/streak persist; play a game, reload, confirm games played/high score persist.

## P2 — Quiz difficulty not scoped to lesson
- Lesson 1 quizzes draw from whole track (e.g. Python print() lesson asks __init__/slicing).
- Fix: tag quizBank questions with lesson/difficulty and filter by current lesson level; beginner lessons only beginner questions.

## P3 — Count mismatches
- Home badge "7 Mini-Games" vs 8 modes on /games; "540+ questions" vs quiz panel "500+".
- Fix: single source of truth constants for game count and question count.

## P4 — Missing 404 + global search
- Unknown URL silently renders Home. Add a NotFound route.
- Add global topic/lesson search in header (only Playground tag search exists).

## P5 — Profile pill does nothing
- Make profile pill open profile/settings menu; hide Sign In button in DOM when signed in.

## P6 — Bug Hunter tuning
- Chips fall too fast; 0-point run still awards +20 XP. Slow chips, scale XP to score.

## Verified working
All 9 tracks + Lesson 1 each, quiz feedback/scoring, Bug Hunter / Output Predictor / Syntax Match, Run Code, 3D Lab, Playground preview+validate, Terminal, theme toggle, footer links (GitHub link is correct: yashhuu0728).

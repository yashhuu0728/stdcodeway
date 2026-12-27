import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { auth, googleProvider, isFirebaseConfigured } from '../firebase';
import {
  authRateLimiter,
  isAuthorizedAdminUser,
  isValidEmail,
  sanitizeDisplayName,
  sanitizeEmail,
} from '../utils/security';

const AuthContext = createContext(null);

function friendlyAuthError(err) {
  const code = err?.code || '';
  switch (code) {
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Incorrect email or password. Please try again.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Try signing in instead.';
    case 'auth/weak-password':
      return 'Password should be at least 6 characters long.';
    case 'auth/popup-closed-by-user':
      return 'Sign-in popup was closed before finishing.';
    case 'auth/popup-blocked':
      return 'Popup was blocked by your browser. Please allow popups and try again.';
    case 'auth/network-request-failed':
      return 'Network error. Check your internet connection and try again.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a moment and try again.';
    default:
      return err?.message || 'Something went wrong while signing in. Please try again.';
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(isFirebaseConfigured);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState('signin'); // 'signin' | 'signup'
  const [authError, setAuthError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) return;
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const isAdmin = useMemo(() => isAuthorizedAdminUser(user), [user]);

  const openAuthModal = (mode = 'signin') => {
    setAuthModalMode(mode);
    setAuthError('');
    setAuthModalOpen(true);
  };

  const closeAuthModal = () => {
    setAuthModalOpen(false);
    setAuthError('');
  };

  const checkRateLimit = () => {
    const res = authRateLimiter.check();
    if (!res.allowed) {
      setAuthError(`Too many sign-in attempts. Please wait ${res.retryAfterSec}s and try again.`);
      return false;
    }
    return true;
  };

  const signInWithGoogle = async () => {
    if (!isFirebaseConfigured || !auth || !googleProvider) {
      setAuthError(
        'Firebase is not configured yet. Add your VITE_FIREBASE_* keys to a local .env file (see .env.example).'
      );
      return false;
    }
    if (!checkRateLimit()) return false;
    setAuthError('');
    setSubmitting(true);
    try {
      await signInWithPopup(auth, googleProvider);
      setAuthModalOpen(false);
      return true;
    } catch (err) {
      setAuthError(friendlyAuthError(err));
      return false;
    } finally {
      setSubmitting(false);
    }
  };

  const signInWithEmail = async (email, password) => {
    if (!isFirebaseConfigured || !auth) {
      setAuthError(
        'Firebase is not configured yet. Add your VITE_FIREBASE_* keys to a local .env file (see .env.example).'
      );
      return false;
    }
    if (!checkRateLimit()) return false;
    const cleanEmail = sanitizeEmail(email);
    if (!isValidEmail(cleanEmail)) {
      setAuthError('Please enter a valid email address.');
      return false;
    }
    setAuthError('');
    setSubmitting(true);
    try {
      await signInWithEmailAndPassword(auth, cleanEmail, password);
      setAuthModalOpen(false);
      return true;
    } catch (err) {
      setAuthError(friendlyAuthError(err));
      return false;
    } finally {
      setSubmitting(false);
    }
  };

  const signUpWithEmail = async (name, email, password) => {
    if (!isFirebaseConfigured || !auth) {
      setAuthError(
        'Firebase is not configured yet. Add your VITE_FIREBASE_* keys to a local .env file (see .env.example).'
      );
      return false;
    }
    if (!checkRateLimit()) return false;
    const cleanEmail = sanitizeEmail(email);
    const cleanName = sanitizeDisplayName(name);
    if (!isValidEmail(cleanEmail)) {
      setAuthError('Please enter a valid email address.');
      return false;
    }
    setAuthError('');
    setSubmitting(true);
    try {
      const cred = await createUserWithEmailAndPassword(auth, cleanEmail, password);
      if (cleanName) {
        await updateProfile(cred.user, { displayName: cleanName });
        // Update local user state so Navbar shows the displayName immediately
        setUser({ ...cred.user, displayName: cleanName });
      }
      setAuthModalOpen(false);
      return true;
    } catch (err) {
      setAuthError(friendlyAuthError(err));
      return false;
    } finally {
      setSubmitting(false);
    }
  };

  const signOutUser = async () => {
    if (!auth) return;
    try {
      await signOut(auth);
    } catch {
      // Ignore sign-out errors
    }
  };

  const value = useMemo(
    () => ({
      user,
      isAdmin,
      loading,
      isConfigured: isFirebaseConfigured,
      authModalOpen,
      authModalMode,
      setAuthModalMode,
      authError,
      setAuthError,
      submitting,
      openAuthModal,
      closeAuthModal,
      signInWithGoogle,
      signInWithEmail,
      signUpWithEmail,
      signOutUser,
    }),
    [user, isAdmin, loading, authModalOpen, authModalMode, authError, submitting]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}

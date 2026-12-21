import React, { createContext, useContext, useState, useEffect } from 'react';
import { getApps, getApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  type User,
} from 'firebase/auth';

export interface AuthState {
  user: User | null;
  email: string | null;
  displayName: string | null;
  uid: string | null;
  isAdmin: boolean;
  isAuthenticated: boolean;
  loading: boolean;
  authError: string;
  signInWithGmail: () => Promise<void>;
  signInAsAdmin: (username: string, password: string) => boolean;
  logout: () => Promise<void>;
  clearError: () => void;
}

const ADMIN_STORAGE_KEY = 'prepzen_admin_session_v1';
const ADMIN_USERNAME = import.meta.env.VITE_PREPZEN_ADMIN_USER || 'admin';
const ADMIN_PASSWORD = import.meta.env.VITE_PREPZEN_ADMIN_PASS || 'prepzen2026';

const AuthContext = createContext<AuthState | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState<boolean>(() => {
    try {
      return localStorage.getItem(ADMIN_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [loading, setLoading] = useState<boolean>(true);
  const [authError, setAuthError] = useState<string>('');

  useEffect(() => {
    if (getApps().length === 0) {
      setLoading(false);
      return;
    }
    const auth = getAuth(getApp());
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const mail = (firebaseUser.email || '').toLowerCase();
        if (!mail.endsWith('@gmail.com')) {
          await signOut(auth);
          setUser(null);
          setAuthError('Only @gmail.com accounts are allowed to sign in.');
        } else {
          setUser(firebaseUser);
          setAuthError('');
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const signInWithGmail = async () => {
    setAuthError('');
    if (getApps().length === 0) {
      setAuthError('Firebase is not initialized in this build. Check src/firebase.ts.');
      return;
    }
    try {
      const auth = getAuth(getApp());
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      const res = await signInWithPopup(auth, provider);
      const mail = (res.user.email || '').toLowerCase();
      if (!mail.endsWith('@gmail.com')) {
        await signOut(auth);
        setUser(null);
        setAuthError('Access restricted: please sign in with a @gmail.com account only.');
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Google Sign-In failed.';
      setAuthError(msg);
    }
  };

  const signInAsAdmin = (username: string, password: string): boolean => {
    setAuthError('');
    if (username.trim() === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
      setIsAdmin(true);
      try {
        localStorage.setItem(ADMIN_STORAGE_KEY, 'true');
      } catch {}
      return true;
    }
    setAuthError('Invalid admin username or password.');
    return false;
  };

  const logout = async () => {
    setIsAdmin(false);
    try {
      localStorage.removeItem(ADMIN_STORAGE_KEY);
    } catch {}
    if (getApps().length > 0) {
      try {
        await signOut(getAuth(getApp()));
      } catch {}
    }
    setUser(null);
  };

  const value: AuthState = {
    user,
    email: user?.email || (isAdmin ? 'admin@prepzen.local' : null),
    displayName: user?.displayName || (isAdmin ? 'Admin' : null),
    uid: user?.uid || (isAdmin ? 'admin-local' : null),
    isAdmin,
    isAuthenticated: Boolean(user || isAdmin),
    loading,
    authError,
    signInWithGmail,
    signInAsAdmin,
    logout,
    clearError: () => setAuthError(''),
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}


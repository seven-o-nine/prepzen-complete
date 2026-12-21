import React, { createContext, useContext, useState, useEffect } from 'react';
import { getApps, getApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  type User,
} from 'firebase/auth';
import { getFirestore, doc, setDoc } from 'firebase/firestore';

export interface AuthState {
  user: User | null;
  email: string | null;
  displayName: string | null;
  uid: string | null;
  isAdmin: boolean;
  isAuthenticated: boolean;
  loading: boolean;
  authError: string;
  adminEmailsConfigured: boolean;
  signInWithGmail: () => Promise<void>;
  signInAsAdmin: (email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  clearError: () => void;
}

const RAW_ADMIN_EMAILS = (import.meta.env.VITE_PREPZEN_ADMIN_EMAILS || '') as string;
const ADMIN_EMAILS = RAW_ADMIN_EMAILS.split(',')
  .map((e) => e.trim().toLowerCase())
  .filter(Boolean);

const AuthContext = createContext<AuthState | null>(null);

function isAllowedAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  return ADMIN_EMAILS.includes(email.trim().toLowerCase());
}

async function syncUserProfile(firebaseUser: User, isAdmin: boolean) {
  if (getApps().length === 0) return;
  try {
    const db = getFirestore(getApp());
    await setDoc(
      doc(db, 'users', firebaseUser.uid, 'profile', 'meta'),
      {
        uid: firebaseUser.uid,
        email: (firebaseUser.email || '').toLowerCase(),
        displayName: firebaseUser.displayName || firebaseUser.email || 'User',
        role: isAdmin ? 'admin' : 'user',
        lastLoginAt: Date.now(),
      },
      { merge: true }
    );
  } catch {
    // Non-blocking: rules may not be deployed yet on very first run
  }
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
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
        const adminMatch = isAllowedAdminEmail(mail);
        if (!mail.endsWith('@gmail.com') && !adminMatch) {
          await signOut(auth);
          setUser(null);
          setAuthError('Access restricted: only @gmail.com accounts (or configured Admin email) can sign in.');
        } else {
          setUser(firebaseUser);
          setAuthError('');
          void syncUserProfile(firebaseUser, adminMatch);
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
      setAuthError('Firebase is not initialized. Check src/firebase.ts and src/main.tsx.');
      return;
    }
    try {
      const auth = getAuth(getApp());
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      const res = await signInWithPopup(auth, provider);
      const mail = (res.user.email || '').toLowerCase();
      if (!mail.endsWith('@gmail.com') && !isAllowedAdminEmail(mail)) {
        await signOut(auth);
        setUser(null);
        setAuthError('Access restricted: please sign in with a @gmail.com account only.');
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Google Sign-In failed.';
      setAuthError(msg);
    }
  };

  const signInAsAdmin = async (email: string, password: string): Promise<boolean> => {
    setAuthError('');
    if (getApps().length === 0) {
      setAuthError('Firebase is not initialized. Check src/firebase.ts.');
      return false;
    }
    const normalized = email.trim().toLowerCase();
    if (!normalized || !password) {
      setAuthError('Enter your Admin email and password (configured in Firebase Authentication).');
      return false;
    }
    if (ADMIN_EMAILS.length > 0 && !ADMIN_EMAILS.includes(normalized)) {
      setAuthError('This email is not listed in VITE_PREPZEN_ADMIN_EMAILS.');
      return false;
    }
    try {
      const auth = getAuth(getApp());
      const res = await signInWithEmailAndPassword(auth, normalized, password);
      const mail = (res.user.email || '').toLowerCase();
      if (!isAllowedAdminEmail(mail)) {
        await signOut(auth);
        setUser(null);
        setAuthError('Signed-in account is not an Admin email in VITE_PREPZEN_ADMIN_EMAILS.');
        return false;
      }
      setUser(res.user);
      return true;
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Admin sign-in failed. Enable Email/Password in Firebase Auth or sign in with your Admin Gmail via Google.';
      setAuthError(msg);
      return false;
    }
  };

  const logout = async () => {
    setAuthError('');
    if (getApps().length > 0) {
      try {
        await signOut(getAuth(getApp()));
      } catch {
        // ignore sign-out errors
      }
    }
    setUser(null);
  };

  const isAdmin = isAllowedAdminEmail(user?.email);

  const value: AuthState = {
    user,
    email: user?.email || null,
    displayName: user?.displayName || user?.email || null,
    uid: user?.uid || null,
    isAdmin,
    isAuthenticated: Boolean(user),
    loading,
    authError,
    adminEmailsConfigured: ADMIN_EMAILS.length > 0,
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


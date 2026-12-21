import React, { useState, useEffect, useCallback } from 'react';
import {
  Database,
  UploadCloud,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  Plus,
  Trash2,
  ShieldCheck,
  HardDrive,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { usePrepZenData } from '../context/PrepZenDataContext';
import {
  fetchDbCounts,
  seedCompleteDatabase,
  migrateAllLocalUserDataToFirestore,
  saveCatalogDoc,
  type DbCountsSummary,
  type BehaviouralQuestion,
} from '../services/prepzenDb';
import { InfoButton } from './InfoButton';

export const DatabaseAdminPanel: React.FC<{ onOpenAdminLogin: () => void }> = ({ onOpenAdminLogin }) => {
  const auth = useAuth();
  const { data, isFromFirestore, lastSeededAt, catalogError, refreshCatalog, progressSyncState } =
    usePrepZenData();

  const [counts, setCounts] = useState<DbCountsSummary | null>(null);
  const [busy, setBusy] = useState<string>('');
  const [status, setStatus] = useState<string>('');
  const [error, setError] = useState<string>('');

  // Quick Admin Editor: Behavioural Questions
  const [bqComp, setBqComp] = useState('');
  const [bqQuestion, setBqQuestion] = useState('');
  const [bqStar, setBqStar] = useState('');
  const [bqSignals, setBqSignals] = useState('');

  const loadCounts = useCallback(async () => {
    try {
      const summary = await fetchDbCounts(auth.uid);
      setCounts(summary);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Could not fetch Firestore counts.');
    }
  }, [auth.uid]);

  useEffect(() => {
    void loadCounts();
  }, [loadCounts]);

  const handleSeedAll = async () => {
    if (!auth.isAdmin || !auth.email) {
      setError('Sign in with your configured Admin @gmail.com account to seed the shared database.');
      return;
    }
    setBusy('seed');
    setError('');
    setStatus('');
    try {
      const res = await seedCompleteDatabase(auth.email);
      await refreshCatalog();
      await loadCounts();
      setStatus(`Successfully seeded ${res.docsWritten} documents into Cloud Firestore.`);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Seeding failed. Check Firestore rules and Admin email.');
    } finally {
      setBusy('');
    }
  };

  const handleMigrateMine = async () => {
    if (!auth.uid) {
      setError('Sign in with your @gmail.com account first to migrate your browser data to the database.');
      return;
    }
    setBusy('migrate');
    setError('');
    setStatus('');
    try {
      const res = await migrateAllLocalUserDataToFirestore(auth.uid);
      await loadCounts();
      setStatus(
        `Migrated ${res.bookmarks} bookmark(s), ${res.projects} Pomodoro project(s)` +
          `${res.progressMerged ? ', learning progress' : ''}` +
          `${res.timerSettingsSaved ? ', and timer settings' : ''} to your Firestore account.`
      );
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Migration failed. Check Firestore rules.');
    } finally {
      setBusy('');
    }
  };

  const handleAddBehavioural = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.isAdmin) {
      setError('Only Admin can modify shared Behavioural questions.');
      return;
    }
    if (!bqComp.trim() || !bqQuestion.trim()) {
      setError('Competency and question text are required.');
      return;
    }
    setBusy('add-bq');
    setError('');
    try {
      const nextItem: BehaviouralQuestion = {
        id: `bq-${Date.now()}`,
        competency: bqComp.trim(),
        question: bqQuestion.trim(),
        starPrompt: bqStar.trim() || 'Situation, Task, Action, Quantified Result.',
        keySignals: bqSignals
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        fullDescription: bqStar.trim() || undefined,
      };
      const nextQuestions = [...data.behavioural.questions, nextItem];
      await saveCatalogDoc('behavioural', { questions: nextQuestions });
      await refreshCatalog();
      setBqComp('');
      setBqQuestion('');
      setBqStar('');
      setBqSignals('');
      setStatus('Added new Behavioural question directly to Firestore.');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to save question.');
    } finally {
      setBusy('');
    }
  };

  const handleDeleteBehavioural = async (id: string) => {
    if (!auth.isAdmin) return;
    setBusy('del-bq');
    setError('');
    try {
      const nextQuestions = data.behavioural.questions.filter((q) => q.id !== id);
      await saveCatalogDoc('behavioural', { questions: nextQuestions });
      await refreshCatalog();
      setStatus('Removed Behavioural question from Firestore.');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to delete question.');
    } finally {
      setBusy('');
    }
  };

  return (
    <div style={{ display: 'grid', gap: '18px' }}>
      <section style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '22px', display: 'grid', gap: '14px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px', flexWrap: 'wrap' }}>
          <div>
            <div style={{ fontSize: '11px', fontWeight: 700, color: '#0f766e', textTransform: 'uppercase' }}>
              Cloud Firestore · Full Database Console
            </div>
            <h1 style={{ margin: '4px 0', fontSize: '24px', fontWeight: 800 }}>
              Complete Database Sync & Admin Controls
            </h1>
            <p style={{ margin: 0, fontSize: '13px', color: '#475569' }}>
              Bookmarks, Pomodoro projects, session history, timer settings, flashcard mastery, quiz stats, behavioural progress, books, papers, incidents, and the 19-system storage encyclopedia all live in Cloud Firestore.
            </p>
          </div>
          <InfoButton
            title="PrepZen Cloud Firestore Database Schema"
            subtitle="Complete Data Architecture"
            body={
              'PrepZen splits data cleanly into two security boundaries inside Cloud Firestore:\n\n1. Shared Study Catalog (publicly readable, Admin-write only): catalog/meta, catalog/sdHandbook, catalog/scaleEstimation, catalog/dbCatalog, catalog/papersShelf, catalog/behavioural, storageSystems/{systemId} (19 individual docs), and books/{bookId}/chapters/{chapterId} (11 DDIA + 9 Database Internals chapter groups). Separating storage systems and book chapters into individual documents keeps every document tiny and well under Firestore’s 1 MiB document size limit.\n\n2. Private Per-User Vault (owner @gmail.com read/write only): users/{uid}/bookmarks, users/{uid}/pomodoroProjects, users/{uid}/pomodoroSessions, users/{uid}/settings/timer, users/{uid}/progress/learning, and users/{uid}/profile/meta. No user can read or overwrite another user’s data.'
            }
          />
        </div>

        {/* Status pills */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              padding: '6px 12px',
              borderRadius: '999px',
              fontSize: '12px',
              fontWeight: 700,
              background: isFromFirestore ? '#f0fdf4' : '#fffbeb',
              color: isFromFirestore ? '#15803d' : '#b45309',
              border: `1px solid ${isFromFirestore ? '#bbf7d0' : '#fde68a'}`,
            }}
          >
            {isFromFirestore ? <CheckCircle2 size={13} /> : <AlertTriangle size={13} />}
            <span>{isFromFirestore ? 'Shared Catalog: Live from Firestore' : 'Shared Catalog: Using Seed Defaults (not seeded yet)'}</span>
          </span>

          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              padding: '6px 12px',
              borderRadius: '999px',
              fontSize: '12px',
              fontWeight: 700,
              background: progressSyncState === 'CLOUD' ? '#eff6ff' : '#f1f5f9',
              color: progressSyncState === 'CLOUD' ? '#1d4ed8' : '#334155',
              border: '1px solid #cbd5e1',
            }}
          >
            <Database size={13} />
            <span>
              User Data: {auth.isAuthenticated ? (progressSyncState === 'CLOUD' ? 'Synced to Firestore' : 'Sync error — check rules') : 'Signed out (local)'}
            </span>
          </span>

          {lastSeededAt && (
            <span style={{ fontSize: '12px', color: '#64748b' }}>
              Last seeded: {new Date(lastSeededAt).toLocaleString()}
            </span>
          )}
        </div>

        {catalogError && (
          <div style={{ padding: '10px 12px', borderRadius: '9px', background: '#fef2f2', border: '1px solid #fecaca', color: '#991b1b', fontSize: '12px' }}>
            Catalog read note: {catalogError}
          </div>
        )}
        {error && (
          <div style={{ padding: '10px 12px', borderRadius: '9px', background: '#fef2f2', border: '1px solid #fecaca', color: '#991b1b', fontSize: '12px', fontWeight: 600 }}>
            {error}
          </div>
        )}
        {status && (
          <div style={{ padding: '10px 12px', borderRadius: '9px', background: '#f0fdf4', border: '1px solid #bbf7d0', color: '#166534', fontSize: '12px', fontWeight: 600 }}>
            {status}
          </div>
        )}

        {/* Primary Actions */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
          <button
            type="button"
            onClick={() => void refreshCatalog().then(() => loadCounts())}
            disabled={Boolean(busy)}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '10px 15px', borderRadius: '10px', border: '1px solid #cbd5e1', background: '#faf8f5', fontWeight: 600, fontSize: '13px', cursor: 'pointer' }}
          >
            <RefreshCw size={15} />
            <span>Refresh Counts</span>
          </button>

          {auth.isAuthenticated ? (
            <button
              type="button"
              onClick={() => void handleMigrateMine()}
              disabled={Boolean(busy)}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '10px 16px', borderRadius: '10px', border: 'none', background: '#2563eb', color: '#fff', fontWeight: 600, fontSize: '13px', cursor: 'pointer' }}
            >
              <HardDrive size={15} />
              <span>{busy === 'migrate' ? 'Migrating...' : 'Migrate My Browser Data to DB'}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => auth.signInWithGmail()}
              style={{ padding: '10px 16px', borderRadius: '10px', border: 'none', background: '#2563eb', color: '#fff', fontWeight: 600, fontSize: '13px', cursor: 'pointer' }}
            >
              Sign in with Gmail to Sync Your Data
            </button>
          )}

          {auth.isAdmin ? (
            <button
              type="button"
              onClick={() => void handleSeedAll()}
              disabled={Boolean(busy)}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '10px 16px', borderRadius: '10px', border: 'none', background: '#0f766e', color: '#fff', fontWeight: 700, fontSize: '13px', cursor: 'pointer' }}
            >
              <UploadCloud size={15} />
              <span>{busy === 'seed' ? 'Seeding...' : 'Seed Complete App Catalog to Firestore'}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenAdminLogin}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '10px 16px', borderRadius: '10px', border: '1px solid #0f766e', background: '#f0fdfa', color: '#0f766e', fontWeight: 600, fontSize: '13px', cursor: 'pointer' }}
            >
              <ShieldCheck size={15} />
              <span>Admin Sign-In to Seed / Edit Catalog</span>
            </button>
          )}
        </div>
      </section>

      {/* Collection Counts Grid */}
      {counts && (
        <section style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '20px', display: 'grid', gap: '12px' }}>
          <h2 style={{ margin: 0, fontSize: '17px' }}>Live Firestore Collection Counts</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))', gap: '10px' }}>
            {[
              { label: 'catalog/*', val: counts.catalogDocs, desc: 'Handbook, Scale, DB Catalog, Papers, Behavioural' },
              { label: 'storageSystems/*', val: counts.storageSystems, desc: '19 exhaustive DB / Cache / Queue docs' },
              { label: 'books/ddia/chapters', val: counts.ddiaChapters, desc: 'DDIA Ch 1–11 chapters' },
              { label: 'books/db-internals/chapters', val: counts.dbInternalsChapters, desc: 'DB Internals Ch 1–14 groups' },
              { label: 'My Bookmarks', val: auth.uid ? counts.userBookmarks : '—', desc: 'Private users/{uid}/bookmarks' },
              { label: 'My Pomodoro Projects', val: auth.uid ? counts.userProjects : '—', desc: 'Private users/{uid}/pomodoroProjects' },
              { label: 'My Focus Sessions', val: auth.uid ? counts.userSessions : '—', desc: 'Private users/{uid}/pomodoroSessions' },
              { label: 'My Progress & Timer', val: auth.uid ? `${counts.hasUserProgress ? '✓' : '—'} / ${counts.hasUserTimerSettings ? '✓' : '—'}` : '—', desc: 'learning & timer docs' },
            ].map((item) => (
              <div key={item.label} style={{ background: '#faf8f5', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '12px' }}>
                <div style={{ fontSize: '11px', color: '#64748b', fontWeight: 600 }}>{item.label}</div>
                <div style={{ fontSize: '20px', fontWeight: 800, color: '#0f172a', margin: '3px 0' }}>{item.val}</div>
                <div style={{ fontSize: '11px', color: '#475569' }}>{item.desc}</div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Admin Live Catalog Editor (Behavioural Questions) */}
      <section style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '20px', display: 'grid', gap: '12px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
          <div>
            <h2 style={{ margin: 0, fontSize: '17px' }}>Admin Live Editor · Behavioural Bank (Stored in Firestore)</h2>
            <p style={{ margin: '2px 0 0 0', fontSize: '12px', color: '#475569' }}>
              Changes save directly to <code>catalog/behavioural</code> and reflect for all users immediately.
            </p>
          </div>
        </div>

        {auth.isAdmin && (
          <form onSubmit={(e) => void handleAddBehavioural(e)} style={{ display: 'grid', gap: '8px', background: '#faf8f5', padding: '14px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '8px' }}>
              <input type="text" placeholder="Competency (e.g. Leadership & Influence)" value={bqComp} onChange={(e) => setBqComp(e.target.value)} style={{ padding: '9px 11px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }} />
              <input type="text" placeholder="Key signals (comma separated)" value={bqSignals} onChange={(e) => setBqSignals(e.target.value)} style={{ padding: '9px 11px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }} />
            </div>
            <input type="text" placeholder="Interview question..." value={bqQuestion} onChange={(e) => setBqQuestion(e.target.value)} style={{ padding: '9px 11px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }} />
            <textarea placeholder="Full STAR guidance & explanation..." value={bqStar} onChange={(e) => setBqStar(e.target.value)} rows={3} style={{ padding: '9px 11px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px', fontFamily: 'inherit' }} />
            <div>
              <button type="submit" disabled={Boolean(busy)} style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', padding: '8px 14px', borderRadius: '8px', border: 'none', background: '#0f766e', color: '#fff', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}>
                <Plus size={14} />
                <span>Add to Firestore</span>
              </button>
            </div>
          </form>
        )}

        <div style={{ display: 'grid', gap: '8px' }}>
          {data.behavioural.questions.map((q) => (
            <div key={q.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '10px', padding: '10px 12px', borderRadius: '10px', background: '#faf8f5', border: '1px solid #e2e8f0' }}>
              <div>
                <div style={{ fontSize: '11px', fontWeight: 700, color: '#4f46e5' }}>{q.competency}</div>
                <div style={{ fontSize: '13px', fontWeight: 600, color: '#0f172a' }}>{q.question}</div>
              </div>
              {auth.isAdmin && (
                <button
                  type="button"
                  onClick={() => void handleDeleteBehavioural(q.id)}
                  style={{ background: '#fff', border: '1px solid #fecaca', borderRadius: '7px', padding: '5px', color: '#dc2626', cursor: 'pointer' }}
                >
                  <Trash2 size={14} />
                </button>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default DatabaseAdminPanel;


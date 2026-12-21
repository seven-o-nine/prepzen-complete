import React, { useState, useEffect, useMemo } from 'react';
import {
  Bookmark,
  Plus,
  Trash2,
  ExternalLink,
  Search,
  FolderOpen,
  Edit3,
  Check,
  X,
  Download,
  Upload,
  Lock,
  Cloud,
  HardDrive,
} from 'lucide-react';
import { getApps, getApp } from 'firebase/app';
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  deleteDoc,
  onSnapshot,
  query,
  orderBy,
} from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import { InfoButton } from './InfoButton';

export type TrackId = 'DSA' | 'HLD' | 'DE' | 'LLD';

export interface BookmarkItem {
  id: string;
  title: string;
  url: string;
  track: TrackId;
  note?: string;
  createdAt: number;
  updatedAt?: number;
}

interface UserBookmarksPanelProps {
  onOpenAdminLogin: () => void;
}

const LEGACY_STORAGE_KEY = 'prepzen_bookmarks_v1';

const TRACKS: {
  id: TrackId;
  label: string;
  description: string;
  fullInfo: string;
  accent: string;
  softBg: string;
}[] = [
  {
    id: 'DSA',
    label: 'DSA',
    description: 'Coding sheets, Striver 180 notes, Java concurrency & editorial links.',
    fullInfo:
      'Use the DSA track to collect problem sheets, Java concurrency deep dives, pattern cheat sheets, and tricky LeetCode editorials that you want to revisit before interviews.\n\nEvery bookmark added here lives strictly inside your own authenticated account. Other signed-in users cannot see or modify your links, so you can track weak patterns and personal revision notes freely.',
    accent: '#2563eb',
    softBg: '#eff6ff',
  },
  {
    id: 'HLD',
    label: 'HLD',
    description: 'Distributed architecture case studies, capacity math references & diagrams.',
    fullInfo:
      'Save engineering blogs (Netflix, Uber, Discord, Meta), whitepaper breakdowns, Excalidraw/Mermaid diagrams, and system design case studies tailored to your target L5/E5 interviews.\n\nAdding short notes like "Great explanation of consistent hashing virtual nodes" makes searching across your personal library fast during last-minute prep.',
    accent: '#7c3aed',
    softBg: '#f5f3ff',
  },
  {
    id: 'DE',
    label: 'Data Eng',
    description: 'Kafka, Spark, Hive/Iceberg, CDC pipelines, tuning docs & benchmarks.',
    fullInfo:
      'Keep your distributed data references organised in one spot: Apache Hive ACID/CBO docs, Iceberg specs, Kafka tuning posts, Spark skew guides, and CDC architectures.\n\nAll entries belong exclusively to your signed-in account and sync across devices once Firestore rules are enabled.',
    accent: '#0d9488',
    softBg: '#f0fdfa',
  },
  {
    id: 'LLD',
    label: 'LLD',
    description: 'Spring Boot design patterns, thread-safe schemas, rate limiters & ledgers.',
    fullInfo:
      'Collect object-oriented design walkthroughs, concurrency examples (ReentrantLock, ReadWriteLock, ConcurrentHashMap), idempotency patterns, and Spring Boot machine-coding repositories.\n\nYou can edit titles, notes, or move any link between tracks whenever your study plan shifts.',
    accent: '#d97706',
    softBg: '#fffbeb',
  },
];

function normalizeSafeUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
    if (!parsed.hostname || !parsed.hostname.includes('.')) return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

export const UserBookmarksPanel: React.FC<UserBookmarksPanelProps> = ({ onOpenAdminLogin }) => {
  const auth = useAuth();
  const [activeTrack, setActiveTrack] = useState<TrackId>('DE');
  const [searchAllTracks, setSearchAllTracks] = useState<boolean>(false);
  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>([]);
  const [loadedKey, setLoadedKey] = useState<string>('');
  const [syncState, setSyncState] = useState<'LOCAL' | 'SYNCED' | 'SYNCING' | 'FALLBACK'>('LOCAL');
  const [syncHint, setSyncHint] = useState<string>('');

  // Add form
  const [title, setTitle] = useState<string>('');
  const [url, setUrl] = useState<string>('');
  const [note, setNote] = useState<string>('');
  const [search, setSearch] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [statusMsg, setStatusMsg] = useState<string>('');

  // Edit form
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState<string>('');
  const [editUrl, setEditUrl] = useState<string>('');
  const [editNote, setEditNote] = useState<string>('');
  const [editTrack, setEditTrack] = useState<TrackId>('DE');

  const ownerUid = auth.uid;
  const isFirebaseUser = Boolean(auth.user);
  const storageKey = ownerUid ? `prepzen_bookmarks_user_${ownerUid}` : '';

  // Legacy browser bookmarks count (for optional one-click import into signed-in user's vault)
  const legacyCount = useMemo(() => {
    if (!ownerUid) return 0;
    try {
      const raw = localStorage.getItem(LEGACY_STORAGE_KEY);
      if (!raw) return 0;
      const parsed = JSON.parse(raw) as unknown;
      return Array.isArray(parsed) ? parsed.length : 0;
    } catch {
      return 0;
    }
  }, [ownerUid, bookmarks.length]);

  // Load current user's bookmarks from localStorage + subscribe to Firestore if Gmail user
  useEffect(() => {
    setError('');
    setStatusMsg('');
    setEditingId(null);

    if (!ownerUid) {
      setBookmarks([]);
      setLoadedKey('');
      setSyncState('LOCAL');
      setSyncHint('');
      return;
    }

    // 1. Instant local cache load for this specific user UID
    try {
      const saved = localStorage.getItem(storageKey);
      const parsed = saved ? (JSON.parse(saved) as BookmarkItem[]) : [];
      setBookmarks(Array.isArray(parsed) ? parsed : []);
    } catch {
      setBookmarks([]);
    }
    setLoadedKey(storageKey);

    // 2. If signed in via Firebase Auth (@gmail.com), subscribe to users/{uid}/bookmarks
    if (isFirebaseUser && getApps().length > 0) {
      setSyncState('SYNCING');
      setSyncHint('');
      try {
        const db = getFirestore(getApp());
        const colRef = collection(db, 'users', ownerUid, 'bookmarks');
        const q = query(colRef, orderBy('createdAt', 'desc'));
        const unsub = onSnapshot(
          q,
          (snap) => {
            const remoteItems: BookmarkItem[] = [];
            snap.forEach((d) => {
              const data = d.data() as Partial<BookmarkItem>;
              if (data.url && data.track) {
                remoteItems.push({
                  id: d.id,
                  title: data.title || d.id,
                  url: data.url,
                  track: data.track,
                  note: data.note,
                  createdAt: typeof data.createdAt === 'number' ? data.createdAt : Date.now(),
                  updatedAt: data.updatedAt,
                });
              }
            });
            setBookmarks(remoteItems);
            setSyncState('SYNCED');
            setSyncHint('');
          },
          (err) => {
            setSyncState('FALLBACK');
            setSyncHint(
              err.code === 'permission-denied'
                ? 'Saved locally in this browser. Deploy the Firestore rule for users/{uid}/bookmarks to enable cross-device sync.'
                : 'Cloud sync unavailable right now; bookmarks remain saved locally in this browser.'
            );
          }
        );
        return () => unsub();
      } catch {
        setSyncState('FALLBACK');
        setSyncHint('Firestore not initialized; bookmarks are saved locally in this browser.');
      }
    } else {
      setSyncState('LOCAL');
      setSyncHint('Admin local vault — saved in this browser. Sign in with Gmail to sync across devices.');
    }
  }, [ownerUid, isFirebaseUser, storageKey]);

  // Persist user's bookmarks to their isolated localStorage key
  useEffect(() => {
    if (!ownerUid || loadedKey !== storageKey) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify(bookmarks));
    } catch {
      // ignore storage quota errors
    }
  }, [bookmarks, ownerUid, storageKey, loadedKey]);

  const currentTrackMeta = TRACKS.find((t) => t.id === activeTrack) || TRACKS[0];
  const countForTrack = (track: TrackId) => bookmarks.filter((b) => b.track === track).length;

  const flashStatus = (msg: string) => {
    setStatusMsg(msg);
    window.setTimeout(() => setStatusMsg(''), 2600);
  };

  const persistRemoteAddOrUpdate = async (item: BookmarkItem) => {
    if (!isFirebaseUser || !ownerUid || getApps().length === 0) return;
    try {
      const db = getFirestore(getApp());
      const docRef = doc(db, 'users', ownerUid, 'bookmarks', item.id);
      const payload: Record<string, unknown> = {
        id: item.id,
        title: item.title,
        url: item.url,
        track: item.track,
        createdAt: item.createdAt,
        updatedAt: item.updatedAt || Date.now(),
      };
      if (item.note) payload.note = item.note;
      await setDoc(docRef, payload);
    } catch {
      setSyncState('FALLBACK');
      setSyncHint('Saved locally in this browser; deploy Firestore rules to sync to the cloud.');
    }
  };

  const persistRemoteDelete = async (id: string) => {
    if (!isFirebaseUser || !ownerUid || getApps().length === 0) return;
    try {
      const db = getFirestore(getApp());
      await deleteDoc(doc(db, 'users', ownerUid, 'bookmarks', id));
    } catch {
      setSyncState('FALLBACK');
    }
  };

  const handleAddBookmark = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.isAuthenticated || !ownerUid) {
      setError('Please sign in with your @gmail.com account (or Admin login) to add personal bookmarks.');
      return;
    }

    const cleanUrl = normalizeSafeUrl(url);
    if (!cleanUrl) {
      setError('Please enter a valid http/https URL (for example, https://martinfowler.com).');
      return;
    }

    let hostTitle = cleanUrl;
    try {
      hostTitle = new URL(cleanUrl).hostname.replace(/^www\./, '');
    } catch {
      setError('Could not parse URL.');
      return;
    }

    const item: BookmarkItem = {
      id: `bm-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      title: title.trim() || hostTitle,
      url: cleanUrl,
      track: activeTrack,
      note: note.trim() || undefined,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    setBookmarks((prev) => [item, ...prev]);
    setTitle('');
    setUrl('');
    setNote('');
    setError('');
    flashStatus(`Saved to your ${currentTrackMeta.label} bookmarks.`);
    await persistRemoteAddOrUpdate(item);
  };

  const startEdit = (item: BookmarkItem) => {
    setEditingId(item.id);
    setEditTitle(item.title);
    setEditUrl(item.url);
    setEditNote(item.note || '');
    setEditTrack(item.track);
    setError('');
  };

  const saveEdit = async (item: BookmarkItem) => {
    const cleanUrl = normalizeSafeUrl(editUrl);
    if (!cleanUrl) {
      setError('Please enter a valid http/https URL when editing.');
      return;
    }
    const updated: BookmarkItem = {
      ...item,
      title: editTitle.trim() || item.title,
      url: cleanUrl,
      note: editNote.trim() || undefined,
      track: editTrack,
      updatedAt: Date.now(),
    };
    setBookmarks((prev) => prev.map((b) => (b.id === item.id ? updated : b)));
    setEditingId(null);
    setError('');
    flashStatus('Bookmark updated.');
    await persistRemoteAddOrUpdate(updated);
  };

  const handleDelete = async (id: string) => {
    setBookmarks((prev) => prev.filter((b) => b.id !== id));
    if (editingId === id) setEditingId(null);
    flashStatus('Bookmark removed from your account.');
    await persistRemoteDelete(id);
  };

  const handleImportLegacy = async () => {
    if (!ownerUid) return;
    try {
      const raw = localStorage.getItem(LEGACY_STORAGE_KEY);
      if (!raw) return;
      const legacyItems = JSON.parse(raw) as BookmarkItem[];
      if (!Array.isArray(legacyItems) || legacyItems.length === 0) return;

      const existingUrls = new Set(bookmarks.map((b) => b.url));
      const newOnes = legacyItems.filter((b) => b && b.url && !existingUrls.has(b.url)).map((b) => ({
        ...b,
        id: b.id || `bm-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        createdAt: typeof b.createdAt === 'number' ? b.createdAt : Date.now(),
      }));

      if (newOnes.length === 0) {
        flashStatus('All previous browser bookmarks are already in your account.');
        return;
      }

      setBookmarks((prev) => [...newOnes, ...prev]);
      for (const item of newOnes) {
        await persistRemoteAddOrUpdate(item);
      }
      flashStatus(`Imported ${newOnes.length} bookmark(s) into your personal vault.`);
    } catch {
      setError('Could not import previous browser bookmarks.');
    }
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(bookmarks, null, 2)], { type: 'application/json' });
    const dlUrl = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = dlUrl;
    a.download = `prepzen-bookmarks-${(auth.email || 'user').replace(/[^a-z0-9]/gi, '_')}.json`;
    a.click();
    URL.revokeObjectURL(dlUrl);
  };

  const handleImportJsonFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !ownerUid) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as Partial<BookmarkItem>[];
      if (!Array.isArray(parsed)) {
        setError('Invalid JSON file: expected an array of bookmarks.');
        return;
      }
      const existingUrls = new Set(bookmarks.map((b) => b.url));
      const valid: BookmarkItem[] = [];
      for (const entry of parsed) {
        const cleanUrl = entry.url ? normalizeSafeUrl(entry.url) : null;
        if (!cleanUrl || existingUrls.has(cleanUrl)) continue;
        const validTrack: TrackId =
          entry.track === 'DSA' || entry.track === 'HLD' || entry.track === 'DE' || entry.track === 'LLD'
            ? entry.track
            : activeTrack;
        valid.push({
          id: `bm-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          title: (entry.title || '').trim() || new URL(cleanUrl).hostname.replace(/^www\./, ''),
          url: cleanUrl,
          track: validTrack,
          note: entry.note?.trim() || undefined,
          createdAt: typeof entry.createdAt === 'number' ? entry.createdAt : Date.now(),
          updatedAt: Date.now(),
        });
        existingUrls.add(cleanUrl);
      }
      if (valid.length > 0) {
        setBookmarks((prev) => [...valid, ...prev]);
        for (const item of valid) {
          await persistRemoteAddOrUpdate(item);
        }
      }
      flashStatus(`Imported ${valid.length} new bookmark(s).`);
      setError('');
    } catch {
      setError('Failed to parse bookmark JSON file.');
    } finally {
      e.target.value = '';
    }
  };

  const filteredBookmarks = bookmarks.filter((item) => {
    if (!searchAllTracks && item.track !== activeTrack) return false;
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      item.title.toLowerCase().includes(q) ||
      item.url.toLowerCase().includes(q) ||
      (item.note || '').toLowerCase().includes(q)
    );
  });

  // Guest / signed-out state: strictly isolated, prompt to sign in
  if (!auth.isAuthenticated) {
    return (
      <div style={{ display: 'grid', gap: '18px' }}>
        <section style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px' }}>
            <div>
              <div style={{ fontSize: '11px', fontWeight: 700, color: '#2563eb', textTransform: 'uppercase' }}>
                Pillar 3 · Private Per-User Bookmarks
              </div>
              <h1 style={{ fontSize: '24px', fontWeight: 700, margin: '4px 0 6px 0' }}>
                Your Personal Resource Vault
              </h1>
              <p style={{ margin: 0, fontSize: '14px', color: '#475569', lineHeight: 1.6 }}>
                Every signed-in user gets their own completely private bookmarks across DSA, HLD, Data Eng, and LLD. Nobody else can view or edit your saved links.
              </p>
            </div>
            <InfoButton
              title="How Private Per-User Bookmarks Work"
              subtitle="Account Isolation & Cloud Sync"
              body={
                'When you sign in with your @gmail.com account, PrepZen assigns a dedicated bookmark vault keyed exclusively to your Firebase user ID (users/{uid}/bookmarks in Firestore, mirrored locally under prepzen_bookmarks_user_{uid}).\n\nEach user can add, edit, move across tracks, export, and delete only their own bookmarks. Shared application content and global admin settings remain protected and editable only by the Admin account. Signing in with Gmail lets your personal links follow you across laptop and mobile browsers once the Firestore security rule is deployed.'
              }
            />
          </div>

          <div
            style={{
              marginTop: '22px',
              padding: '32px 20px',
              borderRadius: '14px',
              border: '1px dashed #cbd5e1',
              backgroundColor: '#faf8f5',
              textAlign: 'center',
              display: 'grid',
              justifyItems: 'center',
              gap: '12px',
            }}
          >
            <div style={{ width: '48px', height: '48px', borderRadius: '999px', background: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Lock size={22} color="#2563eb" />
            </div>
            <div style={{ fontSize: '16px', fontWeight: 700, color: '#0f172a' }}>
              Sign in to open your personal bookmarks
            </div>
            <p style={{ margin: 0, maxWidth: '460px', fontSize: '13px', color: '#475569', lineHeight: 1.55 }}>
              Sign in with a <strong>@gmail.com</strong> account to create and manage your own private bookmarks, or sign in as Admin for the local Admin vault.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', justifyContent: 'center', marginTop: '4px' }}>
              <button
                onClick={() => auth.signInWithGmail()}
                style={{ padding: '10px 18px', borderRadius: '10px', border: 'none', background: '#2563eb', color: '#ffffff', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}
              >
                Sign in with Gmail
              </button>
              <button
                onClick={onOpenAdminLogin}
                style={{ padding: '10px 18px', borderRadius: '10px', border: '1px solid #cbd5e1', background: '#ffffff', color: '#0f172a', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}
              >
                Admin Login
              </button>
            </div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div style={{ display: 'grid', gap: '18px' }}>
      {/* Header & Track Selector */}
      <section style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '20px', display: 'grid', gap: '12px' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px' }}>
          <div>
            <div style={{ fontSize: '11px', fontWeight: 700, color: '#2563eb', textTransform: 'uppercase' }}>
              Pillar 3 · Private Track Bookmarks
            </div>
            <h1 style={{ fontSize: '24px', fontWeight: 700, margin: '4px 0 4px 0' }}>
              {auth.isAdmin && !auth.user ? 'Admin Bookmark Vault' : `${auth.displayName || auth.email}'s Bookmarks`}
            </h1>
            <p style={{ margin: 0, fontSize: '13px', color: '#475569' }}>
              Private to <strong>{auth.email}</strong>. Only you can view, add, edit, move, or delete links in this vault.
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                fontSize: '11px',
                fontWeight: 700,
                padding: '5px 10px',
                borderRadius: '999px',
                background: syncState === 'SYNCED' ? '#f0fdf4' : '#f1f5f9',
                color: syncState === 'SYNCED' ? '#15803d' : '#334155',
                border: `1px solid ${syncState === 'SYNCED' ? '#bbf7d0' : '#cbd5e1'}`,
              }}
            >
              {syncState === 'SYNCED' ? <Cloud size={12} /> : <HardDrive size={12} />}
              <span>
                {syncState === 'SYNCED'
                  ? 'Synced to cloud'
                  : syncState === 'SYNCING'
                    ? 'Syncing...'
                    : 'Saved in browser'}
              </span>
            </span>

            <button
              type="button"
              onClick={handleExportJson}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', padding: '6px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#faf8f5', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
            >
              <Download size={13} />
              <span>Export JSON</span>
            </button>

            <label
              style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', padding: '6px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#faf8f5', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
            >
              <Upload size={13} />
              <span>Import JSON</span>
              <input type="file" accept="application/json" onChange={handleImportJsonFile} style={{ display: 'none' }} />
            </label>

            <InfoButton
              title="Per-User Bookmark Isolation & Cloud Sync"
              subtitle="Security & Storage Model"
              body={
                'Every authenticated user gets their own isolated bookmark space keyed to their unique user ID (uid). Your links are never mixed with another user’s links.\n\nWhen signed in with a @gmail.com account, PrepZen stores bookmarks in Firestore at users/{uid}/bookmarks and keeps an instant local mirror in localStorage under prepzen_bookmarks_user_{uid}. If you haven’t deployed the Firestore rule yet, everything still works immediately in your browser and you can use Export/Import JSON anytime.\n\nEditing global shared content (such as default/admin Pomodoro project configuration) remains restricted to Admin.'
              }
            />
          </div>
        </div>

        {syncHint && (
          <div style={{ fontSize: '12px', color: '#475569', background: '#faf8f5', border: '1px solid #e2e8f0', borderRadius: '9px', padding: '8px 12px' }}>
            {syncHint}
          </div>
        )}

        {legacyCount > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '8px', padding: '9px 12px', borderRadius: '9px', background: '#eff6ff', border: '1px solid #bfdbfe', fontSize: '12px', color: '#1e40af' }}>
            <span>Found {legacyCount} old browser bookmark(s) saved before per-user vaults. Copy them into your account?</span>
            <button
              type="button"
              onClick={handleImportLegacy}
              style={{ padding: '5px 11px', borderRadius: '7px', border: 'none', background: '#2563eb', color: '#fff', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
            >
              Import into My Account
            </button>
          </div>
        )}

        {/* Track Pills */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
          {TRACKS.map((tr) => {
            const active = activeTrack === tr.id && !searchAllTracks;
            return (
              <div key={tr.id} style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                <button
                  onClick={() => {
                    setActiveTrack(tr.id);
                    setSearchAllTracks(false);
                    setError('');
                  }}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '8px 14px',
                    borderRadius: '10px',
                    border: active ? `1.5px solid ${tr.accent}` : '1px solid #e2e8f0',
                    backgroundColor: active ? tr.softBg : '#ffffff',
                    color: active ? tr.accent : '#334155',
                    fontWeight: 600,
                    fontSize: '13px',
                    cursor: 'pointer',
                  }}
                >
                  <Bookmark size={13} />
                  <span>{tr.label}</span>
                  <span style={{ fontSize: '11px', padding: '1px 6px', borderRadius: '999px', background: '#f1f5f9', color: '#475569' }}>
                    {countForTrack(tr.id)}
                  </span>
                </button>
                <InfoButton title={`${tr.label} Bookmarks`} subtitle="Track Guide" body={tr.fullInfo} size={12} />
              </div>
            );
          })}

          <button
            onClick={() => setSearchAllTracks((v) => !v)}
            style={{
              marginLeft: 'auto',
              padding: '7px 12px',
              borderRadius: '9px',
              border: searchAllTracks ? '1.5px solid #0f766e' : '1px solid #cbd5e1',
              background: searchAllTracks ? '#f0fdfa' : '#faf8f5',
              color: searchAllTracks ? '#0f766e' : '#334155',
              fontSize: '12px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            All Tracks ({bookmarks.length})
          </button>
        </div>
      </section>

      <div style={{ fontSize: '13px', color: '#475569' }}>{currentTrackMeta.description}</div>

      {/* Add Bookmark Form */}
      <form onSubmit={handleAddBookmark} style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '14px', padding: '16px', display: 'grid', gap: '10px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '10px' }}>
          <input
            type="text"
            placeholder={`Title (optional, e.g. ${currentTrackMeta.label} resource)`}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            style={{ padding: '10px 12px', borderRadius: '9px', border: '1px solid #cbd5e1', fontSize: '13px' }}
          />
          <input
            type="text"
            placeholder="https://example.com/article"
            value={url}
            onChange={(e) => {
              setUrl(e.target.value);
              if (error) setError('');
            }}
            style={{ padding: '10px 12px', borderRadius: '9px', border: '1px solid #cbd5e1', fontSize: '13px' }}
          />
        </div>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <input
            type="text"
            placeholder="Personal note / why you saved this (optional)"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            style={{ flex: '1 1 240px', padding: '10px 12px', borderRadius: '9px', border: '1px solid #cbd5e1', fontSize: '13px' }}
          />
          <button
            type="submit"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '10px 18px',
              borderRadius: '9px',
              border: 'none',
              background: currentTrackMeta.accent,
              color: '#fff',
              fontWeight: 600,
              fontSize: '13px',
              cursor: 'pointer',
            }}
          >
            <Plus size={16} />
            <span>Add to {currentTrackMeta.label}</span>
          </button>
        </div>
        {error && <div style={{ color: '#dc2626', fontSize: '13px', fontWeight: 500 }}>{error}</div>}
        {statusMsg && <div style={{ color: '#15803d', fontSize: '13px', fontWeight: 600 }}>{statusMsg}</div>}
      </form>

      {/* Search */}
      {bookmarks.length > 0 && (
        <div style={{ position: 'relative', maxWidth: '380px' }}>
          <Search size={15} color="#64748b" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
          <input
            type="text"
            placeholder={searchAllTracks ? 'Search all your bookmarks...' : `Search your ${currentTrackMeta.label} bookmarks...`}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ width: '100%', padding: '9px 12px 9px 36px', borderRadius: '9px', border: '1px solid #cbd5e1', background: '#fff', fontSize: '13px', boxSizing: 'border-box' }}
          />
        </div>
      )}

      {/* List */}
      {filteredBookmarks.length === 0 ? (
        <div style={{ background: '#ffffff', border: '1px dashed #cbd5e1', borderRadius: '14px', padding: '42px 20px', textAlign: 'center', color: '#64748b' }}>
          <FolderOpen size={32} style={{ marginBottom: '8px', opacity: 0.65 }} />
          <div style={{ fontWeight: 600, color: '#334155' }}>
            {search.trim()
              ? 'No matching bookmarks found.'
              : searchAllTracks
                ? 'Your personal vault is empty. Add your first link above.'
                : `No bookmarks in your ${currentTrackMeta.label} track yet.`}
          </div>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '10px' }}>
          {filteredBookmarks.map((item) => {
            const trMeta = TRACKS.find((t) => t.id === item.track) || TRACKS[0];
            const isEditing = editingId === item.id;
            return (
              <div
                key={item.id}
                style={{
                  background: '#ffffff',
                  border: isEditing ? '1.5px solid #0f766e' : '1px solid #e2e8f0',
                  borderRadius: '12px',
                  padding: '14px 16px',
                  display: 'grid',
                  gap: '10px',
                }}
              >
                {isEditing ? (
                  <div style={{ display: 'grid', gap: '8px' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '8px' }}>
                      <input
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        placeholder="Title"
                        style={{ padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                      />
                      <input
                        type="text"
                        value={editUrl}
                        onChange={(e) => setEditUrl(e.target.value)}
                        placeholder="URL"
                        style={{ padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                      />
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                      <input
                        type="text"
                        value={editNote}
                        onChange={(e) => setEditNote(e.target.value)}
                        placeholder="Note"
                        style={{ flex: '1 1 200px', padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                      />
                      <select
                        value={editTrack}
                        onChange={(e) => setEditTrack(e.target.value as TrackId)}
                        style={{ padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#fff', fontSize: '13px' }}
                      >
                        {TRACKS.map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.label}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => saveEdit(item)}
                        style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', padding: '8px 12px', borderRadius: '8px', border: 'none', background: '#0f766e', color: '#fff', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
                      >
                        <Check size={14} />
                        <span>Save</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#faf8f5', fontSize: '12px', cursor: 'pointer' }}
                      >
                        <X size={14} />
                      </button>
                    </div>
                  </div>
                ) : (
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px' }}>
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{ color: trMeta.accent, fontWeight: 600, fontSize: '15px', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '5px' }}
                        >
                          <span style={{ wordBreak: 'break-word' }}>{item.title}</span>
                          <ExternalLink size={14} />
                        </a>
                        {searchAllTracks && (
                          <span style={{ fontSize: '10px', fontWeight: 700, color: trMeta.accent, background: trMeta.softBg, padding: '2px 7px', borderRadius: '999px' }}>
                            {trMeta.label}
                          </span>
                        )}
                      </div>
                      <div style={{ fontSize: '12px', color: '#64748b', wordBreak: 'break-all', marginTop: '2px' }}>{item.url}</div>
                      {item.note && <div style={{ fontSize: '13px', color: '#334155', marginTop: '5px', lineHeight: 1.5 }}>{item.note}</div>}
                    </div>
                    <div style={{ display: 'flex', gap: '6px', flexShrink: 0 }}>
                      <button
                        type="button"
                        onClick={() => startEdit(item)}
                        title="Edit bookmark"
                        style={{ background: '#faf8f5', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '6px', cursor: 'pointer', color: '#475569' }}
                      >
                        <Edit3 size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(item.id)}
                        title="Delete bookmark"
                        style={{ background: '#faf8f5', border: '1px solid #fecaca', borderRadius: '8px', padding: '6px', cursor: 'pointer', color: '#dc2626' }}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default UserBookmarksPanel;


import React, { useState, useEffect, useMemo } from 'react';
import {
  Bookmark,
  Plus,
  Trash2,
  ExternalLink,
  Coffee,
  Search,
  FolderOpen,
  Hash,
  Users,
  CheckCircle2,
  Activity,
  Compass,
  AlertTriangle,
  Database,
  HardDrive,
  Sliders,
  Brain,
  HelpCircle,
  ArrowRight,
  Eye,
  EyeOff,
  BookOpen,
  Copy,
  Check,
  Layers,
  type LucideIcon,
} from 'lucide-react';
import { RestHub } from './RestHub';
import { PomodoroWatch } from './PomodoroWatch';
import { useAuth } from '../context/AuthContext';
import { DbArchitectureStudio } from './DbArchitectureStudio';
import { ScaleCalculatorTab } from './ScaleCalculatorTab';
import { StorageEncyclopedia } from './StorageEncyclopedia';
import { LatencyEndToEndStudio } from './LatencyEndToEndStudio';
import { BooksConceptsStudio } from './BooksConceptsStudio';
import {
  LATENCY_NUMBERS,
  WHAT_TO_USE_PLAYBOOK,
  COMMON_DESIGN_MISTAKES,
  DB_PITFALLS,
  PRODUCTION_INCIDENTS,
  LIMITS_AND_SIZES,
  DB_CHOOSER_MATRIX,
} from '../data/sdHandbook';
import {
  PAPERS_SHELF_SOURCE_URL,
  MASTER_PAPER_GEMINI_PROMPT,
  PAPERS_SHELF_ITEMS,
  INTERACTIVE_SYSTEM_GEMINI_PROMPT,
} from '../data/papersShelf';

export type TrackId = 'DSA' | 'HLD' | 'DE' | 'LLD';
type TopSection = 'BOOKMARKS' | 'SYSTEM_LAB' | 'BOOKS_PAPERS' | 'BEHAVIOURAL' | 'POMODORO' | 'REST';
type SdSubTab =
  | 'LATENCY'
  | 'DB_LAB'
  | 'SCALE_CALC'
  | 'PLAYBOOK'
  | 'DB_CHOOSER'
  | 'LIMITS'
  | 'MISTAKES'
  | 'DB_PITFALLS'
  | 'INCIDENTS'
  | 'CARDS'
  | 'QUIZ';

interface BookmarkItem {
  id: string;
  title: string;
  url: string;
  track: TrackId;
  note?: string;
  createdAt: number;
}

interface BehaviouralQuestion {
  id: string;
  competency: string;
  question: string;
  starPrompt: string;
  keySignals: string[];
}

const BOOKMARK_STORAGE_KEY = 'prepzen_bookmarks_v1';
const BEHAVIOURAL_PRACTICED_KEY = 'prepzen_behavioural_practiced_v1';
const CARD_MASTERED_KEY = 'prepzen_sd_cards_mastered_v1';

const TRACKS: { id: TrackId; label: string; description: string; accent: string; softBg: string }[] = [
  {
    id: 'DSA',
    label: 'DSA',
    description: 'Coding sheets, Striver 180 notes, Java concurrency & editorial links.',
    accent: '#2563eb',
    softBg: '#eff6ff',
  },
  {
    id: 'HLD',
    label: 'HLD',
    description: 'Distributed architecture case studies, capacity math references & diagrams.',
    accent: '#7c3aed',
    softBg: '#f5f3ff',
  },
  {
    id: 'DE',
    label: 'Data Eng',
    description: 'Kafka, Spark, Hive/Iceberg, CDC pipelines, tuning docs & benchmarks.',
    accent: '#0d9488',
    softBg: '#f0fdfa',
  },
  {
    id: 'LLD',
    label: 'LLD',
    description: 'Spring Boot design patterns, thread-safe schemas, rate limiters & ledgers.',
    accent: '#d97706',
    softBg: '#fffbeb',
  },
];

const SD_SUBTABS: { id: SdSubTab; label: string; group: string; icon: LucideIcon }[] = [
  { id: 'LATENCY', label: 'Latency & Scale Map', group: 'Numbers', icon: Activity },
  { id: 'DB_LAB', label: 'DB & Swap Lab', group: 'Architecture', icon: Database },
  { id: 'SCALE_CALC', label: 'Scale & Calc', group: 'Numbers', icon: Activity },
  { id: 'PLAYBOOK', label: 'What to Use When', group: 'Architecture', icon: Compass },
  { id: 'DB_CHOOSER', label: 'DB Chooser Matrix', group: 'Architecture', icon: Sliders },
  { id: 'LIMITS', label: 'Limits & Sizes', group: 'Numbers', icon: HardDrive },
  { id: 'MISTAKES', label: 'Design Mistakes', group: 'Failures', icon: AlertTriangle },
  { id: 'DB_PITFALLS', label: 'DB Pitfalls', group: 'Failures', icon: Database },
  { id: 'INCIDENTS', label: 'Prod Incidents', group: 'Failures', icon: AlertTriangle },
  { id: 'CARDS', label: 'Flashcards', group: 'Practice', icon: Brain },
  { id: 'QUIZ', label: 'Quick Quiz', group: 'Practice', icon: HelpCircle },
];

const BEHAVIOURAL_QUESTIONS: BehaviouralQuestion[] = [
  {
    id: 'bq-1',
    competency: 'Ownership & Incident Response',
    question: 'Tell me about a production incident or data pipeline failure you owned. How did you diagnose and prevent a repeat?',
    starPrompt:
      'Situation: p99 spike or broken ETL/Kafka lag. Task: restore SLA. Action: root-cause isolation, backfill/idempotency fix, alerting. Result: MTTR & recurrence drop.',
    keySignals: ['Blameless RCA', 'Idempotent replay/backfill', 'Guardrails & runbooks'],
  },
  {
    id: 'bq-2',
    competency: 'Technical Trade-offs',
    question: 'Describe a time you chose a simpler or pragmatic architecture over a technically "fresher" one.',
    starPrompt:
      'Frame the scale/latency constraints, cost/operational burden, why you rejected over-engineering, and how you left an upgrade path.',
    keySignals: ['Quantified constraints', 'Operational toil awareness', 'Reversible decisions'],
  },
  {
    id: 'bq-3',
    competency: 'Disagreement & Alignment',
    question: 'Tell me about a disagreement with a teammate or tech lead on API design, schema, or architecture.',
    starPrompt:
      'Show data-backed prototyping or RFC comparison, listening to constraints, and either converging or escalating cleanly with documented trade-offs.',
    keySignals: ['Steel-manning other view', 'Disagree & commit', 'Zero ego'],
  },
];

interface PrepZenV5Props {
  legacyTracker?: React.ReactNode;
}

function normalizeUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export const PrepZenV5: React.FC<PrepZenV5Props> = () => {
  const auth = useAuth();
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [adminUser, setAdminUser] = useState('');
  const [adminPass, setAdminPass] = useState('');
  const activeBookmarkStorageKey = auth.uid ? `prepzen_bookmarks_user_${auth.uid}` : BOOKMARK_STORAGE_KEY;
  const [loadedBookmarkKey, setLoadedBookmarkKey] = useState<string>('');

  // Primary 5-pillar hierarchy (reduces tab clutter)
  const [section, setSection] = useState<TopSection>('SYSTEM_LAB');
  const [bookmarkTrack, setBookmarkTrack] = useState<TrackId>('DE');
  const [booksSubView, setBooksSubView] = useState<'CHAPTERS' | 'PAPERS'>('CHAPTERS');

  // System Design Lab state
  const [sdSubTab, setSdSubTab] = useState<SdSubTab>('LATENCY');
  const [selectedLatencyIdx, setSelectedLatencyIdx] = useState<number>(4);

  // Papers Shelf state
  const [paperDomain, setPaperDomain] = useState<string>('All');
  const [selectedPaperId, setSelectedPaperId] = useState<string>('dynamo');
  const [copiedPromptId, setCopiedPromptId] = useState<string | null>(null);

  // Scale simulator
  const [dauMillions, setDauMillions] = useState<number>(25);
  const [avgPayloadKb, setAvgPayloadKb] = useState<number>(2);

  // Flashcards
  const [cardIndex, setCardIndex] = useState<number>(0);
  const [revealAnswer, setRevealAnswer] = useState<boolean>(false);
  const [masteredCards, setMasteredCards] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(CARD_MASTERED_KEY);
      return saved ? (JSON.parse(saved) as string[]) : [];
    } catch {
      return [];
    }
  });

  // Quiz
  const [quizIndex, setQuizIndex] = useState<number>(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [quizScore, setQuizScore] = useState<number>(0);

  // Bookmarks
  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>(() => {
    try {
      const saved = localStorage.getItem(BOOKMARK_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as BookmarkItem[]) : [];
    } catch {
      return [];
    }
  });
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [note, setNote] = useState('');
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');

  // Behavioural
  const [practicedIds, setPracticedIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(BEHAVIOURAL_PRACTICED_KEY);
      return saved ? (JSON.parse(saved) as string[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      const saved = localStorage.getItem(activeBookmarkStorageKey);
      setBookmarks(saved ? (JSON.parse(saved) as BookmarkItem[]) : []);
    } catch {
      setBookmarks([]);
    }
    setLoadedBookmarkKey(activeBookmarkStorageKey);
  }, [activeBookmarkStorageKey]);

  useEffect(() => {
    if (loadedBookmarkKey !== activeBookmarkStorageKey) return;
    try {
      localStorage.setItem(activeBookmarkStorageKey, JSON.stringify(bookmarks));
    } catch {}
  }, [bookmarks, activeBookmarkStorageKey, loadedBookmarkKey]);

  useEffect(() => {
    try {
      localStorage.setItem(BEHAVIOURAL_PRACTICED_KEY, JSON.stringify(practicedIds));
    } catch {}
  }, [practicedIds]);

  useEffect(() => {
    try {
      localStorage.setItem(CARD_MASTERED_KEY, JSON.stringify(masteredCards));
    } catch {}
  }, [masteredCards]);

  const currentTrackMeta = TRACKS.find((t) => t.id === bookmarkTrack) || TRACKS[0];
  const countForTrack = (track: TrackId) => bookmarks.filter((b) => b.track === track).length;

  const scaleMetrics = useMemo(() => {
    const dailyEvents = dauMillions * 1_000_000;
    const avgQps = dailyEvents / 86_400;
    const peakQps = avgQps * 3.5;
    const dailyGb = (dailyEvents * avgPayloadKb) / (1024 * 1024);
    const yearlyTb = (dailyGb * 365) / 1024;
    return { avgQps, peakQps, dailyGb, yearlyTb };
  }, [dauMillions, avgPayloadKb]);

  const handleAddBookmark = (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.isAdmin) {
      setError('Read-only mode: only the Admin user can add or modify bookmarks.');
      return;
    }
    const cleanUrl = normalizeUrl(url);
    if (!cleanUrl) {
      setError('Please enter a valid link URL.');
      return;
    }
    let hostTitle = cleanUrl;
    try {
      hostTitle = new URL(cleanUrl).hostname.replace(/^www\./, '');
    } catch {
      setError('Please enter a valid URL.');
      return;
    }
    const item: BookmarkItem = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      title: title.trim() || hostTitle,
      url: cleanUrl,
      track: bookmarkTrack,
      note: note.trim() || undefined,
      createdAt: Date.now(),
    };
    setBookmarks((prev) => [item, ...prev]);
    setTitle('');
    setUrl('');
    setNote('');
    setError('');
  };

  const quizDeck = [
    {
      q: 'What is the practical throughput ceiling of a 1 Gbps link after framing, TLS, and retry overhead?',
      options: ['~1000 MB/s', '~100–125 MB/s', '~10–12 MB/s', '~500 MB/s'],
      ans: 1,
      why: '1 Gbps is 125 MB/s theoretical; real-world framing, TCP windows, and TLS keep usable throughput around 100–125 MB/s.',
    },
    {
      q: 'Which storage architecture fits double-entry financial ledgers & strict ACID reconciliation best?',
      options: ['Cassandra', 'PostgreSQL / NewSQL (with idempotency keys)', 'Elasticsearch', 'Redis strings only'],
      ans: 1,
      why: 'Financial ledgers need atomic constraints, isolation, and deterministic reconciliation rather than eventual-only writes.',
    },
    {
      q: 'What causes LSM/RocksDB read latency to spike sharply during range scans?',
      options: ['Small file compaction', 'Tombstone storms & write amplification', 'Zero TTLs', 'Using SSDs'],
      ans: 1,
      why: 'Deletes in LSM trees write tombstones; high delete volume forces readers and compactions to wade through shadowed keys.',
    },
  ];

  const activeQuiz = quizDeck[quizIndex % quizDeck.length];
  const activeCard = LATENCY_NUMBERS[cardIndex % LATENCY_NUMBERS.length];
  const selectedLatency = LATENCY_NUMBERS[selectedLatencyIdx] || LATENCY_NUMBERS[0];

  const maxLog = Math.log10(15_000_000_000);
  const minLog = Math.log10(0.2);

  const filteredBookmarks = bookmarks.filter((item) => {
    if (item.track !== bookmarkTrack) return false;
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      item.title.toLowerCase().includes(q) ||
      item.url.toLowerCase().includes(q) ||
      (item.note || '').toLowerCase().includes(q)
    );
  });

  const sections: { id: TopSection; label: string; hint: string; icon: LucideIcon }[] = [
    { id: 'SYSTEM_LAB', label: 'System Design Lab', hint: 'Latency, DB swapper, pitfalls & incidents', icon: Hash },
    { id: 'BOOKS_PAPERS', label: 'Books & Papers', hint: 'DDIA, Database Internals & Papers Shelf', icon: BookOpen },
    { id: 'BOOKMARKS', label: 'Track Bookmarks', hint: 'DSA, HLD, Data Eng & LLD links', icon: Bookmark },
    { id: 'BEHAVIOURAL', label: 'Behavioural Bank', hint: 'STAR stories & L5 signals', icon: Users },
    { id: 'POMODORO', label: 'Pomodoro Watch', hint: 'Full-screen focus timer & projects', icon: Activity },
    { id: 'REST', label: 'Rest & Recharge', hint: 'Breathing, memory gym & recovery', icon: Coffee },
  ];

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: '#faf8f5',
        color: '#0f172a',
        fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
      }}
    >
      {/* Clean 5-Pillar Top Navigation */}
      <header
        style={{
          backgroundColor: '#ffffff',
          borderBottom: '1px solid #e2e8f0',
          position: 'sticky',
          top: 0,
          zIndex: 20,
        }}
      >
        <div
          style={{
            maxWidth: '1260px',
            margin: '0 auto',
            padding: '12px 20px',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '9px',
                backgroundColor: '#eef2ff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Layers size={18} color="#4f46e5" />
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: '16px', lineHeight: 1.1 }}>PrepZen Studio</div>
              <div style={{ fontSize: '11px', color: '#64748b' }}>Senior SWE & Data Engineering Hub</div>
            </div>
          </div>

          <nav style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
            {sections.map((sec) => {
              const Icon = sec.icon;
              const active = section === sec.id;
              return (
                <button
                  key={sec.id}
                  onClick={() => {
                    setSection(sec.id);
                    setSearch('');
                    setError('');
                  }}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '8px 13px',
                    borderRadius: '10px',
                    border: active ? '1.5px solid #0f766e' : '1px solid #e2e8f0',
                    backgroundColor: active ? '#f0fdfa' : '#ffffff',
                    color: active ? '#0f766e' : '#334155',
                    fontSize: '13px',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  <Icon size={14} />
                  <span>{sec.label}</span>
                </button>
              );
            })}
          </nav>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            {auth.isAuthenticated ? (
              <>
                <span style={{ fontSize: '12px', fontWeight: 600, color: auth.isAdmin ? '#0f766e' : '#334155', background: auth.isAdmin ? '#f0fdfa' : '#f1f5f9', padding: '5px 10px', borderRadius: '999px' }}>
                  {auth.isAdmin ? 'Admin' : auth.email}
                </span>
                <button
                  onClick={() => auth.logout()}
                  style={{ padding: '6px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#fff', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
                >
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => auth.signInWithGmail()}
                  style={{ padding: '7px 12px', borderRadius: '8px', border: 'none', background: '#2563eb', color: '#fff', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
                >
                  Sign in with Gmail
                </button>
                <button
                  onClick={() => {
                    auth.clearError();
                    setShowAdminModal(true);
                  }}
                  style={{ padding: '7px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#faf8f5', color: '#0f172a', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
                >
                  Admin Login
                </button>
              </>
            )}
          </div>
        </div>
        {auth.authError && (
          <div style={{ maxWidth: '1260px', margin: '0 auto', padding: '0 20px 10px 20px', fontSize: '12px', color: '#dc2626', fontWeight: 600 }}>
            {auth.authError}
          </div>
        )}
      </header>

      <main style={{ maxWidth: '1260px', margin: '0 auto', padding: '24px 20px' }}>
        {/* 1. SYSTEM DESIGN LAB */}
        {section === 'SYSTEM_LAB' && (
          <div style={{ display: 'grid', gap: '18px' }}>
            <section
              style={{
                backgroundColor: '#ffffff',
                border: '1px solid #e2e8f0',
                borderRadius: '16px',
                padding: '20px',
              }}
            >
              <div style={{ fontSize: '11px', fontWeight: 700, color: '#0f766e', textTransform: 'uppercase' }}>
                Pillar 1 · System Design Lab
              </div>
              <h1 style={{ fontSize: '25px', fontWeight: 700, margin: '4px 0 6px 0' }}>
                Numbers, Architecture Swapper, DB Internals & Incident Playbooks
              </h1>
              <p style={{ margin: 0, fontSize: '14px', color: '#475569', lineHeight: 1.55 }}>
                Use this lab to rehearse back-of-the-envelope math, compare storage engines under QPS/read-write load, and defend real failure modes in L5/E5 interviews.
              </p>

              <div
                style={{
                  marginTop: '14px',
                  padding: '12px 14px',
                  borderRadius: '12px',
                  backgroundColor: '#faf8f5',
                  border: '1px solid #e2e8f0',
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '10px',
                }}
              >
                <div style={{ fontSize: '12px', color: '#334155' }}>
                  <strong style={{ color: '#0f766e' }}>Gemini Interactive Builder Prompt:</strong>{' '}
                  Generate interactive flow graphs, Mermaid/SVG diagrams, and live QPS/failure simulators for any tab.
                </div>
                <button
                  onClick={() => {
                    navigator.clipboard?.writeText(INTERACTIVE_SYSTEM_GEMINI_PROMPT);
                    setCopiedPromptId('SD_LAB_INTERACTIVE');
                    setTimeout(() => setCopiedPromptId(null), 1800);
                  }}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '6px 12px',
                    borderRadius: '8px',
                    border: '1px solid #cbd5e1',
                    backgroundColor: '#ffffff',
                    fontSize: '12px',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  {copiedPromptId === 'SD_LAB_INTERACTIVE' ? <Check size={13} color="#16a34a" /> : <Copy size={13} />}
                  <span>{copiedPromptId === 'SD_LAB_INTERACTIVE' ? 'Copied' : 'Copy Interactive Prompt'}</span>
                </button>
              </div>

              {/* Grouped Sub-Tabs */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '16px' }}>
                {SD_SUBTABS.map((sub) => {
                  const Icon = sub.icon;
                  const active = sdSubTab === sub.id;
                  return (
                    <button
                      key={sub.id}
                      onClick={() => {
                        setSdSubTab(sub.id);
                        setSelectedOption(null);
                      }}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        padding: '7px 12px',
                        borderRadius: '9px',
                        border: active ? '1.5px solid #0f766e' : '1px solid #e2e8f0',
                        backgroundColor: active ? '#0f766e' : '#faf8f5',
                        color: active ? '#ffffff' : '#334155',
                        fontSize: '12px',
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      <Icon size={13} />
                      <span>{sub.label}</span>
                    </button>
                  );
                })}
              </div>
            </section>

            {sdSubTab === 'LATENCY' && <LatencyEndToEndStudio />}

            {sdSubTab === 'DB_LAB' && <DbArchitectureStudio />}

            {sdSubTab === 'SCALE_CALC' && <ScaleCalculatorTab />}

            {sdSubTab === 'PLAYBOOK' && <StorageEncyclopedia />}

            {sdSubTab === 'DB_CHOOSER' && (
              <div style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '14px', overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                  <thead>
                    <tr style={{ background: '#faf8f5', textAlign: 'left', borderBottom: '1px solid #e2e8f0' }}>
                      <th style={{ padding: '12px 14px' }}>Access Pattern</th>
                      <th style={{ padding: '12px 14px' }}>Latency</th>
                      <th style={{ padding: '12px 14px' }}>Primary Pick</th>
                      <th style={{ padding: '12px 14px' }}>Scale / Alt</th>
                      <th style={{ padding: '12px 14px' }}>Modeling Rule</th>
                    </tr>
                  </thead>
                  <tbody>
                    {DB_CHOOSER_MATRIX.map((row) => (
                      <tr key={row.accessPattern} style={{ borderBottom: '1px solid #f1f5f9' }}>
                        <td style={{ padding: '12px 14px', fontWeight: 600 }}>{row.accessPattern}</td>
                        <td style={{ padding: '12px 14px', color: '#4f46e5', fontWeight: 600 }}>{row.latencyTarget}</td>
                        <td style={{ padding: '12px 14px', color: '#0f766e', fontWeight: 600 }}>{row.primaryPick}</td>
                        <td style={{ padding: '12px 14px', color: '#475569' }}>{row.secondaryPick}</td>
                        <td style={{ padding: '12px 14px', color: '#334155' }}>{row.modelingRule}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {sdSubTab === 'LIMITS' && (
              <div style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '14px', overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                  <thead>
                    <tr style={{ background: '#faf8f5', textAlign: 'left', borderBottom: '1px solid #e2e8f0' }}>
                      <th style={{ padding: '12px 16px' }}>Entity</th>
                      <th style={{ padding: '12px 16px' }}>Rule of Thumb</th>
                      <th style={{ padding: '12px 16px' }}>Notes</th>
                    </tr>
                  </thead>
                  <tbody>
                    {LIMITS_AND_SIZES.map((row) => (
                      <tr key={row.entity} style={{ borderBottom: '1px solid #f1f5f9' }}>
                        <td style={{ padding: '12px 16px', fontWeight: 600 }}>{row.entity}</td>
                        <td style={{ padding: '12px 16px', color: '#0f766e', fontWeight: 600 }}>{row.ruleOfThumb}</td>
                        <td style={{ padding: '12px 16px', color: '#475569' }}>{row.notes}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {sdSubTab === 'MISTAKES' && (
              <div style={{ display: 'grid', gap: '12px' }}>
                {COMMON_DESIGN_MISTAKES.map((m) => (
                  <div key={m.id} style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '14px', padding: '18px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <h3 style={{ margin: 0, fontSize: '16px' }}>{m.mistake}</h3>
                      <span style={{ fontSize: '11px', fontWeight: 700, padding: '3px 9px', borderRadius: '999px', background: '#fef2f2', color: '#b91c1c' }}>
                        {m.severity}
                      </span>
                    </div>
                    <p style={{ margin: '8px 0', fontSize: '13px', color: '#0f766e' }}><strong>Fix:</strong> {m.fix}</p>
                    <p style={{ margin: 0, fontSize: '13px', color: '#475569' }}><strong>L5 probe:</strong> {m.l5Probe}</p>
                  </div>
                ))}
              </div>
            )}

            {sdSubTab === 'DB_PITFALLS' && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '14px' }}>
                {DB_PITFALLS.map((p) => (
                  <div key={p.id} style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '14px', padding: '18px' }}>
                    <div style={{ fontSize: '12px', fontWeight: 700, color: '#0d9488' }}>{p.dbFamily}</div>
                    <h3 style={{ margin: '6px 0', fontSize: '16px' }}>{p.pitfall}</h3>
                    <p style={{ margin: '0 0 8px 0', fontSize: '13px', color: '#b91c1c' }}>Symptom: {p.symptom}</p>
                    <p style={{ margin: 0, fontSize: '13px', color: '#334155' }}>Mitigation: {p.mitigation}</p>
                  </div>
                ))}
              </div>
            )}

            {sdSubTab === 'INCIDENTS' && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '14px' }}>
                {PRODUCTION_INCIDENTS.map((inc) => (
                  <div key={inc.id} style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '14px', padding: '18px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontSize: '11px', fontWeight: 700, color: '#0f766e' }}>{inc.domain}</span>
                      <span style={{ fontSize: '11px', fontWeight: 700, padding: '2px 8px', borderRadius: '999px', background: inc.severity === 'SEV-1' ? '#fef2f2' : '#fffbeb', color: inc.severity === 'SEV-1' ? '#b91c1c' : '#b45309' }}>
                        {inc.severity}
                      </span>
                    </div>
                    <h3 style={{ margin: '8px 0 6px 0', fontSize: '16px' }}>{inc.title}</h3>
                    <p style={{ margin: '0 0 6px 0', fontSize: '13px', color: '#334155' }}><strong>Symptoms:</strong> {inc.symptoms}</p>
                    <p style={{ margin: '0 0 6px 0', fontSize: '13px', color: '#334155' }}><strong>Root cause:</strong> {inc.rootCause}</p>
                    <p style={{ margin: '0 0 6px 0', fontSize: '13px', color: '#0f766e' }}><strong>Immediate fix:</strong> {inc.immediateFix}</p>
                    <p style={{ margin: '0 0 8px 0', fontSize: '13px', color: '#475569' }}><strong>Guardrail:</strong> {inc.preventiveGuardrail}</p>
                    <div style={{ fontSize: '12px', color: '#4338ca', background: '#eef2ff', padding: '8px 10px', borderRadius: '8px' }}>
                      <strong>L5 takeaway:</strong> {inc.interviewTakeaway}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {sdSubTab === 'CARDS' && (
              <div style={{ maxWidth: '660px', margin: '0 auto', background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '26px' }}>
                <div style={{ fontSize: '12px', color: '#0f766e', fontWeight: 700 }}>{activeCard.tier}</div>
                <h2 style={{ margin: '8px 0' }}>{activeCard.operation}</h2>
                {revealAnswer ? (
                  <div>
                    <div style={{ fontSize: '20px', fontWeight: 700, color: '#4f46e5', margin: '10px 0' }}>{activeCard.value}</div>
                    <p style={{ color: '#334155', lineHeight: 1.55 }}>{activeCard.deepDescription}</p>
                  </div>
                ) : (
                  <p style={{ color: '#64748b' }}>Recall the latency/scale anchor and why it matters, then reveal.</p>
                )}
                <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
                  <button onClick={() => setRevealAnswer((r) => !r)} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '9px 14px', borderRadius: '9px', border: '1px solid #cbd5e1', background: '#faf8f5', cursor: 'pointer' }}>
                    {revealAnswer ? <EyeOff size={15} /> : <Eye size={15} />}
                    <span>{revealAnswer ? 'Hide' : 'Reveal'}</span>
                  </button>
                  <button
                    onClick={() =>
                      setMasteredCards((prev) =>
                        prev.includes(activeCard.operation)
                          ? prev.filter((x) => x !== activeCard.operation)
                          : [...prev, activeCard.operation]
                      )
                    }
                    style={{ padding: '9px 14px', borderRadius: '9px', border: '1px solid #0d9488', background: masteredCards.includes(activeCard.operation) ? '#0d9488' : '#fff', color: masteredCards.includes(activeCard.operation) ? '#fff' : '#0f766e', cursor: 'pointer' }}
                  >
                    {masteredCards.includes(activeCard.operation) ? 'Mastered' : 'Mark Mastered'}
                  </button>
                  <button
                    onClick={() => {
                      setRevealAnswer(false);
                      setCardIndex((i) => (i + 1) % LATENCY_NUMBERS.length);
                    }}
                    style={{ marginLeft: 'auto', display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '9px 14px', borderRadius: '9px', border: 'none', background: '#4f46e5', color: '#fff', cursor: 'pointer' }}
                  >
                    <span>Next</span>
                    <ArrowRight size={15} />
                  </button>
                </div>
              </div>
            )}

            {sdSubTab === 'QUIZ' && (
              <div style={{ maxWidth: '700px', margin: '0 auto', background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '26px' }}>
                <div style={{ fontSize: '12px', color: '#64748b', marginBottom: '8px' }}>Score: {quizScore}</div>
                <h2 style={{ margin: '0 0 16px 0', fontSize: '19px' }}>{activeQuiz.q}</h2>
                <div style={{ display: 'grid', gap: '10px' }}>
                  {activeQuiz.options.map((opt, idx) => (
                    <button
                      key={opt}
                      onClick={() => {
                        if (selectedOption !== null) return;
                        setSelectedOption(idx);
                        if (idx === activeQuiz.ans) setQuizScore((s) => s + 1);
                      }}
                      style={{
                        padding: '12px 14px',
                        borderRadius: '10px',
                        border: selectedOption === idx ? (idx === activeQuiz.ans ? '1.5px solid #16a34a' : '1.5px solid #dc2626') : '1px solid #e2e8f0',
                        background: '#faf8f5',
                        textAlign: 'left',
                        cursor: 'pointer',
                      }}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
                {selectedOption !== null && (
                  <div style={{ marginTop: '14px', fontSize: '13px', color: '#334155', lineHeight: 1.55 }}>
                    {activeQuiz.why}
                    <div style={{ marginTop: '10px' }}>
                      <button
                        onClick={() => {
                          setSelectedOption(null);
                          setQuizIndex((i) => (i + 1) % quizDeck.length);
                        }}
                        style={{ padding: '8px 14px', borderRadius: '8px', border: 'none', background: '#0f766e', color: '#fff', cursor: 'pointer' }}
                      >
                        Next Question
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* 2. BOOKS & PAPERS */}
        {section === 'BOOKS_PAPERS' && (
          <div style={{ display: 'grid', gap: '18px' }}>
            <section
              style={{
                backgroundColor: '#ffffff',
                border: '1px solid #e2e8f0',
                borderRadius: '16px',
                padding: '20px',
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '12px',
              }}
            >
              <div>
                <div style={{ fontSize: '11px', fontWeight: 700, color: '#4f46e5', textTransform: 'uppercase' }}>
                  Pillar 2 · Books & Research Papers
                </div>
                <h1 style={{ fontSize: '24px', fontWeight: 700, margin: '4px 0 4px 0' }}>
                  Chapter Concepts, Mind Maps & Papers Shelf
                </h1>
                <p style={{ margin: 0, fontSize: '13px', color: '#475569' }}>
                  Switch between guided chapter concepts (DDIA & Database Internals) and primary research papers with copyable Gemini study prompts.
                </p>
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  onClick={() => setBooksSubView('CHAPTERS')}
                  style={{
                    padding: '8px 14px',
                    borderRadius: '9px',
                    border: booksSubView === 'CHAPTERS' ? '1.5px solid #4f46e5' : '1px solid #e2e8f0',
                    backgroundColor: booksSubView === 'CHAPTERS' ? '#eef2ff' : '#ffffff',
                    color: booksSubView === 'CHAPTERS' ? '#4338ca' : '#334155',
                    fontWeight: 600,
                    fontSize: '13px',
                    cursor: 'pointer',
                  }}
                >
                  Book Chapters
                </button>
                <button
                  onClick={() => setBooksSubView('PAPERS')}
                  style={{
                    padding: '8px 14px',
                    borderRadius: '9px',
                    border: booksSubView === 'PAPERS' ? '1.5px solid #0f766e' : '1px solid #e2e8f0',
                    backgroundColor: booksSubView === 'PAPERS' ? '#f0fdfa' : '#ffffff',
                    color: booksSubView === 'PAPERS' ? '#0f766e' : '#334155',
                    fontWeight: 600,
                    fontSize: '13px',
                    cursor: 'pointer',
                  }}
                >
                  Papers Shelf
                </button>
              </div>
            </section>

            {booksSubView === 'CHAPTERS' ? (
              <BooksConceptsStudio />
            ) : (
              <div style={{ display: 'grid', gap: '16px' }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '10px' }}>
                  <p style={{ margin: 0, color: '#475569', fontSize: '13px' }}>
                    Synced with{' '}
                    <a href={PAPERS_SHELF_SOURCE_URL} target="_blank" rel="noopener noreferrer" style={{ color: '#0f766e', fontWeight: 600 }}>
                      arpitbhayani.me/papershelf
                    </a>
                    .
                  </p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                    {['All', 'Storage & Consensus', 'Streaming & Logs', 'Distributed Systems', 'Data & Query Engines'].map((dom) => (
                      <button
                        key={dom}
                        onClick={() => setPaperDomain(dom)}
                        style={{
                          padding: '6px 12px',
                          borderRadius: '999px',
                          border: paperDomain === dom ? '1.5px solid #0f766e' : '1px solid #e2e8f0',
                          backgroundColor: paperDomain === dom ? '#f0fdfa' : '#ffffff',
                          color: paperDomain === dom ? '#0f766e' : '#334155',
                          fontSize: '12px',
                          fontWeight: 600,
                          cursor: 'pointer',
                        }}
                      >
                        {dom}
                      </button>
                    ))}
                  </div>
                </div>

                <section style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '18px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                    <div style={{ fontWeight: 700, fontSize: '15px' }}>Universal Gemini Paper Prompt</div>
                    <button
                      onClick={() => {
                        navigator.clipboard?.writeText(MASTER_PAPER_GEMINI_PROMPT);
                        setCopiedPromptId('MASTER');
                        setTimeout(() => setCopiedPromptId(null), 1800);
                      }}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        padding: '6px 12px',
                        borderRadius: '8px',
                        border: '1px solid #cbd5e1',
                        backgroundColor: '#faf8f5',
                        fontSize: '12px',
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      {copiedPromptId === 'MASTER' ? <Check size={14} color="#16a34a" /> : <Copy size={14} />}
                      <span>{copiedPromptId === 'MASTER' ? 'Copied' : 'Copy Template'}</span>
                    </button>
                  </div>
                  <pre style={{ margin: 0, whiteSpace: 'pre-wrap', fontSize: '12px', color: '#334155', background: '#faf8f5', padding: '12px', borderRadius: '10px' }}>
                    {MASTER_PAPER_GEMINI_PROMPT}
                  </pre>
                </section>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '14px' }}>
                  {PAPERS_SHELF_ITEMS.filter((p) => paperDomain === 'All' || p.domain === paperDomain).map((paper) => {
                    const isSelected = paper.id === selectedPaperId;
                    return (
                      <div
                        key={paper.id}
                        onClick={() => setSelectedPaperId(paper.id)}
                        style={{
                          backgroundColor: '#ffffff',
                          border: isSelected ? '1.5px solid #0f766e' : '1px solid #e2e8f0',
                          borderRadius: '14px',
                          padding: '18px',
                          cursor: 'pointer',
                          display: 'grid',
                          gap: '8px',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px' }}>
                          <span style={{ fontWeight: 700, color: '#0f766e' }}>{paper.domain}</span>
                          <span style={{ color: '#64748b' }}>{paper.org} · {paper.year}</span>
                        </div>
                        <a
                          href={paper.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          style={{ color: '#1d4ed8', fontWeight: 700, fontSize: '15px', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '5px' }}
                        >
                          <span>{paper.title}</span>
                          <ExternalLink size={14} />
                        </a>
                        <div style={{ fontSize: '12px', color: '#475569' }}><strong>Before:</strong> {paper.beforeState}</div>
                        <div style={{ fontSize: '12px', color: '#0f172a' }}><strong>Solved:</strong> {paper.problemSolved}</div>
                        <div style={{ fontSize: '12px', color: '#b45309' }}><strong>Trade-offs:</strong> {paper.tradeoffs}</div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            navigator.clipboard?.writeText(paper.interactivePrompt);
                            setCopiedPromptId(paper.id);
                            setTimeout(() => setCopiedPromptId(null), 1800);
                          }}
                          style={{
                            marginTop: '4px',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '6px',
                            padding: '8px 12px',
                            borderRadius: '9px',
                            border: '1px solid #cbd5e1',
                            backgroundColor: copiedPromptId === paper.id ? '#f0fdf4' : '#faf8f5',
                            color: copiedPromptId === paper.id ? '#15803d' : '#0f172a',
                            fontSize: '12px',
                            fontWeight: 600,
                            cursor: 'pointer',
                          }}
                        >
                          {copiedPromptId === paper.id ? <Check size={14} /> : <Copy size={14} />}
                          <span>{copiedPromptId === paper.id ? 'Copied Interactive Prompt' : 'Copy Interactive Gemini Prompt'}</span>
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* 3. TRACK BOOKMARKS */}
        {section === 'BOOKMARKS' && (
          <div style={{ display: 'grid', gap: '18px' }}>
            <section style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '20px' }}>
              <div style={{ fontSize: '11px', fontWeight: 700, color: '#2563eb', textTransform: 'uppercase' }}>
                Pillar 3 · Track Bookmarks
              </div>
              <h1 style={{ fontSize: '24px', fontWeight: 700, margin: '4px 0 6px 0' }}>
                Personal Resource Links by Track
              </h1>
              <p style={{ margin: '0 0 14px 0', fontSize: '13px', color: '#475569' }}>
                Keep your own curated links separate from theory hubs. Saved in browser localStorage.
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {TRACKS.map((tr) => {
                  const active = bookmarkTrack === tr.id;
                  return (
                    <button
                      key={tr.id}
                      onClick={() => {
                        setBookmarkTrack(tr.id);
                        setSearch('');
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
                      <span>{tr.label}</span>
                      <span style={{ fontSize: '11px', padding: '1px 6px', borderRadius: '999px', background: '#f1f5f9', color: '#475569' }}>
                        {countForTrack(tr.id)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            <div style={{ fontSize: '13px', color: '#475569' }}>{currentTrackMeta.description}</div>

            <form onSubmit={handleAddBookmark} style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '14px', padding: '16px', display: 'grid', gap: '10px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '10px' }}>
                <input type="text" placeholder="Title (optional)" value={title} onChange={(e) => setTitle(e.target.value)} style={{ padding: '10px 12px', borderRadius: '9px', border: '1px solid #cbd5e1' }} />
                <input type="text" placeholder="https://example.com" value={url} onChange={(e) => { setUrl(e.target.value); if (error) setError(''); }} style={{ padding: '10px 12px', borderRadius: '9px', border: '1px solid #cbd5e1' }} />
              </div>
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                <input type="text" placeholder="Short note (optional)" value={note} onChange={(e) => setNote(e.target.value)} style={{ flex: '1 1 220px', padding: '10px 12px', borderRadius: '9px', border: '1px solid #cbd5e1' }} />
                <button type="submit" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '10px 18px', borderRadius: '9px', border: 'none', background: currentTrackMeta.accent, color: '#fff', fontWeight: 600, cursor: 'pointer' }}>
                  <Plus size={16} />
                  <span>Add Bookmark</span>
                </button>
              </div>
              {error && <div style={{ color: '#dc2626', fontSize: '13px' }}>{error}</div>}
            </form>

            {countForTrack(bookmarkTrack) > 0 && (
              <div style={{ position: 'relative', maxWidth: '360px' }}>
                <Search size={15} color="#64748b" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
                <input type="text" placeholder="Search bookmarks..." value={search} onChange={(e) => setSearch(e.target.value)} style={{ width: '100%', padding: '9px 12px 9px 36px', borderRadius: '9px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }} />
              </div>
            )}

            {filteredBookmarks.length === 0 ? (
              <div style={{ background: '#ffffff', border: '1px dashed #cbd5e1', borderRadius: '14px', padding: '42px', textAlign: 'center', color: '#64748b' }}>
                <FolderOpen size={32} style={{ marginBottom: '8px', opacity: 0.65 }} />
                <div>No bookmarks in {currentTrackMeta.label} yet.</div>
              </div>
            ) : (
              <div style={{ display: 'grid', gap: '10px' }}>
                {filteredBookmarks.map((item) => (
                  <div key={item.id} style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '14px 16px', display: 'flex', justifyContent: 'space-between', gap: '12px' }}>
                    <div>
                      <a href={item.url} target="_blank" rel="noopener noreferrer" style={{ color: currentTrackMeta.accent, fontWeight: 600, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                        <span>{item.title}</span>
                        <ExternalLink size={14} />
                      </a>
                      <div style={{ fontSize: '12px', color: '#64748b' }}>{item.url}</div>
                      {item.note && <div style={{ fontSize: '13px', color: '#334155', marginTop: '4px' }}>{item.note}</div>}
                    </div>
                    <button onClick={() => setBookmarks((prev) => prev.filter((b) => b.id !== item.id))} style={{ background: '#faf8f5', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '6px', cursor: 'pointer' }}>
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* 4. BEHAVIOURAL BANK */}
        {section === 'BEHAVIOURAL' && (
          <div style={{ display: 'grid', gap: '14px' }}>
            <section style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '20px' }}>
              <div style={{ fontSize: '11px', fontWeight: 700, color: '#4f46e5', textTransform: 'uppercase' }}>
                Pillar 4 · Behavioural Bank
              </div>
              <h1 style={{ fontSize: '24px', fontWeight: 700, margin: '4px 0 6px 0' }}>
                STAR Prompts & Senior Ownership Signals
              </h1>
              <p style={{ margin: 0, fontSize: '13px', color: '#475569' }}>
                Focus on quantified trade-offs, blameless incident recovery, and concrete personal actions.
              </p>
            </section>

            {BEHAVIOURAL_QUESTIONS.map((item) => {
              const done = practicedIds.includes(item.id);
              return (
                <div key={item.id} style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '14px', padding: '18px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px' }}>
                    <div>
                      <span style={{ fontSize: '11px', fontWeight: 700, color: '#4f46e5' }}>{item.competency}</span>
                      <h3 style={{ margin: '6px 0' }}>{item.question}</h3>
                    </div>
                    <button
                      onClick={() =>
                        setPracticedIds((prev) =>
                          prev.includes(item.id) ? prev.filter((x) => x !== item.id) : [...prev, item.id]
                        )
                      }
                      style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', padding: '6px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', background: done ? '#f0fdf4' : '#faf8f5', cursor: 'pointer' }}
                    >
                      <CheckCircle2 size={14} />
                      <span>{done ? 'Practiced' : 'Mark done'}</span>
                    </button>
                  </div>
                  <p style={{ margin: '6px 0 10px 0', fontSize: '13px', color: '#475569', lineHeight: 1.55 }}>
                    <strong>STAR:</strong> {item.starPrompt}
                  </p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                    {item.keySignals.map((sig) => (
                      <span key={sig} style={{ fontSize: '11px', background: '#f1f5f9', color: '#334155', padding: '3px 8px', borderRadius: '6px' }}>
                        {sig}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}

                {/* POMODORO WATCH */}
        {section === 'POMODORO' && (
          <PomodoroWatch userKey={auth.uid || 'guest'} canEdit={auth.isAdmin} />
        )}

        {showAdminModal && (
          <div
            onClick={() => setShowAdminModal(false)}
            style={{ position: 'fixed', inset: 0, background: 'rgba(15, 23, 42, 0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999, padding: '20px' }}
          >
            <form
              onClick={(e) => e.stopPropagation()}
              onSubmit={(e) => {
                e.preventDefault();
                if (auth.signInAsAdmin(adminUser, adminPass)) {
                  setShowAdminModal(false);
                  setAdminUser('');
                  setAdminPass('');
                }
              }}
              style={{ background: '#ffffff', borderRadius: '16px', padding: '24px', width: '100%', maxWidth: '380px', display: 'grid', gap: '12px' }}
            >
              <h3 style={{ margin: 0, fontSize: '18px' }}>Admin Login (Edit Access)</h3>
              <p style={{ margin: 0, fontSize: '12px', color: '#475569' }}>
                Only the Admin account can add/delete bookmarks or edit Pomodoro projects.
              </p>
              <input
                type="text"
                placeholder="Admin username"
                value={adminUser}
                onChange={(e) => setAdminUser(e.target.value)}
                style={{ padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
              />
              <input
                type="password"
                placeholder="Admin password"
                value={adminPass}
                onChange={(e) => setAdminPass(e.target.value)}
                style={{ padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
              />
              {auth.authError && <div style={{ fontSize: '12px', color: '#dc2626' }}>{auth.authError}</div>}
              <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => setShowAdminModal(false)} style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#fff', cursor: 'pointer' }}>
                  Cancel
                </button>
                <button type="submit" style={{ padding: '8px 16px', borderRadius: '8px', border: 'none', background: '#0f766e', color: '#fff', fontWeight: 600, cursor: 'pointer' }}>
                  Sign In as Admin
                </button>
              </div>
            </form>
          </div>
        )}

        {/* 5. REST & RECHARGE */}
        {section === 'REST' && (
          <div style={{ display: 'grid', gap: '14px' }}>
            <section style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '20px' }}>
              <div style={{ fontSize: '11px', fontWeight: 700, color: '#be123c', textTransform: 'uppercase' }}>
                Pillar 5 · Rest & Recharge
              </div>
              <h1 style={{ fontSize: '24px', fontWeight: 700, margin: '4px 0 4px 0' }}>
                Reset Between Deep-Dive Blocks
              </h1>
              <p style={{ margin: 0, fontSize: '13px', color: '#475569' }}>
                Short breathing, memory, and recovery exercises so you stay sharp across multi-hour interview prep.
              </p>
            </section>
            <RestHub />
          </div>
        )}
      </main>
    </div>
  );
};

export default PrepZenV5;

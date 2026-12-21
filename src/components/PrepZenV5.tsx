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
  type LucideIcon,
} from 'lucide-react';
import { RestHub } from './RestHub';
import { BooksConceptsStudio } from './BooksConceptsStudio';
import { DbArchitectureStudio } from './DbArchitectureStudio';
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
} from '../data/papersShelf';

export type TrackId = 'DSA' | 'HLD' | 'DE' | 'LLD';
type TabId = TrackId | 'NUMBERS' | 'BEHAVIOURAL' | 'PAPERS' | 'BOOKS' | 'REST';
type SdSubTab =
  | 'LATENCY'
  | 'PLAYBOOK'
  | 'MISTAKES'
  | 'DB_PITFALLS'
  | 'LIMITS'
  | 'DB_CHOOSER'
  | 'DB_LAB'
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

const TRACKS: { id: TrackId; label: string; accent: string; softBg: string }[] = [
  { id: 'DSA', label: 'DSA', accent: '#2563eb', softBg: '#eff6ff' },
  { id: 'HLD', label: 'HLD', accent: '#7c3aed', softBg: '#f5f3ff' },
  { id: 'DE', label: 'Data Eng', accent: '#0d9488', softBg: '#f0fdfa' },
  { id: 'LLD', label: 'LLD', accent: '#d97706', softBg: '#fffbeb' },
];

const SD_SUBTABS: { id: SdSubTab; label: string; icon: LucideIcon }[] = [
  { id: 'LATENCY', label: 'Latency & Map', icon: Activity },
  { id: 'PLAYBOOK', label: 'What to Use When', icon: Compass },
  { id: 'MISTAKES', label: 'Common Mistakes', icon: AlertTriangle },
  { id: 'DB_PITFALLS', label: 'DB Pitfalls', icon: Database },
  { id: 'LIMITS', label: 'Limits & Sizes', icon: HardDrive },
  { id: 'DB_CHOOSER', label: 'DB Chooser', icon: Sliders },
  { id: 'DB_LAB', label: 'DB & Swap Lab', icon: Database },
  { id: 'INCIDENTS', label: 'Prod Incidents', icon: AlertTriangle },
  { id: 'CARDS', label: 'Flashcards', icon: Brain },
  { id: 'QUIZ', label: 'Quiz', icon: HelpCircle },
];

const BEHAVIOURAL_QUESTIONS: BehaviouralQuestion[] = [
  {
    id: 'bq-1',
    competency: 'Ownership & Incident Response',
    question: 'Tell me about a production incident or data pipeline failure you owned. How did you diagnose and prevent a repeat?',
    starPrompt: 'Situation: p99 spike or broken ETL/Kafka lag. Task: restore SLA. Action: root-cause isolation, backfill/idempotency fix, alerting. Result: MTTR & recurrence drop.',
    keySignals: ['Blameless RCA', 'Idempotent replay/backfill', 'Guardrails & runbooks'],
  },
  {
    id: 'bq-2',
    competency: 'Technical Trade-offs',
    question: 'Describe a time you chose a simpler or pragmatic architecture over a technically "fresher" one.',
    starPrompt: 'Frame the scale/latency constraints, cost/operational burden, why you rejected over-engineering, and how you left an upgrade path.',
    keySignals: ['Quantified constraints', 'Operational toil awareness', 'Reversible decisions'],
  },
  {
    id: 'bq-3',
    competency: 'Disagreement & Alignment',
    question: 'Tell me about a disagreement with a teammate or tech lead on API design, schema, or architecture.',
    starPrompt: 'Show data-backed prototyping or RFC comparison, listening to constraints, and either converging or escalating cleanly with documented trade-offs.',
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
  const [activeTab, setActiveTab] = useState<TabId>('PAPERS');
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
      localStorage.setItem(BOOKMARK_STORAGE_KEY, JSON.stringify(bookmarks));
    } catch {}
  }, [bookmarks]);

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

  const isTrackTab = (tab: TabId): tab is TrackId =>
    tab === 'DSA' || tab === 'HLD' || tab === 'DE' || tab === 'LLD';

  const currentTrackMeta = TRACKS.find((t) => t.id === activeTab);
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
    if (!isTrackTab(activeTab)) return;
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
      track: activeTab,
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
      q: 'What is the practical throughput ceiling of a 1 Gbps link after overhead?',
      options: ['~1000 MB/s', '~100–125 MB/s', '~10–12 MB/s', '~500 MB/s'],
      ans: 1,
      why: '1 Gbps = 125 MB/s theoretical; real-world framing/TLS sits around 100–125 MB/s.',
    },
    {
      q: 'Which DB family fits double-entry financial ledgers & ACID reconciliation best?',
      options: ['Cassandra', 'PostgreSQL / NewSQL', 'Elasticsearch', 'Redis strings only'],
      ans: 1,
      why: 'Strong ACID guarantees, serializable isolation, and constraints matter most for ledgers.',
    },
    {
      q: 'What causes RocksDB/LSM read latency to spike during range scans?',
      options: ['Small file compaction', 'Tombstone storms & write amplification', 'Zero TTLs', 'Using SSDs'],
      ans: 1,
      why: 'Many tombstones force scanners over deleted entries; compaction stalls also hurt tail latency.',
    },
  ];

  const activeQuiz = quizDeck[quizIndex % quizDeck.length];
  const activeCard = LATENCY_NUMBERS[cardIndex % LATENCY_NUMBERS.length];
  const selectedLatency = LATENCY_NUMBERS[selectedLatencyIdx] || LATENCY_NUMBERS[0];

  const maxLog = Math.log10(15_000_000_000);
  const minLog = Math.log10(0.2);

  const filteredBookmarks = bookmarks.filter((item) => {
    if (!isTrackTab(activeTab) || item.track !== activeTab) return false;
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      item.title.toLowerCase().includes(q) ||
      item.url.toLowerCase().includes(q) ||
      (item.note || '').toLowerCase().includes(q)
    );
  });

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: '#faf8f5',
        color: '#0f172a',
        fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
      }}
    >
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
            maxWidth: '1240px',
            margin: '0 auto',
            padding: '13px 20px',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Bookmark size={20} color="#4f46e5" />
            <span style={{ fontWeight: 700, fontSize: '17px' }}>PrepZen Studio</span>
          </div>

          <nav style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
            {TRACKS.map((track) => {
              const isActive = activeTab === track.id;
              return (
                <button
                  key={track.id}
                  onClick={() => {
                    setActiveTab(track.id);
                    setSearch('');
                    setError('');
                  }}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '7px 11px',
                    borderRadius: '9px',
                    border: isActive ? `1.5px solid ${track.accent}` : '1px solid #e2e8f0',
                    backgroundColor: isActive ? track.softBg : '#ffffff',
                    color: isActive ? track.accent : '#334155',
                    fontSize: '13px',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  <span>{track.label}</span>
                  <span
                    style={{
                      fontSize: '11px',
                      padding: '1px 6px',
                      borderRadius: '999px',
                      backgroundColor: '#f1f5f9',
                      color: '#475569',
                    }}
                  >
                    {countForTrack(track.id)}
                  </span>
                </button>
              );
            })}

            <button
              onClick={() => setActiveTab('NUMBERS')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '7px 12px',
                borderRadius: '9px',
                border: activeTab === 'NUMBERS' ? '1.5px solid #0d9488' : '1px solid #e2e8f0',
                backgroundColor: activeTab === 'NUMBERS' ? '#f0fdfa' : '#ffffff',
                color: activeTab === 'NUMBERS' ? '#0f766e' : '#334155',
                fontSize: '13px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              <Hash size={14} />
              <span>SD Handbook</span>
            </button>

            <button
              onClick={() => setActiveTab('BEHAVIOURAL')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '7px 12px',
                borderRadius: '9px',
                border: activeTab === 'BEHAVIOURAL' ? '1.5px solid #4f46e5' : '1px solid #e2e8f0',
                backgroundColor: activeTab === 'BEHAVIOURAL' ? '#eef2ff' : '#ffffff',
                color: activeTab === 'BEHAVIOURAL' ? '#4338ca' : '#334155',
                fontSize: '13px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              <Users size={14} />
              <span>Behavioural</span>
            </button>

            <button
              onClick={() => setActiveTab('PAPERS')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '7px 12px',
                borderRadius: '9px',
                border: activeTab === 'PAPERS' ? '1.5px solid #d97706' : '1px solid #e2e8f0',
                backgroundColor: activeTab === 'PAPERS' ? '#fffbeb' : '#ffffff',
                color: activeTab === 'PAPERS' ? '#b45309' : '#334155',
                fontSize: '13px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              <BookOpen size={14} />
              <span>Papers Shelf</span>
            </button>

            <button
              onClick={() => setActiveTab('BOOKS')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '7px 12px',
                borderRadius: '9px',
                border: activeTab === 'BOOKS' ? '1.5px solid #4f46e5' : '1px solid #e2e8f0',
                backgroundColor: activeTab === 'BOOKS' ? '#eef2ff' : '#ffffff',
                color: activeTab === 'BOOKS' ? '#4338ca' : '#334155',
                fontSize: '13px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              <BookOpen size={14} />
              <span>Books</span>
            </button>

            <button
              onClick={() => setActiveTab('REST')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '7px 12px',
                borderRadius: '9px',
                border: activeTab === 'REST' ? '1.5px solid #e11d48' : '1px solid #e2e8f0',
                backgroundColor: activeTab === 'REST' ? '#fff1f2' : '#ffffff',
                color: activeTab === 'REST' ? '#be123c' : '#334155',
                fontSize: '13px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              <Coffee size={14} />
              <span>Rest</span>
            </button>
          </nav>
        </div>
      </header>

      <main style={{ maxWidth: '1240px', margin: '0 auto', padding: '24px 20px' }}>
        {activeTab === 'REST' && <RestHub />}
        {activeTab === 'BOOKS' && <BooksConceptsStudio />}

        {activeTab === 'PAPERS' && (
          <div style={{ display: 'grid', gap: '18px' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
              <div>
                <h1 style={{ fontSize: '26px', fontWeight: 700, margin: '0 0 4px 0' }}>Papers Shelf</h1>
                <p style={{ margin: 0, color: '#475569', fontSize: '14px' }}>
                  Curated systems & data papers synced with{' '}
                  <a href={PAPERS_SHELF_SOURCE_URL} target="_blank" rel="noopener noreferrer" style={{ color: '#0f766e', fontWeight: 600 }}>
                    arpitbhayani.me/papershelf
                  </a>
                  , plus copyable Gemini deep-dive prompts.
                </p>
              </div>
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
                <div style={{ fontWeight: 700, fontSize: '15px', color: '#0f172a' }}>
                  Universal Gemini Paper Prompt (Before, Solved, Numbers & Interactive Q&A)
                </div>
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
              <pre style={{ margin: 0, whiteSpace: 'pre-wrap', fontSize: '12px', color: '#334155', background: '#faf8f5', padding: '12px', borderRadius: '10px', border: '1px solid #f1f5f9' }}>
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
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontSize: '11px', fontWeight: 700, color: '#0f766e' }}>{paper.domain}</span>
                      <span style={{ fontSize: '11px', color: '#64748b' }}>{paper.org} · {paper.year}</span>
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
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
                      {paper.keyNumbers.map((num) => (
                        <span key={num} style={{ fontSize: '11px', background: '#f1f5f9', color: '#334155', padding: '2px 8px', borderRadius: '6px' }}>
                          {num}
                        </span>
                      ))}
                    </div>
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

        {activeTab === 'NUMBERS' && (
          <div>
            <div style={{ marginBottom: '16px' }}>
              <h1 style={{ fontSize: '26px', fontWeight: 700, margin: '0 0 4px 0' }}>
                System Design & DB Handbook
              </h1>
              <p style={{ margin: 0, color: '#475569', fontSize: '14px' }}>
                Dedicated sub-tabs for latency numbers, architecture playbooks, common mistakes, DB pitfalls, limits, DB selection, and production incidents.
              </p>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '22px' }}>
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
                      padding: '8px 13px',
                      borderRadius: '10px',
                      border: active ? '1.5px solid #0f766e' : '1px solid #e2e8f0',
                      backgroundColor: active ? '#0f766e' : '#ffffff',
                      color: active ? '#ffffff' : '#334155',
                      fontSize: '13px',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    <Icon size={14} />
                    <span>{sub.label}</span>
                  </button>
                );
              })}
            </div>

            {sdSubTab === 'LATENCY' && (
              <div style={{ display: 'grid', gap: '18px' }}>
                <section style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '20px' }}>
                  <div style={{ fontWeight: 700, marginBottom: '12px' }}>Log-Scale Memory & Latency Map</div>
                  <div style={{ display: 'grid', gap: '7px' }}>
                    {LATENCY_NUMBERS.map((item, idx) => {
                      const pct = Math.max(
                        6,
                        Math.min(100, ((Math.log10(item.nsEquivalent) - minLog) / (maxLog - minLog)) * 100)
                      );
                      const isSel = idx === selectedLatencyIdx;
                      return (
                        <button
                          key={item.operation}
                          onClick={() => setSelectedLatencyIdx(idx)}
                          style={{
                            display: 'grid',
                            gridTemplateColumns: 'minmax(180px, 260px) 1fr 130px',
                            alignItems: 'center',
                            gap: '12px',
                            padding: '8px 12px',
                            borderRadius: '10px',
                            border: isSel ? '1.5px solid #0d9488' : '1px solid #f1f5f9',
                            backgroundColor: isSel ? '#f0fdfa' : '#faf8f5',
                            textAlign: 'left',
                            cursor: 'pointer',
                          }}
                        >
                          <span style={{ fontSize: '13px', fontWeight: 600 }}>{item.operation}</span>
                          <div style={{ height: '9px', borderRadius: '999px', backgroundColor: '#e2e8f0', overflow: 'hidden' }}>
                            <div
                              style={{
                                width: `${pct}%`,
                                height: '100%',
                                background: isSel ? 'linear-gradient(90deg, #0d9488, #4f46e5)' : '#94a3b8',
                              }}
                            />
                          </div>
                          <span style={{ fontSize: '12px', fontWeight: 700, color: '#0f766e', textAlign: 'right' }}>
                            {item.value}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </section>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '16px' }}>
                  <section style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '20px' }}>
                    <div style={{ fontSize: '12px', fontWeight: 700, color: '#4f46e5' }}>{selectedLatency.tier}</div>
                    <h2 style={{ margin: '6px 0' }}>{selectedLatency.operation}</h2>
                    <div style={{ fontSize: '18px', fontWeight: 700, color: '#0f766e', marginBottom: '8px' }}>
                      {selectedLatency.value}
                    </div>
                    <p style={{ margin: '0 0 8px 0', color: '#0f172a', fontWeight: 600, fontSize: '14px' }}>{selectedLatency.impact}</p>
                    <p style={{ margin: '0 0 12px 0', color: '#334155', fontSize: '13px', lineHeight: 1.55 }}>{selectedLatency.deepDescription}</p>
                    <div style={{ fontSize: '12px', fontWeight: 700, color: '#0f766e', marginBottom: '6px' }}>Senior / L5 Pointers</div>
                    <ul style={{ margin: '0 0 12px 0', paddingLeft: '18px', fontSize: '13px', color: '#334155', display: 'grid', gap: '4px' }}>
                      {selectedLatency.pointers.map((pt) => (
                        <li key={pt}>{pt}</li>
                      ))}
                    </ul>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                      {selectedLatency.refs.map((ref) => (
                        <a
                          key={ref.url}
                          href={ref.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{
                            fontSize: '12px',
                            fontWeight: 600,
                            color: '#1d4ed8',
                            backgroundColor: '#eff6ff',
                            padding: '5px 10px',
                            borderRadius: '8px',
                            textDecoration: 'none',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                          }}
                        >
                          <span>{ref.kind}: {ref.label}</span>
                          <ExternalLink size={12} />
                        </a>
                      ))}
                    </div>
                  </section>

                  <section style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '20px' }}>
                    <h2 style={{ margin: '0 0 12px 0', fontSize: '18px' }}>Scale Calculator</h2>
                    <label style={{ display: 'block', fontSize: '13px', marginBottom: '10px' }}>
                      DAU: <strong>{dauMillions}M</strong>
                      <input type="range" min={1} max={250} value={dauMillions} onChange={(e) => setDauMillions(Number(e.target.value))} style={{ width: '100%' }} />
                    </label>
                    <label style={{ display: 'block', fontSize: '13px', marginBottom: '12px' }}>
                      Payload: <strong>{avgPayloadKb} KB</strong>
                      <input type="range" min={1} max={50} value={avgPayloadKb} onChange={(e) => setAvgPayloadKb(Number(e.target.value))} style={{ width: '100%' }} />
                    </label>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '13px' }}>
                      <div style={{ background: '#faf8f5', padding: '10px', borderRadius: '8px' }}>Avg QPS: <strong>{Math.round(scaleMetrics.avgQps).toLocaleString()}</strong></div>
                      <div style={{ background: '#faf8f5', padding: '10px', borderRadius: '8px' }}>Peak QPS: <strong>{Math.round(scaleMetrics.peakQps).toLocaleString()}</strong></div>
                      <div style={{ background: '#faf8f5', padding: '10px', borderRadius: '8px' }}>Daily: <strong>{scaleMetrics.dailyGb.toFixed(1)} GB</strong></div>
                      <div style={{ background: '#faf8f5', padding: '10px', borderRadius: '8px' }}>Yearly: <strong>{scaleMetrics.yearlyTb.toFixed(1)} TB</strong></div>
                    </div>
                  </section>
                </div>
              </div>
            )}

            {sdSubTab === 'PLAYBOOK' && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '14px' }}>
                {WHAT_TO_USE_PLAYBOOK.map((r) => (
                  <div key={r.id} style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '14px', padding: '18px' }}>
                    <div style={{ fontSize: '12px', fontWeight: 700, color: '#4f46e5' }}>{r.situation}</div>
                    <h3 style={{ margin: '6px 0 8px 0', fontSize: '16px' }}>{r.choose}</h3>
                    <p style={{ margin: '0 0 8px 0', fontSize: '13px', color: '#334155' }}>{r.why}</p>
                    <div style={{ fontSize: '12px', color: '#b45309', background: '#fffbeb', padding: '8px 10px', borderRadius: '8px', marginBottom: '8px' }}>
                      Avoid when: {r.avoidWhen}
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                      {r.refs.map((ref) => (
                        <a
                          key={ref.url}
                          href={ref.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{ fontSize: '12px', color: '#0f766e', fontWeight: 600, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                        >
                          <span>{ref.label}</span>
                          <ExternalLink size={12} />
                        </a>
                      ))}
                    </div>
                  </div>
                ))}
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

                        {sdSubTab === 'DB_LAB' && <DbArchitectureStudio />}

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
                    <p style={{ color: '#334155' }}>{activeCard.impact}</p>
                  </div>
                ) : (
                  <p style={{ color: '#64748b' }}>Recall the latency/scale anchor, then reveal.</p>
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
                  <div style={{ marginTop: '14px', fontSize: '13px', color: '#334155' }}>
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

        {activeTab === 'BEHAVIOURAL' && (
          <div style={{ display: 'grid', gap: '12px' }}>
            <h1 style={{ fontSize: '24px', margin: '0 0 6px 0' }}>Behavioural Bank</h1>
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
                  <p style={{ margin: '6px 0', fontSize: '13px', color: '#475569' }}><strong>STAR:</strong> {item.starPrompt}</p>
                </div>
              );
            })}
          </div>
        )}

        {isTrackTab(activeTab) && (
          <div>
            <h1 style={{ fontSize: '24px', margin: '0 0 6px 0' }}>{currentTrackMeta?.label} Bookmarks</h1>
            <form onSubmit={handleAddBookmark} style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '14px', padding: '16px', marginBottom: '18px', display: 'grid', gap: '10px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '10px' }}>
                <input type="text" placeholder="Title (optional)" value={title} onChange={(e) => setTitle(e.target.value)} style={{ padding: '10px 12px', borderRadius: '9px', border: '1px solid #cbd5e1' }} />
                <input type="text" placeholder="https://example.com" value={url} onChange={(e) => { setUrl(e.target.value); if (error) setError(''); }} style={{ padding: '10px 12px', borderRadius: '9px', border: '1px solid #cbd5e1' }} />
              </div>
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                <input type="text" placeholder="Short note (optional)" value={note} onChange={(e) => setNote(e.target.value)} style={{ flex: '1 1 220px', padding: '10px 12px', borderRadius: '9px', border: '1px solid #cbd5e1' }} />
                <button type="submit" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '10px 18px', borderRadius: '9px', border: 'none', background: currentTrackMeta?.accent || '#4f46e5', color: '#fff', fontWeight: 600, cursor: 'pointer' }}>
                  <Plus size={16} />
                  <span>Add Bookmark</span>
                </button>
              </div>
              {error && <div style={{ color: '#dc2626', fontSize: '13px' }}>{error}</div>}
            </form>

            {countForTrack(activeTab) > 0 && (
              <div style={{ position: 'relative', maxWidth: '360px', marginBottom: '14px' }}>
                <Search size={15} color="#64748b" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
                <input type="text" placeholder="Search bookmarks..." value={search} onChange={(e) => setSearch(e.target.value)} style={{ width: '100%', padding: '9px 12px 9px 36px', borderRadius: '9px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }} />
              </div>
            )}

            {filteredBookmarks.length === 0 ? (
              <div style={{ background: '#ffffff', border: '1px dashed #cbd5e1', borderRadius: '14px', padding: '42px', textAlign: 'center', color: '#64748b' }}>
                <FolderOpen size={32} style={{ marginBottom: '8px', opacity: 0.65 }} />
                <div>No bookmarks in {currentTrackMeta?.label} yet.</div>
              </div>
            ) : (
              <div style={{ display: 'grid', gap: '10px' }}>
                {filteredBookmarks.map((item) => (
                  <div key={item.id} style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '14px 16px', display: 'flex', justifyContent: 'space-between', gap: '12px' }}>
                    <div>
                      <a href={item.url} target="_blank" rel="noopener noreferrer" style={{ color: currentTrackMeta?.accent || '#2563eb', fontWeight: 600, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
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
      </main>
    </div>
  );
};

export default PrepZenV5;

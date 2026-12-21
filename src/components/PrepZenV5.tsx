import React, { useState, useEffect } from 'react';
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
  RotateCcw,
} from 'lucide-react';
import { RestHub } from './RestHub';

export type TrackId = 'DSA' | 'HLD' | 'DE' | 'LLD';
type TabId = TrackId | 'NUMBERS' | 'BEHAVIOURAL' | 'REST';

interface BookmarkItem {
  id: string;
  title: string;
  url: string;
  track: TrackId;
  note?: string;
  createdAt: number;
}

interface SystemNumberItem {
  id: string;
  metric: string;
  value: string;
  category: 'Latency' | 'Throughput & Scale' | 'Storage & Memory' | 'Networking';
  ruleOfThumb: string;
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

const TRACKS: { id: TrackId; label: string; color: string }[] = [
  { id: 'DSA', label: 'DSA', color: '#3b82f6' },
  { id: 'HLD', label: 'HLD', color: '#8b5cf6' },
  { id: 'DE', label: 'Data Eng', color: '#10b981' },
  { id: 'LLD', label: 'LLD', color: '#f59e0b' },
];

// No pre-seeded bookmarks: user can add their own links per track.
// This seed list is kept only as a quick one-click "Import Starter Links" option if desired.
const STARTER_BOOKMARKS: Omit<BookmarkItem, 'createdAt'>[] = [];

const SYSTEM_DESIGN_NUMBERS: SystemNumberItem[] = [
  {
    id: 'l1-cache',
    metric: 'L1 cache reference',
    value: '~0.5 ns',
    category: 'Latency',
    ruleOfThumb: 'CPU-local; essentially free inside a tight loop.',
  },
  {
    id: 'branch-mispredict',
    metric: 'Branch mispredict',
    value: '~5 ns',
    category: 'Latency',
    ruleOfThumb: '10x slower than L1; why predictable branches matter in hot paths.',
  },
  {
    id: 'l2-cache',
    metric: 'L2 cache reference',
    value: '~7 ns',
    category: 'Latency',
    ruleOfThumb: '~14x L1; still sub-10ns.',
  },
  {
    id: 'mutex-lock',
    metric: 'Mutex lock / unlock',
    value: '~25 ns',
    category: 'Latency',
    ruleOfThumb: 'Contention kills throughput fast; prefer lock-free/partitioned designs.',
  },
  {
    id: 'main-memory',
    metric: 'Main memory (RAM) reference',
    value: '~100 ns',
    category: 'Latency',
    ruleOfThumb: '200x L1; in-memory indexes live here.',
  },
  {
    id: 'snappy-1mb',
    metric: 'Compress 1 MB with Snappy',
    value: '~3 ms',
    category: 'Latency',
    ruleOfThumb: 'Cheap enough to compress Kafka/Parquet payloads on the fly.',
  },
  {
    id: 'ssd-random',
    metric: 'SSD random read',
    value: '~16 µs (0.016 ms)',
    category: 'Storage & Memory',
    ruleOfThumb: '~160x RAM; NVMe makes random point lookups viable.',
  },
  {
    id: 'seq-read-1mb-mem',
    metric: 'Read 1 MB sequentially from memory',
    value: '~250 µs',
    category: 'Storage & Memory',
    ruleOfThumb: 'Sequential scans beat random I/O by orders of magnitude.',
  },
  {
    id: 'rtt-same-dc',
    metric: 'Round trip within same datacenter',
    value: '~0.5 ms',
    category: 'Latency',
    ruleOfThumb: 'Chained RPCs add up quickly; batch or pipeline calls.',
  },
  {
    id: 'seq-read-1mb-ssd',
    metric: 'Read 1 MB sequentially from SSD',
    value: '~1 ms',
    category: 'Storage & Memory',
    ruleOfThumb: 'Great for columnar/log segment reads.',
  },
  {
    id: 'disk-seek',
    metric: 'HDD disk seek',
    value: '~10 ms',
    category: 'Storage & Memory',
    ruleOfThumb: 'Avoid random HDD seeks; append-only logs win.',
  },
  {
    id: 'rtt-us-cross-dc',
    metric: 'Packet round trip (CA -> NY -> CA)',
    value: '~150 ms',
    category: 'Networking',
    ruleOfThumb: 'Cross-region synchronous quorum writes hurt p99 latency.',
  },
  {
    id: 'qps-day-to-sec',
    metric: 'Seconds in a day / RPS multiplier',
    value: '86,400 s (~10^5 s)',
    category: 'Throughput & Scale',
    ruleOfThumb: '100k writes/day ≈ ~1.15 QPS; 8.64B/day ≈ 100k QPS.',
  },
  {
    id: 'ascii-char',
    metric: 'Char / UUID / Timestamp sizes',
    value: '1B / 16B / 8B',
    category: 'Storage & Memory',
    ruleOfThumb: '1M rows * 1 KB ≈ 1 GB before indexes and replication.',
  },
  {
    id: 'network-1gbps',
    metric: '1 Gbps link practical throughput',
    value: '~100–125 MB/s',
    category: 'Networking',
    ruleOfThumb: 'Always budget ~20–30% overhead for framing, TLS, and retries.',
  },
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
  {
    id: 'bq-4',
    competency: 'Ambiguity & Scope',
    question: 'Share an example of delivering a system when requirements were vague or shifting mid-sprint.',
    starPrompt: 'How you broke ambiguity into milestones, aligned on non-goals/SLOs early, and shipped an incremental MVP.',
    keySignals: ['Ruthless scoping', 'Stakeholder cadence', 'Iterative delivery'],
  },
  {
    id: 'bq-5',
    competency: 'Mentorship & Code Quality',
    question: 'Tell me about a time you raised the bar for engineering quality (testing, reviews, observability) across your team.',
    starPrompt: 'Identify the systemic bottleneck, introduce a lightweight standard/template, and measure adoption without slowing shipping.',
    keySignals: ['Force multiplier', 'Actionable feedback', 'Measurable impact'],
  },
  {
    id: 'bq-6',
    competency: 'Mistakes & Growth',
    question: 'What is the biggest technical mistake you have made, and what changed in how you engineer afterward?',
    starPrompt: 'Own it directly with zero deflection; highlight the specific habit, checklist, or design review rule you adopted.',
    keySignals: ['Accountability', 'Systems thinking', 'Durable behavior change'],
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
  const [activeTab, setActiveTab] = useState<TabId>('DSA');
  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>(() => {
    try {
      const saved = localStorage.getItem(BOOKMARK_STORAGE_KEY);
      if (saved) return JSON.parse(saved) as BookmarkItem[];
      return STARTER_BOOKMARKS.map((b, idx) => ({ ...b, createdAt: Date.now() - idx * 1000 }));
    } catch {
      return [];
    }
  });

  const [practicedIds, setPracticedIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(BEHAVIOURAL_PRACTICED_KEY);
      return saved ? (JSON.parse(saved) as string[]) : [];
    } catch {
      return [];
    }
  });

  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [note, setNote] = useState('');
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [numberCategory, setNumberCategory] = useState<string>('All');
  const [competencyFilter, setCompetencyFilter] = useState<string>('All');

  useEffect(() => {
    try {
      localStorage.setItem(BOOKMARK_STORAGE_KEY, JSON.stringify(bookmarks));
    } catch {
      // ignore storage quota errors
    }
  }, [bookmarks]);

  useEffect(() => {
    try {
      localStorage.setItem(BEHAVIOURAL_PRACTICED_KEY, JSON.stringify(practicedIds));
    } catch {
      // ignore storage quota errors
    }
  }, [practicedIds]);

  const isTrackTab = (tab: TabId): tab is TrackId =>
    tab === 'DSA' || tab === 'HLD' || tab === 'DE' || tab === 'LLD';

  const handleAddBookmark = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isTrackTab(activeTab)) return;

    const cleanUrl = normalizeUrl(url);
    if (!cleanUrl) {
      setError('Please enter a valid link URL.');
      return;
    }

    let fallbackTitle = cleanUrl;
    try {
      fallbackTitle = new URL(cleanUrl).hostname.replace(/^www\./, '');
    } catch {
      setError('Please enter a valid URL.');
      return;
    }

    const newItem: BookmarkItem = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      title: title.trim() || fallbackTitle,
      url: cleanUrl,
      track: activeTab,
      note: note.trim() || undefined,
      createdAt: Date.now(),
    };

    setBookmarks((prev) => [newItem, ...prev]);
    setTitle('');
    setUrl('');
    setNote('');
    setError('');
  };

  const handleDeleteBookmark = (id: string) => {
    setBookmarks((prev) => prev.filter((item) => item.id !== id));
  };

  const togglePracticed = (id: string) => {
    setPracticedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const currentTrackMeta = TRACKS.find((t) => t.id === activeTab);
  const countForTrack = (track: TrackId) => bookmarks.filter((b) => b.track === track).length;

  const filteredBookmarks = bookmarks.filter((item) => {
    if (!isTrackTab(activeTab)) return false;
    if (item.track !== activeTab) return false;
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      item.title.toLowerCase().includes(q) ||
      item.url.toLowerCase().includes(q) ||
      (item.note || '').toLowerCase().includes(q)
    );
  });

  const numberCategories = ['All', 'Latency', 'Storage & Memory', 'Networking', 'Throughput & Scale'];
  const filteredNumbers = SYSTEM_DESIGN_NUMBERS.filter((item) => {
    const matchesCat = numberCategory === 'All' || item.category === numberCategory;
    if (!matchesCat) return false;
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      item.metric.toLowerCase().includes(q) ||
      item.value.toLowerCase().includes(q) ||
      item.ruleOfThumb.toLowerCase().includes(q)
    );
  });

  const competencies = ['All', ...Array.from(new Set(BEHAVIOURAL_QUESTIONS.map((q) => q.competency)))];
  const filteredBehavioural = BEHAVIOURAL_QUESTIONS.filter((q) => {
    const matchesComp = competencyFilter === 'All' || q.competency === competencyFilter;
    if (!matchesComp) return false;
    if (!search.trim()) return true;
    const s = search.toLowerCase();
    return (
      q.question.toLowerCase().includes(s) ||
      q.competency.toLowerCase().includes(s) ||
      q.starPrompt.toLowerCase().includes(s)
    );
  });

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: '#0f172a',
        color: '#f8fafc',
        fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
      }}
    >
      {/* Top Navigation */}
      <header
        style={{
          borderBottom: '1px solid #1e293b',
          backgroundColor: '#0f172a',
          position: 'sticky',
          top: 0,
          zIndex: 20,
        }}
      >
        <div
          style={{
            maxWidth: '1120px',
            margin: '0 auto',
            padding: '14px 20px',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Bookmark size={22} color="#60a5fa" />
            <span style={{ fontWeight: 700, fontSize: '18px', letterSpacing: '-0.02em' }}>
              PrepZen Bookmarks
            </span>
          </div>

          <nav style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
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
                    padding: '8px 12px',
                    borderRadius: '8px',
                    border: isActive ? `1px solid ${track.color}` : '1px solid #334155',
                    backgroundColor: isActive ? `${track.color}22` : '#1e293b',
                    color: isActive ? '#f8fafc' : '#cbd5e1',
                    fontSize: '13px',
                    fontWeight: isActive ? 600 : 500,
                    cursor: 'pointer',
                  }}
                >
                  <span>{track.label}</span>
                  <span
                    style={{
                      fontSize: '11px',
                      padding: '1px 6px',
                      borderRadius: '999px',
                      backgroundColor: '#0f172a',
                      color: '#94a3b8',
                    }}
                  >
                    {countForTrack(track.id)}
                  </span>
                </button>
              );
            })}

            <button
              onClick={() => {
                setActiveTab('NUMBERS');
                setSearch('');
              }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '8px 12px',
                borderRadius: '8px',
                border: activeTab === 'NUMBERS' ? '1px solid #06b6d4' : '1px solid #334155',
                backgroundColor: activeTab === 'NUMBERS' ? '#06b6d422' : '#1e293b',
                color: activeTab === 'NUMBERS' ? '#f8fafc' : '#cbd5e1',
                fontSize: '13px',
                fontWeight: activeTab === 'NUMBERS' ? 600 : 500,
                cursor: 'pointer',
              }}
            >
              <Hash size={14} />
              <span>SD Numbers</span>
            </button>

            <button
              onClick={() => {
                setActiveTab('BEHAVIOURAL');
                setSearch('');
              }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '8px 12px',
                borderRadius: '8px',
                border: activeTab === 'BEHAVIOURAL' ? '1px solid #a855f7' : '1px solid #334155',
                backgroundColor: activeTab === 'BEHAVIOURAL' ? '#a855f722' : '#1e293b',
                color: activeTab === 'BEHAVIOURAL' ? '#f8fafc' : '#cbd5e1',
                fontSize: '13px',
                fontWeight: activeTab === 'BEHAVIOURAL' ? 600 : 500,
                cursor: 'pointer',
              }}
            >
              <Users size={14} />
              <span>Behavioural</span>
            </button>

            <button
              onClick={() => setActiveTab('REST')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '8px 12px',
                borderRadius: '8px',
                border: activeTab === 'REST' ? '1px solid #ec4899' : '1px solid #334155',
                backgroundColor: activeTab === 'REST' ? '#ec489922' : '#1e293b',
                color: activeTab === 'REST' ? '#f8fafc' : '#cbd5e1',
                fontSize: '13px',
                fontWeight: activeTab === 'REST' ? 600 : 500,
                cursor: 'pointer',
              }}
            >
              <Coffee size={14} />
              <span>Rest</span>
            </button>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main style={{ maxWidth: '1120px', margin: '0 auto', padding: '24px 20px' }}>
        {activeTab === 'REST' && <RestHub />}

        {activeTab === 'NUMBERS' && (
          <div>
            <div style={{ marginBottom: '20px' }}>
              <h1 style={{ fontSize: '24px', fontWeight: 700, margin: '0 0 6px 0' }}>
                System Design Numbers to Memorise
              </h1>
              <p style={{ margin: 0, color: '#94a3b8', fontSize: '14px' }}>
                Back-of-the-envelope latency, throughput, networking, and storage anchors for HLD & Data Engineering rounds.
              </p>
            </div>

            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '10px',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '18px',
              }}
            >
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {numberCategories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setNumberCategory(cat)}
                    style={{
                      padding: '6px 12px',
                      borderRadius: '999px',
                      border: numberCategory === cat ? '1px solid #06b6d4' : '1px solid #334155',
                      backgroundColor: numberCategory === cat ? '#06b6d422' : '#1e293b',
                      color: numberCategory === cat ? '#67e8f9' : '#cbd5e1',
                      fontSize: '12px',
                      fontWeight: 500,
                      cursor: 'pointer',
                    }}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div style={{ position: 'relative', width: '280px', maxWidth: '100%' }}>
                <Search
                  size={15}
                  color="#64748b"
                  style={{ position: 'absolute', left: '11px', top: '50%', transform: 'translateY(-50%)' }}
                />
                <input
                  type="text"
                  placeholder="Filter numbers..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '8px 12px 8px 34px',
                    borderRadius: '8px',
                    border: '1px solid #334155',
                    backgroundColor: '#1e293b',
                    color: '#f8fafc',
                    fontSize: '13px',
                    outline: 'none',
                    boxSizing: 'border-box',
                  }}
                />
              </div>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
                gap: '12px',
              }}
            >
              {filteredNumbers.map((item) => (
                <div
                  key={item.id}
                  style={{
                    backgroundColor: '#1e293b',
                    border: '1px solid #334155',
                    borderRadius: '10px',
                    padding: '14px 16px',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                    <span style={{ fontSize: '11px', color: '#67e8f9', fontWeight: 600 }}>
                      {item.category}
                    </span>
                    <span style={{ fontSize: '14px', color: '#f8fafc', fontWeight: 700 }}>
                      {item.value}
                    </span>
                  </div>
                  <div style={{ fontSize: '15px', fontWeight: 600, marginTop: '6px' }}>
                    {item.metric}
                  </div>
                  <div style={{ fontSize: '13px', color: '#94a3b8', marginTop: '6px', lineHeight: 1.45 }}>
                    {item.ruleOfThumb}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'BEHAVIOURAL' && (
          <div>
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
                marginBottom: '20px',
              }}
            >
              <div>
                <h1 style={{ fontSize: '24px', fontWeight: 700, margin: '0 0 6px 0' }}>
                  Behavioural Interview Bank
                </h1>
                <p style={{ margin: 0, color: '#94a3b8', fontSize: '14px' }}>
                  STAR structure prompts and senior-level signals. Practiced: {practicedIds.length} / {BEHAVIOURAL_QUESTIONS.length}
                </p>
              </div>
              {practicedIds.length > 0 && (
                <button
                  onClick={() => setPracticedIds([])}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '7px 12px',
                    borderRadius: '8px',
                    border: '1px solid #334155',
                    backgroundColor: '#1e293b',
                    color: '#cbd5e1',
                    fontSize: '12px',
                    cursor: 'pointer',
                  }}
                >
                  <RotateCcw size={13} />
                  <span>Reset practiced</span>
                </button>
              )}
            </div>

            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '10px',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '18px',
              }}
            >
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {competencies.map((comp) => (
                  <button
                    key={comp}
                    onClick={() => setCompetencyFilter(comp)}
                    style={{
                      padding: '6px 12px',
                      borderRadius: '999px',
                      border: competencyFilter === comp ? '1px solid #a855f7' : '1px solid #334155',
                      backgroundColor: competencyFilter === comp ? '#a855f722' : '#1e293b',
                      color: competencyFilter === comp ? '#e9d5ff' : '#cbd5e1',
                      fontSize: '12px',
                      fontWeight: 500,
                      cursor: 'pointer',
                    }}
                  >
                    {comp}
                  </button>
                ))}
              </div>

              <div style={{ position: 'relative', width: '280px', maxWidth: '100%' }}>
                <Search
                  size={15}
                  color="#64748b"
                  style={{ position: 'absolute', left: '11px', top: '50%', transform: 'translateY(-50%)' }}
                />
                <input
                  type="text"
                  placeholder="Search questions..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '8px 12px 8px 34px',
                    borderRadius: '8px',
                    border: '1px solid #334155',
                    backgroundColor: '#1e293b',
                    color: '#f8fafc',
                    fontSize: '13px',
                    outline: 'none',
                    boxSizing: 'border-box',
                  }}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gap: '12px' }}>
              {filteredBehavioural.map((item) => {
                const isDone = practicedIds.includes(item.id);
                return (
                  <div
                    key={item.id}
                    style={{
                      backgroundColor: '#1e293b',
                      border: isDone ? '1px solid #10b98166' : '1px solid #334155',
                      borderRadius: '12px',
                      padding: '16px 18px',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        justifyContent: 'space-between',
                        gap: '12px',
                      }}
                    >
                      <div>
                        <span
                          style={{
                            fontSize: '11px',
                            fontWeight: 600,
                            color: '#c084fc',
                            backgroundColor: '#a855f71a',
                            padding: '2px 8px',
                            borderRadius: '999px',
                          }}
                        >
                          {item.competency}
                        </span>
                        <h3 style={{ margin: '8px 0 6px 0', fontSize: '16px', fontWeight: 600 }}>
                          {item.question}
                        </h3>
                      </div>

                      <button
                        onClick={() => togglePracticed(item.id)}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '5px',
                          padding: '6px 10px',
                          borderRadius: '8px',
                          border: isDone ? '1px solid #10b981' : '1px solid #475569',
                          backgroundColor: isDone ? '#10b98122' : '#0f172a',
                          color: isDone ? '#6ee7b7' : '#cbd5e1',
                          fontSize: '12px',
                          cursor: 'pointer',
                          flexShrink: 0,
                        }}
                      >
                        <CheckCircle2 size={14} />
                        <span>{isDone ? 'Practiced' : 'Mark done'}</span>
                      </button>
                    </div>

                    <p style={{ margin: '6px 0 10px 0', fontSize: '13px', color: '#cbd5e1', lineHeight: 1.5 }}>
                      <strong style={{ color: '#f8fafc' }}>STAR guide:</strong> {item.starPrompt}
                    </p>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                      {item.keySignals.map((sig) => (
                        <span
                          key={sig}
                          style={{
                            fontSize: '11px',
                            color: '#94a3b8',
                            backgroundColor: '#0f172a',
                            border: '1px solid #334155',
                            padding: '2px 8px',
                            borderRadius: '6px',
                          }}
                        >
                          {sig}
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {isTrackTab(activeTab) && (
          <div>
            <div style={{ marginBottom: '20px' }}>
              <h1 style={{ fontSize: '24px', fontWeight: 700, margin: '0 0 6px 0' }}>
                {currentTrackMeta?.label} Bookmarks
              </h1>
              <p style={{ margin: 0, color: '#94a3b8', fontSize: '14px' }}>
                Save and organize your links for {currentTrackMeta?.label}. Everything stays in your browser.
              </p>
            </div>

            {/* Add Bookmark Form */}
            <form
              onSubmit={handleAddBookmark}
              style={{
                backgroundColor: '#1e293b',
                border: '1px solid #334155',
                borderRadius: '12px',
                padding: '16px',
                marginBottom: '24px',
                display: 'grid',
                gap: '12px',
              }}
            >
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                  gap: '12px',
                }}
              >
                <input
                  type="text"
                  placeholder="Title (optional, e.g. Striver A2Z Sheet)"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  style={{
                    padding: '10px 12px',
                    borderRadius: '8px',
                    border: '1px solid #475569',
                    backgroundColor: '#0f172a',
                    color: '#f8fafc',
                    fontSize: '14px',
                    outline: 'none',
                  }}
                />
                <input
                  type="text"
                  placeholder="https://example.com/resource"
                  value={url}
                  onChange={(e) => {
                    setUrl(e.target.value);
                    if (error) setError('');
                  }}
                  style={{
                    padding: '10px 12px',
                    borderRadius: '8px',
                    border: '1px solid #475569',
                    backgroundColor: '#0f172a',
                    color: '#f8fafc',
                    fontSize: '14px',
                    outline: 'none',
                  }}
                />
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
                <input
                  type="text"
                  placeholder="Short note (optional)"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  style={{
                    flex: '1 1 240px',
                    padding: '10px 12px',
                    borderRadius: '8px',
                    border: '1px solid #475569',
                    backgroundColor: '#0f172a',
                    color: '#f8fafc',
                    fontSize: '14px',
                    outline: 'none',
                  }}
                />
                <button
                  type="submit"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '10px 18px',
                    borderRadius: '8px',
                    border: 'none',
                    backgroundColor: currentTrackMeta?.color || '#3b82f6',
                    color: '#ffffff',
                    fontWeight: 600,
                    fontSize: '14px',
                    cursor: 'pointer',
                  }}
                >
                  <Plus size={16} />
                  <span>Add Bookmark</span>
                </button>
              </div>

              {error && <div style={{ color: '#f87171', fontSize: '13px' }}>{error}</div>}
            </form>

            {/* Search Filter */}
            {countForTrack(activeTab) > 0 && (
              <div style={{ position: 'relative', marginBottom: '16px', maxWidth: '380px' }}>
                <Search
                  size={16}
                  color="#64748b"
                  style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }}
                />
                <input
                  type="text"
                  placeholder={`Search ${currentTrackMeta?.label} bookmarks...`}
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '9px 12px 9px 36px',
                    borderRadius: '8px',
                    border: '1px solid #334155',
                    backgroundColor: '#1e293b',
                    color: '#f8fafc',
                    fontSize: '14px',
                    outline: 'none',
                    boxSizing: 'border-box',
                  }}
                />
              </div>
            )}

            {/* Bookmark List / Empty State */}
            {filteredBookmarks.length === 0 ? (
              <div
                style={{
                  border: '1px dashed #334155',
                  borderRadius: '12px',
                  padding: '48px 20px',
                  textAlign: 'center',
                  color: '#64748b',
                }}
              >
                <FolderOpen size={36} style={{ marginBottom: '10px', opacity: 0.7 }} />
                <div style={{ fontSize: '15px', fontWeight: 500, color: '#94a3b8' }}>
                  No bookmarks in {currentTrackMeta?.label} yet
                </div>
                <div style={{ fontSize: '13px', marginTop: '4px' }}>
                  Add a link above to start saving resources for this track.
                </div>
              </div>
            ) : (
              <div style={{ display: 'grid', gap: '10px' }}>
                {filteredBookmarks.map((item) => (
                  <div
                    key={item.id}
                    style={{
                      backgroundColor: '#1e293b',
                      border: '1px solid #334155',
                      borderRadius: '10px',
                      padding: '14px 16px',
                      display: 'flex',
                      alignItems: 'flex-start',
                      justifyContent: 'space-between',
                      gap: '12px',
                    }}
                  >
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                          color: '#60a5fa',
                          fontWeight: 600,
                          fontSize: '15px',
                          textDecoration: 'none',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px',
                        }}
                      >
                        <span style={{ wordBreak: 'break-word' }}>{item.title}</span>
                        <ExternalLink size={14} />
                      </a>
                      <div
                        style={{
                          color: '#64748b',
                          fontSize: '12px',
                          marginTop: '3px',
                          wordBreak: 'break-all',
                        }}
                      >
                        {item.url}
                      </div>
                      {item.note && (
                        <div style={{ color: '#cbd5e1', fontSize: '13px', marginTop: '6px' }}>
                          {item.note}
                        </div>
                      )}
                    </div>

                    <button
                      onClick={() => handleDeleteBookmark(item.id)}
                      title="Delete bookmark"
                      style={{
                        background: 'transparent',
                        border: '1px solid #334155',
                        borderRadius: '6px',
                        padding: '6px',
                        color: '#94a3b8',
                        cursor: 'pointer',
                        flexShrink: 0,
                      }}
                    >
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

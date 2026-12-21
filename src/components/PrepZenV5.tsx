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
  RotateCcw,
  Layers,
  Brain,
  HelpCircle,
  Sparkles,
  ArrowRight,
  Eye,
  EyeOff,
  BookOpen,
  Copy,
  Check,
} from 'lucide-react';
import { RestHub } from './RestHub';
import {
  PAPERS_SHELF_SOURCE_URL,
  MASTER_PAPER_GEMINI_PROMPT,
  PAPERS_SHELF_ITEMS,
} from '../data/papersShelf';

export type TrackId = 'DSA' | 'HLD' | 'DE' | 'LLD';
type TabId = TrackId | 'NUMBERS' | 'BEHAVIOURAL' | 'PAPERS' | 'REST';
type NumbersMode = 'MAP' | 'CARDS' | 'QUIZ';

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
  nsEquivalent: number; // log10-friendly nanoseconds for visual memory map
  category: 'Latency' | 'Throughput & Scale' | 'Storage & Memory' | 'Networking' | 'Reliability & Math';
  ruleOfThumb: string;
  interviewTrap: string;
}

interface QuizQuestion {
  id: string;
  prompt: string;
  options: string[];
  answerIndex: number;
  explanation: string;
  category: string;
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

const SYSTEM_DESIGN_NUMBERS: SystemNumberItem[] = [
  {
    id: 'l1-cache',
    metric: 'L1 cache reference',
    value: '~0.5 ns',
    nsEquivalent: 0.5,
    category: 'Latency',
    ruleOfThumb: 'CPU-local; tight loops stay here.',
    interviewTrap: 'Assuming all in-memory reads take the same time as L1.',
  },
  {
    id: 'branch-mispredict',
    metric: 'Branch mispredict',
    value: '~5 ns',
    nsEquivalent: 5,
    category: 'Latency',
    ruleOfThumb: '~10x L1; hot-path conditionals add up.',
    interviewTrap: 'Ignoring pipeline flushes in high-frequency parsers.',
  },
  {
    id: 'l2-cache',
    metric: 'L2 cache reference',
    value: '~7 ns',
    nsEquivalent: 7,
    category: 'Latency',
    ruleOfThumb: '~14x L1; pointer chasing breaks locality.',
    interviewTrap: 'Using linked lists/trees where contiguous arrays fit L2.',
  },
  {
    id: 'mutex-lock',
    metric: 'Mutex lock / unlock',
    value: '~25 ns',
    nsEquivalent: 25,
    category: 'Latency',
    ruleOfThumb: 'Uncontended is fast; contention explodes p99.',
    interviewTrap: 'Holding locks across I/O or network calls.',
  },
  {
    id: 'main-memory',
    metric: 'Main memory (RAM) reference',
    value: '~100 ns',
    nsEquivalent: 100,
    category: 'Storage & Memory',
    ruleOfThumb: '200x L1; great for hot hash indexes.',
    interviewTrap: 'Forgetting GC pauses & object header overhead in JVM.',
  },
  {
    id: 'seq-read-1mb-mem',
    metric: 'Sequential read 1 MB (RAM)',
    value: '~250 µs',
    nsEquivalent: 250_000,
    category: 'Storage & Memory',
    ruleOfThumb: 'Contiguous scans crush random lookups.',
    interviewTrap: 'Treating 1 MB as a single 100ns read.',
  },
  {
    id: 'rtt-same-dc',
    metric: 'Same-DC RPC round trip',
    value: '~0.5 ms',
    nsEquivalent: 500_000,
    category: 'Networking',
    ruleOfThumb: '10 serial hops = 5 ms before DB work.',
    interviewTrap: 'N+1 microservice fan-out on synchronous paths.',
  },
  {
    id: 'seq-read-1mb-ssd',
    metric: 'Sequential read 1 MB (SSD)',
    value: '~1 ms',
    nsEquivalent: 1_000_000,
    category: 'Storage & Memory',
    ruleOfThumb: 'Ideal for Parquet/ORC segments & WAL catch-up.',
    interviewTrap: 'Small unbatched reads under-utilizing NVMe queues.',
  },
  {
    id: 'snappy-1mb',
    metric: 'Snappy compress 1 MB',
    value: '~3 ms',
    nsEquivalent: 3_000_000,
    category: 'Latency',
    ruleOfThumb: 'Worth enabling on Kafka & object-store writes.',
    interviewTrap: 'Using heavy Zstd/Gzip levels on ultra-low-latency sync APIs.',
  },
  {
    id: 'disk-seek',
    metric: 'HDD seek',
    value: '~10 ms',
    nsEquivalent: 10_000_000,
    category: 'Storage & Memory',
    ruleOfThumb: 'Append-only sequential writes only.',
    interviewTrap: 'Random B-tree updates on spinning disks.',
  },
  {
    id: 'rtt-us-cross-dc',
    metric: 'Cross-continent RTT (CA -> NY -> CA)',
    value: '~150 ms',
    nsEquivalent: 150_000_000,
    category: 'Networking',
    ruleOfThumb: 'Synchronous multi-region quorum writes hurt UX.',
    interviewTrap: 'Promising <50ms global writes with single-leader consensus.',
  },
  {
    id: 'qps-multiplier',
    metric: 'Seconds in a day',
    value: '86,400 s (~10^5)',
    nsEquivalent: 1_000_000_000,
    category: 'Throughput & Scale',
    ruleOfThumb: '100k/day ≈ 1.15 QPS; 8.64B/day ≈ 100k QPS.',
    interviewTrap: 'Using average QPS instead of 3x–5x peak traffic.',
  },
  {
    id: 'link-1gbps',
    metric: '1 Gbps link practical cap',
    value: '~100–125 MB/s',
    nsEquivalent: 2_000_000_000,
    category: 'Networking',
    ruleOfThumb: 'Reserve ~25% headroom for TLS, framing, retries.',
    interviewTrap: 'Confusing gigabits (Gbps) with gigabytes (GB/s).',
  },
  {
    id: 'littles-law',
    metric: "Little's Law (L = λ × W)",
    value: 'Concurrency = QPS × Latency',
    nsEquivalent: 5_000_000_000,
    category: 'Reliability & Math',
    ruleOfThumb: '10k QPS × 50ms = 500 in-flight requests.',
    interviewTrap: 'Sizing DB connection pools without checking p99 latency.',
  },
  {
    id: 'bloom-bits',
    metric: 'Bloom filter @ 1% FPR',
    value: '~9.6 bits / key',
    nsEquivalent: 8_000_000_000,
    category: 'Reliability & Math',
    ruleOfThumb: '100M keys ≈ ~120 MB in RAM to skip disk misses.',
    interviewTrap: 'Forgetting false positives still hit storage (no false negatives).',
  },
  {
    id: 'replication-rule',
    metric: 'Quorum & 80/20 cache rule',
    value: 'W + R > N · 20% = 80%',
    nsEquivalent: 10_000_000_000,
    category: 'Throughput & Scale',
    ruleOfThumb: 'Cache ~1–5% of total dataset for hot reads, not 100%.',
    interviewTrap: 'Ignoring split-brain/clock skew in quorum math.',
  },
];

const SD_QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    prompt: 'A service handles 10,000 QPS with an average latency of 50 ms. Roughly how many concurrent in-flight requests exist (Little’s Law)?',
    options: ['50', '500', '5,000', '50,000'],
    answerIndex: 1,
    explanation: 'L = λ × W = 10,000/s × 0.05s = 500 concurrent requests.',
    category: 'Reliability & Math',
  },
  {
    id: 'q2',
    prompt: 'Roughly how many seconds are in a day for quick QPS back-of-the-envelope math?',
    options: ['24,000', '60,000', '86,400', '144,000'],
    answerIndex: 2,
    explanation: '24 × 60 × 60 = 86,400 seconds (~10^5).',
    category: 'Throughput & Scale',
  },
  {
    id: 'q3',
    prompt: 'Which latency ordering from fastest to slowest is accurate?',
    options: [
      'RAM -> L1 Cache -> Same-DC RTT -> Cross-DC RTT',
      'L1 Cache -> RAM -> Same-DC RTT -> Cross-DC RTT',
      'L1 Cache -> Same-DC RTT -> RAM -> Cross-DC RTT',
      'RAM -> Same-DC RTT -> L1 Cache -> Cross-DC RTT',
    ],
    answerIndex: 1,
    explanation: 'L1 (~0.5ns) < RAM (~100ns) < Same-DC RTT (~0.5ms) < Cross-DC RTT (~150ms).',
    category: 'Latency',
  },
  {
    id: 'q4',
    prompt: 'What is the practical throughput ceiling of a 1 Gbps network link after protocol overhead?',
    options: ['~1000 MB/s', '~500 MB/s', '~100–125 MB/s', '~10–12 MB/s'],
    answerIndex: 2,
    explanation: '1 Gbps = 125 MB/s theoretical; real-world framing/TLS sits around 100–125 MB/s.',
    category: 'Networking',
  },
  {
    id: 'q5',
    prompt: 'Roughly how many bits per key does a Bloom filter need for a ~1% false-positive rate?',
    options: ['~2 bits', '~9.6 bits', '~32 bits', '~64 bits'],
    answerIndex: 1,
    explanation: 'm/n = -ln(p) / (ln 2)^2 ≈ 9.6 bits per element at p = 0.01.',
    category: 'Reliability & Math',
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
  const [paperDomain, setPaperDomain] = useState<string>('All');
  const [selectedPaperId, setSelectedPaperId] = useState<string>('dynamo');
  const [copiedPromptId, setCopiedPromptId] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<TabId>('NUMBERS');
  const [numbersMode, setNumbersMode] = useState<NumbersMode>('MAP');
  const [selectedMetricId, setSelectedMetricId] = useState<string>('main-memory');

  // Scale simulator state
  const [dauMillions, setDauMillions] = useState<number>(10);
  const [avgPayloadKb, setAvgPayloadKb] = useState<number>(2);

  // Flashcard state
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

  // Quiz state
  const [quizIndex, setQuizIndex] = useState<number>(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [quizScore, setQuizScore] = useState<number>(0);
  const [quizStreak, setQuizStreak] = useState<number>(0);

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
  const [competencyFilter, setCompetencyFilter] = useState<string>('All');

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

  const selectedMetric =
    SYSTEM_DESIGN_NUMBERS.find((m) => m.id === selectedMetricId) || SYSTEM_DESIGN_NUMBERS[0];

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

  const activeCard = SYSTEM_DESIGN_NUMBERS[cardIndex % SYSTEM_DESIGN_NUMBERS.length];
  const activeQuiz = SD_QUIZ_QUESTIONS[quizIndex % SD_QUIZ_QUESTIONS.length];

  const handleSelectQuizOption = (idx: number) => {
    if (selectedOption !== null) return;
    setSelectedOption(idx);
    if (idx === activeQuiz.answerIndex) {
      setQuizScore((s) => s + 1);
      setQuizStreak((st) => st + 1);
    } else {
      setQuizStreak(0);
    }
  };

  const nextQuizQuestion = () => {
    setSelectedOption(null);
    setQuizIndex((i) => (i + 1) % SD_QUIZ_QUESTIONS.length);
  };

  const toggleCardMastered = (id: string) => {
    setMasteredCards((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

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

  const maxLog = Math.log10(15_000_000_000);
  const minLog = Math.log10(0.2);

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: '#faf8f5',
        color: '#0f172a',
        fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
      }}
    >
      {/* Top Bar */}
      <header
        style={{
          backgroundColor: '#ffffff',
          borderBottom: '1px solid #e2e8f0',
          position: 'sticky',
          top: 0,
          zIndex: 20,
          boxShadow: '0 1px 3px rgba(15, 23, 42, 0.04)',
        }}
      >
        <div
          style={{
            maxWidth: '1160px',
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
            <div
              style={{
                width: '34px',
                height: '34px',
                borderRadius: '10px',
                backgroundColor: '#eef2ff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Bookmark size={18} color="#4f46e5" />
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: '17px', letterSpacing: '-0.02em' }}>
                PrepZen Studio
              </div>
              <div style={{ fontSize: '11px', color: '#64748b' }}>
                Bookmarks · SD Memory Map · Rest
              </div>
            </div>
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
                    padding: '7px 12px',
                    borderRadius: '9px',
                    border: isActive ? `1.5px solid ${track.accent}` : '1px solid #e2e8f0',
                    backgroundColor: isActive ? track.softBg : '#ffffff',
                    color: isActive ? track.accent : '#334155',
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
                padding: '7px 12px',
                borderRadius: '9px',
                border: activeTab === 'BEHAVIOURAL' ? '1.5px solid #4f46e5' : '1px solid #e2e8f0',
                backgroundColor: activeTab === 'BEHAVIOURAL' ? '#eef2ff' : '#ffffff',
                color: activeTab === 'BEHAVIOURAL' ? '#4338ca' : '#334155',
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
                padding: '7px 12px',
                borderRadius: '9px',
                border: activeTab === 'REST' ? '1.5px solid #e11d48' : '1px solid #e2e8f0',
                backgroundColor: activeTab === 'REST' ? '#fff1f2' : '#ffffff',
                color: activeTab === 'REST' ? '#be123c' : '#334155',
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

      <main style={{ maxWidth: '1160px', margin: '0 auto', padding: '26px 20px' }}>
        {activeTab === 'REST' && <RestHub />}

        {activeTab === 'NUMBERS' && (
          <div>
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '14px',
                marginBottom: '20px',
              }}
            >
              <div>
                <h1 style={{ fontSize: '26px', fontWeight: 700, margin: '0 0 4px 0', letterSpacing: '-0.02em' }}>
                  System Design Numbers Studio
                </h1>
                <p style={{ margin: 0, color: '#475569', fontSize: '14px' }}>
                  Log-scale memory map, interactive flashcards, scale math, and rapid-fire quizzes.
                </p>
              </div>

              <div
                style={{
                  display: 'inline-flex',
                  backgroundColor: '#ffffff',
                  border: '1px solid #e2e8f0',
                  borderRadius: '10px',
                  padding: '4px',
                  gap: '4px',
                }}
              >
                {(
                  [
                    { id: 'MAP', label: 'Memory Map', icon: Layers },
                    { id: 'CARDS', label: 'Flashcards', icon: Brain },
                    { id: 'QUIZ', label: 'Quiz', icon: HelpCircle },
                  ] as const
                ).map((mode) => {
                  const Icon = mode.icon;
                  const active = numbersMode === mode.id;
                  return (
                    <button
                      key={mode.id}
                      onClick={() => setNumbersMode(mode.id)}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        padding: '7px 13px',
                        borderRadius: '7px',
                        border: 'none',
                        backgroundColor: active ? '#0f766e' : 'transparent',
                        color: active ? '#ffffff' : '#475569',
                        fontSize: '13px',
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      <Icon size={14} />
                      <span>{mode.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {numbersMode === 'MAP' && (
              <div style={{ display: 'grid', gap: '18px' }}>
                {/* Log-Scale Interactive Memory Map */}
                <section
                  style={{
                    backgroundColor: '#ffffff',
                    border: '1px solid #e2e8f0',
                    borderRadius: '16px',
                    padding: '20px',
                    boxShadow: '0 2px 8px rgba(15, 23, 42, 0.03)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px', marginBottom: '14px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700, fontSize: '15px' }}>
                      <Sparkles size={16} color="#0d9488" />
                      <span>Orders-of-Magnitude Memory Map (Click any node to inspect)</span>
                    </div>
                    <span style={{ fontSize: '12px', color: '#64748b' }}>
                      Logarithmic scale · 0.5 ns to ~10s+ anchors
                    </span>
                  </div>

                  <div style={{ display: 'grid', gap: '8px' }}>
                    {SYSTEM_DESIGN_NUMBERS.map((item) => {
                      const pct = Math.max(
                        6,
                        Math.min(100, ((Math.log10(item.nsEquivalent) - minLog) / (maxLog - minLog)) * 100)
                      );
                      const isSelected = item.id === selectedMetric.id;
                      return (
                        <button
                          key={item.id}
                          onClick={() => setSelectedMetricId(item.id)}
                          style={{
                            display: 'grid',
                            gridTemplateColumns: 'minmax(170px, 240px) 1fr 125px',
                            alignItems: 'center',
                            gap: '12px',
                            padding: '8px 12px',
                            borderRadius: '10px',
                            border: isSelected ? '1.5px solid #0d9488' : '1px solid #f1f5f9',
                            backgroundColor: isSelected ? '#f0fdfa' : '#faf8f5',
                            textAlign: 'left',
                            cursor: 'pointer',
                          }}
                        >
                          <span style={{ fontSize: '13px', fontWeight: 600, color: '#0f172a' }}>
                            {item.metric}
                          </span>
                          <div style={{ height: '10px', borderRadius: '999px', backgroundColor: '#e2e8f0', overflow: 'hidden' }}>
                            <div
                              style={{
                                width: `${pct}%`,
                                height: '100%',
                                borderRadius: '999px',
                                background: isSelected
                                  ? 'linear-gradient(90deg, #0d9488, #2563eb)'
                                  : '#94a3b8',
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

                {/* Inspector + Live Scale Calculator */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '16px' }}>
                  <section
                    style={{
                      backgroundColor: '#ffffff',
                      border: '1px solid #e2e8f0',
                      borderRadius: '16px',
                      padding: '20px',
                    }}
                  >
                    <div style={{ fontSize: '12px', fontWeight: 700, color: '#0d9488', textTransform: 'uppercase' }}>
                      Selected Concept · {selectedMetric.category}
                    </div>
                    <h2 style={{ margin: '6px 0 4px 0', fontSize: '20px' }}>{selectedMetric.metric}</h2>
                    <div style={{ fontSize: '16px', fontWeight: 700, color: '#4f46e5', marginBottom: '12px' }}>
                      {selectedMetric.value}
                    </div>
                    <p style={{ margin: '0 0 10px 0', fontSize: '14px', color: '#334155', lineHeight: 1.55 }}>
                      <strong>Rule of thumb:</strong> {selectedMetric.ruleOfThumb}
                    </p>
                    <div
                      style={{
                        padding: '10px 12px',
                        borderRadius: '10px',
                        backgroundColor: '#fffbeb',
                        border: '1px solid #fde68a',
                        fontSize: '13px',
                        color: '#92400e',
                      }}
                    >
                      <strong>Interview trap:</strong> {selectedMetric.interviewTrap}
                    </div>
                  </section>

                  <section
                    style={{
                      backgroundColor: '#ffffff',
                      border: '1px solid #e2e8f0',
                      borderRadius: '16px',
                      padding: '20px',
                    }}
                  >
                    <h2 style={{ margin: '0 0 12px 0', fontSize: '18px' }}>Interactive Scale Simulator</h2>
                    <label style={{ display: 'block', fontSize: '13px', color: '#475569', marginBottom: '12px' }}>
                      Daily Active Users: <strong>{dauMillions}M DAU</strong>
                      <input
                        type="range"
                        min={1}
                        max={200}
                        value={dauMillions}
                        onChange={(e) => setDauMillions(Number(e.target.value))}
                        style={{ width: '100%', marginTop: '6px' }}
                      />
                    </label>
                    <label style={{ display: 'block', fontSize: '13px', color: '#475569', marginBottom: '16px' }}>
                      Avg Event Size: <strong>{avgPayloadKb} KB</strong>
                      <input
                        type="range"
                        min={1}
                        max={50}
                        value={avgPayloadKb}
                        onChange={(e) => setAvgPayloadKb(Number(e.target.value))}
                        style={{ width: '100%', marginTop: '6px' }}
                      />
                    </label>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                      <div style={{ backgroundColor: '#faf8f5', padding: '12px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
                        <div style={{ fontSize: '11px', color: '#64748b' }}>Avg QPS</div>
                        <div style={{ fontSize: '18px', fontWeight: 700 }}>{Math.round(scaleMetrics.avgQps).toLocaleString()}</div>
                      </div>
                      <div style={{ backgroundColor: '#faf8f5', padding: '12px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
                        <div style={{ fontSize: '11px', color: '#64748b' }}>Est. Peak (3.5x)</div>
                        <div style={{ fontSize: '18px', fontWeight: 700, color: '#4f46e5' }}>
                          {Math.round(scaleMetrics.peakQps).toLocaleString()}
                        </div>
                      </div>
                      <div style={{ backgroundColor: '#faf8f5', padding: '12px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
                        <div style={{ fontSize: '11px', color: '#64748b' }}>Daily Volume</div>
                        <div style={{ fontSize: '18px', fontWeight: 700 }}>{scaleMetrics.dailyGb.toFixed(1)} GB</div>
                      </div>
                      <div style={{ backgroundColor: '#faf8f5', padding: '12px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
                        <div style={{ fontSize: '11px', color: '#64748b' }}>Yearly Raw Storage</div>
                        <div style={{ fontSize: '18px', fontWeight: 700, color: '#0d9488' }}>
                          {scaleMetrics.yearlyTb.toFixed(1)} TB
                        </div>
                      </div>
                    </div>
                  </section>
                </div>
              </div>
            )}

            {numbersMode === 'CARDS' && (
              <div style={{ maxWidth: '680px', margin: '0 auto' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px', fontSize: '13px', color: '#475569' }}>
                  <span>
                    Card {(cardIndex % SYSTEM_DESIGN_NUMBERS.length) + 1} of {SYSTEM_DESIGN_NUMBERS.length}
                  </span>
                  <span>Mastered: {masteredCards.length}</span>
                </div>

                <div
                  style={{
                    backgroundColor: '#ffffff',
                    border: '1px solid #e2e8f0',
                    borderRadius: '18px',
                    padding: '28px',
                    boxShadow: '0 6px 20px rgba(15, 23, 42, 0.05)',
                  }}
                >
                  <span
                    style={{
                      fontSize: '12px',
                      fontWeight: 700,
                      color: '#0f766e',
                      backgroundColor: '#f0fdfa',
                      padding: '4px 10px',
                      borderRadius: '999px',
                    }}
                  >
                    {activeCard.category}
                  </span>
                  <h2 style={{ fontSize: '24px', margin: '14px 0 8px 0' }}>{activeCard.metric}</h2>

                  {revealAnswer ? (
                    <div style={{ marginTop: '14px' }}>
                      <div style={{ fontSize: '22px', fontWeight: 700, color: '#4f46e5', marginBottom: '10px' }}>
                        {activeCard.value}
                      </div>
                      <p style={{ margin: '0 0 8px 0', color: '#334155', lineHeight: 1.55 }}>
                        {activeCard.ruleOfThumb}
                      </p>
                      <p style={{ margin: 0, color: '#b45309', fontSize: '13px' }}>
                        Trap: {activeCard.interviewTrap}
                      </p>
                    </div>
                  ) : (
                    <p style={{ color: '#64748b', fontSize: '14px', margin: '14px 0 22px 0' }}>
                      Recall the order-of-magnitude number and trade-off, then reveal.
                    </p>
                  )}

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: '22px' }}>
                    <button
                      onClick={() => setRevealAnswer((r) => !r)}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        padding: '10px 16px',
                        borderRadius: '10px',
                        border: '1px solid #cbd5e1',
                        backgroundColor: '#faf8f5',
                        color: '#0f172a',
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      {revealAnswer ? <EyeOff size={15} /> : <Eye size={15} />}
                      <span>{revealAnswer ? 'Hide Answer' : 'Reveal Answer'}</span>
                    </button>

                    <button
                      onClick={() => toggleCardMastered(activeCard.id)}
                      style={{
                        padding: '10px 16px',
                        borderRadius: '10px',
                        border: '1px solid #0d9488',
                        backgroundColor: masteredCards.includes(activeCard.id) ? '#0d9488' : '#ffffff',
                        color: masteredCards.includes(activeCard.id) ? '#ffffff' : '#0f766e',
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      {masteredCards.includes(activeCard.id) ? 'Mastered ✓' : 'Mark Mastered'}
                    </button>

                    <button
                      onClick={() => {
                        setRevealAnswer(false);
                        setCardIndex((i) => (i + 1) % SYSTEM_DESIGN_NUMBERS.length);
                      }}
                      style={{
                        marginLeft: 'auto',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        padding: '10px 16px',
                        borderRadius: '10px',
                        border: 'none',
                        backgroundColor: '#4f46e5',
                        color: '#ffffff',
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      <span>Next Card</span>
                      <ArrowRight size={15} />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {numbersMode === 'QUIZ' && (
              <div style={{ maxWidth: '720px', margin: '0 auto' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px', fontSize: '13px', color: '#475569' }}>
                  <span>
                    Question {(quizIndex % SD_QUIZ_QUESTIONS.length) + 1} of {SD_QUIZ_QUESTIONS.length}
                  </span>
                  <span>
                    Score: <strong>{quizScore}</strong> · Streak: <strong>{quizStreak}</strong>
                  </span>
                </div>

                <div
                  style={{
                    backgroundColor: '#ffffff',
                    border: '1px solid #e2e8f0',
                    borderRadius: '18px',
                    padding: '26px',
                    boxShadow: '0 6px 20px rgba(15, 23, 42, 0.05)',
                  }}
                >
                  <div style={{ fontSize: '12px', fontWeight: 700, color: '#4f46e5', marginBottom: '8px' }}>
                    {activeQuiz.category}
                  </div>
                  <h2 style={{ fontSize: '19px', margin: '0 0 18px 0', lineHeight: 1.45 }}>
                    {activeQuiz.prompt}
                  </h2>

                  <div style={{ display: 'grid', gap: '10px' }}>
                    {activeQuiz.options.map((opt, idx) => {
                      const answered = selectedOption !== null;
                      const isPicked = selectedOption === idx;
                      const isCorrect = idx === activeQuiz.answerIndex;
                      let bg = '#faf8f5';
                      let border = '1px solid #e2e8f0';
                      if (answered && isCorrect) {
                        bg = '#f0fdf4';
                        border = '1.5px solid #16a34a';
                      } else if (answered && isPicked && !isCorrect) {
                        bg = '#fef2f2';
                        border = '1.5px solid #dc2626';
                      }
                      return (
                        <button
                          key={opt}
                          onClick={() => handleSelectQuizOption(idx)}
                          style={{
                            padding: '12px 14px',
                            borderRadius: '10px',
                            border,
                            backgroundColor: bg,
                            color: '#0f172a',
                            textAlign: 'left',
                            fontSize: '14px',
                            fontWeight: 500,
                            cursor: answered ? 'default' : 'pointer',
                          }}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>

                  {selectedOption !== null && (
                    <div
                      style={{
                        marginTop: '16px',
                        padding: '14px',
                        borderRadius: '12px',
                        backgroundColor: '#f8fafc',
                        border: '1px solid #cbd5e1',
                        fontSize: '13px',
                        color: '#334155',
                      }}
                    >
                      <strong>Explanation:</strong> {activeQuiz.explanation}
                      <div style={{ marginTop: '12px' }}>
                        <button
                          onClick={nextQuizQuestion}
                          style={{
                            padding: '8px 14px',
                            borderRadius: '8px',
                            border: 'none',
                            backgroundColor: '#0d9488',
                            color: '#ffffff',
                            fontWeight: 600,
                            cursor: 'pointer',
                          }}
                        >
                          Next Question
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'BEHAVIOURAL' && (
          <div>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '12px', marginBottom: '20px' }}>
              <div>
                <h1 style={{ fontSize: '25px', fontWeight: 700, margin: '0 0 4px 0' }}>Behavioural Bank</h1>
                <p style={{ margin: 0, color: '#475569', fontSize: '14px' }}>
                  Practiced: {practicedIds.length} / {BEHAVIOURAL_QUESTIONS.length}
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
                    border: '1px solid #cbd5e1',
                    backgroundColor: '#ffffff',
                    color: '#334155',
                    fontSize: '12px',
                    cursor: 'pointer',
                  }}
                >
                  <RotateCcw size={13} />
                  <span>Reset</span>
                </button>
              )}
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '16px' }}>
              {competencies.map((comp) => (
                <button
                  key={comp}
                  onClick={() => setCompetencyFilter(comp)}
                  style={{
                    padding: '6px 12px',
                    borderRadius: '999px',
                    border: competencyFilter === comp ? '1.5px solid #4f46e5' : '1px solid #e2e8f0',
                    backgroundColor: competencyFilter === comp ? '#eef2ff' : '#ffffff',
                    color: competencyFilter === comp ? '#4338ca' : '#475569',
                    fontSize: '12px',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  {comp}
                </button>
              ))}
            </div>

            <div style={{ display: 'grid', gap: '12px' }}>
              {filteredBehavioural.map((item) => {
                const done = practicedIds.includes(item.id);
                return (
                  <div
                    key={item.id}
                    style={{
                      backgroundColor: '#ffffff',
                      border: done ? '1.5px solid #0d9488' : '1px solid #e2e8f0',
                      borderRadius: '14px',
                      padding: '18px',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', alignItems: 'flex-start' }}>
                      <div>
                        <span style={{ fontSize: '11px', fontWeight: 700, color: '#4f46e5' }}>
                          {item.competency}
                        </span>
                        <h3 style={{ margin: '6px 0', fontSize: '16px' }}>{item.question}</h3>
                      </div>
                      <button
                        onClick={() =>
                          setPracticedIds((prev) =>
                            prev.includes(item.id) ? prev.filter((x) => x !== item.id) : [...prev, item.id]
                          )
                        }
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '5px',
                          padding: '6px 10px',
                          borderRadius: '8px',
                          border: '1px solid #cbd5e1',
                          backgroundColor: done ? '#f0fdf4' : '#faf8f5',
                          color: done ? '#15803d' : '#334155',
                          fontSize: '12px',
                          fontWeight: 600,
                          cursor: 'pointer',
                        }}
                      >
                        <CheckCircle2 size={14} />
                        <span>{done ? 'Practiced' : 'Mark done'}</span>
                      </button>
                    </div>
                    <p style={{ margin: '6px 0 10px 0', fontSize: '13px', color: '#475569' }}>
                      <strong>STAR:</strong> {item.starPrompt}
                    </p>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                      {item.keySignals.map((s) => (
                        <span
                          key={s}
                          style={{
                            fontSize: '11px',
                            backgroundColor: '#f1f5f9',
                            color: '#334155',
                            padding: '3px 8px',
                            borderRadius: '6px',
                          }}
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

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

            {/* Master Gemini Prompt Card */}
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

            {/* Papers Grid */}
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

        {isTrackTab(activeTab) && (
          <div>
            <h1 style={{ fontSize: '25px', fontWeight: 700, margin: '0 0 6px 0' }}>
              {currentTrackMeta?.label} Bookmarks
            </h1>
            <p style={{ margin: '0 0 18px 0', color: '#475569', fontSize: '14px' }}>
              Save links for {currentTrackMeta?.label} in your browser.
            </p>

            <form
              onSubmit={handleAddBookmark}
              style={{
                backgroundColor: '#ffffff',
                border: '1px solid #e2e8f0',
                borderRadius: '14px',
                padding: '16px',
                marginBottom: '20px',
                display: 'grid',
                gap: '10px',
              }}
            >
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '10px' }}>
                <input
                  type="text"
                  placeholder="Title (optional)"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  style={{ padding: '10px 12px', borderRadius: '9px', border: '1px solid #cbd5e1', fontSize: '14px' }}
                />
                <input
                  type="text"
                  placeholder="https://example.com"
                  value={url}
                  onChange={(e) => {
                    setUrl(e.target.value);
                    if (error) setError('');
                  }}
                  style={{ padding: '10px 12px', borderRadius: '9px', border: '1px solid #cbd5e1', fontSize: '14px' }}
                />
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                <input
                  type="text"
                  placeholder="Short note (optional)"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  style={{ flex: '1 1 220px', padding: '10px 12px', borderRadius: '9px', border: '1px solid #cbd5e1', fontSize: '14px' }}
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
                    backgroundColor: currentTrackMeta?.accent || '#4f46e5',
                    color: '#ffffff',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  <Plus size={16} />
                  <span>Add Bookmark</span>
                </button>
              </div>
              {error && <div style={{ color: '#dc2626', fontSize: '13px' }}>{error}</div>}
            </form>

            {countForTrack(activeTab) > 0 && (
              <div style={{ position: 'relative', maxWidth: '360px', marginBottom: '14px' }}>
                <Search size={15} color="#64748b" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
                <input
                  type="text"
                  placeholder="Search bookmarks..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '9px 12px 9px 36px',
                    borderRadius: '9px',
                    border: '1px solid #cbd5e1',
                    backgroundColor: '#ffffff',
                    boxSizing: 'border-box',
                  }}
                />
              </div>
            )}

            {filteredBookmarks.length === 0 ? (
              <div
                style={{
                  backgroundColor: '#ffffff',
                  border: '1px dashed #cbd5e1',
                  borderRadius: '14px',
                  padding: '44px 20px',
                  textAlign: 'center',
                  color: '#64748b',
                }}
              >
                <FolderOpen size={34} style={{ marginBottom: '8px', opacity: 0.65 }} />
                <div style={{ fontWeight: 600, color: '#334155' }}>No bookmarks in {currentTrackMeta?.label} yet</div>
              </div>
            ) : (
              <div style={{ display: 'grid', gap: '10px' }}>
                {filteredBookmarks.map((item) => (
                  <div
                    key={item.id}
                    style={{
                      backgroundColor: '#ffffff',
                      border: '1px solid #e2e8f0',
                      borderRadius: '12px',
                      padding: '14px 16px',
                      display: 'flex',
                      justifyContent: 'space-between',
                      gap: '12px',
                    }}
                  >
                    <div>
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ color: currentTrackMeta?.accent || '#2563eb', fontWeight: 600, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '5px' }}
                      >
                        <span>{item.title}</span>
                        <ExternalLink size={14} />
                      </a>
                      <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>{item.url}</div>
                      {item.note && <div style={{ fontSize: '13px', color: '#334155', marginTop: '6px' }}>{item.note}</div>}
                    </div>
                    <button
                      onClick={() => setBookmarks((prev) => prev.filter((b) => b.id !== item.id))}
                      style={{ background: '#faf8f5', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '6px', color: '#64748b', cursor: 'pointer' }}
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

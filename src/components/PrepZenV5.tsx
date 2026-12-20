import React, { useEffect, useMemo, useState } from 'react';
import { type TrackKey, type V5Question } from '../data/v5Catalog';
import { ALL_V5_QUESTIONS as V5_QUESTIONS } from '../data/allV5Questions';
import { DSA_ONLY_TAGS, inferTags, type QuestionTag } from '../data/questionTags';
import { DsaVisualizer } from './DsaVisualizer';
import { SystemPlayground } from './SystemPlayground';
import { RestHub } from './RestHub';

interface TimerRun {
  date: string;
  seconds: number;
}

interface QuestionLog {
  status: 'todo' | 'in_progress' | 'done';
  runs: TimerRun[];
}

interface PomoSession {
  date: string;
  minutes: number;
  label: string;
}

type MainTab = 'today' | 'tracker' | 'pomodoro' | 'DSA' | 'HLD' | 'DE' | 'LLD' | 'rest';

const STORAGE_LOGS = 'prepzen_v5_qlogs';
const STORAGE_POMO = 'prepzen_v5_pomos';

function fmtTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const PrepZenV5: React.FC<{ legacyTracker?: React.ReactNode }> = () => {
  const [tab, setTab] = useState<MainTab>('today');
  const [todayTrack, setTodayTrack] = useState<TrackKey>('DE');
  const [todayIdx, setTodayIdx] = useState(0);
  const [selectedQId, setSelectedQId] = useState<string>(V5_QUESTIONS[0].id);

  // Inner question tab: 1. Gemini Prompts -> 2. Approach & Tricks -> 3. Interactive Solution
  const [innerTab, setInnerTab] = useState<'prompts' | 'approach' | 'interactive'>('prompts');
  const [copiedKey, setCopiedKey] = useState('');

  // Persisted Question Logs & Timer History
  const [qLogs, setQLogs] = useState<Record<string, QuestionLog>>(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_LOGS) || '{}');
    } catch {
      return {};
    }
  });

  // Per-question stopwatch
  const [swRunning, setSwRunning] = useState(false);
  const [swSec, setSwSec] = useState(0);
  const [showHistory, setShowHistory] = useState(false);
  const [questionOpened, setQuestionOpened] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [tagFilter, setTagFilter] = useState<'ALL' | QuestionTag>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'todo' | 'in_progress' | 'done'>('ALL');
  const [sortBy, setSortBy] = useState<'default' | 'title' | 'difficulty' | 'status'>('default');

  // Pomodoro state (persisted)
  const [pomoMins, setPomoMins] = useState(25);
  const [pomoLeft, setPomoLeft] = useState(25 * 60);
  const [pomoRunning, setPomoRunning] = useState(false);
  const [eyeBreak, setEyeBreak] = useState(false);
  const [pomoHistory, setPomoHistory] = useState<PomoSession[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_POMO) || '[]');
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try { localStorage.setItem(STORAGE_LOGS, JSON.stringify(qLogs)); } catch {}
  }, [qLogs]);

  useEffect(() => {
    try { localStorage.setItem(STORAGE_POMO, JSON.stringify(pomoHistory)); } catch {}
  }, [pomoHistory]);

  useEffect(() => {
    if (!swRunning) return;
    const t = setInterval(() => setSwSec((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [swRunning]);

  useEffect(() => {
    if (!pomoRunning) return;
    const t = setInterval(() => {
      setPomoLeft((s) => {
        if (s > 1) return s - 1;
        setPomoRunning(false);
        setEyeBreak(true);
        setPomoHistory((prev) => [
          { date: new Date().toISOString().slice(0, 10), minutes: pomoMins, label: 'Deep Focus Block' },
          ...prev,
        ]);
        return pomoMins * 60;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [pomoRunning, pomoMins]);

  // Determine active question for Today or Track tabs
  const trackQuestions = useMemo(() => {
    const tr: TrackKey = tab === 'DSA' || tab === 'HLD' || tab === 'DE' || tab === 'LLD' ? tab : todayTrack;
    return V5_QUESTIONS.filter((q) => q.track === tr && (tr !== 'DSA' || !q.systemBlueprint));
  }, [tab, todayTrack]);

  const activeQuestion: V5Question = useMemo(() => {
    if (tab === 'today') {
      return trackQuestions[todayIdx % Math.max(1, trackQuestions.length)] ?? V5_QUESTIONS[0];
    }
    return trackQuestions.find((q) => q.id === selectedQId) ?? trackQuestions[0] ?? V5_QUESTIONS[0];
  }, [tab, trackQuestions, todayIdx, selectedQId]);

  useEffect(() => {
    setSwRunning(false);
    setSwSec(0);
    setShowHistory(false);
    setInnerTab('prompts');
  }, [activeQuestion.id]);

  const activeLog = qLogs[activeQuestion.id] ?? { status: 'todo', runs: [] };

  const logRun = () => {
    setSwRunning(false);
    const secs = Math.max(1, swSec);
    setQLogs((prev) => {
      const cur = prev[activeQuestion.id] ?? { status: 'in_progress', runs: [] };
      return {
        ...prev,
        [activeQuestion.id]: {
          status: cur.status === 'todo' ? 'in_progress' : cur.status,
          runs: [{ date: new Date().toLocaleDateString(), seconds: secs }, ...cur.runs],
        },
      };
    });
    setSwSec(0);
  };

  const setQStatus = (status: 'todo' | 'in_progress' | 'done') => {
    setQLogs((prev) => {
      const cur = prev[activeQuestion.id] ?? { status: 'todo', runs: [] };
      return { ...prev, [activeQuestion.id]: { ...cur, status } };
    });
  };

  const prompts = useMemo(() => {
    const q = activeQuestion;
    return [
      {
        key: 'mock',
        label: 'A · Live Mock Interview (No Spoilers)',
        text: `Act as a Staff Engineer at Google/Databricks interviewing me on "${q.title}" (${q.track}). Give me a 1-sentence prompt and wait for my clarifying questions, approach, and trade-offs before probing bottlenecks one at a time.`,
      },
      {
        key: 'custom',
        label: 'B · Generate Custom Solution & Alternatives in Gemini',
        text: `For "${q.title}" (${q.track}), show me: 1) Brute -> Better -> Optimal approaches with drawbacks of each, 2) Clean idiomatic code or architecture diagram, 3) What changes if constraints shift 10x.`,
      },
      {
        key: 'clarify',
        label: 'C · Clarifying & End-of-Round Questions',
        text: `Give me 4 sharp upfront clarifying questions for "${q.title}" so I don't over-engineer, plus 2 Staff-level questions to ask the interviewer at the end.`,
      },
    ];
  }, [activeQuestion]);

  const copyText = async (key: string, txt: string) => {
    try {
      await navigator.clipboard.writeText(txt);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(''), 1600);
    } catch {}
  };

  // Tracker stats
  const stats = useMemo(() => {
    const total = V5_QUESTIONS.length;
    const done = V5_QUESTIONS.filter((q) => qLogs[q.id]?.status === 'done').length;
    const qSecs = Object.values(qLogs).reduce((acc, l) => acc + l.runs.reduce((a, r) => a + r.seconds, 0), 0);
    const pMins = pomoHistory.reduce((acc, p) => acc + p.minutes, 0);
    const totalHrs = ((qSecs / 60 + pMins) / 60).toFixed(1);
    const byTrack: { key: TrackKey; label: string; done: number; total: number }[] = (['DSA', 'HLD', 'DE', 'LLD'] as TrackKey[]).map((k) => {
      const list = V5_QUESTIONS.filter((q) => q.track === k);
      const d = list.filter((q) => qLogs[q.id]?.status === 'done').length;
      return { key: k, label: k === 'DE' ? 'Data Eng' : k, done: d, total: list.length };
    });
    return { total, done, totalHrs, byTrack };
  }, [qLogs, pomoHistory]);

  const navBtn = (active: boolean): React.CSSProperties => ({
    padding: '7px 13px',
    borderRadius: 999,
    border: '1px solid #cbd5e1',
    fontSize: 12.5,
    fontWeight: 700,
    cursor: 'pointer',
    background: active ? '#27463a' : '#ffffff',
    color: active ? '#ffffff' : '#27463a',
    whiteSpace: 'nowrap',
  });

  return (
    <div style={{ minHeight: '100vh', background: '#f5f7f4', color: '#1f2924' }}>
      {/* Top Navigation */}
      <header style={{ position: 'sticky', top: 0, zIndex: 50, background: 'rgba(245,247,244,0.96)', backdropFilter: 'blur(8px)', borderBottom: '1px solid #dce3d9', padding: '10px 14px' }}>
        <div style={{ maxWidth: 1020, margin: '0 auto', display: 'flex', gap: 7, overflowX: 'auto', alignItems: 'center' }}>
          <span style={{ fontWeight: 800, fontSize: 15, color: '#27463a', marginRight: 6 }}>🌿 PrepZen</span>
          <button type="button" style={navBtn(tab === 'today')} onClick={() => setTab('today')}>Today</button>
          <button type="button" style={navBtn(tab === 'tracker')} onClick={() => setTab('tracker')}>Tracker</button>
          <button type="button" style={navBtn(tab === 'pomodoro')} onClick={() => setTab('pomodoro')}>Pomodoro</button>
          <button type="button" style={navBtn(tab === 'DSA')} onClick={() => { setTab('DSA'); setQuestionOpened(false); setTagFilter('ALL'); setTagFilter('ALL'); }}>DSA</button>
          <button type="button" style={navBtn(tab === 'HLD')} onClick={() => { setTab('HLD'); setQuestionOpened(false); setTagFilter('ALL'); setTagFilter('ALL'); }}>HLD</button>
          <button type="button" style={navBtn(tab === 'DE')} onClick={() => { setTab('DE'); setQuestionOpened(false); setTagFilter('ALL'); setTagFilter('ALL'); }}>Data Eng</button>
          <button type="button" style={navBtn(tab === 'LLD')} onClick={() => { setTab('LLD'); setQuestionOpened(false); setTagFilter('ALL'); setTagFilter('ALL'); }}>LLD</button>
          <button type="button" style={navBtn(tab === 'rest')} onClick={() => setTab('rest')}>Rest</button>
        </div>
      </header>

      <main style={{ maxWidth: 1020, margin: '0 auto', padding: '16px 14px 56px', display: 'flex', flexDirection: 'column', gap: 16 }}>
        {/* TRACKER TAB */}
        {tab === 'tracker' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <h1 style={{ margin: 0, fontSize: 22 }}>📊 Tracker Dashboard</h1>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
              <div style={statCard}><div style={{ fontSize: 12, color: '#4a7362', fontWeight: 700 }}>🔥 Consistency</div><div style={{ fontSize: 26, fontWeight: 800 }}>{Math.max(1, pomoHistory.length)} Sessions</div></div>
              <div style={statCard}><div style={{ fontSize: 12, color: '#4a7362', fontWeight: 700 }}>🏆 Solved</div><div style={{ fontSize: 26, fontWeight: 800 }}>{stats.done} / {stats.total}</div></div>
              <div style={statCard}><div style={{ fontSize: 12, color: '#4a7362', fontWeight: 700 }}>⏱️ Focused Time</div><div style={{ fontSize: 26, fontWeight: 800 }}>{stats.totalHrs} hrs</div></div>
            </div>

            <div style={statCard}>
              <h2 style={{ margin: '0 0 12px', fontSize: 16 }}>Completion by Track</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {stats.byTrack.map((t) => {
                  const pct = t.total ? Math.round((t.done / t.total) * 100) : 0;
                  return (
                    <div key={t.key}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, fontWeight: 700, marginBottom: 4 }}>
                        <span>{t.label}</span>
                        <span>{pct}% ({t.done}/{t.total})</span>
                      </div>
                      <div style={{ height: 10, borderRadius: 999, background: '#e5ece7', overflow: 'hidden' }}>
                        <div style={{ width: `${pct}%`, height: '100%', background: '#27463a', transition: 'width 0.3s' }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* POMODORO TAB */}
        {tab === 'pomodoro' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14, alignItems: 'center' }}>
            <div style={{ ...statCard, width: '100%', maxWidth: 460, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, padding: 24 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#4a7362' }}>🍅 POMODORO TIMER · SAVED AUTOMATICALLY</div>
              <div style={{ display: 'flex', gap: 8 }}>
                {[25, 50, 15].map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => { setPomoMins(m); setPomoLeft(m * 60); setPomoRunning(false); }}
                    style={navBtn(pomoMins === m)}
                  >
                    {m} min
                  </button>
                ))}
              </div>
              <div style={{ fontSize: 54, fontWeight: 800, fontVariantNumeric: 'tabular-nums', color: '#27463a' }}>
                {fmtTime(pomoLeft)}
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button type="button" onClick={() => { setEyeBreak(false); setPomoRunning((r) => !r); }} style={{ padding: '10px 20px', borderRadius: 10, border: 'none', background: '#27463a', color: '#fff', fontWeight: 700, cursor: 'pointer' }}>
                  {pomoRunning ? 'Pause' : 'Start Focus'}
                </button>
                <button type="button" onClick={() => { setPomoRunning(false); setPomoLeft(pomoMins * 60); }} style={{ padding: '10px 16px', borderRadius: 10, border: '1px solid #cbd5e1', background: '#fff', fontWeight: 700, cursor: 'pointer' }}>
                  Reset
                </button>
              </div>
              {eyeBreak && (
                <div style={{ background: '#eef5f0', border: '1px solid #bbf7d0', borderRadius: 10, padding: 10, fontSize: 13, textAlign: 'center' }}>
                  👀 <strong>20-20-20 Eye Reset:</strong> Look 20 feet away for 20 seconds or hop into the <strong>Rest</strong> tab!
                </div>
              )}
            </div>

            <div style={{ ...statCard, width: '100%', maxWidth: 460 }}>
              <strong style={{ fontSize: 14 }}>Recent Logged Sessions ({pomoHistory.length})</strong>
              {pomoHistory.length === 0 ? (
                <p style={{ margin: '8px 0 0', fontSize: 13, color: '#64748b' }}>Complete a focus block to log it here.</p>
              ) : (
                <ul style={{ margin: '8px 0 0', paddingLeft: 18, fontSize: 13 }}>
                  {pomoHistory.slice(0, 8).map((p, i) => (
                    <li key={i}>{p.date} · {p.minutes} min · {p.label}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}

        {/* REST TAB */}
        {tab === 'rest' && <RestHub />}

        {/* TODAY & TRACK QUESTION WORKSPACE */}
        {(tab === 'today' || tab === 'DSA' || tab === 'HLD' || tab === 'DE' || tab === 'LLD') && (
          <>
            {tab === 'today' ? (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {(['DSA', 'HLD', 'DE', 'LLD'] as TrackKey[]).map((tr) => (
                    <button key={tr} type="button" style={navBtn(todayTrack === tr)} onClick={() => { setTodayTrack(tr); setTodayIdx(0); }}>
                      {tr === 'DE' ? 'Data Eng' : tr}
                    </button>
                  ))}
                </div>
                <button type="button" onClick={() => setTodayIdx((i) => i + 1)} style={{ padding: '7px 12px', borderRadius: 8, border: '1px solid #cbd5e1', background: '#fff', fontSize: 12.5, fontWeight: 700, cursor: 'pointer' }}>
                  Next Question →
                </button>
              </div>
            ) : !questionOpened ? (
              /* COMPLETE LIST VIEW (Search, Tag Filters: Blind 75 / LeetCode 180, Status, Sort) */
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ ...statCard, display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search questions, topics, companies..."
                      style={{ flex: 1, minWidth: 220, padding: '9px 12px', borderRadius: 10, border: '1px solid #cbd5e1', fontSize: 13.5 }}
                    />
                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value as 'ALL' | 'todo' | 'in_progress' | 'done')}
                      style={{ padding: '9px 10px', borderRadius: 10, border: '1px solid #cbd5e1', fontSize: 12.5, fontWeight: 700 }}
                    >
                      <option value="ALL">All Statuses</option>
                      <option value="todo">To do</option>
                      <option value="in_progress">In progress</option>
                      <option value="done">Done</option>
                    </select>
                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value as 'default' | 'title' | 'difficulty' | 'status')}
                      style={{ padding: '9px 10px', borderRadius: 10, border: '1px solid #cbd5e1', fontSize: 12.5, fontWeight: 700 }}
                    >
                      <option value="default">Sort: Default</option>
                      <option value="title">Sort: Title (A-Z)</option>
                      <option value="difficulty">Sort: Difficulty</option>
                      <option value="status">Sort: Status</option>
                    </select>
                  </div>

                  <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap', alignItems: 'center' }}>
                    {(tab === 'DSA'
        ? ([
            ['ALL', 'All DSA'],
            ['blind-75', 'Blind 75'],
            ['leetcode-180', 'LeetCode 180'],
            ['core', 'Core DSA'],
          ] as const)
        : ([
            ['ALL', 'All Tags'],
            ...(tab === 'HLD' ? ([['hld', 'HLD']] as const) : []),
            ...(tab === 'DE' ? ([['de', 'DE']] as const) : []),
            ...(tab === 'LLD' ? ([['lld', 'LLD']] as const) : []),
          ] as const)
      ).map(([key, label]) => (
        <button
          key={key}
          type="button"
          onClick={() => setTagFilter(key)}
          style={{
            padding: '5px 11px',
            borderRadius: 999,
            border: '1px solid #cbd5e1',
            fontSize: 12,
            fontWeight: 700,
            cursor: 'pointer',
            background: tagFilter === key ? '#27463a' : '#f8faf7',
            color: tagFilter === key ? '#ffffff' : '#27463a',
          }}
        >
          {label}
        </button>
      ))}
                  </div>
                </div>

                {(() => {
                  const diffRank: Record<string, number> = { Easy: 1, Medium: 2, Hard: 3 };
                  const statusRank: Record<string, number> = { in_progress: 0, todo: 1, done: 2 };
                  const qLower = searchQuery.trim().toLowerCase();
                  const activeTrack: TrackKey = tab === 'DSA' || tab === 'HLD' || tab === 'DE' || tab === 'LLD' ? tab : todayTrack;
                  const rows = trackQuestions
                    .filter((q) => q.track === activeTrack && (() => {
                      const tags = inferTags(q.id, q.track, q.leetcodeUrl);
                      if (tagFilter !== 'ALL' && !tags.includes(tagFilter)) return false;
                      const st = qLogs[q.id]?.status ?? 'todo';
                      if (statusFilter !== 'ALL' && st !== statusFilter) return false;
                      if (!qLower) return true;
                      const match = q.title.toLowerCase().includes(qLower) || q.topic.toLowerCase().includes(qLower) || q.companies.some((c) => c.toLowerCase().includes(qLower));
                      return match;
                    })())
                    .sort((a, b) => {
                      if (sortBy === 'title') return a.title.localeCompare(b.title);
                      if (sortBy === 'difficulty') return (diffRank[a.difficulty] ?? 9) - (diffRank[b.difficulty] ?? 9);
                      if (sortBy === 'status') {
                        const sa = statusRank[qLogs[a.id]?.status ?? 'todo'] ?? 9;
                        const sb = statusRank[qLogs[b.id]?.status ?? 'todo'] ?? 9;
                        return sa - sb;
                      }
                      return 0;
                    });

                  return (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      <div style={{ fontSize: 12.5, color: '#55665d', fontWeight: 700 }}>
                        Showing {rows.length} questions — click any row to open it in its own focused tab
                      </div>
                      {rows.map((q) => {
                        const st = qLogs[q.id]?.status ?? 'todo';
                        const tags = inferTags(q.id, q.track, q.leetcodeUrl);
                        return (
                          <div
                            key={q.id}
                            onClick={() => {
                              setSelectedQId(q.id);
                              setQuestionOpened(true);
                            }}
                            style={{
                              background: '#ffffff',
                              border: '1px solid #dce3d9',
                              borderRadius: 12,
                              padding: '12px 16px',
                              cursor: 'pointer',
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              gap: 12,
                              flexWrap: 'wrap',
                            }}
                          >
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                              <strong style={{ fontSize: 15, color: '#1f2924' }}>{q.title}</strong>
                              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', fontSize: 11.5 }}>
                                <span style={{ color: '#4a7362', fontWeight: 700 }}>{q.topic}</span>
                                <span>·</span>
                                <span>{q.difficulty}</span>
                                {tags.map((tg) => (
                                  <span key={tg} style={{ padding: '2px 7px', borderRadius: 999, background: '#eef5f0', color: '#27463a', fontWeight: 700 }}>
                                    {tg}
                                  </span>
                                ))}
                              </div>
                            </div>
                            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }} onClick={(e) => e.stopPropagation()}>
                              <span style={{ fontSize: 12, fontWeight: 700, padding: '4px 9px', borderRadius: 8, background: st === 'done' ? '#dcfce7' : '#f1f5f9', color: st === 'done' ? '#166534' : '#334155' }}>
                                {st === 'done' ? 'Done ✅' : st === 'in_progress' ? 'In progress' : 'To do'}
                              </span>
                              {st === 'done' && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setQLogs((prev) => ({
                                      ...prev,
                                      [q.id]: { status: 'todo', runs: prev[q.id]?.runs ?? [] },
                                    }))
                                  }
                                  style={{ padding: '4px 8px', borderRadius: 8, border: '1px solid #fca5a5', background: '#fef2f2', color: '#991b1b', fontSize: 11.5, fontWeight: 700, cursor: 'pointer' }}
                                >
                                  Undo Done
                                </button>
                              )}
                              <span style={{ fontSize: 12.5, fontWeight: 700, color: '#27463a' }}>Open →</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  );
                })()}
              </div>
            ) : (
              <div>
                <button
                  type="button"
                  onClick={() => setQuestionOpened(false)}
                  style={{ padding: '7px 13px', borderRadius: 9, border: '1px solid #cbd5e1', background: '#ffffff', color: '#27463a', fontSize: 12.5, fontWeight: 700, cursor: 'pointer' }}
                >
                  ← Back to {tab === 'DE' ? 'Data Eng' : tab} List
                </button>
              </div>
            )}

            {(tab === 'today' || questionOpened) && (
              <div />
            )}
            
            <article style={{ background: '#ffffff', border: '1px solid #dce3d9', borderRadius: 16, padding: 18, display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 10 }}>
                <div>
                  <div style={{ fontSize: 11.5, fontWeight: 700, color: '#4a7362' }}>
                    {activeQuestion.tier} · {activeQuestion.topic} · Asked at {activeQuestion.companies.join(' · ')}
                  </div>
                  <h1 style={{ margin: '3px 0 4px', fontSize: 21 }}>{activeQuestion.title}</h1>
                  <p style={{ margin: 0, fontSize: 13.5, color: '#55665d' }}>{activeQuestion.summary}</p>
                </div>

                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <select
                    value={activeLog.status}
                    onChange={(e) => setQStatus(e.target.value as 'todo' | 'in_progress' | 'done')}
                    style={{ padding: '6px 10px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 12.5, fontWeight: 700 }}
                  >
                    <option value="todo">To do</option>
                    <option value="in_progress">In progress</option>
                    <option value="done">Done ✅</option>
                  </select>
                  {activeLog.status === 'done' && (
                    <button type="button" onClick={() => setQStatus('todo')} style={{ padding: '6px 10px', borderRadius: 8, border: '1px solid #fca5a5', background: '#fef2f2', color: '#991b1b', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>Undo Done</button>
                  )}
                  {activeQuestion.leetcodeUrl && (
                    <a href={activeQuestion.leetcodeUrl} target="_blank" rel="noopener noreferrer" style={{ padding: '7px 12px', borderRadius: 8, background: '#27463a', color: '#fff', fontSize: 12, fontWeight: 700, textDecoration: 'none' }}>
                      LeetCode ↗
                    </a>
                  )}
                </div>
              </div>

              {/* Per-Question Timer Bar */}
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 10, padding: '10px 14px', borderRadius: 12, background: '#f4f8f5', border: '1px solid #d5e2d8' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                  <span style={{ fontSize: 18, fontWeight: 800, fontVariantNumeric: 'tabular-nums', color: '#27463a' }}>
                    ⏱️ {fmtTime(swSec)}
                  </span>
                  <button type="button" onClick={() => setSwRunning((r) => !r)} style={timerBtn(false)}>
                    {swRunning ? '⏸ Pause' : '▶ Start'}
                  </button>
                  <button type="button" onClick={logRun} disabled={swSec === 0} style={timerBtn(true)}>
                    ✓ End &amp; Log
                  </button>
                  <button type="button" onClick={() => { setSwRunning(false); setSwSec(0); }} style={timerBtn(false)}>
                    ↺ Reset (Distracted)
                  </button>
                </div>

                <button type="button" onClick={() => setShowHistory((h) => !h)} style={timerBtn(false)}>
                  History ({activeLog.runs.length} runs) {showHistory ? '▲' : '▼'}
                </button>
              </div>

              {showHistory && (
                <div style={{ padding: 10, borderRadius: 10, background: '#f8faf7', border: '1px solid #dce3d9', fontSize: 12.5 }}>
                  {activeLog.runs.length === 0 ? (
                    <span>No logged runs yet for this question.</span>
                  ) : (
                    <ul style={{ margin: 0, paddingLeft: 18 }}>
                      {activeLog.runs.map((r, i) => (
                        <li key={i}>{r.date} — {fmtTime(r.seconds)}</li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              {/* Exact Inner Tab Order: 1. Gemini Prompts -> 2. Approach -> 3. Interactive Solution */}
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', borderBottom: '1px solid #e2e8df', paddingBottom: 10 }}>
                <button type="button" style={navBtn(innerTab === 'prompts')} onClick={() => setInnerTab('prompts')}>
                  ✨ 1. Gemini Prompts
                </button>
                <button type="button" style={navBtn(innerTab === 'approach')} onClick={() => setInnerTab('approach')}>
                  📖 2. Approach &amp; Tricks
                </button>
                <button type="button" style={navBtn(innerTab === 'interactive')} onClick={() => setInnerTab('interactive')}>
                  ⚡ 3. Interactive Solution
                </button>
              </div>

              {/* INNER TAB 1: GEMINI PROMPTS */}
              {innerTab === 'prompts' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {prompts.map((p) => (
                    <div key={p.key} style={{ background: '#f8faf7', border: '1px solid #dce3d9', borderRadius: 12, padding: 14 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                        <strong style={{ fontSize: 13.5, color: '#27463a' }}>{p.label}</strong>
                        <button type="button" onClick={() => void copyText(p.key, p.text)} style={{ padding: '5px 11px', borderRadius: 8, border: '1px solid #27463a', background: copiedKey === p.key ? '#27463a' : '#fff', color: copiedKey === p.key ? '#fff' : '#27463a', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>
                          {copiedKey === p.key ? 'Copied ✓' : 'Copy Prompt'}
                        </button>
                      </div>
                      <p style={{ margin: 0, fontSize: 13, lineHeight: 1.5, color: '#334155' }}>{p.text}</p>
                    </div>
                  ))}
                </div>
              )}

              {/* INNER TAB 2: APPROACH & TRICKS */}
              {innerTab === 'approach' && (
                <div style={{ background: '#eef5f0', border: '1px solid #c7d9cc', borderRadius: 12, padding: 14, marginBottom: 10 }}>
                  <strong style={{ fontSize: 13.5, color: '#27463a' }}>Data Flow &amp; Architecture</strong>
                  <p style={{ margin: '6px 0 8px', fontSize: 13, color: '#1f2924' }}>
                    {activeQuestion.flowDescription ?? activeQuestion.summary}
                  </p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {(activeQuestion.conceptsUsed ?? [activeQuestion.topic]).map((c) => (
                      <span key={c} style={{ padding: '3px 9px', borderRadius: 999, background: '#ffffff', border: '1px solid #cbd5e1', fontSize: 11.5, fontWeight: 700, color: '#27463a' }}>
                        {c}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              {innerTab === 'approach' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div style={{ background: '#f8faf7', border: '1px solid #dce3d9', borderRadius: 12, padding: 14 }}>
                    <strong style={{ fontSize: 14, color: '#27463a' }}>Step-by-Step Approach</strong>
                    <ol style={{ margin: '8px 0 0', paddingLeft: 20, fontSize: 13.5, lineHeight: 1.55 }}>
                      {activeQuestion.approachSteps.map((s, i) => <li key={i}>{s}</li>)}
                    </ol>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 10 }}>
                    <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 12, padding: 14 }}>
                      <strong style={{ fontSize: 13.5, color: '#166534' }}>Tricks &amp; Mental Models</strong>
                      <ul style={{ margin: '6px 0 0', paddingLeft: 18, fontSize: 13, lineHeight: 1.5 }}>
                        {activeQuestion.tricks.map((t, i) => <li key={i}>{t}</li>)}
                      </ul>
                    </div>
                    <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 12, padding: 14 }}>
                      <strong style={{ fontSize: 13.5, color: '#991b1b' }}>Drawbacks &amp; Failure Modes</strong>
                      <ul style={{ margin: '6px 0 0', paddingLeft: 18, fontSize: 13, lineHeight: 1.5 }}>
                        {activeQuestion.drawbacks.map((d, i) => <li key={i}>{d}</li>)}
                      </ul>
                    </div>
                  </div>
                </div>
              )}

              {/* INNER TAB 3: INTERACTIVE SOLUTION */}
              {innerTab === 'interactive' && (
                <div>
                  {activeQuestion.track === 'DSA' && activeQuestion.dsaApproaches ? (
                    <DsaVisualizer approaches={activeQuestion.dsaApproaches} />
                  ) : activeQuestion.systemBlueprint ? (
                    <SystemPlayground idKey={activeQuestion.id} blueprint={activeQuestion.systemBlueprint} />
                  ) : null}
                </div>
              )}
            </article>
          </>
        )}
      </main>
    </div>
  );
};

const statCard: React.CSSProperties = {
  background: '#ffffff',
  border: '1px solid #dce3d9',
  borderRadius: 14,
  padding: 16,
};

const timerBtn = (primary: boolean): React.CSSProperties => ({
  padding: '6px 11px',
  borderRadius: 8,
  border: primary ? 'none' : '1px solid #cbd5e1',
  background: primary ? '#27463a' : '#ffffff',
  color: primary ? '#ffffff' : '#1f2924',
  fontSize: 12,
  fontWeight: 700,
  cursor: 'pointer',
});

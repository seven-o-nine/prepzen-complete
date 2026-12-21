import React, { useState, useEffect } from 'react';
import {
  Bookmark,
  ExternalLink,
  Coffee,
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
import { DbArchitectureStudio } from './DbArchitectureStudio';
import { ScaleCalculatorTab } from './ScaleCalculatorTab';
import { StorageEncyclopedia } from './StorageEncyclopedia';
import { LatencyEndToEndStudio } from './LatencyEndToEndStudio';
import { BooksConceptsStudio } from './BooksConceptsStudio';
import { PomodoroWatch } from './PomodoroWatch';
import { UserBookmarksPanel } from './UserBookmarksPanel';
import { DatabaseAdminPanel } from './DatabaseAdminPanel';
import { InfoButton } from './InfoButton';
import { useAuth } from '../context/AuthContext';
import { usePrepZenData } from '../context/PrepZenDataContext';

type TopSection =
  | 'SYSTEM_LAB'
  | 'BOOKS_PAPERS'
  | 'BOOKMARKS'
  | 'BEHAVIOURAL'
  | 'POMODORO'
  | 'REST'
  | 'DATABASE';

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

interface PrepZenV5Props {
  legacyTracker?: React.ReactNode;
}

const SD_SUBTABS: { id: SdSubTab; label: string; icon: LucideIcon }[] = [
  { id: 'LATENCY', label: 'Latency & Map', icon: Activity },
  { id: 'DB_LAB', label: 'DB & Swap Lab', icon: Database },
  { id: 'SCALE_CALC', label: 'Scale & Calc', icon: Activity },
  { id: 'PLAYBOOK', label: 'What to Use When', icon: Compass },
  { id: 'DB_CHOOSER', label: 'DB Chooser Matrix', icon: Sliders },
  { id: 'LIMITS', label: 'Limits & Sizes', icon: HardDrive },
  { id: 'MISTAKES', label: 'Design Mistakes', icon: AlertTriangle },
  { id: 'DB_PITFALLS', label: 'DB Pitfalls', icon: Database },
  { id: 'INCIDENTS', label: 'Prod Incidents', icon: AlertTriangle },
  { id: 'CARDS', label: 'Flashcards', icon: Brain },
  { id: 'QUIZ', label: 'Quick Quiz', icon: HelpCircle },
];

export const PrepZenV5: React.FC<PrepZenV5Props> = () => {
  const auth = useAuth();
  const {
    data,
    isFromFirestore,
    progress,
    toggleBehaviouralPracticed,
    toggleMasteredCard,
    recordQuizAnswer,
  } = usePrepZenData();

  const [section, setSection] = useState<TopSection>('SYSTEM_LAB');
  const [booksSubView, setBooksSubView] = useState<'CHAPTERS' | 'PAPERS'>('CHAPTERS');
  const [sdSubTab, setSdSubTab] = useState<SdSubTab>('LATENCY');

  const [showAdminModal, setShowAdminModal] = useState(false);
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPass, setAdminPass] = useState('');
  const [adminBusy, setAdminBusy] = useState(false);

  const [paperDomain, setPaperDomain] = useState<string>('All');
  const [selectedPaperId, setSelectedPaperId] = useState<string>('dynamo');
  const [copiedPromptId, setCopiedPromptId] = useState<string | null>(null);

  const [cardIndex, setCardIndex] = useState<number>(0);
  const [revealAnswer, setRevealAnswer] = useState<boolean>(false);

  const [quizIndex, setQuizIndex] = useState<number>(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);

  useEffect(() => {
    const firstPaper = data.papersShelf.items[0];
    if (firstPaper && !data.papersShelf.items.some((p) => p.id === selectedPaperId)) {
      setSelectedPaperId(firstPaper.id);
    }
  }, [data.papersShelf.items, selectedPaperId]);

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

  const latencyNumbers = data.sdHandbook.latencyNumbers;
  const activeCard = latencyNumbers[cardIndex % Math.max(1, latencyNumbers.length)];
  const activeQuiz = quizDeck[quizIndex % quizDeck.length];

  const sections: { id: TopSection; label: string; icon: LucideIcon }[] = [
    { id: 'SYSTEM_LAB', label: 'System Design Lab', icon: Hash },
    { id: 'BOOKS_PAPERS', label: 'Books & Papers', icon: BookOpen },
    { id: 'BOOKMARKS', label: 'Track Bookmarks', icon: Bookmark },
    { id: 'BEHAVIOURAL', label: 'Behavioural Bank', icon: Users },
    { id: 'POMODORO', label: 'Pomodoro Watch', icon: Activity },
    { id: 'REST', label: 'Rest & Recharge', icon: Coffee },
    { id: 'DATABASE', label: 'DB & Sync', icon: Database },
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
      {/* Top Navigation */}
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
            maxWidth: '1320px',
            margin: '0 auto',
            padding: '12px 20px',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '10px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ width: '32px', height: '32px', borderRadius: '9px', backgroundColor: '#eef2ff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Layers size={18} color="#4f46e5" />
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: '16px', lineHeight: 1.1 }}>PrepZen Studio</div>
              <div style={{ fontSize: '10px', color: isFromFirestore ? '#15803d' : '#b45309', fontWeight: 600 }}>
                {isFromFirestore ? '● Live Firestore DB' : '● Seed Mode (DB → Seed)'}
              </div>
            </div>
          </div>

          <nav style={{ display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
            {sections.map((sec) => {
              const Icon = sec.icon;
              const active = section === sec.id;
              return (
                <button
                  key={sec.id}
                  onClick={() => setSection(sec.id)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '5px',
                    padding: '7px 11px',
                    borderRadius: '9px',
                    border: active ? '1.5px solid #0f766e' : '1px solid #e2e8f0',
                    backgroundColor: active ? '#f0fdfa' : '#ffffff',
                    color: active ? '#0f766e' : '#334155',
                    fontSize: '12px',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  <Icon size={13} />
                  <span>{sec.label}</span>
                </button>
              );
            })}
          </nav>

          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
            {auth.isAuthenticated ? (
              <>
                <span style={{ fontSize: '11px', fontWeight: 700, color: auth.isAdmin ? '#0f766e' : '#334155', background: auth.isAdmin ? '#f0fdfa' : '#f1f5f9', padding: '5px 9px', borderRadius: '999px' }}>
                  {auth.isAdmin ? `Admin · ${auth.email}` : auth.email}
                </span>
                <button
                  onClick={() => void auth.logout()}
                  style={{ padding: '6px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#fff', fontSize: '11px', fontWeight: 600, cursor: 'pointer' }}
                >
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => void auth.signInWithGmail()}
                  style={{ padding: '7px 11px', borderRadius: '8px', border: 'none', background: '#2563eb', color: '#fff', fontSize: '11px', fontWeight: 600, cursor: 'pointer' }}
                >
                  Sign in with Gmail
                </button>
                <button
                  onClick={() => {
                    auth.clearError();
                    setShowAdminModal(true);
                  }}
                  style={{ padding: '7px 11px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#faf8f5', color: '#0f172a', fontSize: '11px', fontWeight: 600, cursor: 'pointer' }}
                >
                  Admin
                </button>
              </>
            )}
          </div>
        </div>
        {auth.authError && (
          <div style={{ maxWidth: '1320px', margin: '0 auto', padding: '0 20px 10px 20px', fontSize: '12px', color: '#dc2626', fontWeight: 600 }}>
            {auth.authError}
          </div>
        )}
      </header>

      <main style={{ maxWidth: '1320px', margin: '0 auto', padding: '24px 20px' }}>
        {/* 1. SYSTEM DESIGN LAB */}
        {section === 'SYSTEM_LAB' && (
          <div style={{ display: 'grid', gap: '18px' }}>
            <section style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '20px' }}>
              <div style={{ fontSize: '11px', fontWeight: 700, color: '#0f766e', textTransform: 'uppercase' }}>
                Pillar 1 · System Design Lab
              </div>
              <h1 style={{ fontSize: '25px', fontWeight: 700, margin: '4px 0 6px 0' }}>
                Numbers, Architecture Swapper, Storage Encyclopedia & Incidents
              </h1>
              <p style={{ margin: 0, fontSize: '14px', color: '#475569', lineHeight: 1.55 }}>
                Backed by Cloud Firestore. Click any blue (i) button for complete plain-English explanations.
              </p>

              <div style={{ marginTop: '14px', padding: '12px 14px', borderRadius: '12px', backgroundColor: '#faf8f5', border: '1px solid #e2e8f0', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}>
                <div style={{ fontSize: '12px', color: '#334155' }}>
                  <strong style={{ color: '#0f766e' }}>Gemini Interactive Builder Prompt:</strong>{' '}
                  Generate flow graphs, Mermaid/SVG diagrams, and live QPS/failure simulators for any topic.
                </div>
                <button
                  onClick={() => {
                    navigator.clipboard?.writeText(data.papersShelf.interactivePrompt);
                    setCopiedPromptId('SD_LAB_INTERACTIVE');
                    setTimeout(() => setCopiedPromptId(null), 1800);
                  }}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '6px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', backgroundColor: '#ffffff', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
                >
                  {copiedPromptId === 'SD_LAB_INTERACTIVE' ? <Check size={13} color="#16a34a" /> : <Copy size={13} />}
                  <span>{copiedPromptId === 'SD_LAB_INTERACTIVE' ? 'Copied' : 'Copy Interactive Prompt'}</span>
                </button>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '7px', marginTop: '14px' }}>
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
                        gap: '5px',
                        padding: '7px 11px',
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
              <div style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '14px', overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                  <thead>
                    <tr style={{ background: '#faf8f5', textAlign: 'left', borderBottom: '1px solid #e2e8f0' }}>
                      <th style={{ padding: '12px 14px' }}>Access Pattern</th>
                      <th style={{ padding: '12px 14px' }}>Latency</th>
                      <th style={{ padding: '12px 14px' }}>Primary Pick</th>
                      <th style={{ padding: '12px 14px' }}>Scale / Alt</th>
                      <th style={{ padding: '12px 14px' }}>Modeling Rule</th>
                      <th style={{ padding: '12px 14px', textAlign: 'center' }}>Info</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.sdHandbook.dbChooserMatrix.map((row) => (
                      <tr key={row.accessPattern} style={{ borderBottom: '1px solid #f1f5f9' }}>
                        <td style={{ padding: '12px 14px', fontWeight: 600 }}>{row.accessPattern}</td>
                        <td style={{ padding: '12px 14px', color: '#4f46e5', fontWeight: 600 }}>{row.latencyTarget}</td>
                        <td style={{ padding: '12px 14px', color: '#0f766e', fontWeight: 600 }}>{row.primaryPick}</td>
                        <td style={{ padding: '12px 14px', color: '#475569' }}>{row.secondaryPick}</td>
                        <td style={{ padding: '12px 14px', color: '#334155' }}>{row.modelingRule}</td>
                        <td style={{ padding: '12px 14px', textAlign: 'center' }}>
                          <InfoButton
                            title={row.primaryPick}
                            subtitle={row.accessPattern}
                            body={`When your workload requires "${row.accessPattern}" with a latency budget of ${row.latencyTarget}, start with ${row.primaryPick}.\n\nAs scale or global multi-region requirements grow, evaluate ${row.secondaryPick}. Core modeling rule: ${row.modelingRule}`}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {sdSubTab === 'LIMITS' && (
              <div style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '14px', overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                  <thead>
                    <tr style={{ background: '#faf8f5', textAlign: 'left', borderBottom: '1px solid #e2e8f0' }}>
                      <th style={{ padding: '12px 16px' }}>Entity</th>
                      <th style={{ padding: '12px 16px' }}>Rule of Thumb</th>
                      <th style={{ padding: '12px 16px' }}>Notes</th>
                      <th style={{ padding: '12px 16px', textAlign: 'center' }}>Info</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.sdHandbook.limitsAndSizes.map((row) => (
                      <tr key={row.entity} style={{ borderBottom: '1px solid #f1f5f9' }}>
                        <td style={{ padding: '12px 16px', fontWeight: 600 }}>{row.entity}</td>
                        <td style={{ padding: '12px 16px', color: '#0f766e', fontWeight: 600 }}>{row.ruleOfThumb}</td>
                        <td style={{ padding: '12px 16px', color: '#475569' }}>{row.notes}</td>
                        <td style={{ padding: '12px 16px', textAlign: 'center' }}>
                          <InfoButton
                            title={row.entity}
                            subtitle={row.ruleOfThumb}
                            body={`${row.entity} should typically stay within ${row.ruleOfThumb}.\n\n${row.notes}\n\nExceeding these operational envelopes tends to trigger non-linear tail latency spikes, memory pressure, slow rebalancing, or retry cascades during partial outages.`}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {sdSubTab === 'MISTAKES' && (
              <div style={{ display: 'grid', gap: '12px' }}>
                {data.sdHandbook.designMistakes.map((m) => (
                  <div key={m.id} style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '14px', padding: '18px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                      <h3 style={{ margin: 0, fontSize: '16px' }}>{m.mistake}</h3>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontSize: '11px', fontWeight: 700, padding: '3px 9px', borderRadius: '999px', background: '#fef2f2', color: '#b91c1c' }}>{m.severity}</span>
                        <InfoButton
                          title={m.mistake}
                          subtitle={`Severity: ${m.severity}`}
                          body={`Why this hurts in production: ${m.mistake}.\n\nRecommended fix: ${m.fix}\n\nInterviewers typically probe this by asking: "${m.l5Probe}"`}
                        />
                      </div>
                    </div>
                    <p style={{ margin: '8px 0', fontSize: '13px', color: '#0f766e' }}><strong>Fix:</strong> {m.fix}</p>
                    <p style={{ margin: 0, fontSize: '13px', color: '#475569' }}><strong>L5 probe:</strong> {m.l5Probe}</p>
                  </div>
                ))}
              </div>
            )}

            {sdSubTab === 'DB_PITFALLS' && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '14px' }}>
                {data.sdHandbook.dbPitfalls.map((p) => (
                  <div key={p.id} style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '14px', padding: '18px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                      <div style={{ fontSize: '12px', fontWeight: 700, color: '#0d9488' }}>{p.dbFamily}</div>
                      <InfoButton
                        title={p.pitfall}
                        subtitle={p.dbFamily}
                        body={`Observed symptom: ${p.symptom}\n\nHow to mitigate: ${p.mitigation}\n\nCalling out these internals unprompted separates L5/Staff answers from generic textbook designs.`}
                      />
                    </div>
                    <h3 style={{ margin: '6px 0', fontSize: '16px' }}>{p.pitfall}</h3>
                    <p style={{ margin: '0 0 8px 0', fontSize: '13px', color: '#b91c1c' }}>Symptom: {p.symptom}</p>
                    <p style={{ margin: 0, fontSize: '13px', color: '#334155' }}>Mitigation: {p.mitigation}</p>
                  </div>
                ))}
              </div>
            )}

            {sdSubTab === 'INCIDENTS' && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '14px' }}>
                {data.sdHandbook.prodIncidents.map((inc) => (
                  <div key={inc.id} style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '14px', padding: '18px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontSize: '11px', fontWeight: 700, color: '#0f766e' }}>{inc.domain}</span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span style={{ fontSize: '11px', fontWeight: 700, padding: '2px 8px', borderRadius: '999px', background: inc.severity === 'SEV-1' ? '#fef2f2' : '#fffbeb', color: inc.severity === 'SEV-1' ? '#b91c1c' : '#b45309' }}>
                          {inc.severity}
                        </span>
                        <InfoButton
                          title={inc.title}
                          subtitle={`${inc.domain} · ${inc.severity}`}
                          body={`Symptoms:\n${inc.symptoms}\n\nRoot cause:\n${inc.rootCause}\n\nImmediate mitigation:\n${inc.immediateFix}\n\nLong-term guardrail:\n${inc.preventiveGuardrail}\n\nL5 interview takeaway:\n${inc.interviewTakeaway}`}
                        />
                      </div>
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

            {sdSubTab === 'CARDS' && activeCard && (
              <div style={{ maxWidth: '680px', margin: '0 auto', background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '26px', display: 'grid', gap: '10px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ fontSize: '12px', color: '#0f766e', fontWeight: 700 }}>
                    {activeCard.tier} · Mastered: {progress.masteredCardIds.length}/{latencyNumbers.length}
                  </div>
                  <InfoButton
                    title={`${activeCard.operation} (${activeCard.value})`}
                    subtitle={activeCard.tier}
                    body={`${activeCard.impact}\n\n${activeCard.deepDescription}\n\nKey pointers:\n• ${activeCard.pointers.join('\n• ')}`}
                  />
                </div>
                <h2 style={{ margin: '4px 0' }}>{activeCard.operation}</h2>
                {revealAnswer ? (
                  <div>
                    <div style={{ fontSize: '20px', fontWeight: 700, color: '#4f46e5', margin: '8px 0' }}>{activeCard.value}</div>
                    <p style={{ color: '#334155', lineHeight: 1.6 }}>{activeCard.deepDescription}</p>
                  </div>
                ) : (
                  <p style={{ color: '#64748b' }}>Recall the latency/scale anchor and why it matters, then reveal.</p>
                )}
                <div style={{ display: 'flex', gap: '10px', marginTop: '12px', flexWrap: 'wrap' }}>
                  <button onClick={() => setRevealAnswer((r) => !r)} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '9px 14px', borderRadius: '9px', border: '1px solid #cbd5e1', background: '#faf8f5', cursor: 'pointer' }}>
                    {revealAnswer ? <EyeOff size={15} /> : <Eye size={15} />}
                    <span>{revealAnswer ? 'Hide' : 'Reveal'}</span>
                  </button>
                  <button
                    onClick={() => toggleMasteredCard(activeCard.operation)}
                    style={{
                      padding: '9px 14px',
                      borderRadius: '9px',
                      border: '1px solid #0d9488',
                      background: progress.masteredCardIds.includes(activeCard.operation) ? '#0d9488' : '#fff',
                      color: progress.masteredCardIds.includes(activeCard.operation) ? '#fff' : '#0f766e',
                      cursor: 'pointer',
                    }}
                  >
                    {progress.masteredCardIds.includes(activeCard.operation) ? 'Mastered ✓' : 'Mark Mastered'}
                  </button>
                  <button
                    onClick={() => {
                      setRevealAnswer(false);
                      setCardIndex((i) => (i + 1) % latencyNumbers.length);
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
                <div style={{ fontSize: '12px', color: '#64748b', marginBottom: '8px' }}>
                  Saved Score: <strong>{progress.quizScore}</strong> / {progress.quizAnswered} · Streak: <strong>{progress.quizStreak}</strong>
                </div>
                <h2 style={{ margin: '0 0 16px 0', fontSize: '19px' }}>{activeQuiz.q}</h2>
                <div style={{ display: 'grid', gap: '10px' }}>
                  {activeQuiz.options.map((opt, idx) => (
                    <button
                      key={opt}
                      onClick={() => {
                        if (selectedOption !== null) return;
                        setSelectedOption(idx);
                        recordQuizAnswer(idx === activeQuiz.ans);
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
            <section style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '20px', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
              <div>
                <div style={{ fontSize: '11px', fontWeight: 700, color: '#4f46e5', textTransform: 'uppercase' }}>
                  Pillar 2 · Books & Research Papers
                </div>
                <h1 style={{ fontSize: '24px', fontWeight: 700, margin: '4px 0' }}>
                  Chapter Concepts, Mind Maps & Papers Shelf
                </h1>
                <p style={{ margin: 0, fontSize: '13px', color: '#475569' }}>
                  Loaded from Firestore (<code>books/*</code> & <code>catalog/papersShelf</code>) with copyable Gemini interactive prompts.
                </p>
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  onClick={() => setBooksSubView('CHAPTERS')}
                  style={{ padding: '8px 14px', borderRadius: '9px', border: booksSubView === 'CHAPTERS' ? '1.5px solid #4f46e5' : '1px solid #e2e8f0', backgroundColor: booksSubView === 'CHAPTERS' ? '#eef2ff' : '#ffffff', color: booksSubView === 'CHAPTERS' ? '#4338ca' : '#334155', fontWeight: 600, fontSize: '13px', cursor: 'pointer' }}
                >
                  Book Chapters
                </button>
                <button
                  onClick={() => setBooksSubView('PAPERS')}
                  style={{ padding: '8px 14px', borderRadius: '9px', border: booksSubView === 'PAPERS' ? '1.5px solid #0f766e' : '1px solid #e2e8f0', backgroundColor: booksSubView === 'PAPERS' ? '#f0fdfa' : '#ffffff', color: booksSubView === 'PAPERS' ? '#0f766e' : '#334155', fontWeight: 600, fontSize: '13px', cursor: 'pointer' }}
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
                    <a href={data.papersShelf.sourceUrl} target="_blank" rel="noopener noreferrer" style={{ color: '#0f766e', fontWeight: 600 }}>
                      arpitbhayani.me/papershelf
                    </a>
                    .
                  </p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                    {['All', 'Storage & Consensus', 'Streaming & Logs', 'Distributed Systems', 'Data & Query Engines'].map((dom) => (
                      <button
                        key={dom}
                        onClick={() => setPaperDomain(dom)}
                        style={{ padding: '6px 12px', borderRadius: '999px', border: paperDomain === dom ? '1.5px solid #0f766e' : '1px solid #e2e8f0', backgroundColor: paperDomain === dom ? '#f0fdfa' : '#ffffff', color: paperDomain === dom ? '#0f766e' : '#334155', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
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
                        navigator.clipboard?.writeText(data.papersShelf.masterPrompt);
                        setCopiedPromptId('MASTER');
                        setTimeout(() => setCopiedPromptId(null), 1800);
                      }}
                      style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '6px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', backgroundColor: '#faf8f5', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
                    >
                      {copiedPromptId === 'MASTER' ? <Check size={14} color="#16a34a" /> : <Copy size={14} />}
                      <span>{copiedPromptId === 'MASTER' ? 'Copied' : 'Copy Template'}</span>
                    </button>
                  </div>
                  <pre style={{ margin: 0, whiteSpace: 'pre-wrap', fontSize: '12px', color: '#334155', background: '#faf8f5', padding: '12px', borderRadius: '10px' }}>
                    {data.papersShelf.masterPrompt}
                  </pre>
                </section>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '14px' }}>
                  {data.papersShelf.items
                    .filter((p) => paperDomain === 'All' || p.domain === paperDomain)
                    .map((paper) => {
                      const isSelected = paper.id === selectedPaperId;
                      return (
                        <div
                          key={paper.id}
                          onClick={() => setSelectedPaperId(paper.id)}
                          style={{ backgroundColor: '#ffffff', border: isSelected ? '1.5px solid #0f766e' : '1px solid #e2e8f0', borderRadius: '14px', padding: '18px', cursor: 'pointer', display: 'grid', gap: '8px' }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '11px' }}>
                            <span style={{ fontWeight: 700, color: '#0f766e' }}>{paper.domain} · {paper.org} ({paper.year})</span>
                            <InfoButton
                              title={paper.title}
                              subtitle={`${paper.org} · ${paper.year}`}
                              body={`What existed before:\n${paper.beforeState}\n\nProblem solved:\n${paper.problemSolved}\n\nKey numbers / mechanisms:\n• ${paper.keyNumbers.join('\n• ')}\n\nTrade-offs & failure modes:\n${paper.tradeoffs}`}
                            />
                          </div>
                          <a href={paper.url} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()} style={{ color: '#1d4ed8', fontWeight: 700, fontSize: '15px', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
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
                            style={{ marginTop: '4px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '6px', padding: '8px 12px', borderRadius: '9px', border: '1px solid #cbd5e1', backgroundColor: copiedPromptId === paper.id ? '#f0fdf4' : '#faf8f5', color: copiedPromptId === paper.id ? '#15803d' : '#0f172a', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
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

        {/* 3. TRACK BOOKMARKS (Per-user Firestore vault) */}
        {section === 'BOOKMARKS' && (
          <UserBookmarksPanel
            onOpenAdminLogin={() => {
              auth.clearError();
              setShowAdminModal(true);
            }}
          />
        )}

        {/* 4. BEHAVIOURAL BANK */}
        {section === 'BEHAVIOURAL' && (
          <div style={{ display: 'grid', gap: '14px' }}>
            <section style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '20px' }}>
              <div style={{ fontSize: '11px', fontWeight: 700, color: '#4f46e5', textTransform: 'uppercase' }}>
                Pillar 4 · Behavioural Bank (Synced to Firestore)
              </div>
              <h1 style={{ fontSize: '24px', fontWeight: 700, margin: '4px 0 6px 0' }}>
                STAR Prompts & Senior Ownership Signals
              </h1>
              <p style={{ margin: 0, fontSize: '13px', color: '#475569' }}>
                Practiced: <strong>{progress.practicedBehaviouralIds.length}</strong> / {data.behavioural.questions.length}
              </p>
            </section>

            {data.behavioural.questions.map((item) => {
              const done = progress.practicedBehaviouralIds.includes(item.id);
              return (
                <div key={item.id} style={{ background: '#ffffff', border: done ? '1.5px solid #0d9488' : '1px solid #e2e8f0', borderRadius: '14px', padding: '18px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', alignItems: 'flex-start' }}>
                    <div>
                      <span style={{ fontSize: '11px', fontWeight: 700, color: '#4f46e5' }}>{item.competency}</span>
                      <h3 style={{ margin: '6px 0' }}>{item.question}</h3>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
                      <InfoButton
                        title={item.competency}
                        subtitle="L5 Behavioural Coaching"
                        body={`${item.question}\n\nSTAR Guide:\n${item.starPrompt}\n\n${item.fullDescription || ''}\n\nKey signals interviewers look for: ${item.keySignals.join(', ')}.`}
                      />
                      <button
                        onClick={() => toggleBehaviouralPracticed(item.id)}
                        style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', padding: '6px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', background: done ? '#f0fdf4' : '#faf8f5', cursor: 'pointer', fontSize: '12px', fontWeight: 600 }}
                      >
                        <CheckCircle2 size={14} />
                        <span>{done ? 'Practiced' : 'Mark done'}</span>
                      </button>
                    </div>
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

        {/* 5. POMODORO WATCH */}
        {section === 'POMODORO' && (
          <PomodoroWatch userKey={auth.uid || 'guest'} isSignedIn={Boolean(auth.user)} />
        )}

        {/* 6. REST & RECHARGE */}
        {section === 'REST' && (
          <div style={{ display: 'grid', gap: '14px' }}>
            <section style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '20px' }}>
              <div style={{ fontSize: '11px', fontWeight: 700, color: '#be123c', textTransform: 'uppercase' }}>
                Pillar 6 · Rest & Recharge
              </div>
              <h1 style={{ fontSize: '24px', fontWeight: 700, margin: '4px 0' }}>Reset Between Deep-Dive Blocks</h1>
              <p style={{ margin: 0, fontSize: '13px', color: '#475569' }}>
                Short breathing, memory, and recovery exercises so you stay sharp across multi-hour interview prep.
              </p>
            </section>
            <RestHub />
          </div>
        )}

        {/* 7. DATABASE & SYNC CONSOLE */}
        {section === 'DATABASE' && (
          <DatabaseAdminPanel
            onOpenAdminLogin={() => {
              auth.clearError();
              setShowAdminModal(true);
            }}
          />
        )}

        {/* Admin Firebase Auth Modal */}
        {showAdminModal && (
          <div
            onClick={() => setShowAdminModal(false)}
            style={{ position: 'fixed', inset: 0, background: 'rgba(15, 23, 42, 0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999, padding: '20px' }}
          >
            <form
              onClick={(e) => e.stopPropagation()}
              onSubmit={async (e) => {
                e.preventDefault();
                setAdminBusy(true);
                const ok = await auth.signInAsAdmin(adminEmail, adminPass);
                setAdminBusy(false);
                if (ok) {
                  setShowAdminModal(false);
                  setAdminEmail('');
                  setAdminPass('');
                }
              }}
              style={{ background: '#ffffff', borderRadius: '16px', padding: '24px', width: '100%', maxWidth: '400px', display: 'grid', gap: '12px' }}
            >
              <h3 style={{ margin: 0, fontSize: '18px' }}>Admin Sign-In (Firestore Write Access)</h3>
              <p style={{ margin: 0, fontSize: '12px', color: '#475569', lineHeight: 1.5 }}>
                Recommended: click <strong>Sign in with Gmail</strong> using your configured Admin Gmail address. Or sign in with Firebase Email/Password below.
              </p>
              <button
                type="button"
                onClick={async () => {
                  await auth.signInWithGmail();
                  setShowAdminModal(false);
                }}
                style={{ padding: '10px', borderRadius: '9px', border: 'none', background: '#2563eb', color: '#fff', fontWeight: 600, fontSize: '13px', cursor: 'pointer' }}
              >
                Continue with Admin Google Account
              </button>
              <div style={{ textAlign: 'center', fontSize: '11px', color: '#94a3b8' }}>— OR Firebase Email/Password —</div>
              <input type="email" placeholder="Admin email" value={adminEmail} onChange={(e) => setAdminEmail(e.target.value)} style={{ padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }} />
              <input type="password" placeholder="Admin password" value={adminPass} onChange={(e) => setAdminPass(e.target.value)} style={{ padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }} />
              {auth.authError && <div style={{ fontSize: '12px', color: '#dc2626' }}>{auth.authError}</div>}
              <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => setShowAdminModal(false)} style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#fff', cursor: 'pointer' }}>
                  Cancel
                </button>
                <button type="submit" disabled={adminBusy} style={{ padding: '8px 16px', borderRadius: '8px', border: 'none', background: '#0f766e', color: '#fff', fontWeight: 600, cursor: 'pointer' }}>
                  {adminBusy ? 'Signing in...' : 'Sign In'}
                </button>
              </div>
            </form>
          </div>
        )}
      </main>
    </div>
  );
};

export default PrepZenV5;


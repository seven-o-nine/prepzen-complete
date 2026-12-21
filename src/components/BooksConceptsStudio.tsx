import React, { useState, useMemo } from 'react';
import {
  BookOpen,
  Search,
  GitBranch,
  AlertTriangle,
  Sparkles,
  Layers,
  Copy,
  Check,
  Eye,
  EyeOff,
  ChevronRight,
} from 'lucide-react';
import { type BookChapter, type BookConcept } from '../data/ddiaBook';
import { usePrepZenData } from '../context/PrepZenDataContext';

type BookId = 'DDIA' | 'DBI';
type ConceptPage = 'SUMMARY' | 'DIAGRAM' | 'PITFALLS' | 'INTERACTIVE' | 'GEMINI';

function buildGeminiPrompt(bookTitle: string, chapter: BookChapter, concept: BookConcept): string {
  return [
    'You are a Staff Distributed Systems Engineer AND interactive systems builder inside Gemini.',
    `Book: ${bookTitle}`,
    `Chapter ${chapter.number}: ${chapter.title}`,
    `Concept: ${concept.title}`,
    '',
    'Generate ALL of the following:',
    '1. **Interactive Flow Graph & Diagram**: Render a Mermaid flowchart/sequence diagram + ASCII state view covering normal writes, reads, retries, and failure paths.',
    '2. **Interactive System Simulator**: Build a self-contained interactive React/HTML widget (sliders/toggles for QPS, skew, replication lag, cache hit rate, and node/AZ outage) that updates live p99 latency & failure alerts.',
    '3. **First-Principles & Production Mapping**: Plain-English summary + how Kafka, PostgreSQL, RocksDB, Cassandra, or Iceberg behave here.',
    '4. **Pitfalls & Edge Cases**: Top 3 subtle bugs/race conditions with exact mitigations.',
    '5. **Interactive L5 Q&A**: Ask me 1 architectural trade-off question at a time and wait for my answer before grading.',
  ].join('\n');
}

export const BooksConceptsStudio: React.FC = () => {
  const { data: liveDb } = usePrepZenData();
  const DDIA_CHAPTERS = liveDb.ddiaChapters;
  const DB_INTERNALS_CHAPTERS = liveDb.dbInternalsChapters;
  const [activeBook, setActiveBook] = useState<BookId>('DDIA');
  const [search, setSearch] = useState('');
  const [selectedChapterId, setSelectedChapterId] = useState<string>(DDIA_CHAPTERS[0].id);
  const [selectedConceptId, setSelectedConceptId] = useState<string>(DDIA_CHAPTERS[0].concepts[0].id);
  const [activePage, setActivePage] = useState<ConceptPage>('SUMMARY');
  const [showAnswer, setShowAnswer] = useState(false);
  const [copied, setCopied] = useState(false);

  const chapters = activeBook === 'DDIA' ? DDIA_CHAPTERS : DB_INTERNALS_CHAPTERS;
  const bookTitle =
    activeBook === 'DDIA'
      ? 'Designing Data-Intensive Applications (Martin Kleppmann)'
      : 'Database Internals (Alex Petrov)';

  const filteredChapters = useMemo(() => {
    if (!search.trim()) return chapters;
    const q = search.toLowerCase();
    return chapters
      .map((ch) => ({
        ...ch,
        concepts: ch.concepts.filter(
          (c) =>
            c.title.toLowerCase().includes(q) ||
            c.easySummary.toLowerCase().includes(q) ||
            c.mindMapNodes.some((n) => n.toLowerCase().includes(q)) ||
            ch.title.toLowerCase().includes(q)
        ),
      }))
      .filter((ch) => ch.concepts.length > 0);
  }, [chapters, search]);

  const currentChapter =
    filteredChapters.find((c) => c.id === selectedChapterId) || filteredChapters[0] || chapters[0];
  const currentConcept =
    currentChapter.concepts.find((c) => c.id === selectedConceptId) || currentChapter.concepts[0];

  const handleSwitchBook = (book: BookId) => {
    setActiveBook(book);
    setSearch('');
    const list = book === 'DDIA' ? DDIA_CHAPTERS : DB_INTERNALS_CHAPTERS;
    setSelectedChapterId(list[0].id);
    setSelectedConceptId(list[0].concepts[0].id);
    setActivePage('SUMMARY');
    setShowAnswer(false);
  };

  const handleSelectChapter = (ch: BookChapter) => {
    setSelectedChapterId(ch.id);
    setSelectedConceptId(ch.concepts[0].id);
    setActivePage('SUMMARY');
    setShowAnswer(false);
  };

  const handleSelectConcept = (c: BookConcept) => {
    setSelectedConceptId(c.id);
    setActivePage('SUMMARY');
    setShowAnswer(false);
  };

  const geminiPrompt = buildGeminiPrompt(bookTitle, currentChapter, currentConcept);

  return (
    <div style={{ display: 'grid', gap: '18px' }}>
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '12px',
        }}
      >
        <div>
          <h1 style={{ fontSize: '26px', fontWeight: 700, margin: '0 0 4px 0' }}>
            Books & Concepts Studio
          </h1>
          <p style={{ margin: 0, color: '#475569', fontSize: '14px' }}>
            Chapter-by-chapter easy-language guides, mind maps, pitfalls, comparisons, and Gemini drills from DDIA & Database Internals.
          </p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          <button
            onClick={() => handleSwitchBook('DDIA')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '8px 14px',
              borderRadius: '10px',
              border: activeBook === 'DDIA' ? '1.5px solid #4f46e5' : '1px solid #e2e8f0',
              backgroundColor: activeBook === 'DDIA' ? '#4f46e5' : '#ffffff',
              color: activeBook === 'DDIA' ? '#ffffff' : '#334155',
              fontSize: '13px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            <BookOpen size={14} />
            <span>DDIA (Ch 1–11)</span>
          </button>
          <button
            onClick={() => handleSwitchBook('DBI')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '8px 14px',
              borderRadius: '10px',
              border: activeBook === 'DBI' ? '1.5px solid #0f766e' : '1px solid #e2e8f0',
              backgroundColor: activeBook === 'DBI' ? '#0f766e' : '#ffffff',
              color: activeBook === 'DBI' ? '#ffffff' : '#334155',
              fontSize: '13px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            <BookOpen size={14} />
            <span>Database Internals (Ch 1–14)</span>
          </button>
        </div>
      </div>

      <div style={{ position: 'relative', maxWidth: '420px' }}>
        <Search
          size={15}
          color="#64748b"
          style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }}
        />
        <input
          type="text"
          placeholder="Search any chapter, concept, or mind-map node..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{
            width: '100%',
            padding: '9px 12px 9px 36px',
            borderRadius: '10px',
            border: '1px solid #cbd5e1',
            backgroundColor: '#ffffff',
            fontSize: '13px',
            boxSizing: 'border-box',
          }}
        />
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(250px, 310px) 1fr',
          gap: '18px',
          alignItems: 'start',
        }}
      >
        <aside
          style={{
            backgroundColor: '#ffffff',
            border: '1px solid #e2e8f0',
            borderRadius: '16px',
            padding: '12px',
            display: 'grid',
            gap: '6px',
          }}
        >
          <div style={{ fontSize: '11px', fontWeight: 700, color: '#64748b', padding: '4px 8px', textTransform: 'uppercase' }}>
            {activeBook === 'DDIA' ? 'DDIA Chapters' : 'Database Internals Chapters'}
          </div>
          {filteredChapters.map((ch) => {
            const isSel = ch.id === currentChapter.id;
            return (
              <button
                key={ch.id}
                onClick={() => handleSelectChapter(ch)}
                style={{
                  textAlign: 'left',
                  padding: '10px 12px',
                  borderRadius: '10px',
                  border: isSel ? '1.5px solid #0f766e' : '1px solid transparent',
                  backgroundColor: isSel ? '#f0fdfa' : 'transparent',
                  cursor: 'pointer',
                  display: 'grid',
                  gap: '2px',
                }}
              >
                <div style={{ fontSize: '11px', fontWeight: 700, color: isSel ? '#0f766e' : '#64748b' }}>
                  Ch {ch.number} · {ch.concepts.length} concepts
                </div>
                <div style={{ fontSize: '13px', fontWeight: 600, color: '#0f172a' }}>{ch.title}</div>
              </button>
            );
          })}
        </aside>

        <div style={{ display: 'grid', gap: '16px' }}>
          <section
            style={{
              backgroundColor: '#ffffff',
              border: '1px solid #e2e8f0',
              borderRadius: '16px',
              padding: '20px',
            }}
          >
            <div style={{ fontSize: '12px', fontWeight: 700, color: '#4f46e5' }}>
              {currentChapter.part} · Chapter {currentChapter.number}
            </div>
            <h2 style={{ margin: '4px 0 4px 0', fontSize: '21px' }}>{currentChapter.title}</h2>
            <p style={{ margin: '0 0 14px 0', fontSize: '13px', color: '#475569' }}>
              {currentChapter.tagline}
            </p>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {currentChapter.concepts.map((c) => {
                const active = c.id === currentConcept.id;
                return (
                  <button
                    key={c.id}
                    onClick={() => handleSelectConcept(c)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px',
                      padding: '7px 12px',
                      borderRadius: '999px',
                      border: active ? '1.5px solid #4f46e5' : '1px solid #cbd5e1',
                      backgroundColor: active ? '#eef2ff' : '#faf8f5',
                      color: active ? '#4338ca' : '#334155',
                      fontSize: '12px',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    <ChevronRight size={13} />
                    <span>{c.title}</span>
                  </button>
                );
              })}
            </div>
          </section>

          <section
            style={{
              backgroundColor: '#ffffff',
              border: '1px solid #e2e8f0',
              borderRadius: '16px',
              padding: '22px',
              display: 'grid',
              gap: '16px',
            }}
          >
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '10px' }}>
              <h3 style={{ margin: 0, fontSize: '19px', fontWeight: 700 }}>{currentConcept.title}</h3>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {(
                  [
                    { id: 'SUMMARY', label: '1. Easy Summary', icon: BookOpen },
                    { id: 'DIAGRAM', label: '2. Mind Map & Diagram', icon: GitBranch },
                    { id: 'PITFALLS', label: '3. Pitfalls & Compare', icon: AlertTriangle },
                    { id: 'INTERACTIVE', label: '4. Interactive Drill', icon: Sparkles },
                    { id: 'GEMINI', label: '5. Gemini Page', icon: Layers },
                  ] as const
                ).map((p) => {
                  const Icon = p.icon;
                  const active = activePage === p.id;
                  return (
                    <button
                      key={p.id}
                      onClick={() => setActivePage(p.id)}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '5px',
                        padding: '6px 11px',
                        borderRadius: '8px',
                        border: active ? '1.5px solid #0f766e' : '1px solid #e2e8f0',
                        backgroundColor: active ? '#0f766e' : '#faf8f5',
                        color: active ? '#ffffff' : '#334155',
                        fontSize: '12px',
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      <Icon size={13} />
                      <span>{p.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {activePage === 'SUMMARY' && (
              <div style={{ display: 'grid', gap: '14px' }}>
                <p style={{ margin: 0, fontSize: '14px', color: '#1e293b', lineHeight: 1.65 }}>
                  {currentConcept.easySummary}
                </p>
                <div
                  style={{
                    backgroundColor: '#f0fdfa',
                    border: '1px solid #99f6e4',
                    borderRadius: '12px',
                    padding: '14px',
                    fontSize: '13px',
                    color: '#0f766e',
                  }}
                >
                  <strong>Mental Model:</strong> {currentConcept.mentalModel}
                </div>
              </div>
            )}

            {activePage === 'DIAGRAM' && (
              <div style={{ display: 'grid', gap: '14px' }}>
                <div>
                  <div style={{ fontSize: '12px', fontWeight: 700, color: '#4f46e5', marginBottom: '8px' }}>
                    Concept Mind-Map Nodes
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                    {currentConcept.mindMapNodes.map((node) => (
                      <span
                        key={node}
                        style={{
                          padding: '6px 12px',
                          borderRadius: '999px',
                          backgroundColor: '#eef2ff',
                          border: '1px solid #c7d2fe',
                          color: '#3730a3',
                          fontSize: '12px',
                          fontWeight: 600,
                        }}
                      >
                        {node}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <div style={{ fontSize: '12px', fontWeight: 700, color: '#0f766e', marginBottom: '8px' }}>
                    Architecture / Flow Diagram
                  </div>
                  <pre
                    style={{
                      margin: 0,
                      padding: '16px',
                      borderRadius: '12px',
                      backgroundColor: '#faf8f5',
                      border: '1px solid #e2e8f0',
                      fontSize: '13px',
                      lineHeight: 1.55,
                      overflowX: 'auto',
                      color: '#0f172a',
                    }}
                  >
                    {currentConcept.diagram}
                  </pre>
                </div>
              </div>
            )}

            {activePage === 'PITFALLS' && (
              <div style={{ display: 'grid', gap: '16px' }}>
                <div
                  style={{
                    backgroundColor: '#fffbeb',
                    border: '1px solid #fde68a',
                    borderRadius: '12px',
                    padding: '14px',
                  }}
                >
                  <div style={{ fontSize: '12px', fontWeight: 700, color: '#b45309', marginBottom: '6px' }}>
                    Common Pitfalls & Interview Traps
                  </div>
                  <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '13px', color: '#78350f', display: 'grid', gap: '5px' }}>
                    {currentConcept.pitfalls.map((p) => (
                      <li key={p}>{p}</li>
                    ))}
                  </ul>
                </div>

                <div style={{ border: '1px solid #e2e8f0', borderRadius: '12px', overflow: 'hidden' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                    <thead>
                      <tr style={{ backgroundColor: '#faf8f5', borderBottom: '1px solid #e2e8f0', textAlign: 'left' }}>
                        <th style={{ padding: '10px 14px' }}>Dimension</th>
                        <th style={{ padding: '10px 14px', color: '#4f46e5' }}>{currentConcept.comparison.leftLabel}</th>
                        <th style={{ padding: '10px 14px', color: '#0f766e' }}>{currentConcept.comparison.rightLabel}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {currentConcept.comparison.rows.map(([dim, left, right]) => (
                        <tr key={dim} style={{ borderBottom: '1px solid #f1f5f9' }}>
                          <td style={{ padding: '10px 14px', fontWeight: 600 }}>{dim}</td>
                          <td style={{ padding: '10px 14px', color: '#334155' }}>{left}</td>
                          <td style={{ padding: '10px 14px', color: '#334155' }}>{right}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activePage === 'INTERACTIVE' && (
              <div style={{ display: 'grid', gap: '12px' }}>
                <div
                  style={{
                    backgroundColor: '#faf8f5',
                    border: '1px solid #e2e8f0',
                    borderRadius: '12px',
                    padding: '16px',
                  }}
                >
                  <div style={{ fontSize: '12px', fontWeight: 700, color: '#4f46e5', marginBottom: '6px' }}>
                    L5 Active-Recall Question
                  </div>
                  <div style={{ fontSize: '15px', fontWeight: 600, color: '#0f172a', marginBottom: '12px' }}>
                    {currentConcept.interactiveQuestion}
                  </div>
                  <button
                    onClick={() => setShowAnswer((s) => !s)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      padding: '8px 14px',
                      borderRadius: '9px',
                      border: '1px solid #cbd5e1',
                      backgroundColor: '#ffffff',
                      fontSize: '13px',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    {showAnswer ? <EyeOff size={14} /> : <Eye size={14} />}
                    <span>{showAnswer ? 'Hide Answer' : 'Reveal Answer'}</span>
                  </button>
                  {showAnswer && (
                    <div
                      style={{
                        marginTop: '12px',
                        padding: '12px',
                        borderRadius: '10px',
                        backgroundColor: '#f0fdf4',
                        border: '1px solid #bbf7d0',
                        fontSize: '13px',
                        color: '#166534',
                        lineHeight: 1.5,
                      }}
                    >
                      {currentConcept.interactiveAnswer}
                    </div>
                  )}
                </div>
              </div>
            )}

            {activePage === 'GEMINI' && (
              <div style={{ display: 'grid', gap: '10px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '13px', fontWeight: 700, color: '#0f172a' }}>
                    Copy-Ready Gemini Deep-Dive Prompt
                  </span>
                  <button
                    onClick={() => {
                      navigator.clipboard?.writeText(geminiPrompt);
                      setCopied(true);
                      setTimeout(() => setCopied(false), 1800);
                    }}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      padding: '7px 12px',
                      borderRadius: '8px',
                      border: '1px solid #cbd5e1',
                      backgroundColor: '#faf8f5',
                      fontSize: '12px',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    {copied ? <Check size={14} color="#16a34a" /> : <Copy size={14} />}
                    <span>{copied ? 'Copied' : 'Copy Prompt'}</span>
                  </button>
                </div>
                <pre
                  style={{
                    margin: 0,
                    whiteSpace: 'pre-wrap',
                    padding: '14px',
                    borderRadius: '10px',
                    backgroundColor: '#faf8f5',
                    border: '1px solid #e2e8f0',
                    fontSize: '12px',
                    color: '#334155',
                  }}
                >
                  {geminiPrompt}
                </pre>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};

export default BooksConceptsStudio;


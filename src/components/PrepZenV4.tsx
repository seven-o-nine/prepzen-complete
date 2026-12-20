import React, { useMemo, useState } from 'react';
import { INTERACTIVE_LABS, type LabCategory } from '../data/interactiveLabs';
import { InteractiveBoard } from './InteractiveBoard';

interface Props {
  legacyTracker: React.ReactNode;
}

export const PrepZenV4: React.FC<Props> = ({ legacyTracker }) => {
  const [mainTab, setMainTab] = useState<'lab' | 'solutions' | 'prompts' | 'tracker'>('lab');
  const [category, setCategory] = useState<'ALL' | LabCategory>('ALL');
  const [selectedId, setSelectedId] = useState<string>(INTERACTIVE_LABS[0].id);
  const [copiedKey, setCopiedKey] = useState<string>('');

  const filteredLabs = useMemo(
    () => INTERACTIVE_LABS.filter((l) => category === 'ALL' || l.category === category),
    [category]
  );

  const activeLab =
    INTERACTIVE_LABS.find((l) => l.id === selectedId) ?? filteredLabs[0] ?? INTERACTIVE_LABS[0];

  const prompts = useMemo(() => {
    const t = activeLab.title;
    return [
      {
        key: 'mock',
        label: 'A · Live Mock Interview (No Spoilers)',
        text: `Act as a Staff Engineer at Google/Databricks interviewing me on "${t}". Give me a 1-sentence prompt and wait for my clarifying questions, napkin math, and high-level architecture before probing bottlenecks one at a time.`,
      },
      {
        key: 'walkthrough',
        label: 'B · Complete Walkthrough & Trade-Offs',
        text: `Walk me through "${t}" like a Staff Engineer: 1) Scoping & napkin math, 2) Core architecture & DB choice, 3) Bottlenecks at 10x traffic, 4) Failure modes & monitoring.`,
      },
      {
        key: 'questions',
        label: 'C · Clarifying & End-of-Round Questions',
        text: `For "${t}", give me 4 sharp upfront clarifying questions so I don't over-engineer, plus 2 Staff-level questions to ask the interviewer at the end.`,
      },
    ];
  }, [activeLab.title]);

  const copyPrompt = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(''), 1800);
    } catch {
      setCopiedKey('');
    }
  };

  const navBtn = (active: boolean): React.CSSProperties => ({
    padding: '8px 14px',
    borderRadius: 999,
    border: '1px solid #cbd5e1',
    fontSize: 13,
    fontWeight: 700,
    cursor: 'pointer',
    background: active ? '#27463a' : '#ffffff',
    color: active ? '#ffffff' : '#27463a',
    whiteSpace: 'nowrap',
  });

  return (
    <div style={{ minHeight: '100vh', background: '#f5f7f4', color: '#1f2924' }}>
      {/* Clean Distraction-Free Top Navigation */}
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 50,
          background: 'rgba(245, 247, 244, 0.96)',
          backdropFilter: 'blur(8px)',
          borderBottom: '1px solid #dce3d9',
          padding: '10px 14px',
        }}
      >
        <div style={{ maxWidth: 980, margin: '0 auto', display: 'flex', gap: 8, overflowX: 'auto', alignItems: 'center' }}>
          <span style={{ fontWeight: 800, fontSize: 15, color: '#27463a', marginRight: 6 }}>PrepZen</span>
          <button type="button" style={navBtn(mainTab === 'lab')} onClick={() => setMainTab('lab')}>
            ⚡ Interactive Lab
          </button>
          <button type="button" style={navBtn(mainTab === 'solutions')} onClick={() => setMainTab('solutions')}>
            📖 Solutions &amp; Tricks
          </button>
          <button type="button" style={navBtn(mainTab === 'prompts')} onClick={() => setMainTab('prompts')}>
            ✨ Gemini Prompts
          </button>
          <button type="button" style={navBtn(mainTab === 'tracker')} onClick={() => setMainTab('tracker')}>
            📋 Tracker
          </button>
        </div>
      </header>

      {mainTab === 'tracker' ? (
        <div>{legacyTracker}</div>
      ) : (
        <main style={{ maxWidth: 980, margin: '0 auto', padding: '16px 14px 48px', display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Clean Category + Problem Picker */}
          <div style={{ background: '#ffffff', border: '1px solid #dce3d9', borderRadius: 14, padding: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {(['ALL', 'HLD', 'DE_HLD', 'DSA_TRICKS'] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  style={{
                    padding: '5px 11px',
                    borderRadius: 999,
                    fontSize: 12,
                    fontWeight: 700,
                    cursor: 'pointer',
                    border: '1px solid #cbd5e1',
                    background: category === cat ? '#355648' : '#f8fafc',
                    color: category === cat ? '#ffffff' : '#355648',
                  }}
                >
                  {cat === 'ALL' ? 'All Categories' : cat === 'DE_HLD' ? 'DE System Design' : cat === 'DSA_TRICKS' ? 'DSA & Tricks' : 'System Design (HLD)'}
                </button>
              ))}
            </div>

            <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 4 }}>
              {filteredLabs.map((item) => {
                const active = item.id === activeLab.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedId(item.id)}
                    style={{
                      padding: '8px 12px',
                      borderRadius: 10,
                      border: active ? '2px solid #27463a' : '1px solid #dce3d9',
                      background: active ? '#eef5f0' : '#ffffff',
                      cursor: 'pointer',
                      textAlign: 'left',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    <div style={{ fontSize: 10, fontWeight: 700, color: '#4a7362' }}>{item.tier}</div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: '#1f2924' }}>{item.title}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Problem Header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 10 }}>
            <div>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#4a7362' }}>
                {activeLab.tier} · Asked at {activeLab.companies.join(' · ')}
              </div>
              <h1 style={{ margin: '2px 0 4px', fontSize: 22 }}>{activeLab.title}</h1>
              <p style={{ margin: 0, fontSize: 14, color: '#55665d' }}>{activeLab.summary}</p>
            </div>
            {activeLab.leetcodeUrl && (
              <a
                href={activeLab.leetcodeUrl}
                target="_blank"
                rel="noopener noreferrer"
                style={{ padding: '8px 14px', borderRadius: 8, background: '#27463a', color: '#ffffff', fontSize: 13, fontWeight: 700, textDecoration: 'none' }}
              >
                Practice on LeetCode ↗
              </a>
            )}
          </div>

          {/* TAB 1: INTERACTIVE PLUG & PLAY LAB */}
          {mainTab === 'lab' && <InteractiveBoard lab={activeLab} />}

          {/* TAB 2: SOLUTIONS, APPROACHES & TRICKS */}
          {mainTab === 'solutions' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <section style={{ background: '#ffffff', border: '1px solid #dce3d9', borderRadius: 14, padding: 16 }}>
                <h2 style={{ margin: '0 0 10px', fontSize: 16, color: '#27463a' }}>Step-by-Step Approach</h2>
                <ol style={{ margin: 0, paddingLeft: 20, display: 'flex', flexDirection: 'column', gap: 8, lineHeight: 1.55, fontSize: 14 }}>
                  {activeLab.approach.map((step, i) => <li key={i}>{step}</li>)}
                </ol>
              </section>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 14 }}>
                <section style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 14, padding: 16 }}>
                  <h2 style={{ margin: '0 0 8px', fontSize: 15, color: '#166534' }}>Interview Tricks &amp; Mental Models</h2>
                  <ul style={{ margin: 0, paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 6, fontSize: 13.5, lineHeight: 1.5 }}>
                    {activeLab.tricks.map((tr, i) => <li key={i}>{tr}</li>)}
                  </ul>
                </section>

                <section style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 14, padding: 16 }}>
                  <h2 style={{ margin: '0 0 8px', fontSize: 15, color: '#991b1b' }}>Common Failure Modes</h2>
                  <ul style={{ margin: 0, paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 6, fontSize: 13.5, lineHeight: 1.5 }}>
                    {activeLab.failureModes.map((fm, i) => <li key={i}>{fm}</li>)}
                  </ul>
                </section>
              </div>
            </div>
          )}

          {/* TAB 3: SEPARATE GEMINI PROMPTS TAB */}
          {mainTab === 'prompts' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <p style={{ margin: 0, fontSize: 13.5, color: '#55665d' }}>
                Dedicated prompt workspace for <strong>{activeLab.title}</strong>. Copy any prompt into Gemini without cluttering your study board.
              </p>
              {prompts.map((p) => (
                <section key={p.key} style={{ background: '#ffffff', border: '1px solid #dce3d9', borderRadius: 14, padding: 16 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, gap: 10 }}>
                    <strong style={{ fontSize: 14, color: '#27463a' }}>{p.label}</strong>
                    <button
                      type="button"
                      onClick={() => void copyPrompt(p.key, p.text)}
                      style={{
                        padding: '6px 12px',
                        borderRadius: 8,
                        border: '1px solid #27463a',
                        background: copiedKey === p.key ? '#27463a' : '#ffffff',
                        color: copiedKey === p.key ? '#ffffff' : '#27463a',
                        fontSize: 12,
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      {copiedKey === p.key ? 'Copied ✓' : 'Copy Prompt'}
                    </button>
                  </div>
                  <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.55, color: '#334155' }}>{p.text}</p>
                </section>
              ))}
            </div>
          )}
        </main>
      )}
    </div>
  );
};

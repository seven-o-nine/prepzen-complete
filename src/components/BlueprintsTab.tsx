import React, { useMemo, useState } from 'react';
import {
  BLUEPRINTS_CATALOG,
  type BlueprintItem,
} from '../data/blueprintsCatalog';
import { MermaidDiagram } from './MermaidDiagram';

export const BlueprintsTab: React.FC = () => {
  const [tierFilter, setTierFilter] = useState<'ALL' | 1 | 2 | 3>('ALL');
  const [trackFilter, setTrackFilter] = useState<string>('ALL');
  const [search, setSearch] = useState('');
  const [openId, setOpenId] = useState<string | null>(BLUEPRINTS_CATALOG[0]?.id ?? null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return BLUEPRINTS_CATALOG.filter((item) => {
      if (tierFilter !== 'ALL' && item.tier !== tierFilter) return false;
      if (trackFilter !== 'ALL' && item.track !== trackFilter) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.companies.some((c) => c.toLowerCase().includes(q)) ||
        item.buildsOn.some((b) => b.toLowerCase().includes(q))
      );
    });
  }, [tierFilter, trackFilter, search]);

  const pillStyle = (active: boolean): React.CSSProperties => ({
    padding: '6px 12px',
    borderRadius: 999,
    fontSize: 12,
    fontWeight: 600,
    cursor: 'pointer',
    border: '1px solid #cdd8ce',
    background: active ? '#355648' : '#ffffff',
    color: active ? '#ffffff' : '#355648',
    whiteSpace: 'nowrap',
  });

  return (
    <div style={{ maxWidth: 920, margin: '0 auto', padding: '12px 12px 48px' }}>
      <div style={{ marginBottom: 16 }}>
        <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#4a7362' }}>
          MOBILE STUDY MODE · CONCEPT LADDER
        </div>
        <h1 style={{ margin: '4px 0 6px', fontSize: 22, color: '#1f2924' }}>
          System Design &amp; DE Blueprints
        </h1>
        <p style={{ margin: 0, fontSize: 13.5, color: '#55665d', lineHeight: 1.5 }}>
          Master <strong>Tier 1 Primitives</strong> first, then see how <strong>Tier 2</strong> and{' '}
          <strong>Tier 3 Flagship Systems</strong> compose them. Tap any card to read the diagram &amp; walkthrough on the go.
        </p>
      </div>

      {/* Search */}
      <input
        type="search"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search by system, company (Google, Databricks, Stripe), or concept..."
        style={{
          width: '100%',
          boxSizing: 'border-box',
          padding: '10px 14px',
          borderRadius: 10,
          border: '1px solid #cdd8ce',
          fontSize: 14,
          marginBottom: 10,
          background: '#ffffff',
        }}
      />

      {/* Tier Filter */}
      <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 6, marginBottom: 8 }}>
        <button type="button" style={pillStyle(tierFilter === 'ALL')} onClick={() => setTierFilter('ALL')}>
          All Tiers ({BLUEPRINTS_CATALOG.length})
        </button>
        <button type="button" style={pillStyle(tierFilter === 1)} onClick={() => setTierFilter(1)}>
          1 · Building Blocks
        </button>
        <button type="button" style={pillStyle(tierFilter === 2)} onClick={() => setTierFilter(2)}>
          2 · Composed Systems
        </button>
        <button type="button" style={pillStyle(tierFilter === 3)} onClick={() => setTierFilter(3)}>
          3 · Flagship Systems
        </button>
      </div>

      {/* Track Filter */}
      <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 6, marginBottom: 16 }}>
        {(['ALL', 'HLD', 'DE_HLD', 'LC_DESIGN', 'LLD'] as const).map((tr) => (
          <button
            key={tr}
            type="button"
            style={pillStyle(trackFilter === tr)}
            onClick={() => setTrackFilter(tr)}
          >
            {tr === 'ALL' ? 'All Tracks' : tr.replace('_', ' ')}
          </button>
        ))}
      </div>

      {/* Blueprint Cards */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {filtered.map((item: BlueprintItem) => {
          const isOpen = openId === item.id;
          return (
            <article
              key={item.id}
              style={{
                borderRadius: 14,
                border: '1px solid #dce3d9',
                background: '#ffffff',
                overflow: 'hidden',
                boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
              }}
            >
              <button
                type="button"
                onClick={() => setOpenId(isOpen ? null : item.id)}
                style={{
                  width: '100%',
                  textAlign: 'left',
                  padding: '14px 16px',
                  background: isOpen ? '#f2f6f0' : '#ffffff',
                  border: 'none',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                }}
              >
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    <span style={{ fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 999, background: '#e5efe8', color: '#2b4c3f' }}>
                      {item.tierLabel}
                    </span>
                    <span style={{ fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 999, background: '#eef2f5', color: '#334e68' }}>
                      {item.track.replace('_', ' ')}
                    </span>
                  </div>
                  <span style={{ fontSize: 12, color: '#55665d', fontWeight: 600 }}>
                    {isOpen ? 'Hide ▲' : 'Open ▼'}
                  </span>
                </div>

                <h2 style={{ margin: '2px 0 0', fontSize: 17, color: '#1f2924' }}>{item.title}</h2>
                <div style={{ fontSize: 12, color: '#55665d' }}>
                  <strong>Asked at:</strong> {item.companies.join(' · ')}
                </div>
              </button>

              {isOpen && (
                <div style={{ padding: '14px 16px 18px', borderTop: '1px solid #dce3d9', display: 'flex', flexDirection: 'column', gap: 14, fontSize: 14, color: '#27322d' }}>
                  {/* Concept Ladder Chain */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 8, background: '#f8faf7', padding: 10, borderRadius: 10, border: '1px solid #e2e9e0', fontSize: 12.5 }}>
                    <div>
                      <strong style={{ color: '#355648' }}>Builds On:</strong>{' '}
                      {item.buildsOn.join(', ')}
                    </div>
                    <div>
                      <strong style={{ color: '#355648' }}>Unlocks:</strong>{' '}
                      {item.unlocks.join(', ')}
                    </div>
                  </div>

                  {/* Scale & Summary */}
                  <div>
                    <div style={{ fontSize: 12, fontWeight: 700, color: '#4a7362', marginBottom: 4 }}>
                      TARGET SCALE: {item.scale}
                    </div>
                    <p style={{ margin: 0, lineHeight: 1.55 }}>{item.summary}</p>
                  </div>

                  {/* Architecture Diagram */}
                  <div>
                    <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#4a7362', marginBottom: 6 }}>
                      Architecture / Flow Diagram (Swipe horizontally on mobile)
                    </div>
                    <MermaidDiagram chart={item.mermaid_diagram} idKey={item.id} />
                  </div>

                  {/* Step-by-step Walkthrough */}
                  <div>
                    <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#4a7362', marginBottom: 6 }}>
                      Step-by-Step Solution
                    </div>
                    <ol style={{ margin: 0, paddingLeft: 20, display: 'flex', flexDirection: 'column', gap: 6, lineHeight: 1.5 }}>
                      {item.steps.map((s, idx) => (
                        <li key={idx}>{s}</li>
                      ))}
                    </ol>
                  </div>

                  {/* Trade-offs & Bottlenecks */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 10 }}>
                    <div style={{ background: '#f8faf7', border: '1px solid #dce3d9', borderRadius: 10, padding: 10 }}>
                      <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: '#355648', marginBottom: 4 }}>
                        Key Trade-Offs
                      </div>
                      <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13, lineHeight: 1.45 }}>
                        {item.tradeoffs.map((t, i) => <li key={i}>{t}</li>)}
                      </ul>
                    </div>
                    <div style={{ background: '#fff8f6', border: '1px solid #f0dcd5', borderRadius: 10, padding: 10 }}>
                      <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: '#8a3b2b', marginBottom: 4 }}>
                        Bottlenecks &amp; Failure Modes
                      </div>
                      <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13, lineHeight: 1.45 }}>
                        {item.bottlenecks.map((b, i) => <li key={i}>{b}</li>)}
                      </ul>
                    </div>
                  </div>

                  {item.leetcode_url && (
                    <div>
                      <a
                        href={item.leetcode_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                          display: 'inline-block',
                          padding: '8px 14px',
                          borderRadius: 8,
                          background: '#355648',
                          color: '#ffffff',
                          fontSize: 13,
                          fontWeight: 600,
                          textDecoration: 'none',
                        }}
                      >
                        Practice on LeetCode ↗
                      </a>
                    </div>
                  )}
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
};

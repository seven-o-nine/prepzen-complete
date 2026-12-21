import React, { useState, useMemo } from 'react';
import {
  ArrowLeft,
  Search,
  Database,
  Building2,
  AlertTriangle,
  HelpCircle,
  ExternalLink,
  Layers,
  GitBranch,
  Gauge,
} from 'lucide-react';
import { type StorageSystemEntry } from '../data/storageEncyclopedia';
import { usePrepZenData } from '../context/PrepZenDataContext';
import { InfoButton } from './InfoButton';

export const StorageEncyclopedia: React.FC = () => {
  const { data: liveDb } = usePrepZenData();
  const STORAGE_ENCYCLOPEDIA = liveDb.storageSystems;
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [search, setSearch] = useState<string>('');
  const [activeDetailTab, setActiveDetailTab] = useState<'OVERVIEW' | 'COMPANIES' | 'PITFALLS' | 'QA' | 'ALTS'>('OVERVIEW');

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(STORAGE_ENCYCLOPEDIA.map((s) => s.category)))],
    []
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return STORAGE_ENCYCLOPEDIA.filter((s) => {
      if (categoryFilter !== 'All' && s.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q) ||
        s.tagline.toLowerCase().includes(q) ||
        s.overviewProse.toLowerCase().includes(q)
      );
    });
  }, [categoryFilter, search, STORAGE_ENCYCLOPEDIA]);

  const selected: StorageSystemEntry | undefined = STORAGE_ENCYCLOPEDIA.find((s) => s.id === selectedId);

  if (selected) {
    return (
      <div style={{ display: 'grid', gap: '18px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
          <button
            onClick={() => {
              setSelectedId(null);
              setActiveDetailTab('OVERVIEW');
            }}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '8px 14px',
              borderRadius: '10px',
              border: '1px solid #cbd5e1',
              backgroundColor: '#ffffff',
              color: '#0f172a',
              fontWeight: 600,
              fontSize: '13px',
              cursor: 'pointer',
            }}
          >
            <ArrowLeft size={15} />
            <span>Back to All Storage, Caches & Queues</span>
          </button>

          <span style={{ fontSize: '12px', fontWeight: 700, color: '#0f766e', background: '#f0fdfa', padding: '5px 12px', borderRadius: '999px', border: '1px solid #99f6e4' }}>
            {selected.category}
          </span>
        </div>

        {/* Hero Summary Banner */}
        <section style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '22px', display: 'grid', gap: '14px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px' }}>
            <div>
              <h1 style={{ margin: '0 0 6px 0', fontSize: '26px', fontWeight: 800, color: '#0f172a' }}>{selected.name}</h1>
              <p style={{ margin: 0, fontSize: '14px', color: '#475569' }}>{selected.tagline}</p>
            </div>
            <InfoButton
              title={`${selected.name} — Complete Architecture Summary`}
              subtitle={selected.category}
              body={selected.overviewProse}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '12px' }}>
            <div style={{ background: '#faf8f5', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', fontWeight: 700, color: '#0f766e', marginBottom: '4px' }}>
                <Gauge size={13} />
                <span>LOAD & THROUGHPUT CAPACITY</span>
              </div>
              <div style={{ fontSize: '13px', color: '#0f172a', lineHeight: 1.5 }}>{selected.loadCapacity}</div>
            </div>
            <div style={{ background: '#faf8f5', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', fontWeight: 700, color: '#4f46e5', marginBottom: '4px' }}>
                <Layers size={13} />
                <span>SCALING MODEL</span>
              </div>
              <div style={{ fontSize: '13px', color: '#0f172a', lineHeight: 1.5 }}>{selected.scalingModel}</div>
            </div>
            <div style={{ background: '#faf8f5', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', fontWeight: 700, color: '#b45309', marginBottom: '4px' }}>
                <GitBranch size={13} />
                <span>REPLICATION & DURABILITY</span>
              </div>
              <div style={{ fontSize: '13px', color: '#0f172a', lineHeight: 1.5 }}>{selected.replicationModel}</div>
            </div>
          </div>

          {/* Detail Sub-Tabs */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', paddingTop: '6px' }}>
            {(
              [
                { id: 'OVERVIEW', label: '1. Deep Dive & Internals' },
                { id: 'COMPANIES', label: `2. Companies & Diagrams (${selected.companies.length})` },
                { id: 'PITFALLS', label: `3. Pitfalls & When NOT to Use (${selected.pitfalls.length})` },
                { id: 'QA', label: `4. Interview Questions (${selected.interviewQuestions.length})` },
                { id: 'ALTS', label: `5. Alternatives & Links (${selected.alternatives.length})` },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                onClick={() => setActiveDetailTab(t.id)}
                style={{
                  padding: '8px 14px',
                  borderRadius: '9px',
                  border: activeDetailTab === t.id ? '1.5px solid #0f766e' : '1px solid #e2e8f0',
                  backgroundColor: activeDetailTab === t.id ? '#0f766e' : '#faf8f5',
                  color: activeDetailTab === t.id ? '#ffffff' : '#334155',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                {t.label}
              </button>
            ))}
          </div>
        </section>

        {/* 1. Deep Dive Prose */}
        {activeDetailTab === 'OVERVIEW' && (
          <section style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '24px', display: 'grid', gap: '14px' }}>
            <h2 style={{ margin: 0, fontSize: '19px', color: '#0f172a' }}>How {selected.name} Works Under the Hood</h2>
            {selected.overviewProse.split('\n\n').map((para, idx) => (
              <p key={idx} style={{ margin: 0, fontSize: '14px', color: '#1e293b', lineHeight: 1.75 }}>
                {para}
              </p>
            ))}
          </section>
        )}

        {/* 2. Companies & Diagrams */}
        {activeDetailTab === 'COMPANIES' && (
          <div style={{ display: 'grid', gap: '14px' }}>
            {selected.companies.map((c) => (
              <section key={c.company} style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '20px', display: 'grid', gap: '10px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Building2 size={16} color="#4f46e5" />
                    <strong style={{ fontSize: '17px', color: '#0f172a' }}>{c.company}</strong>
                  </div>
                  <span style={{ fontSize: '12px', fontWeight: 700, color: '#0f766e', background: '#f0fdfa', padding: '4px 10px', borderRadius: '999px' }}>
                    {c.scale}
                  </span>
                </div>
                <div style={{ fontSize: '13px', color: '#334155' }}><strong>Use Case:</strong> {c.useCase}</div>
                <div style={{ fontSize: '13px', color: '#1e293b', lineHeight: 1.6 }}><strong>How they solved it:</strong> {c.howTheySolvedIt}</div>
                <pre style={{ margin: 0, padding: '14px', borderRadius: '10px', background: '#faf8f5', border: '1px solid #e2e8f0', fontSize: '12px', overflowX: 'auto', color: '#0f172a' }}>
                  {c.diagram}
                </pre>
              </section>
            ))}
          </div>
        )}

        {/* 3. Pitfalls */}
        {activeDetailTab === 'PITFALLS' && (
          <section style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '22px', display: 'grid', gap: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700, fontSize: '17px', color: '#b45309' }}>
              <AlertTriangle size={18} />
              <span>Production Pitfalls & When NOT to Use {selected.name}</span>
            </div>
            <div style={{ display: 'grid', gap: '10px' }}>
              {selected.pitfalls.map((p, idx) => (
                <div key={idx} style={{ padding: '14px', borderRadius: '12px', background: '#fffbeb', border: '1px solid #fde68a', fontSize: '13px', color: '#78350f', lineHeight: 1.6 }}>
                  {p}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 4. Interview Q&A */}
        {activeDetailTab === 'QA' && (
          <div style={{ display: 'grid', gap: '12px' }}>
            {selected.interviewQuestions.map((qa, idx) => (
              <section key={idx} style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '14px', padding: '18px', display: 'grid', gap: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700, fontSize: '15px', color: '#0f172a' }}>
                  <HelpCircle size={16} color="#4f46e5" />
                  <span>{qa.q}</span>
                </div>
                <p style={{ margin: 0, fontSize: '13px', color: '#334155', lineHeight: 1.65 }}>{qa.a}</p>
              </section>
            ))}
          </div>
        )}

        {/* 5. Alternatives */}
        {activeDetailTab === 'ALTS' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '12px' }}>
            {selected.alternatives.map((alt) => (
              <div key={alt.name} style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '14px', padding: '18px', display: 'grid', gap: '8px' }}>
                <strong style={{ fontSize: '16px', color: '#0f172a' }}>{alt.name}</strong>
                <p style={{ margin: 0, fontSize: '13px', color: '#334155', lineHeight: 1.55 }}>{alt.reason}</p>
                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginTop: '4px' }}>
                  {alt.id && STORAGE_ENCYCLOPEDIA.some((x) => x.id === alt.id) && (
                    <button
                      onClick={() => {
                        setSelectedId(alt.id!);
                        setActiveDetailTab('OVERVIEW');
                      }}
                      style={{ padding: '6px 12px', borderRadius: '8px', border: '1px solid #0f766e', background: '#f0fdfa', color: '#0f766e', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
                    >
                      Open in Encyclopedia
                    </button>
                  )}
                  <a
                    href={alt.docUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', padding: '6px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#faf8f5', color: '#1d4ed8', fontSize: '12px', fontWeight: 600, textDecoration: 'none' }}
                  >
                    <span>Official Docs</span>
                    <ExternalLink size={12} />
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div style={{ display: 'grid', gap: '18px' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
        <div>
          <h2 style={{ margin: '0 0 4px 0', fontSize: '22px', fontWeight: 800 }}>
            Complete Storage, Caches, Queues & Lakehouse Encyclopedia ({STORAGE_ENCYCLOPEDIA.length} Systems)
          </h2>
          <p style={{ margin: 0, fontSize: '13px', color: '#475569' }}>
            Click any card to open its full multi-page deep dive: internals, QPS limits, scaling, 5+ company architectures with diagrams, pitfalls, and L5 Q&A.
          </p>
        </div>

        <div style={{ position: 'relative', width: '320px', maxWidth: '100%' }}>
          <Search size={15} color="#64748b" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
          <input
            type="text"
            placeholder="Search Postgres, Kafka, Hive, Redshift, S3..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ width: '100%', padding: '9px 12px 9px 36px', borderRadius: '10px', border: '1px solid #cbd5e1', background: '#ffffff', fontSize: '13px', boxSizing: 'border-box' }}
          />
        </div>
      </div>

      {/* Category Filter Pills */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategoryFilter(cat)}
            style={{
              padding: '6px 12px',
              borderRadius: '999px',
              border: categoryFilter === cat ? '1.5px solid #0f766e' : '1px solid #e2e8f0',
              background: categoryFilter === cat ? '#f0fdfa' : '#ffffff',
              color: categoryFilter === cat ? '#0f766e' : '#334155',
              fontSize: '12px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Cards Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(330px, 1fr))', gap: '14px' }}>
        {filtered.map((sys) => (
          <div
            key={sys.id}
            onClick={() => setSelectedId(sys.id)}
            style={{
              background: '#ffffff',
              border: '1px solid #e2e8f0',
              borderRadius: '16px',
              padding: '18px',
              cursor: 'pointer',
              display: 'grid',
              gap: '8px',
              boxShadow: '0 1px 4px rgba(15, 23, 42, 0.03)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '11px', fontWeight: 700, color: '#0f766e' }}>{sys.category}</span>
              <InfoButton title={sys.name} subtitle={sys.category} body={sys.overviewProse} size={13} />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Database size={16} color="#4f46e5" />
              <strong style={{ fontSize: '17px', color: '#0f172a' }}>{sys.name}</strong>
            </div>
            <p style={{ margin: 0, fontSize: '13px', color: '#475569', lineHeight: 1.5 }}>{sys.tagline}</p>
            <div style={{ fontSize: '12px', color: '#334155', background: '#faf8f5', padding: '8px 10px', borderRadius: '8px' }}>
              <strong>Capacity:</strong> {sys.loadCapacity}
            </div>
            <div style={{ fontSize: '12px', fontWeight: 600, color: '#4f46e5', marginTop: '2px' }}>
              Open full guide ({sys.companies.length} company diagrams · {sys.interviewQuestions.length} L5 Q&As) →
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default StorageEncyclopedia;


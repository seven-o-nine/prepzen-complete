import React, { useState, useMemo } from 'react';
import { Database, Layers, RefreshCw, AlertTriangle, BookOpen, Gauge, X } from 'lucide-react';
import { type ComponentSlot, type DbEngineSpec } from '../data/dbCatalog';
import { usePrepZenData } from '../context/PrepZenDataContext';

const DEFAULT_PIPELINE: Record<ComponentSlot, string> = {
  'Client / Edge': 'CDN + WAF + Anycast',
  'API / Compute': 'Stateless JVM/Go + Circuit Breaker',
  'Cache Layer': 'Redis Cluster + Jitter',
  'Primary Store': 'PostgreSQL + Replicas',
  'Stream / Log': 'Kafka + Outbox CDC',
  'Analytical / Lake': 'Iceberg + Spark/Trino',
};

export const DbArchitectureStudio: React.FC = () => {
  const { data: liveDb } = usePrepZenData();
  const DB_CATALOG = liveDb.dbCatalog.engines;
  const SLOT_ALTERNATIVES = liveDb.dbCatalog.slotAlternatives;
  const [selectedDb, setSelectedDb] = useState<DbEngineSpec | null>(null);
  const [pipeline, setPipeline] = useState<Record<ComponentSlot, string>>(DEFAULT_PIPELINE);
  const [trafficQps, setTrafficQps] = useState<number>(40000);
  const [readRatio, setReadRatio] = useState<number>(80);

  const simulation = useMemo(() => {
    const primary = DB_CATALOG.find((d) => pipeline['Primary Store'].includes(d.name.split(' ')[0])) || DB_CATALOG[0];
    const hasCache = !pipeline['Cache Layer'].startsWith('No Cache');
    const cacheHit = hasCache ? 0.85 : 0;
    const readQps = (trafficQps * readRatio) / 100;
    const writeQps = trafficQps - readQps;
    const dbReadQps = readQps * (1 - cacheHit);
    const effectiveP99 = Math.round(
      (hasCache ? cacheHit * 2.2 : 0) +
        (1 - cacheHit) * primary.estimatedP99Ms +
        (writeQps > primary.maxSustainedQps * 0.6 ? 25 : 0)
    );
    const utilization = Math.min(100, Math.round(((dbReadQps + writeQps) / primary.maxSustainedQps) * 100));
    const status = utilization > 85 ? 'At Risk (Skew / Overload)' : utilization > 60 ? 'Watch Tail Latency' : 'Healthy Headroom';
    return { primary, readQps, writeQps, dbReadQps, effectiveP99, utilization, status };
  }, [pipeline, trafficQps, readRatio]);

  return (
    <div style={{ display: 'grid', gap: '20px' }}>
      {/* Interactive Architecture Swapper */}
      <section style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '20px' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '12px', marginBottom: '14px' }}>
          <div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '7px', fontWeight: 700, fontSize: '16px' }}>
              <RefreshCw size={16} color="#0f766e" />
              <span>Interactive Architecture & Component Swapper</span>
            </div>
            <p style={{ margin: '4px 0 0 0', fontSize: '13px', color: '#475569' }}>
              Swap DBs, caches, queues, and edge layers to test QPS headroom, p99 behavior, and trade-offs.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', fontSize: '12px' }}>
            <span style={{ padding: '5px 10px', borderRadius: '999px', background: '#f0fdfa', color: '#0f766e', fontWeight: 700 }}>
              Est. p99: ~{simulation.effectiveP99} ms
            </span>
            <span style={{ padding: '5px 10px', borderRadius: '999px', background: simulation.utilization > 85 ? '#fef2f2' : '#eef2ff', color: simulation.utilization > 85 ? '#b91c1c' : '#4338ca', fontWeight: 700 }}>
              {simulation.status} ({simulation.utilization}%)
            </span>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px', marginBottom: '16px' }}>
          <label style={{ fontSize: '12px', color: '#334155' }}>
            Total Traffic: <strong>{trafficQps.toLocaleString()} QPS</strong>
            <input type="range" min={1000} max={300000} step={1000} value={trafficQps} onChange={(e) => setTrafficQps(Number(e.target.value))} style={{ width: '100%' }} />
          </label>
          <label style={{ fontSize: '12px', color: '#334155' }}>
            Read / Write Split: <strong>{readRatio}% R / {100 - readRatio}% W</strong>
            <input type="range" min={10} max={99} value={readRatio} onChange={(e) => setReadRatio(Number(e.target.value))} style={{ width: '100%' }} />
          </label>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(185px, 1fr))', gap: '10px' }}>
          {(Object.keys(SLOT_ALTERNATIVES) as ComponentSlot[]).map((slot) => (
            <div key={slot} style={{ backgroundColor: '#faf8f5', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '12px' }}>
              <div style={{ fontSize: '11px', fontWeight: 700, color: '#0f766e', marginBottom: '6px' }}>{slot}</div>
              <select
                value={pipeline[slot]}
                onChange={(e) => setPipeline((prev) => ({ ...prev, [slot]: e.target.value }))}
                style={{ width: '100%', padding: '7px 8px', borderRadius: '8px', border: '1px solid #cbd5e1', backgroundColor: '#ffffff', fontSize: '12px', color: '#0f172a' }}
              >
                {SLOT_ALTERNATIVES[slot].options.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
          ))}
        </div>
      </section>

      {/* Clickable DB Cards */}
      <section>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700, fontSize: '16px', marginBottom: '10px' }}>
          <Database size={17} color="#4f46e5" />
          <span>Click any DB / Storage Engine to inspect QPS capacity, DDIA internals & failure modes</span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '14px' }}>
          {DB_CATALOG.map((db) => {
            const active = selectedDb?.id === db.id;
            return (
              <button
                key={db.id}
                onClick={() => setSelectedDb(db)}
                style={{
                  textAlign: 'left',
                  backgroundColor: '#ffffff',
                  border: active ? '2px solid #0f766e' : '1px solid #e2e8f0',
                  borderRadius: '14px',
                  padding: '16px',
                  cursor: 'pointer',
                  display: 'grid',
                  gap: '6px',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '11px', fontWeight: 700, color: '#4f46e5' }}>{db.slot}</span>
                  <span style={{ fontSize: '11px', fontWeight: 700, color: '#0f766e' }}>{db.typicalLatency}</span>
                </div>
                <div style={{ fontWeight: 700, fontSize: '15px', color: '#0f172a' }}>{db.name}</div>
                <div style={{ fontSize: '12px', color: '#475569' }}>
                  <strong>Read:</strong> {db.readQpsAnchor}
                </div>
                <div style={{ fontSize: '12px', color: '#475569' }}>
                  <strong>Write:</strong> {db.writeQpsAnchor}
                </div>
                <div style={{ fontSize: '12px', color: '#334155', marginTop: '2px' }}>
                  {db.bestFor[0]}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Deep-Dive Drawer / Panel */}
      {selectedDb && (
        <section style={{ backgroundColor: '#ffffff', border: '1.5px solid #0f766e', borderRadius: '16px', padding: '22px', display: 'grid', gap: '14px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px' }}>
            <div>
              <div style={{ fontSize: '12px', fontWeight: 700, color: '#0f766e' }}>
                {selectedDb.slot} · {selectedDb.consistencyModel}
              </div>
              <h2 style={{ margin: '4px 0', fontSize: '21px' }}>{selectedDb.name}</h2>
              <div style={{ fontSize: '13px', color: '#475569' }}>Engine: {selectedDb.storageEngine}</div>
            </div>
            <button onClick={() => setSelectedDb(null)} style={{ background: '#faf8f5', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '6px', cursor: 'pointer' }}>
              <X size={16} />
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '14px' }}>
            <div style={{ background: '#f0fdfa', padding: '14px', borderRadius: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 700, fontSize: '13px', color: '#0f766e', marginBottom: '6px' }}>
                <Gauge size={14} />
                <span>When to Use & QPS Anchors</span>
              </div>
              <div style={{ fontSize: '12px', marginBottom: '4px' }}>Read QPS: <strong>{selectedDb.readQpsAnchor}</strong></div>
              <div style={{ fontSize: '12px', marginBottom: '8px' }}>Write QPS: <strong>{selectedDb.writeQpsAnchor}</strong></div>
              <ul style={{ margin: 0, paddingLeft: '16px', fontSize: '12px', color: '#0f172a', display: 'grid', gap: '4px' }}>
                {selectedDb.bestFor.map((b) => <li key={b}>{b}</li>)}
              </ul>
            </div>

            <div style={{ background: '#eef2ff', padding: '14px', borderRadius: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 700, fontSize: '13px', color: '#4338ca', marginBottom: '6px' }}>
                <BookOpen size={14} />
                <span>DDIA Internals & Pointers</span>
              </div>
              <ul style={{ margin: 0, paddingLeft: '16px', fontSize: '12px', color: '#1e293b', display: 'grid', gap: '5px' }}>
                {selectedDb.ddiaPointers.map((p) => <li key={p}>{p}</li>)}
              </ul>
            </div>

            <div style={{ background: '#fffbeb', padding: '14px', borderRadius: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 700, fontSize: '13px', color: '#b45309', marginBottom: '6px' }}>
                <AlertTriangle size={14} />
                <span>Avoid When & Failure Modes</span>
              </div>
              <ul style={{ margin: 0, paddingLeft: '16px', fontSize: '12px', color: '#78350f', display: 'grid', gap: '4px' }}>
                {selectedDb.avoidWhen.map((a) => <li key={a}>Avoid: {a}</li>)}
                {selectedDb.failureModes.map((f) => <li key={f}>Failure: {f}</li>)}
              </ul>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

export default DbArchitectureStudio;

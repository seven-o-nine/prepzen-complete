import React, { useEffect, useMemo, useState } from 'react';
import type { SystemBlueprint } from '../data/v5Catalog';

interface Props {
  idKey: string;
  blueprint: SystemBlueprint;
}

const NODE_COLORS: Record<string, { bg: string; border: string; text: string }> = {
  client: { bg: '#eff6ff', border: '#3b82f6', text: '#1e3a8a' },
  edge: { bg: '#f0fdf4', border: '#22c55e', text: '#14532d' },
  compute: { bg: '#faf5ff', border: '#a855f7', text: '#581c87' },
  cache: { bg: '#ecfdf5', border: '#10b981', text: '#064e3b' },
  queue: { bg: '#fffbeb', border: '#f59e0b', text: '#78350f' },
  db: { bg: '#f8fafc', border: '#475569', text: '#0f172a' },
  analytics: { bg: '#fef2f2', border: '#ef4444', text: '#7f1d1d' },
};

export const SystemPlayground: React.FC<Props> = ({ idKey, blueprint }) => {
  const [trafficK, setTrafficK] = useState(30);
  const [selectedDbId, setSelectedDbId] = useState(blueprint.dbOptions[0]?.id ?? '');
  const [activeToggles, setActiveToggles] = useState<Record<string, boolean>>(() => {
    const init: Record<string, boolean> = {};
    blueprint.toggles.forEach((t, i) => { init[t.id] = i === 0; });
    return init;
  });

  useEffect(() => {
    setTrafficK(30);
    setSelectedDbId(blueprint.dbOptions[0]?.id ?? '');
    const init: Record<string, boolean> = {};
    blueprint.toggles.forEach((t, i) => { init[t.id] = i === 0; });
    setActiveToggles(init);
  }, [idKey]);

  const selectedDb = blueprint.dbOptions.find((d) => d.id === selectedDbId) ?? blueprint.dbOptions[0];

  const sim = useMemo(() => {
    let cap = selectedDb ? selectedDb.maxQps : 50;
    let lat = selectedDb ? selectedDb.baseLatencyMs : 20;
    for (const t of blueprint.toggles) {
      if (activeToggles[t.id]) {
        cap *= t.qpsMultiplier;
        lat += t.latencyDeltaMs;
      }
    }
    const load = trafficK / Math.max(1, cap);
    const p99 = Math.max(1, Math.round(load <= 0.75 ? lat : lat * (1 + Math.pow(load - 0.7, 2) * 8)));
    const ok = load <= 1 ? 100 : Math.max(15, Math.round(100 - (load - 1) * 55));
    const status: 'healthy' | 'warning' | 'critical' = load > 1 ? 'critical' : load > 0.75 ? 'warning' : 'healthy';
    const msg =
      status === 'critical'
        ? `BOTTLENECK at ${trafficK}k QPS (cap ~${Math.round(cap)}k): ${selectedDb?.weakness}. Toggle more layers or swap DB!`
        : status === 'warning'
        ? `HIGH LOAD (${Math.round(load * 100)}%): Tail latency rising. Consider scaling storage or adding caching.`
        : `Healthy: ${selectedDb?.label} + active layers handle ${trafficK}k QPS smoothly.`;
    return { cap: Math.round(cap), p99, ok, status, msg };
  }, [trafficK, selectedDb, blueprint.toggles, activeToggles]);

  const visibleNodes = blueprint.nodes.filter((n) => !n.requiresToggle || activeToggles[n.requiresToggle]);
  const visibleEdges = blueprint.edges.filter((e) => {
    if (e.requiresToggle && !activeToggles[e.requiresToggle]) return false;
    if (e.hideWhenToggle && activeToggles[e.hideWhenToggle]) return false;
    return true;
  });

  const nodeMap = new Map(visibleNodes.map((n) => [n.id, n]));
  const packetDur = Math.max(0.45, 2.2 - (trafficK / 200) * 1.6);
  const packetCount = trafficK > 120 ? 3 : trafficK > 55 ? 2 : 1;
  const sColor = sim.status === 'critical' ? '#dc2626' : sim.status === 'warning' ? '#d97706' : '#16a34a';
  const sBg = sim.status === 'critical' ? '#fef2f2' : sim.status === 'warning' ? '#fffbeb' : '#f0fdf4';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: 8, padding: 10, borderRadius: 12, background: sBg, border: `1px solid ${sColor}44` }}>
        <div><div style={mLbl}>Traffic</div><div style={mVal}>{trafficK}k QPS</div></div>
        <div><div style={mLbl}>Capacity</div><div style={mVal}>{sim.cap}k QPS</div></div>
        <div><div style={mLbl}>p99 Latency</div><div style={{ ...mVal, color: sColor }}>{sim.p99} ms</div></div>
        <div><div style={mLbl}>Success</div><div style={{ ...mVal, color: sColor }}>{sim.ok}%</div></div>
      </div>

      <div style={{ background: '#ffffff', border: '1px solid #dce3d9', borderRadius: 12, padding: 8, overflowX: 'auto' }}>
        <svg viewBox="0 0 740 275" style={{ width: '100%', minWidth: 600, height: 245, display: 'block' }}>
          <defs>
            <marker id="v5-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#94a3b8" />
            </marker>
          </defs>
          {visibleEdges.map((edge, idx) => {
            const f = nodeMap.get(edge.from);
            const t = nodeMap.get(edge.to);
            if (!f || !t) return null;
            const d = `M ${f.x} ${f.y} L ${t.x} ${t.y}`;
            const dotColor = sim.status === 'critical' && edge.to === 'db' ? '#dc2626' : (edge.color || '#2563eb');
            return (
              <g key={idx}>
                <path d={d} stroke="#cbd5e1" strokeWidth="2.5" fill="none" markerEnd="url(#v5-arrow)" />
                {edge.label && (
                  <text x={(f.x + t.x) / 2} y={(f.y + t.y) / 2 - 8} fontSize="10" fontWeight="700" fill="#64748b" textAnchor="middle">
                    {edge.label}
                  </text>
                )}
                {Array.from({ length: packetCount }).map((_, p) => (
                  <circle key={p} r="4.5" fill={dotColor}>
                    <animateMotion dur={`${packetDur}s`} begin={`${(p * packetDur) / packetCount}s`} repeatCount="indefinite" path={d} />
                  </circle>
                ))}
              </g>
            );
          })}
          {visibleNodes.map((n) => {
            const pal = NODE_COLORS[n.type] || NODE_COLORS.compute;
            const hot = sim.status === 'critical' && n.type === 'db';
            const txt = n.id === 'db' && selectedDb ? selectedDb.label : n.label;
            return (
              <g key={n.id} transform={`translate(${n.x - 58}, ${n.y - 26})`}>
                <rect width="116" height="52" rx="10" fill={hot ? '#fef2f2' : pal.bg} stroke={hot ? '#dc2626' : pal.border} strokeWidth={hot ? '3' : '2'} />
                <text x="58" y="22" fontSize="11.5" fontWeight="700" fill={hot ? '#991b1b' : pal.text} textAnchor="middle">{txt.slice(0, 17)}</text>
                <text x="58" y="38" fontSize="9.5" fill="#64748b" textAnchor="middle">{n.sublabel}</text>
              </g>
            );
          })}
        </svg>
      </div>

      <div style={{ padding: '9px 12px', borderRadius: 10, background: '#f8faf7', border: '1px solid #dce3d9', fontSize: 13 }}>
        <strong>Simulation:</strong> {sim.msg}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 10 }}>
        <div style={{ background: '#ffffff', border: '1px solid #dce3d9', borderRadius: 12, padding: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, fontWeight: 700, marginBottom: 6 }}>
            <span>1. Traffic / QPS Slider</span>
            <span>{trafficK}k QPS</span>
          </div>
          <input type="range" min={5} max={200} step={5} value={trafficK} onChange={(e) => setTrafficK(Number(e.target.value))} style={{ width: '100%', accentColor: '#27463a' }} />
        </div>

        <div style={{ background: '#ffffff', border: '1px solid #dce3d9', borderRadius: 12, padding: 12 }}>
          <div style={{ fontSize: 12.5, fontWeight: 700, marginBottom: 6 }}>2. Swap Database / Engine</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {blueprint.dbOptions.map((db) => (
              <button
                key={db.id}
                type="button"
                onClick={() => setSelectedDbId(db.id)}
                style={{
                  padding: '5px 9px',
                  borderRadius: 7,
                  fontSize: 11.5,
                  fontWeight: 700,
                  cursor: 'pointer',
                  border: '1px solid #cbd5e1',
                  background: db.id === selectedDbId ? '#27463a' : '#f8fafc',
                  color: db.id === selectedDbId ? '#ffffff' : '#1e293b',
                }}
              >
                {db.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 8 }}>
        {blueprint.toggles.map((t) => {
          const on = Boolean(activeToggles[t.id]);
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveToggles((p) => ({ ...p, [t.id]: !p[t.id] }))}
              style={{
                textAlign: 'left',
                padding: '9px 11px',
                borderRadius: 10,
                cursor: 'pointer',
                border: on ? '2px solid #27463a' : '1px solid #cbd5e1',
                background: on ? '#eef5f0' : '#ffffff',
              }}
            >
              <div style={{ fontSize: 12.5, fontWeight: 700 }}>{on ? '✅ ' : '➕ '} {t.label}</div>
              <div style={{ fontSize: 11, color: '#55665d', marginTop: 2 }}>{t.effect}</div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

const mLbl: React.CSSProperties = { fontSize: 10.5, fontWeight: 700, color: '#475569', textTransform: 'uppercase' };
const mVal: React.CSSProperties = { fontSize: 18, fontWeight: 800, color: '#0f172a' };

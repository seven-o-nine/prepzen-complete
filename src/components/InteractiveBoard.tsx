import React, { useMemo, useState } from 'react';
import type { InteractiveLabItem } from '../data/interactiveLabs';

interface Props {
  lab: InteractiveLabItem;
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

export const InteractiveBoard: React.FC<Props> = ({ lab }) => {
  const [trafficK, setTrafficK] = useState<number>(25); // 5k -> 200k QPS
  const [selectedDbId, setSelectedDbId] = useState<string>(lab.dbOptions[0]?.id ?? '');
  const [activeToggles, setActiveToggles] = useState<Record<string, boolean>>(() => {
    const init: Record<string, boolean> = {};
    lab.toggles.forEach((t, i) => {
      init[t.id] = i === 0;
    });
    return init;
  });

  // Reset controls when switching lab
  React.useEffect(() => {
    setTrafficK(25);
    setSelectedDbId(lab.dbOptions[0]?.id ?? '');
    const init: Record<string, boolean> = {};
    lab.toggles.forEach((t, i) => {
      init[t.id] = i === 0;
    });
    setActiveToggles(init);
  }, [lab.id]);

  const selectedDb = lab.dbOptions.find((d) => d.id === selectedDbId) ?? lab.dbOptions[0];

  const sim = useMemo(() => {
    let capacityK = selectedDb ? selectedDb.maxQps : 50;
    let latency = selectedDb ? selectedDb.baseLatencyMs : 20;

    for (const t of lab.toggles) {
      if (activeToggles[t.id]) {
        capacityK *= t.qpsMultiplier;
        latency += t.latencyDeltaMs;
      }
    }

    const loadRatio = trafficK / Math.max(1, capacityK);
    const p99Latency = Math.max(
      1,
      Math.round(loadRatio <= 0.75 ? latency : latency * (1 + Math.pow(loadRatio - 0.7, 2) * 8))
    );
    const successRate =
      loadRatio <= 1 ? 100 : Math.max(12, Math.round(100 - (loadRatio - 1) * 55));

    let status: 'healthy' | 'warning' | 'critical' = 'healthy';
    let insight = `Healthy: ${selectedDb?.label} + active components handle ${trafficK}k QPS comfortably (capacity ~${Math.round(capacityK)}k QPS).`;

    if (loadRatio > 1.0) {
      status = 'critical';
      insight = `BOTTLENECK: ${trafficK}k QPS exceeds effective capacity (~${Math.round(capacityK)}k QPS). ${selectedDb?.weakness}. Turn on more Plug & Play layers or switch DB!`;
    } else if (loadRatio > 0.75) {
      status = 'warning';
      insight = `HIGH LOAD (${Math.round(loadRatio * 100)}% capacity): Tail latency is climbing. Consider enabling another layer or scaling the storage engine.`;
    }

    return { capacityK: Math.round(capacityK), loadRatio, p99Latency, successRate, status, insight };
  }, [trafficK, selectedDb, lab.toggles, activeToggles]);

  const visibleNodes = lab.nodes.filter((n) => !n.requiresToggle || activeToggles[n.requiresToggle]);
  const visibleEdges = lab.edges.filter((e) => {
    if (e.requiresToggle && !activeToggles[e.requiresToggle]) return false;
    if (e.hideWhenToggle && activeToggles[e.hideWhenToggle]) return false;
    return true;
  });

  const nodeMap = new Map(visibleNodes.map((n) => [n.id, n]));
  const packetDur = Math.max(0.45, 2.2 - (trafficK / 200) * 1.6); // faster packets at higher QPS
  const packetCount = trafficK > 120 ? 3 : trafficK > 50 ? 2 : 1;

  const statusColor =
    sim.status === 'critical' ? '#dc2626' : sim.status === 'warning' ? '#d97706' : '#16a34a';
  const statusBg =
    sim.status === 'critical' ? '#fef2f2' : sim.status === 'warning' ? '#fffbeb' : '#f0fdf4';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* Live Telemetry Bar */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
          gap: 10,
          padding: 12,
          borderRadius: 12,
          background: statusBg,
          border: `1px solid ${statusColor}44`,
        }}
      >
        <div>
          <div style={{ fontSize: 11, fontWeight: 700, color: '#475569', textTransform: 'uppercase' }}>Traffic Load</div>
          <div style={{ fontSize: 20, fontWeight: 800, color: '#0f172a' }}>{trafficK}k QPS</div>
        </div>
        <div>
          <div style={{ fontSize: 11, fontWeight: 700, color: '#475569', textTransform: 'uppercase' }}>Effective Cap</div>
          <div style={{ fontSize: 20, fontWeight: 800, color: '#0f172a' }}>{sim.capacityK}k QPS</div>
        </div>
        <div>
          <div style={{ fontSize: 11, fontWeight: 700, color: '#475569', textTransform: 'uppercase' }}>p99 Latency</div>
          <div style={{ fontSize: 20, fontWeight: 800, color: statusColor }}>{sim.p99Latency} ms</div>
        </div>
        <div>
          <div style={{ fontSize: 11, fontWeight: 700, color: '#475569', textTransform: 'uppercase' }}>Success Rate</div>
          <div style={{ fontSize: 20, fontWeight: 800, color: statusColor }}>{sim.successRate}%</div>
        </div>
      </div>

      {/* Animated SVG Architecture Board */}
      <div
        style={{
          background: '#ffffff',
          border: '1px solid #dce3d9',
          borderRadius: 14,
          padding: 10,
          overflowX: 'auto',
          WebkitOverflowScrolling: 'touch',
        }}
      >
        <svg viewBox="0 0 740 280" style={{ width: '100%', minWidth: 620, height: 260, display: 'block' }}>
          <defs>
            <marker id="arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#94a3b8" />
            </marker>
          </defs>

          {/* Edges + Moving Packets */}
          {visibleEdges.map((edge, idx) => {
            const from = nodeMap.get(edge.from);
            const to = nodeMap.get(edge.to);
            if (!from || !to) return null;
            const pathId = `edge-${lab.id}-${idx}`;
            const d = `M ${from.x} ${from.y} L ${to.x} ${to.y}`;
            const midX = (from.x + to.x) / 2;
            const midY = (from.y + to.y) / 2 - 8;
            const dotColor = sim.status === 'critical' && edge.to === 'db' ? '#dc2626' : (edge.color || '#2563eb');

            return (
              <g key={pathId}>
                <path id={pathId} d={d} stroke="#cbd5e1" strokeWidth="2.5" fill="none" markerEnd="url(#arrow)" />
                {edge.label && (
                  <text x={midX} y={midY} fontSize="10" fontWeight="700" fill="#64748b" textAnchor="middle">
                    {edge.label}
                  </text>
                )}
                {Array.from({ length: packetCount }).map((_, pIdx) => (
                  <circle key={pIdx} r="4.5" fill={dotColor}>
                    <animateMotion
                      dur={`${packetDur}s`}
                      begin={`${(pIdx * packetDur) / packetCount}s`}
                      repeatCount="indefinite"
                      path={d}
                    />
                  </circle>
                ))}
              </g>
            );
          })}

          {/* Nodes */}
          {visibleNodes.map((node) => {
            const palette = NODE_COLORS[node.type] || NODE_COLORS.compute;
            const isBottleneck = sim.status === 'critical' && node.type === 'db';
            const labelText = node.id === 'db' && selectedDb ? selectedDb.label : node.label;

            return (
              <g key={node.id} transform={`translate(${node.x - 58}, ${node.y - 26})`}>
                <rect
                  width="116"
                  height="52"
                  rx="10"
                  fill={isBottleneck ? '#fef2f2' : palette.bg}
                  stroke={isBottleneck ? '#dc2626' : palette.border}
                  strokeWidth={isBottleneck ? '3' : '2'}
                />
                <text x="58" y="22" fontSize="11.5" fontWeight="700" fill={isBottleneck ? '#991b1b' : palette.text} textAnchor="middle">
                  {labelText.slice(0, 17)}
                </text>
                <text x="58" y="38" fontSize="9.5" fill="#64748b" textAnchor="middle">
                  {node.sublabel}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Live Insight Banner */}
      <div style={{ padding: '10px 14px', borderRadius: 10, background: '#f8faf7', border: '1px solid #dce3d9', fontSize: 13.5, color: '#1f2924', lineHeight: 1.5 }}>
        <strong>Live Simulation:</strong> {sim.insight}
      </div>

      {/* Plug & Play Controls */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 12 }}>
        {/* Traffic Slider */}
        <div style={{ background: '#ffffff', border: '1px solid #dce3d9', borderRadius: 12, padding: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, fontWeight: 700, marginBottom: 8 }}>
            <span>1. Increase Traffic / Packets</span>
            <span style={{ color: '#355648' }}>{trafficK}k QPS</span>
          </div>
          <input
            type="range"
            min={5}
            max={200}
            step={5}
            value={trafficK}
            onChange={(e) => setTrafficK(Number(e.target.value))}
            style={{ width: '100%', accentColor: '#355648', cursor: 'pointer' }}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: '#64748b', marginTop: 4 }}>
            <span>5k (Startup)</span>
            <span>80k (Scale)</span>
            <span>200k (Viral)</span>
          </div>
        </div>

        {/* Swap Database / Engine */}
        <div style={{ background: '#ffffff', border: '1px solid #dce3d9', borderRadius: 12, padding: 14 }}>
          <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 8 }}>2. Swap Database / Engine</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {lab.dbOptions.map((db) => {
              const active = db.id === selectedDbId;
              return (
                <button
                  key={db.id}
                  type="button"
                  onClick={() => setSelectedDbId(db.id)}
                  style={{
                    padding: '6px 10px',
                    borderRadius: 8,
                    fontSize: 12,
                    fontWeight: 600,
                    cursor: 'pointer',
                    border: '1px solid #cbd5e1',
                    background: active ? '#355648' : '#f8fafc',
                    color: active ? '#ffffff' : '#1e293b',
                  }}
                >
                  {db.label}
                </button>
              );
            })}
          </div>
          {selectedDb && (
            <div style={{ fontSize: 12, color: '#475569', marginTop: 8, lineHeight: 1.4 }}>
              <strong>Pro:</strong> {selectedDb.strength} · <strong>Con:</strong> {selectedDb.weakness}
            </div>
          )}
        </div>
      </div>

      {/* Plug & Play Layer Toggles */}
      <div style={{ background: '#ffffff', border: '1px solid #dce3d9', borderRadius: 12, padding: 14 }}>
        <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 10 }}>3. Plug &amp; Play Components (Click to Add / Remove)</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 8 }}>
          {lab.toggles.map((t) => {
            const on = Boolean(activeToggles[t.id]);
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveToggles((prev) => ({ ...prev, [t.id]: !prev[t.id] }))}
                style={{
                  textAlign: 'left',
                  padding: '10px 12px',
                  borderRadius: 10,
                  cursor: 'pointer',
                  border: on ? '2px solid #355648' : '1px solid #cbd5e1',
                  background: on ? '#eef5f0' : '#ffffff',
                }}
              >
                <div style={{ fontSize: 13, fontWeight: 700, color: '#1f2924' }}>
                  {on ? '✅ ' : '➕ '} {t.label}
                </div>
                <div style={{ fontSize: 11.5, color: '#55665d', marginTop: 3 }}>{t.effect}</div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

import React, { useState, useEffect, useMemo } from 'react';
import { Play, Pause, RotateCcw, Cpu } from 'lucide-react';
import { type LatencyEntry } from '../data/sdHandbook';
import { usePrepZenData } from '../context/PrepZenDataContext';
import { InfoButton } from './InfoButton';

type NodeId =
  | 'dns'
  | 'cdn'
  | 'lb'
  | 'app'
  | 'bloom'
  | 'cache'
  | 'queue'
  | 'db'
  | 'replica';

type PrimerPresetId = 'CUSTOM' | 'NEWS_FEED' | 'URL_SHORTENER' | 'RATE_LIMITER';

interface SystemNode {
  id: NodeId;
  name: string;
  role: string;
  primerNote: string;
  x: number;
  y: number;
  baseMs: number;
  baseCapacityQps: number;
  removable: boolean;
  removalConsequence: string;
  faultName: string;
  faultConsequence: string;
}

interface FlowEdge {
  id: string;
  from: NodeId;
  to: NodeId;
  kind: 'REQ' | 'ASYNC' | 'REPL';
  label: string;
  weight: number; // affects packet speed along this edge
}

const NODES: SystemNode[] = [
  { id: 'dns', name: 'DNS & Client', role: 'Edge resolution & TLS', primerNote: 'Resolves IP, opens TCP/TLS, sends requests.', x: 65, y: 120, baseMs: 14, baseCapacityQps: 500000, removable: false, removalConsequence: 'No client traffic.', faultName: 'Cross-Region RTT', faultConsequence: 'Multi-region RTT spikes connection time.' },
  { id: 'cdn', name: 'CDN', role: 'Edge cache', primerNote: 'Caches static/edge reads near users.', x: 185, y: 120, baseMs: 4, baseCapacityQps: 400000, removable: true, removalConsequence: 'All reads hit LB/Origin; latency & egress jump.', faultName: 'Origin Miss', faultConsequence: 'Cache misses fall through to origin.' },
  { id: 'lb', name: 'Load Balancer', role: 'Traffic router', primerNote: 'Balances load & health checks.', x: 305, y: 120, baseMs: 2, baseCapacityQps: 300000, removable: true, removalConsequence: 'No load spreading; queues & drops surge.', faultName: 'Queue Backlog', faultConsequence: 'Ingress queues back up (Little’s Law).' },
  { id: 'app', name: 'App Servers', role: 'Compute pool', primerNote: 'Runs API logic & fan-out.', x: 425, y: 120, baseMs: 8, baseCapacityQps: 140000, removable: false, removalConsequence: 'API cannot process requests.', faultName: 'GC / Thrashing', faultConsequence: 'GC pauses & thread contention stall workers.' },
  { id: 'bloom', name: 'Bloom Filter', role: 'Miss guard', primerNote: 'Skips non-existent keys before disk.', x: 555, y: 48, baseMs: 0.5, baseCapacityQps: 450000, removable: true, removalConsequence: 'Negative lookups hit DB directly.', faultName: 'FPR Drift', faultConsequence: 'Extra misses leak to storage.' },
  { id: 'cache', name: 'Redis Cache', role: 'RAM KV cache', primerNote: 'Serves hot reads in sub-ms.', x: 555, y: 192, baseMs: 1.5, baseCapacityQps: 260000, removable: true, removalConsequence: 'Hit rate drops to 0%; DB read QPS spikes.', faultName: 'Stampede', faultConsequence: 'Expired keys trigger DB thundering herd.' },
  { id: 'queue', name: 'Kafka Queue', role: 'Async buffer', primerNote: 'Absorbs write spikes & CDC.', x: 685, y: 192, baseMs: 5, baseCapacityQps: 280000, removable: true, removalConsequence: 'Writes become synchronous; DB lock pressure rises.', faultName: 'Partition Skew', faultConsequence: 'One hot partition stalls consumers.' },
  { id: 'db', name: 'Primary DB', role: 'Source of truth', primerNote: 'Commits WAL/ACID writes.', x: 805, y: 120, baseMs: 16, baseCapacityQps: 50000, removable: false, removalConsequence: 'No durable writes.', faultName: 'Deadlocks / Stall', faultConsequence: 'Lock cycles & compaction freeze writes.' },
  { id: 'replica', name: 'Read Replicas', role: 'Read tier', primerNote: 'Offloads reads from primary.', x: 915, y: 120, baseMs: 10, baseCapacityQps: 100000, removable: true, removalConsequence: 'Reads hit Primary DB directly.', faultName: 'Replication Lag', faultConsequence: 'Stale reads & RYW misses.' },
];

const PRESET_CONFIGS: Record<
  Exclude<PrimerPresetId, 'CUSTOM'>,
  {
    label: string;
    qps: number;
    readPct: number;
    enabled: Record<NodeId, boolean>;
    faults: Record<NodeId, boolean>;
  }
> = {
  NEWS_FEED: {
    label: 'News Feed',
    qps: 120000,
    readPct: 90,
    enabled: { dns: true, cdn: true, lb: true, app: true, bloom: true, cache: true, queue: true, db: true, replica: true },
    faults: { dns: false, cdn: false, lb: false, app: false, bloom: false, cache: false, queue: false, db: false, replica: false },
  },
  URL_SHORTENER: {
    label: 'URL Shortener',
    qps: 85000,
    readPct: 95,
    enabled: { dns: true, cdn: true, lb: true, app: true, bloom: true, cache: true, queue: false, db: true, replica: true },
    faults: { dns: false, cdn: false, lb: false, app: false, bloom: false, cache: false, queue: false, db: false, replica: false },
  },
  RATE_LIMITER: {
    label: 'Rate Limiter',
    qps: 160000,
    readPct: 60,
    enabled: { dns: true, cdn: false, lb: true, app: true, bloom: false, cache: true, queue: true, db: true, replica: false },
    faults: { dns: false, cdn: false, lb: false, app: false, bloom: false, cache: false, queue: false, db: false, replica: false },
  },
};

function pointAlongEdge(a: SystemNode, b: SystemNode, t: number): { x: number; y: number } {
  const midX = (a.x + b.x) / 2;
  const midY = (a.y + b.y) / 2 - (a.y === b.y ? 0 : 18);
  const inv = 1 - t;
  return {
    x: inv * inv * a.x + 2 * inv * t * midX + t * t * b.x,
    y: inv * inv * a.y + 2 * inv * t * midY + t * t * b.y,
  };
}

function edgePath(a: SystemNode, b: SystemNode): string {
  const midX = (a.x + b.x) / 2;
  const midY = (a.y + b.y) / 2 - (a.y === b.y ? 0 : 18);
  return `M ${a.x} ${a.y} Q ${midX} ${midY} ${b.x} ${b.y}`;
}

export const LatencyEndToEndStudio: React.FC = () => {
  const { data: liveDb } = usePrepZenData();
  const LATENCY_NUMBERS = liveDb.sdHandbook.latencyNumbers;
  const [preset, setPreset] = useState<PrimerPresetId>('NEWS_FEED');
  const [enabled, setEnabled] = useState<Record<NodeId, boolean>>(PRESET_CONFIGS.NEWS_FEED.enabled);
  const [faults, setFaults] = useState<Record<NodeId, boolean>>(PRESET_CONFIGS.NEWS_FEED.faults);
  const [selectedId, setSelectedId] = useState<NodeId>('cache');
  const [qps, setQps] = useState<number>(120000);
  const [readPct, setReadPct] = useState<number>(90);
  const [capacityScale, setCapacityScale] = useState<number>(1.0);
  const [running, setRunning] = useState<boolean>(true);
  const [clock, setClock] = useState<number>(0);
  const [selectedAnchor, setSelectedAnchor] = useState<LatencyEntry>(LATENCY_NUMBERS[14]);

  // Real QPS-driven packet velocity (increases visibly with QPS, slows on faults)
  const packetSpeed = useMemo(() => {
    const qpsFactor = 0.25 + (qps / 300000) * 1.45;
    const faultPenalty = (faults.db ? 0.45 : 1) * (faults.app ? 0.55 : 1) * (faults.lb ? 0.65 : 1);
    return Math.max(0.12, qpsFactor * faultPenalty);
  }, [qps, faults]);

  useEffect(() => {
    if (!running) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setClock((c) => c + dt * packetSpeed);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [running, packetSpeed]);

  const applyPreset = (id: Exclude<PrimerPresetId, 'CUSTOM'>) => {
    const cfg = PRESET_CONFIGS[id];
    setPreset(id);
    setEnabled(cfg.enabled);
    setFaults(cfg.faults);
    setQps(cfg.qps);
    setReadPct(cfg.readPct);
  };

  const activeEdges = useMemo<FlowEdge[]>(() => {
    const edges: FlowEdge[] = [];
    const firstTarget: NodeId = enabled.cdn ? 'cdn' : enabled.lb ? 'lb' : 'app';
    edges.push({ id: 'e-dns', from: 'dns', to: firstTarget, kind: 'REQ', label: 'TLS/Req', weight: 1.0 });

    if (enabled.cdn) {
      edges.push({ id: 'e-cdn', from: 'cdn', to: enabled.lb ? 'lb' : 'app', kind: 'REQ', label: 'Miss', weight: 0.9 });
    }
    if (enabled.lb) {
      edges.push({ id: 'e-lb', from: 'lb', to: 'app', kind: 'REQ', label: 'Route', weight: 1.15 });
    }
    if (enabled.bloom) {
      edges.push({ id: 'e-bloom', from: 'app', to: 'bloom', kind: 'REQ', label: 'Check', weight: 1.3 });
      edges.push({ id: 'e-bloom-db', from: 'bloom', to: 'db', kind: 'REQ', label: 'Pass', weight: 0.85 });
    }
    if (enabled.cache) {
      edges.push({ id: 'e-cache', from: 'app', to: 'cache', kind: 'REQ', label: 'GET', weight: 1.25 });
      edges.push({
        id: 'e-cache-next',
        from: 'cache',
        to: enabled.queue ? 'queue' : 'db',
        kind: 'ASYNC',
        label: enabled.queue ? 'Log' : 'Direct',
        weight: 0.8,
      });
    } else {
      edges.push({
        id: 'e-direct-db',
        from: 'app',
        to: enabled.queue ? 'queue' : 'db',
        kind: 'REQ',
        label: 'Rerouted Direct',
        weight: 0.65,
      });
    }
    if (enabled.queue) {
      edges.push({ id: 'e-queue-db', from: 'queue', to: 'db', kind: 'ASYNC', label: 'Consume', weight: 0.75 });
    }
    if (enabled.replica) {
      edges.push({ id: 'e-repl', from: 'db', to: 'replica', kind: 'REPL', label: 'WAL', weight: 0.95 });
    }
    return edges;
  }, [enabled]);

  const metrics = useMemo(() => {
    const readQps = (qps * readPct) / 100;
    const writeQps = qps - readQps;
    const cdnHit = enabled.cdn && !faults.cdn ? 0.55 : 0;
    const cacheHit = enabled.cache && !faults.cache ? 0.82 : 0;
    const dbReadQps = readQps * (1 - cdnHit) * (1 - cacheHit);
    const replicaShare = enabled.replica && !faults.replica ? 0.7 : 0;
    const totalDbQps = dbReadQps * (1 - replicaShare) + writeQps;
    const dbCap = NODES.find((n) => n.id === 'db')!.baseCapacityQps * capacityScale;
    const loadPct = Math.round((totalDbQps / dbCap) * 100);
    const dropPct = Math.max(0, Math.min(95, Math.round((loadPct / 100 - 1) * 85 + (faults.db ? 25 : 0) + (!enabled.lb ? 20 : 0))));
    const p99Ms = Math.round(
      (enabled.dns ? 14 * (faults.dns ? 5 : 1) : 0) +
        (enabled.cdn ? 4 * (faults.cdn ? 3 : 1) : 24) +
        (enabled.lb ? 2 * (faults.lb ? 4 : 1) : 18) +
        8 * (faults.app ? 3.5 : 1) +
        (enabled.cache ? 1.5 * (faults.cache ? 6 : 1) : 26) +
        16 * (faults.db ? 3.2 : 1) * (loadPct > 100 ? 1.8 : 1)
    );
    return { totalDbQps: Math.round(totalDbQps), loadPct, dropPct, p99Ms };
  }, [qps, readPct, capacityScale, enabled, faults]);

  const selectedNode = NODES.find((n) => n.id === selectedId) || NODES[0];
  const nodeMap = useMemo(() => Object.fromEntries(NODES.map((n) => [n.id, n])) as Record<NodeId, SystemNode>, []);
  const packetCountPerEdge = qps > 180000 ? 3 : qps > 90000 ? 2 : 1;

  return (
    <div style={{ display: 'grid', gap: '20px' }}>
      <section style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '20px', display: 'grid', gap: '14px' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '10px' }}>
          <div>
            <div style={{ fontSize: '11px', fontWeight: 700, color: '#0f766e', textTransform: 'uppercase' }}>
              System Design Primer · Rerouting Packet Lab
            </div>
            <h2 style={{ margin: '2px 0', fontSize: '20px' }}>
              Live Packet Speed ({packetSpeed.toFixed(2)}x) · {activeEdges.length} Active Routes
            </h2>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
            {(['NEWS_FEED', 'URL_SHORTENER', 'RATE_LIMITER'] as const).map((pid) => (
              <button
                key={pid}
                onClick={() => applyPreset(pid)}
                style={{
                  padding: '6px 11px',
                  borderRadius: '8px',
                  border: preset === pid ? '1.5px solid #4f46e5' : '1px solid #cbd5e1',
                  background: preset === pid ? '#eef2ff' : '#faf8f5',
                  color: preset === pid ? '#4338ca' : '#334155',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                {PRESET_CONFIGS[pid].label}
              </button>
            ))}
            <button onClick={() => setRunning((r) => !r)} style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', padding: '6px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#fff', fontSize: '12px', cursor: 'pointer' }}>
              {running ? <Pause size={13} /> : <Play size={13} />}
              <span>{running ? 'Pause' : 'Run'}</span>
            </button>
            <button onClick={() => applyPreset('NEWS_FEED')} style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', padding: '6px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#fff', fontSize: '12px', cursor: 'pointer' }}>
              <RotateCcw size={13} />
              <span>Reset</span>
            </button>
          </div>
        </div>

        {/* Visual Legend & Live Narration */}
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '10px', padding: '10px 12px', borderRadius: '10px', background: '#faf8f5', border: '1px solid #e2e8f0', fontSize: '12px' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center' }}>
            <span><strong style={{ color: '#2563eb' }}>● Blue dot:</strong> Request / read flow</span>
            <span><strong style={{ color: '#f59e0b' }}>● Amber dot:</strong> WAL / async replication</span>
            <span><strong style={{ color: '#dc2626' }}>● Red dot:</strong> Faulted / overloaded path</span>
            <span><strong style={{ color: '#64748b' }}>--- Dashed:</strong> Rerouted fallback</span>
          </div>
          <div style={{ color: '#0f766e', fontWeight: 600 }}>
            {!enabled.cache
              ? 'Cache removed → reads rerouted straight to DB/queue.'
              : faults.cache
                ? 'Cache faulted → stampede hitting DB.'
                : metrics.loadPct > 100
                  ? 'DB overloaded → increase capacity scale or add replicas.'
                  : 'Pipeline healthy → packets flowing normally.'}
          </div>
        </div>

        {/* Telemetry */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '10px' }}>
          <div style={{ background: '#faf8f5', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '10px 12px' }}>
            <div style={{ fontSize: '11px', color: '#64748b' }}>p99 Latency</div>
            <strong style={{ fontSize: '18px', color: metrics.p99Ms > 120 ? '#b91c1c' : '#0f766e' }}>{metrics.p99Ms} ms</strong>
          </div>
          <div style={{ background: '#faf8f5', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '10px 12px' }}>
            <div style={{ fontSize: '11px', color: '#64748b' }}>DB Load</div>
            <strong style={{ fontSize: '18px', color: metrics.loadPct > 100 ? '#b91c1c' : '#0f172a' }}>{metrics.loadPct}%</strong>
          </div>
          <div style={{ background: '#faf8f5', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '10px 12px' }}>
            <div style={{ fontSize: '11px', color: '#64748b' }}>Drop Rate</div>
            <strong style={{ fontSize: '18px', color: metrics.dropPct > 0 ? '#dc2626' : '#15803d' }}>{metrics.dropPct}%</strong>
          </div>
          <div style={{ background: '#faf8f5', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '10px 12px' }}>
            <div style={{ fontSize: '11px', color: '#64748b' }}>Packets / Edge</div>
            <strong style={{ fontSize: '18px', color: '#4f46e5' }}>{packetCountPerEdge}x</strong>
          </div>
        </div>

        {/* Sliders */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '12px' }}>
          <label style={{ fontSize: '12px' }}>
            Traffic QPS: <strong>{qps.toLocaleString()}</strong> (speeds up packets)
            <input type="range" min={10000} max={300000} step={5000} value={qps} onChange={(e) => { setPreset('CUSTOM'); setQps(Number(e.target.value)); }} style={{ width: '100%' }} />
          </label>
          <label style={{ fontSize: '12px' }}>
            Read Ratio: <strong>{readPct}% R / {100 - readPct}% W</strong>
            <input type="range" min={10} max={99} value={readPct} onChange={(e) => { setPreset('CUSTOM'); setReadPct(Number(e.target.value)); }} style={{ width: '100%' }} />
          </label>
          <label style={{ fontSize: '12px' }}>
            Capacity Scale: <strong>{capacityScale.toFixed(1)}x</strong>
            <input type="range" min={0.5} max={3.0} step={0.1} value={capacityScale} onChange={(e) => setCapacityScale(Number(e.target.value))} style={{ width: '100%' }} />
          </label>
        </div>

        {/* Rerouted SVG */}
        <div style={{ width: '100%', overflowX: 'auto', background: '#faf8f5', border: '1px solid #e2e8f0', borderRadius: '14px', padding: '8px' }}>
          <svg viewBox="0 0 980 245" style={{ width: '100%', minWidth: '760px', height: 'auto', display: 'block' }}>
            {activeEdges.map((edge) => {
              const a = nodeMap[edge.from];
              const b = nodeMap[edge.to];
              const isFaultEdge = faults[edge.from] || faults[edge.to];
              return (
                <g key={edge.id}>
                  <path
                    d={edgePath(a, b)}
                    fill="none"
                    stroke={isFaultEdge ? '#ef4444' : edge.kind === 'REPL' ? '#d97706' : '#64748b'}
                    strokeWidth={edge.kind === 'REQ' ? 2.4 : 1.8}
                    strokeDasharray={edge.kind === 'REQ' ? undefined : '5 4'}
                  />
                  {Array.from({ length: packetCountPerEdge }).map((_, k) => {
                    const t = (clock * edge.weight + k / packetCountPerEdge) % 1;
                    const pt = pointAlongEdge(a, b, t);
                    return (
                      <circle
                        key={`${edge.id}-${k}`}
                        cx={pt.x}
                        cy={pt.y}
                        r="5.2"
                        fill={isFaultEdge ? '#dc2626' : edge.kind === 'REPL' ? '#f59e0b' : '#2563eb'}
                      />
                    );
                  })}
                </g>
              );
            })}

            {NODES.map((n) => {
              const isOn = enabled[n.id];
              const isFault = faults[n.id];
              const isSel = selectedId === n.id;
              return (
                <g key={n.id} onClick={() => setSelectedId(n.id)} style={{ cursor: 'pointer' }}>
                  <rect
                    x={n.x - 48}
                    y={n.y - 26}
                    width="96"
                    height="52"
                    rx="11"
                    fill={!isOn ? '#e2e8f0' : isFault ? '#fef2f2' : '#ffffff'}
                    stroke={isSel ? '#0f766e' : isFault ? '#dc2626' : '#475569'}
                    strokeWidth={isSel ? 2.6 : 1.5}
                    strokeDasharray={!isOn ? '4 3' : undefined}
                  />
                  <text x={n.x} y={n.y - 4} fontSize="10" fontWeight="700" fill={!isOn ? '#64748b' : '#0f172a'} textAnchor="middle">
                    {n.name}
                  </text>
                  <text x={n.x} y={n.y + 13} fontSize="9" fontWeight="700" fill={!isOn ? '#64748b' : isFault ? '#b91c1c' : '#0f766e'} textAnchor="middle">
                    {!isOn ? 'REMOVED' : isFault ? 'FAULTY' : `${n.baseMs}ms`}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Per-Node Rm / Fault Matrix */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '8px' }}>
          {NODES.map((n) => {
            const isOn = enabled[n.id];
            const isFault = faults[n.id];
            return (
              <div
                key={n.id}
                onClick={() => setSelectedId(n.id)}
                style={{
                  padding: '10px 12px',
                  borderRadius: '10px',
                  border: selectedId === n.id ? '1.5px solid #0f766e' : '1px solid #e2e8f0',
                  background: !isOn ? '#f1f5f9' : isFault ? '#fef2f2' : '#faf8f5',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '6px',
                  cursor: 'pointer',
                }}
              >
                <div style={{ minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><div style={{ fontSize: '12px', fontWeight: 700 }}>{n.name}</div><InfoButton title={n.name} subtitle={n.role} body={`${n.primerNote}\n\nWhat happens if you remove ${n.name}: ${n.removalConsequence}\n\nWhat happens when ${n.name} faults (${n.faultName}): ${n.faultConsequence}`} size={12} /></div>
                  <div style={{ fontSize: '10px', color: '#64748b' }}>{!isOn ? 'Removed' : isFault ? n.faultName : n.role}</div>
                </div>
                <div style={{ display: 'flex', gap: '4px', flexShrink: 0 }}>
                  {n.removable && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setPreset('CUSTOM');
                        setEnabled((prev) => ({ ...prev, [n.id]: !prev[n.id] }));
                      }}
                      style={{ padding: '4px 7px', borderRadius: '6px', border: '1px solid #cbd5e1', background: '#fff', fontSize: '10px', fontWeight: 700, cursor: 'pointer', color: isOn ? '#334155' : '#b91c1c' }}
                    >
                      {isOn ? 'Rm' : 'Add'}
                    </button>
                  )}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setPreset('CUSTOM');
                      setFaults((prev) => ({ ...prev, [n.id]: !prev[n.id] }));
                    }}
                    style={{ padding: '4px 7px', borderRadius: '6px', border: '1px solid #fca5a5', background: isFault ? '#dc2626' : '#fff', fontSize: '10px', fontWeight: 700, cursor: 'pointer', color: isFault ? '#fff' : '#b91c1c' }}
                  >
                    {isFault ? 'Fix' : 'Fault'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div style={{ padding: '14px 16px', borderRadius: '12px', background: '#f0fdfa', border: '1px solid #99f6e4', display: 'grid', gap: '5px', fontSize: '13px' }}>
          <div><strong>{selectedNode.name}:</strong> {selectedNode.primerNote}</div>
          <div style={{ color: '#b91c1c' }}><strong>If removed:</strong> {selectedNode.removalConsequence}</div>
          <div style={{ color: '#b45309' }}><strong>If faulty ({selectedNode.faultName}):</strong> {selectedNode.faultConsequence}</div>
        </div>
      </section>

      <section style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '20px', display: 'grid', gap: '10px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700, fontSize: '16px' }}>
          <Cpu size={17} color="#4f46e5" />
          <span>Quick Anchor Check</span>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
          {LATENCY_NUMBERS.map((entry) => (
            <button
              key={entry.operation}
              onClick={() => setSelectedAnchor(entry)}
              style={{
                padding: '6px 10px',
                borderRadius: '999px',
                border: selectedAnchor.operation === entry.operation ? '1.5px solid #4f46e5' : '1px solid #e2e8f0',
                background: selectedAnchor.operation === entry.operation ? '#eef2ff' : '#faf8f5',
                color: selectedAnchor.operation === entry.operation ? '#4338ca' : '#334155',
                fontSize: '11px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              {entry.operation} ({entry.value})
            </button>
          ))}
        </div>
        <div style={{ padding: '14px 16px', borderRadius: '12px', background: '#faf8f5', border: '1px solid #e2e8f0', display: 'grid', gap: '8px', fontSize: '13px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px' }}>
            <strong>{selectedAnchor.operation} ({selectedAnchor.value}) · {selectedAnchor.tier}</strong>
            <InfoButton
              title={`${selectedAnchor.operation} (${selectedAnchor.value})`}
              subtitle={selectedAnchor.tier}
              body={`${selectedAnchor.impact}\n\n${selectedAnchor.deepDescription}\n\nKey Engineering Pointers:\n• ${selectedAnchor.pointers.join('\n• ')}`}
            />
          </div>
          <p style={{ margin: 0, color: '#1e293b', lineHeight: 1.6 }}>{selectedAnchor.deepDescription}</p>
        </div>
      </section>
    </div>
  );
};

export default LatencyEndToEndStudio;

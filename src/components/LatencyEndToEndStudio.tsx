import React, { useState, useEffect, useMemo } from 'react';
import {
  Activity,
  AlertTriangle,
  Cpu,
  Play,
  Pause,
  RotateCcw,
  Power,
  Wrench,
  Layers,
  CheckCircle2,
  ShieldAlert,
} from 'lucide-react';
import { LATENCY_NUMBERS, type LatencyEntry } from '../data/sdHandbook';

type NodeId =
  | 'dns'
  | 'cdn'
  | 'lb'
  | 'app'
  | 'cache'
  | 'bloom'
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
}

const NODES: SystemNode[] = [
  {
    id: 'dns',
    name: 'DNS & Client',
    role: 'Edge resolution & TLS',
    primerNote: 'Resolves domain to IP, opens TCP/TLS, and sends the initial request.',
    x: 65,
    y: 120,
    baseMs: 14,
    baseCapacityQps: 500000,
    removable: false,
    removalConsequence: 'Clients cannot reach the system.',
    faultName: 'Cross-Region RTT / DNS Stall',
    faultConsequence: 'Multi-region RTT adds ~150-250 ms and stalls connection setup.',
  },
  {
    id: 'cdn',
    name: 'CDN',
    role: 'Geo-distributed cache',
    primerNote: 'Serves static/cacheable payloads from POPs close to the user.',
    x: 185,
    y: 120,
    baseMs: 4,
    baseCapacityQps: 400000,
    removable: true,
    removalConsequence: 'All read traffic hits the Load Balancer & Origin; bandwidth & edge latency rise.',
    faultName: 'Cache Poison / Origin Miss',
    faultConsequence: 'High miss rate forces origin fetches on every request.',
  },
  {
    id: 'lb',
    name: 'Load Balancer',
    role: 'L4/L7 traffic router',
    primerNote: 'Distributes connections across healthy app nodes and runs health checks.',
    x: 305,
    y: 120,
    baseMs: 2,
    baseCapacityQps: 300000,
    removable: true,
    removalConsequence: 'No load spreading or health-check draining; traffic queues and drops sharply.',
    faultName: 'Queue Backlog / Retry Storm',
    faultConsequence: 'Requests wait in ingress queues (Little’s Law) and trigger timeouts.',
  },
  {
    id: 'app',
    name: 'App Servers',
    role: 'Stateless compute pool',
    primerNote: 'Executes business logic, auth, serialization, and downstream fan-out.',
    x: 425,
    y: 120,
    baseMs: 8,
    baseCapacityQps: 140000,
    removable: false,
    removalConsequence: 'API cannot serve requests.',
    faultName: 'GC Pause / Thread Thrashing',
    faultConsequence: 'Context switching & GC pauses stall active workers and inflate p99.',
  },
  {
    id: 'bloom',
    name: 'Bloom Filter',
    role: 'Probabilistic guard',
    primerNote: 'Rejects non-existent keys in O(1) memory before touching storage.',
    x: 555,
    y: 48,
    baseMs: 0.5,
    baseCapacityQps: 450000,
    removable: true,
    removalConsequence: 'Negative lookups hit DB/SSTables directly, wasting IOPS.',
    faultName: 'False-Positive Saturation',
    faultConsequence: 'Filter degrades and lets extra miss traffic reach storage.',
  },
  {
    id: 'cache',
    name: 'Redis Cache',
    role: 'Distributed RAM store',
    primerNote: 'Absorbs hot reads, rate-limit counters, and session state in memory.',
    x: 555,
    y: 192,
    baseMs: 1.5,
    baseCapacityQps: 260000,
    removable: true,
    removalConsequence: 'Cache hit rate drops to 0%; DB read QPS spikes and p99 degrades.',
    faultName: 'Cache Stampede / Eviction',
    faultConsequence: 'Expired hot keys trigger a thundering herd against the DB.',
  },
  {
    id: 'queue',
    name: 'Kafka Queue',
    role: 'Async log & buffer',
    primerNote: 'Decouples writes, absorbs bursts, and powers CDC/fan-out workers.',
    x: 685,
    y: 192,
    baseMs: 5,
    baseCapacityQps: 280000,
    removable: true,
    removalConsequence: 'Burst writes become synchronous; DB write contention rises.',
    faultName: 'Hot Partition Lag',
    faultConsequence: 'Skewed partition key stalls consumers and inflates backlog.',
  },
  {
    id: 'db',
    name: 'Primary DB',
    role: 'Durable source of truth',
    primerNote: 'Commits WAL/ACID writes and serves authoritative state.',
    x: 805,
    y: 120,
    baseMs: 16,
    baseCapacityQps: 50000,
    removable: false,
    removalConsequence: 'No durable storage layer.',
    faultName: 'Deadlocks / Compaction Stall',
    faultImpact: '',
    faultConsequence: 'Row lock cycles & background compaction stall foreground queries.',
  } as SystemNode,
  {
    id: 'replica',
    name: 'Read Replicas',
    role: 'Scaled read tier',
    primerNote: 'Async/semi-sync copies that offload read queries from the primary.',
    x: 915,
    y: 120,
    baseMs: 10,
    baseCapacityQps: 100000,
    removable: true,
    removalConsequence: 'All reads return to Primary DB, competing with writes.',
    faultName: 'Replication Lag',
    faultConsequence: 'Stale reads and read-your-own-writes misses appear.',
  },
];

const PRESET_CONFIGS: Record<
  Exclude<PrimerPresetId, 'CUSTOM'>,
  {
    label: string;
    description: string;
    qps: number;
    readPct: number;
    enabled: Record<NodeId, boolean>;
    faults: Record<NodeId, boolean>;
  }
> = {
  NEWS_FEED: {
    label: 'News Feed (Fan-Out)',
    description: 'High read fan-out with CDN, Redis timeline cache, Kafka fan-out, and read replicas.',
    qps: 120000,
    readPct: 90,
    enabled: { dns: true, cdn: true, lb: true, app: true, bloom: true, cache: true, queue: true, db: true, replica: true },
    faults: { dns: false, cdn: false, lb: false, app: false, bloom: false, cache: false, queue: false, db: false, replica: false },
  },
  URL_SHORTENER: {
    label: 'URL Shortener (Read-Heavy KV)',
    description: 'Heavy 301/302 redirects backed by Bloom filter + Redis cache + sharded DB.',
    qps: 85000,
    readPct: 95,
    enabled: { dns: true, cdn: true, lb: true, app: true, bloom: true, cache: true, queue: false, db: true, replica: true },
    faults: { dns: false, cdn: false, lb: false, app: false, bloom: false, cache: false, queue: false, db: false, replica: false },
  },
  RATE_LIMITER: {
    label: 'Distributed Rate Limiter',
    description: 'Low-latency token-bucket counters in Redis with async audit queue.',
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

function explainAnchorSimply(entry: LatencyEntry): { simple: string; watchOut: string } {
  const k = entry.operation.toLowerCase();
  if (k.includes('l1')) return { simple: 'Smallest, fastest CPU scratchpad inside a single core.', watchOut: 'False sharing between threads on adjacent variables.' };
  if (k.includes('branch')) return { simple: 'CPU guessed an if/else branch wrong and flushed the pipeline.', watchOut: 'Unpredictable conditionals inside tight loops.' };
  if (k.includes('l2')) return { simple: 'Core-adjacent cache; still orders of magnitude faster than RAM.', watchOut: 'Pointer chasing that breaks spatial locality.' };
  if (k.includes('mutex')) return { simple: 'Acquiring a lock when no other thread is waiting.', watchOut: 'Lock contention turning ns waits into ms queues.' };
  if (k.includes('ram') && !k.includes('1 mb')) return { simple: 'Main memory lookup; fast, but subject to GC pauses.', watchOut: 'Heap pressure & NUMA remote memory access.' };
  if (k.includes('1 mb') && k.includes('ram')) return { simple: 'Sequential memory bandwidth scan.', watchOut: 'Uncached random copies.' };
  if (k.includes('rpc')) return { simple: 'One network round trip inside the same data center.', watchOut: 'Chained serial calls multiplying tail latency.' };
  if (k.includes('nvme')) return { simple: 'Random read on modern flash storage.', watchOut: 'Queue depth saturation & IOPS throttling.' };
  if (k.includes('1 mb') && k.includes('ssd')) return { simple: 'Sequential flash read (logs/segments).', watchOut: 'Small-file fragmentation.' };
  if (k.includes('snappy')) return { simple: 'Fast compression trade-off for wire/disk bandwidth.', watchOut: 'Heavy codecs on sync hot paths.' };
  if (k.includes('hdd')) return { simple: 'Mechanical seek on spinning disk.', watchOut: 'Random writes on HDDs.' };
  if (k.includes('cross-continent')) return { simple: 'Fiber speed-of-light round trip across regions.', watchOut: 'Blocking user writes on global quorum.' };
  if (k.includes('seconds')) return { simple: '86,400 s/day baseline for QPS math.', watchOut: 'Using average QPS instead of peak.' };
  if (k.includes('gbps')) return { simple: 'Practical wire ceiling after headers, TLS & retries.', watchOut: 'Confusing Gbps with GB/s.' };
  if (k.includes("little's")) return { simple: 'Concurrency = QPS × Latency.', watchOut: 'Unbounded queues during slowdowns.' };
  return { simple: 'Compact bit-array skipping non-existent keys.', watchOut: 'Sizing errors causing false-positive spikes.' };
}

export const LatencyEndToEndStudio: React.FC = () => {
  const [preset, setPreset] = useState<PrimerPresetId>('NEWS_FEED');
  const [enabled, setEnabled] = useState<Record<NodeId, boolean>>(PRESET_CONFIGS.NEWS_FEED.enabled);
  const [faults, setFaults] = useState<Record<NodeId, boolean>>(PRESET_CONFIGS.NEWS_FEED.faults);
  const [selectedId, setSelectedId] = useState<NodeId>('cache');
  const [qps, setQps] = useState<number>(120000);
  const [readPct, setReadPct] = useState<number>(90);
  const [capacityScale, setCapacityScale] = useState<number>(1.0);
  const [running, setRunning] = useState<boolean>(true);
  const [progress, setProgress] = useState<number>(0);
  const [selectedAnchor, setSelectedAnchor] = useState<LatencyEntry>(LATENCY_NUMBERS[14]);

  useEffect(() => {
    if (!running) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      const speed = faults.db || faults.app ? 0.14 : 0.34;
      setProgress((p) => (p + dt * speed) % 1);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [running, faults.db, faults.app]);

  const applyPreset = (id: Exclude<PrimerPresetId, 'CUSTOM'>) => {
    const cfg = PRESET_CONFIGS[id];
    setPreset(id);
    setEnabled(cfg.enabled);
    setFaults(cfg.faults);
    setQps(cfg.qps);
    setReadPct(cfg.readPct);
  };

  // Dynamic routing edges based on WHICH nodes are currently enabled
  const activeEdges = useMemo<FlowEdge[]>(() => {
    const edges: FlowEdge[] = [];
    const firstEdgeTarget: NodeId = enabled.cdn ? 'cdn' : enabled.lb ? 'lb' : 'app';
    edges.push({ id: 'e-dns', from: 'dns', to: firstEdgeTarget, kind: 'REQ', label: 'TLS/Req' });

    if (enabled.cdn) {
      edges.push({ id: 'e-cdn', from: 'cdn', to: enabled.lb ? 'lb' : 'app', kind: 'REQ', label: 'Origin Miss' });
    }
    if (enabled.lb) {
      edges.push({ id: 'e-lb', from: 'lb', to: 'app', kind: 'REQ', label: 'Route' });
    }
    if (enabled.bloom) {
      edges.push({ id: 'e-bloom', from: 'app', to: 'bloom', kind: 'REQ', label: 'Exists?' });
      edges.push({ id: 'e-bloom-db', from: 'bloom', to: 'db', kind: 'REQ', label: 'Pass' });
    }
    if (enabled.cache) {
      edges.push({ id: 'e-cache', from: 'app', to: 'cache', kind: 'REQ', label: 'Cache GET' });
      edges.push({
        id: 'e-cache-next',
        from: 'cache',
        to: enabled.queue ? 'queue' : 'db',
        kind: 'ASYNC',
        label: enabled.queue ? 'Stream' : 'Fallback',
      });
    } else {
      edges.push({
        id: 'e-direct-db',
        from: 'app',
        to: enabled.queue ? 'queue' : 'db',
        kind: 'REQ',
        label: 'Direct (No Cache)',
      });
    }
    if (enabled.queue) {
      edges.push({ id: 'e-queue-db', from: 'queue', to: 'db', kind: 'ASYNC', label: 'Consume' });
    }
    if (enabled.replica) {
      edges.push({ id: 'e-repl', from: 'db', to: 'replica', kind: 'REPL', label: 'WAL/Log' });
    }
    return edges;
  }, [enabled]);

  const metrics = useMemo(() => {
    const readQps = (qps * readPct) / 100;
    const writeQps = qps - readQps;
    const cdnHit = enabled.cdn && !faults.cdn ? 0.55 : 0;
    const cacheHit = enabled.cache && !faults.cache ? 0.82 : 0;
    const originReadQps = readQps * (1 - cdnHit);
    const dbReadQps = originReadQps * (1 - cacheHit);
    const replicaShare = enabled.replica && !faults.replica ? 0.7 : 0;
    const primaryReadQps = dbReadQps * (1 - replicaShare);
    const totalDbQps = primaryReadQps + writeQps;

    const dbCap = NODES.find((n) => n.id === 'db')!.baseCapacityQps * capacityScale;
    const loadRatio = totalDbQps / dbCap;
    const dropPct = Math.max(0, Math.min(95, Math.round((loadRatio - 1) * 85 + (faults.db ? 25 : 0) + (!enabled.lb ? 20 : 0))));

    const p99Ms = Math.round(
      (enabled.dns ? 14 * (faults.dns ? 5 : 1) : 0) +
        (enabled.cdn ? 4 * (faults.cdn ? 3 : 1) : 24) +
        (enabled.lb ? 2 * (faults.lb ? 4 : 1) : 18) +
        8 * (faults.app ? 3.5 : 1) +
        (enabled.cache ? 1.5 * (faults.cache ? 6 : 1) : 26) +
        16 * (faults.db ? 3.2 : 1) * (loadRatio > 1 ? 1.8 : 1)
    );

    return {
      dbReadQps: Math.round(dbReadQps),
      writeQps: Math.round(writeQps),
      totalDbQps: Math.round(totalDbQps),
      loadPct: Math.round(loadRatio * 100),
      dropPct,
      p99Ms,
    };
  }, [qps, readPct, capacityScale, enabled, faults]);

  const selectedNode = NODES.find((n) => n.id === selectedId) || NODES[0];
  const nodeMap = useMemo(() => Object.fromEntries(NODES.map((n) => [n.id, n])) as Record<NodeId, SystemNode>, []);
  const anchorTip = explainAnchorSimply(selectedAnchor);

  return (
    <div style={{ display: 'grid', gap: '20px' }}>
      <section style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '20px', display: 'grid', gap: '14px' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '10px' }}>
          <div>
            <div style={{ fontSize: '11px', fontWeight: 700, color: '#0f766e', textTransform: 'uppercase' }}>
              System Design Primer · Dynamic Topology & Fault Simulator
            </div>
            <h2 style={{ margin: '2px 0', fontSize: '20px' }}>
              Remove Components, Inject Faults & Watch Packets Reroute Live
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
            <button
              onClick={() => setRunning((r) => !r)}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', padding: '6px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#fff', fontSize: '12px', cursor: 'pointer' }}
            >
              {running ? <Pause size={13} /> : <Play size={13} />}
              <span>{running ? 'Pause' : 'Run'}</span>
            </button>
            <button
              onClick={() => applyPreset('NEWS_FEED')}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', padding: '6px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#fff', fontSize: '12px', cursor: 'pointer' }}
            >
              <RotateCcw size={13} />
              <span>Reset</span>
            </button>
          </div>
        </div>

        {/* Live Telemetry Bar */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '10px' }}>
          <div style={{ background: '#faf8f5', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '10px 12px' }}>
            <div style={{ fontSize: '11px', color: '#64748b' }}>Est. p99 Latency</div>
            <strong style={{ fontSize: '18px', color: metrics.p99Ms > 120 ? '#b91c1c' : '#0f766e' }}>{metrics.p99Ms} ms</strong>
          </div>
          <div style={{ background: '#faf8f5', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '10px 12px' }}>
            <div style={{ fontSize: '11px', color: '#64748b' }}>DB Load / Capacity</div>
            <strong style={{ fontSize: '18px', color: metrics.loadPct > 100 ? '#b91c1c' : '#0f172a' }}>{metrics.loadPct}%</strong>
          </div>
          <div style={{ background: '#faf8f5', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '10px 12px' }}>
            <div style={{ fontSize: '11px', color: '#64748b' }}>Dropped / Timed Out</div>
            <strong style={{ fontSize: '18px', color: metrics.dropPct > 0 ? '#dc2626' : '#15803d' }}>{metrics.dropPct}%</strong>
          </div>
          <div style={{ background: '#faf8f5', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '10px 12px' }}>
            <div style={{ fontSize: '11px', color: '#64748b' }}>Active Routes</div>
            <strong style={{ fontSize: '18px', color: '#4f46e5' }}>{activeEdges.length} edges</strong>
          </div>
        </div>

        {/* Workload Sliders */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '12px' }}>
          <label style={{ fontSize: '12px' }}>
            Traffic QPS: <strong>{qps.toLocaleString()}</strong>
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

        {/* Dynamic Rerouted SVG Canvas */}
        <div style={{ width: '100%', overflowX: 'auto', background: '#faf8f5', border: '1px solid #e2e8f0', borderRadius: '14px', padding: '8px' }}>
          <svg viewBox="0 0 980 245" style={{ width: '100%', minWidth: '760px', height: 'auto', display: 'block' }}>
            {activeEdges.map((edge) => {
              const a = nodeMap[edge.from];
              const b = nodeMap[edge.to];
              const isFaultEdge = faults[edge.from] || faults[edge.to];
              const pt = pointAlongEdge(a, b, progress);
              return (
                <g key={edge.id}>
                  <path
                    d={edgePath(a, b)}
                    fill="none"
                    stroke={isFaultEdge ? '#ef4444' : edge.kind === 'REPL' ? '#d97706' : '#64748b'}
                    strokeWidth={edge.kind === 'REQ' ? 2.4 : 1.8}
                    strokeDasharray={edge.kind === 'REQ' ? undefined : '5 4'}
                  />
                  <circle cx={pt.x} cy={pt.y} r="5.5" fill={isFaultEdge ? '#dc2626' : edge.kind === 'REPL' ? '#f59e0b' : '#2563eb'} />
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

        {/* Direct Per-Component Fault & Remove Matrix (Immediate Click Control) */}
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
                  <div style={{ fontSize: '12px', fontWeight: 700, color: '#0f172a' }}>{n.name}</div>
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
                      title={isOn ? 'Remove component' : 'Restore component'}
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
                    title="Toggle fault"
                    style={{ padding: '4px 7px', borderRadius: '6px', border: '1px solid #fca5a5', background: isFault ? '#dc2626' : '#fff', fontSize: '10px', fontWeight: 700, cursor: 'pointer', color: isFault ? '#fff' : '#b91c1c' }}
                  >
                    {isFault ? 'Fix' : 'Fault'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Selected Node Impact Summary */}
        <div style={{ padding: '14px 16px', borderRadius: '12px', background: '#f0fdfa', border: '1px solid #99f6e4', display: 'grid', gap: '5px', fontSize: '13px' }}>
          <div><strong>{selectedNode.name}:</strong> {selectedNode.primerNote}</div>
          <div style={{ color: '#b91c1c' }}><strong>If removed:</strong> {selectedNode.removalConsequence}</div>
          <div style={{ color: '#b45309' }}><strong>If faulty ({selectedNode.faultName}):</strong> {selectedNode.faultConsequence}</div>
        </div>
      </section>

      {/* Plain-English Anchor Inspector */}
      <section style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '20px', display: 'grid', gap: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700, fontSize: '16px' }}>
          <Cpu size={17} color="#4f46e5" />
          <span>Latency & Capacity Anchors (Plain English)</span>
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
        <div style={{ padding: '14px 16px', borderRadius: '12px', background: '#faf8f5', border: '1px solid #e2e8f0', display: 'grid', gap: '5px', fontSize: '13px' }}>
          <div><strong>{selectedAnchor.operation}</strong> — <span style={{ color: '#0f766e', fontWeight: 700 }}>{selectedAnchor.value}</span></div>
          <div><strong>Meaning:</strong> {anchorTip.simple}</div>
          <div style={{ color: '#b45309' }}><strong>Watch out:</strong> {anchorTip.watchOut}</div>
        </div>
      </section>
    </div>
  );
};

export default LatencyEndToEndStudio;

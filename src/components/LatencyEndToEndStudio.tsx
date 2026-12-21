import React, { useState, useMemo } from 'react';
import {
  Activity,
  AlertTriangle,
  Cpu,
  Play,
  Pause,
  RotateCcw,
  Power,
  Wrench,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { LATENCY_NUMBERS, type LatencyEntry } from '../data/sdHandbook';

type NodeId =
  | 'client'
  | 'cdn'
  | 'lb'
  | 'app'
  | 'cache'
  | 'bloom'
  | 'queue'
  | 'db'
  | 'replica';

interface SystemNode {
  id: NodeId;
  name: string;
  role: string;
  humanSummary: string;
  x: number;
  y: number;
  baseMs: number;
  capacityQps: number;
  removable: boolean;
  impactIfRemoved: string;
  faultLabel: string;
  faultImpact: string;
  anchorRef: string;
}

const INITIAL_NODES: SystemNode[] = [
  {
    id: 'client',
    name: 'Client / App',
    role: 'User device & network edge',
    humanSummary: 'Your phone or browser making the request and waiting for the screen to update.',
    x: 65,
    y: 105,
    baseMs: 14,
    capacityQps: 500000,
    removable: false,
    impactIfRemoved: 'No users exist without a client.',
    faultLabel: 'Cross-continent RTT / Packet Loss',
    faultImpact: 'Every round trip across oceans adds ~150–250 ms that code alone cannot erase.',
    anchorRef: 'Cross-continent RTT (US/EU/India)',
  },
  {
    id: 'cdn',
    name: 'CDN',
    role: 'Edge cache near user',
    humanSummary: 'Copies static files and common responses to servers in nearby cities so users do not hit your origin.',
    x: 175,
    y: 105,
    baseMs: 3,
    capacityQps: 400000,
    removable: true,
    impactIfRemoved: 'All traffic travels back to your main servers; edge RTT jumps and bandwidth bill spikes.',
    faultLabel: 'Origin Shield Miss',
    faultImpact: 'Edge misses fall through to your load balancer.',
    anchorRef: '1 Gbps link practical ceiling',
  },
  {
    id: 'lb',
    name: 'Load Balancer',
    role: 'Traffic cop & health checker',
    humanSummary: 'Spreads incoming requests across healthy app servers so one machine does not drown.',
    x: 285,
    y: 105,
    baseMs: 2,
    capacityQps: 300000,
    removable: true,
    impactIfRemoved: 'Single server = single point of failure. Traffic hits one box and queues explode.',
    faultLabel: 'Queue Backlog / Retry Storm',
    faultImpact: 'Requests pile up in line (Little’s Law) before hitting app workers.',
    anchorRef: "Little's Law (L = lambda * W)",
  },
  {
    id: 'app',
    name: 'App / API Server',
    role: 'Business logic & threads',
    humanSummary: 'Runs your code, checks auth, talks to caches/DBs, and builds the response.',
    x: 395,
    y: 105,
    baseMs: 6,
    capacityQps: 120000,
    removable: false,
    impactIfRemoved: 'API cannot process requests.',
    faultLabel: 'GC Pause / Thread Thrashing',
    faultImpact: 'Too many threads or GC stop-the-world pauses stall every in-flight request.',
    anchorRef: 'Mutex lock / unlock (uncontended)',
  },
  {
    id: 'bloom',
    name: 'Bloom Filter',
    role: 'Fast "definitely not here" guard',
    humanSummary: 'A tiny memory checklist that blocks lookups for keys that do not exist before touching disk.',
    x: 505,
    y: 52,
    baseMs: 0.4,
    capacityQps: 400000,
    removable: true,
    impactIfRemoved: 'Missing-key lookups hit the database disk every time, wasting IOPS.',
    faultLabel: 'False-Positive Drift',
    faultImpact: 'Filter gets saturated and lets extra misses slip through to storage.',
    anchorRef: 'Bloom filter @ 1% FPR',
  },
  {
    id: 'cache',
    name: 'Redis Cache',
    role: 'Hot RAM key-value store',
    humanSummary: 'Keeps popular answers in memory so you do not recompute or re-read them from disk.',
    x: 505,
    y: 162,
    baseMs: 1.2,
    capacityQps: 250000,
    removable: true,
    impactIfRemoved: 'Read QPS slams the primary database; p99 jumps from ~2 ms to 25–150+ ms.',
    faultLabel: 'Cache Stampede / Eviction',
    faultImpact: 'Keys expire together and all threads stampede the database at once.',
    anchorRef: 'Main memory (RAM) reference',
  },
  {
    id: 'queue',
    name: 'Kafka / Queue',
    role: 'Shock absorber & log',
    humanSummary: 'Buffers spikes and async writes so traffic bursts do not crash your database.',
    x: 625,
    y: 162,
    baseMs: 4,
    capacityQps: 250000,
    removable: true,
    impactIfRemoved: 'Write spikes hit the DB synchronously; timeouts and dropped orders rise.',
    faultLabel: 'Partition Skew / Rebalance',
    faultImpact: 'One hot partition lags behind while other workers sit idle.',
    anchorRef: 'Sequential read 1 MB (SSD)',
  },
  {
    id: 'db',
    name: 'Primary DB',
    role: 'Source of truth & WAL',
    humanSummary: 'The main database where durable writes are committed safely before confirming success.',
    x: 745,
    y: 105,
    baseMs: 14,
    capacityQps: 45000,
    removable: false,
    impactIfRemoved: 'No durable source of truth.',
    faultLabel: 'Lock Contention / Compaction Stall',
    faultImpact: 'Row locks, deadlocks, or background compaction freeze writes.',
    anchorRef: 'NVMe SSD random read',
  },
  {
    id: 'replica',
    name: 'Read Replicas',
    role: 'Offloaded read copies',
    humanSummary: 'Copies of the primary DB that absorb heavy read traffic so writes stay fast.',
    x: 855,
    y: 105,
    baseMs: 9,
    capacityQps: 90000,
    removable: true,
    impactIfRemoved: 'All reads fall back to the primary DB, competing with writes.',
    faultLabel: 'Replication Lag / Stale Reads',
    faultImpact: 'Users see old data or fail to read their own just-saved updates.',
    anchorRef: 'Same-DC RPC round trip',
  },
];

function humanizeAnchor(entry: LatencyEntry): { plain: string; example: string; fix: string } {
  const op = entry.operation.toLowerCase();
  if (op.includes('l1')) {
    return {
      plain: 'Instant notepad right inside one CPU core.',
      example: 'Reading a local loop counter already sitting in the core.',
      fix: 'Keep hot data small and avoid two cores fighting over the same cache line.',
    };
  }
  if (op.includes('branch')) {
    return {
      plain: 'CPU guessed the wrong `if/else` path and had to throw away work.',
      example: 'Randomly alternating true/false checks inside a tight loop.',
      fix: 'Keep hot loops predictable or batch work cleanly.',
    };
  }
  if (op.includes('l2')) {
    return {
      plain: 'Shared desk drawer right next to the CPU core.',
      example: 'Scanning a compact array that fits inside the core’s near cache.',
      fix: 'Prefer flat arrays over deeply nested pointer chains.',
    };
  }
  if (op.includes('mutex')) {
    return {
      plain: 'Passing a single keycard between threads with no line yet.',
      example: 'Acquiring an uncontended lock in Java.',
      fix: 'Hold locks for milliseconds or less; never do network calls inside a lock.',
    };
  }
  if (op.includes('ram') && !op.includes('1 mb')) {
    return {
      plain: 'Walking to the main memory cabinet—fast, but 200x slower than L1.',
      example: 'Looking up a hot key in Redis or an in-memory map.',
      fix: 'Watch out for JVM garbage-collection pauses on top of RAM speed.',
    };
  }
  if (op.includes('1 mb') && op.includes('ram')) {
    return {
      plain: 'Reading a whole 1 MB book page straight through in memory.',
      example: 'Streaming a contiguous buffer instead of random jumps.',
      fix: 'Batch records so memory bandwidth pays off.',
    };
  }
  if (op.includes('rpc')) {
    return {
      plain: 'Asking a teammate in the same building and waiting for their reply.',
      example: 'One microservice calling another inside the same data center.',
      fix: 'Avoid chaining 10 sequential hops; call independent services in parallel.',
    };
  }
  if (op.includes('nvme')) {
    return {
      plain: 'Grabbing one random file off a fast flash drive.',
      example: 'Point lookup on an indexed SSD table.',
      fix: 'Keep indexes small enough to stay cached.',
    };
  }
  if (op.includes('1 mb') && op.includes('ssd')) {
    return {
      plain: 'Reading a 1 MB chunk straight off an SSD.',
      example: 'Fetching a Parquet/log segment.',
      fix: 'Avoid writing thousands of tiny files; compact into healthy sizes.',
    };
  }
  if (op.includes('snappy')) {
    return {
      plain: 'Zipping 1 MB of data quickly before sending it over the wire.',
      example: 'Compressing Kafka batches to save network bandwidth.',
      fix: 'Use fast codecs on live paths; save heavy compression for cold storage.',
    };
  }
  if (op.includes('hdd')) {
    return {
      plain: 'Moving a physical needle on a spinning record to find one track.',
      example: 'Random reads on old spinning disks.',
      fix: 'Use HDDs mostly for sequential logs or cold archives.',
    };
  }
  if (op.includes('cross-continent')) {
    return {
      plain: 'Sending a message halfway around the world and waiting for the reply.',
      example: 'Bengaluru ↔ US West round trip.',
      fix: 'Serve reads from nearby edge/replicas; do not block user clicks on global writes.',
    };
  }
  if (op.includes('seconds in a day')) {
    return {
      plain: 'Cheat number to turn daily traffic into per-second requests (÷ 86,400).',
      example: '8.64M requests/day ≈ 100 req/sec average (and 300–500/sec at peak).',
      fix: 'Always plan for peak spikes, not just the 24-hour average.',
    };
  }
  if (op.includes('gbps')) {
    return {
      plain: 'How much real data a 1 Gbps cable can move after headers, encryption, and retries.',
      example: '1 Gbps is ~125 MB/s on paper, ~100–110 MB/s in real life.',
      fix: 'Divide gigabits by 8 to get gigabytes, then leave ~25% breathing room.',
    };
  }
  if (op.includes("little's")) {
    return {
      plain: 'Line length = arrivals per second × time each person takes.',
      example: '1,000 req/s × 0.1s = 100 requests in flight at once.',
      fix: 'If requests slow down, the queue grows fast—cap concurrency and time out early.',
    };
  }
  return {
    plain: 'A compact bit-array bouncer that skips obvious "not here" disk reads.',
    example: 'Checking if a username is already taken before querying storage.',
    fix: 'Accept rare false positives; size memory for your expected key count.',
  };
}

export const LatencyEndToEndStudio: React.FC = () => {
  const [nodes, setNodes] = useState<SystemNode[]>(INITIAL_NODES);
  const [enabledIds, setEnabledIds] = useState<Record<NodeId, boolean>>({
    client: true,
    cdn: true,
    lb: true,
    app: true,
    cache: true,
    bloom: true,
    queue: true,
    db: true,
    replica: true,
  });
  const [faultIds, setFaultIds] = useState<Record<NodeId, boolean>>({
    client: false,
    cdn: false,
    lb: false,
    app: false,
    cache: false,
    bloom: false,
    queue: false,
    db: false,
    replica: false,
  });
  const [selectedId, setSelectedId] = useState<NodeId>('cache');
  const [trafficQps, setTrafficQps] = useState<number>(35000);
  const [capacityMultiplier, setCapacityMultiplier] = useState<number>(1.0);
  const [playPackets, setPlayPackets] = useState<boolean>(true);
  const [selectedAnchor, setSelectedAnchor] = useState<LatencyEntry>(LATENCY_NUMBERS[13]);

  const activeNode = nodes.find((n) => n.id === selectedId) || nodes[0];

  const telemetry = useMemo(() => {
    const cacheOn = enabledIds.cache;
    const cacheFault = faultIds.cache;
    const cdnOn = enabledIds.cdn;
    const lbOn = enabledIds.lb;
    const replicaOn = enabledIds.replica;

    const effectiveReadShare = cdnOn ? 0.65 : 1.0;
    const cacheHitRate = cacheOn && !cacheFault ? 0.85 : 0.0;
    const dbLoadQps =
      (trafficQps * effectiveReadShare * (1 - cacheHitRate)) / (replicaOn && !faultIds.replica ? 2.2 : 1.0);

    const activeLatencyMs = nodes.reduce((acc, n) => {
      if (!enabledIds[n.id]) {
        if (n.id === 'cache') return acc + 28;
        if (n.id === 'cdn') return acc + 22;
        return acc;
      }
      const faultMult = faultIds[n.id] ? 3.4 : 1.0;
      const overloadMult = trafficQps > n.capacityQps * capacityMultiplier ? 1.8 : 1.0;
      return acc + n.baseMs * faultMult * overloadMult;
    }, 0);

    const droppedPct = !lbOn
      ? Math.min(95, Math.round((trafficQps / 15000) * 35))
      : Math.max(
          0,
          Math.min(
            90,
            Math.round(((dbLoadQps - 45000 * capacityMultiplier) / (45000 * capacityMultiplier)) * 100)
          )
        );

    const health =
      droppedPct > 25 || faultIds.db || faultIds.app
        ? 'Degraded / Outage Risk'
        : activeLatencyMs > 90
          ? 'High Tail Latency'
          : 'Healthy';

    return {
      latencyMs: Math.round(activeLatencyMs),
      dbLoadQps: Math.round(dbLoadQps),
      droppedPct,
      health,
      speedSec: Math.max(1.2, Math.min(6, activeLatencyMs / 22)),
    };
  }, [nodes, enabledIds, faultIds, trafficQps, capacityMultiplier]);

  const toggleRemoveNode = (id: NodeId) => {
    const node = nodes.find((n) => n.id === id);
    if (!node || !node.removable) return;
    setEnabledIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleFaultNode = (id: NodeId) => {
    setFaultIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const resetSystem = () => {
    setNodes(INITIAL_NODES);
    setEnabledIds({
      client: true,
      cdn: true,
      lb: true,
      app: true,
      cache: true,
      bloom: true,
      queue: true,
      db: true,
      replica: true,
    });
    setFaultIds({
      client: false,
      cdn: false,
      lb: false,
      app: false,
      cache: false,
      bloom: false,
      queue: false,
      db: false,
      replica: false,
    });
    setTrafficQps(35000);
    setCapacityMultiplier(1.0);
  };

  const anchorHuman = humanizeAnchor(selectedAnchor);

  return (
    <div style={{ display: 'grid', gap: '20px' }}>
      <style>{`
        @keyframes sysReqFlow {
          0% { cx: 65; opacity: 0; }
          12% { opacity: 1; }
          88% { opacity: 1; }
          100% { cx: 855; opacity: 0; }
        }
        @keyframes sysResFlow {
          0% { cx: 855; opacity: 0; }
          12% { opacity: 1; }
          88% { opacity: 1; }
          100% { cx: 65; opacity: 0; }
        }
      `}</style>

      {/* Interactive System Design Primer Packet Simulator */}
      <section style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '20px', display: 'grid', gap: '14px' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '10px' }}>
          <div>
            <div style={{ fontSize: '11px', fontWeight: 700, color: '#0f766e', textTransform: 'uppercase' }}>
              System Design Primer Interactive Simulator
            </div>
            <h2 style={{ margin: '2px 0', fontSize: '20px' }}>
              Live Request/Response Packets · Remove or Fault Any Component
            </h2>
            <p style={{ margin: 0, fontSize: '13px', color: '#475569' }}>
              Click any node below to remove it (see what breaks) or inject a fault (cache stampede, lag, lock stall, RTT).
            </p>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
            <button
              onClick={() => setPlayPackets((p) => !p)}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', padding: '7px 12px', borderRadius: '9px', border: '1px solid #cbd5e1', background: '#faf8f5', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
            >
              {playPackets ? <Pause size={13} /> : <Play size={13} />}
              <span>{playPackets ? 'Pause' : 'Play'}</span>
            </button>
            <button
              onClick={resetSystem}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', padding: '7px 12px', borderRadius: '9px', border: '1px solid #cbd5e1', background: '#fff', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
            >
              <RotateCcw size={13} />
              <span>Reset</span>
            </button>
            <span style={{ padding: '6px 12px', borderRadius: '999px', background: telemetry.health === 'Healthy' ? '#f0fdf4' : '#fef2f2', color: telemetry.health === 'Healthy' ? '#15803d' : '#b91c1c', fontWeight: 700, fontSize: '12px' }}>
              {telemetry.health} · ~{telemetry.latencyMs} ms · DB {telemetry.dbLoadQps.toLocaleString()} QPS · Drop {telemetry.droppedPct}%
            </span>
          </div>
        </div>

        {/* Sliders */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '14px' }}>
          <label style={{ fontSize: '12px', color: '#334155' }}>
            Incoming Traffic: <strong>{trafficQps.toLocaleString()} QPS</strong>
            <input type="range" min={5000} max={250000} step={5000} value={trafficQps} onChange={(e) => setTrafficQps(Number(e.target.value))} style={{ width: '100%' }} />
          </label>
          <label style={{ fontSize: '12px', color: '#334155' }}>
            Cluster Capacity Scaling: <strong>{capacityMultiplier.toFixed(1)}x</strong>
            <input type="range" min={0.5} max={3.0} step={0.1} value={capacityMultiplier} onChange={(e) => setCapacityMultiplier(Number(e.target.value))} style={{ width: '100%' }} />
          </label>
        </div>

        {/* SVG Diagram */}
        <div style={{ width: '100%', overflowX: 'auto', background: '#faf8f5', border: '1px solid #e2e8f0', borderRadius: '14px', padding: '8px' }}>
          <svg viewBox="0 0 925 225" style={{ width: '100%', minWidth: '740px', height: 'auto', display: 'block' }}>
            <line x1="65" y1="105" x2="855" y2="105" stroke="#94a3b8" strokeWidth="2.5" strokeDasharray="6 4" />
            <line x1="395" y1="105" x2="505" y2="52" stroke="#cbd5e1" strokeWidth="2" />
            <line x1="505" y1="52" x2="745" y2="105" stroke="#cbd5e1" strokeWidth="2" />
            <line x1="395" y1="105" x2="505" y2="162" stroke="#cbd5e1" strokeWidth="2" />
            <line x1="505" y1="162" x2="625" y2="162" stroke="#cbd5e1" strokeWidth="2" />
            <line x1="625" y1="162" x2="745" y2="105" stroke="#cbd5e1" strokeWidth="2" />

            {playPackets && [0, 1, 2].map((i) => (
              <circle
                key={`in-${i}`}
                cx="65"
                cy="105"
                r="6"
                fill={telemetry.droppedPct > 20 ? '#dc2626' : '#2563eb'}
                style={{
                  animation: `sysReqFlow ${telemetry.speedSec}s linear infinite`,
                  animationDelay: `${-(i * telemetry.speedSec) / 3}s`,
                }}
              />
            ))}

            {playPackets && [0, 1].map((i) => (
              <circle
                key={`out-${i}`}
                cx="855"
                cy="105"
                r="5"
                fill="#d97706"
                style={{
                  animation: `sysResFlow ${(telemetry.speedSec * 1.15).toFixed(2)}s linear infinite`,
                  animationDelay: `${-(i * telemetry.speedSec * 1.15) / 2}s`,
                }}
              />
            ))}

            {nodes.map((node) => {
              const on = enabledIds[node.id];
              const faulty = faultIds[node.id];
              const isSel = node.id === selectedId;
              return (
                <g key={node.id} onClick={() => setSelectedId(node.id)} style={{ cursor: 'pointer' }}>
                  <rect
                    x={node.x - 46}
                    y={node.y - 24}
                    width="92"
                    height="48"
                    rx="10"
                    fill={!on ? '#f1f5f9' : faulty ? '#fef2f2' : '#ffffff'}
                    stroke={isSel ? '#0f766e' : !on ? '#94a3b8' : faulty ? '#dc2626' : '#475569'}
                    strokeWidth={isSel ? 2.5 : 1.5}
                    strokeDasharray={!on ? '4 3' : undefined}
                  />
                  <text x={node.x} y={node.y - 3} fontSize="10" fontWeight="700" fill={!on ? '#64748b' : '#0f172a'} textAnchor="middle">
                    {node.name}
                  </text>
                  <text x={node.x} y={node.y + 13} fontSize="9" fontWeight="700" fill={!on ? '#94a3b8' : faulty ? '#b91c1c' : '#0f766e'} textAnchor="middle">
                    {!on ? 'REMOVED' : faulty ? 'FAULTY' : `${node.baseMs}ms`}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Selected Node Controls & Plain-English Consequence */}
        <div style={{ padding: '16px', borderRadius: '12px', background: '#faf8f5', border: '1px solid #e2e8f0', display: 'grid', gap: '10px' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '10px' }}>
            <div>
              <strong style={{ fontSize: '16px' }}>{activeNode.name}</strong>{' '}
              <span style={{ fontSize: '12px', color: '#64748b' }}>· {activeNode.role}</span>
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              {activeNode.removable && (
                <button
                  onClick={() => toggleRemoveNode(activeNode.id)}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', padding: '6px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', background: enabledIds[activeNode.id] ? '#fff' : '#fef2f2', color: enabledIds[activeNode.id] ? '#0f172a' : '#b91c1c', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
                >
                  <Power size={13} />
                  <span>{enabledIds[activeNode.id] ? 'Remove Component' : 'Restore Component'}</span>
                </button>
              )}
              <button
                onClick={() => toggleFaultNode(activeNode.id)}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', padding: '6px 12px', borderRadius: '8px', border: '1px solid #fca5a5', background: faultIds[activeNode.id] ? '#dc2626' : '#fff', color: faultIds[activeNode.id] ? '#fff' : '#b91c1c', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
              >
                <Wrench size={13} />
                <span>{faultIds[activeNode.id] ? 'Clear Fault' : 'Inject Fault'}</span>
              </button>
            </div>
          </div>

          <div style={{ fontSize: '13px', color: '#1e293b' }}>{activeNode.humanSummary}</div>
          <div style={{ fontSize: '12px', color: '#b91c1c' }}>
            <strong>If removed:</strong> {activeNode.impactIfRemoved}
          </div>
          <div style={{ fontSize: '12px', color: '#b45309' }}>
            <strong>Fault ({activeNode.faultLabel}):</strong> {activeNode.faultImpact}
          </div>
        </div>
      </section>

      {/* All 16 Latency & Scale Anchors in Plain Human Language */}
      <section style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '20px', display: 'grid', gap: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700, fontSize: '16px' }}>
          <Cpu size={17} color="#4f46e5" />
          <span>All 16 Latency & Scale Anchors (Plain-English Guide)</span>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
          {LATENCY_NUMBERS.map((entry) => {
            const active = entry.operation === selectedAnchor.operation;
            return (
              <button
                key={entry.operation}
                onClick={() => setSelectedAnchor(entry)}
                style={{
                  padding: '6px 10px',
                  borderRadius: '999px',
                  border: active ? '1.5px solid #4f46e5' : '1px solid #e2e8f0',
                  backgroundColor: active ? '#eef2ff' : '#faf8f5',
                  color: active ? '#4338ca' : '#334155',
                  fontSize: '11px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                {entry.operation} ({entry.value})
              </button>
            );
          })}
        </div>

        <div style={{ padding: '16px', borderRadius: '12px', background: '#f0fdfa', border: '1px solid #99f6e4', display: 'grid', gap: '6px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
            <strong style={{ fontSize: '16px' }}>{selectedAnchor.operation}</strong>
            <span style={{ fontSize: '13px', fontWeight: 700, color: '#0f766e' }}>
              {selectedAnchor.tier} · {selectedAnchor.value}
            </span>
          </div>
          <div style={{ fontSize: '13px', color: '#0f172a' }}><strong>In plain English:</strong> {anchorHuman.plain}</div>
          <div style={{ fontSize: '13px', color: '#1e293b' }}><strong>Everyday example:</strong> {anchorHuman.example}</div>
          <div style={{ fontSize: '13px', color: '#0f766e' }}><strong>What to do about it:</strong> {anchorHuman.fix}</div>
        </div>
      </section>
    </div>
  );
};

export default LatencyEndToEndStudio;

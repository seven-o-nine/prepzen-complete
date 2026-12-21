import React, { useState, useMemo } from 'react';
import {
  Activity,
  AlertTriangle,
  Cpu,
  Globe,
  HardDrive,
  Lock,
  Zap,
  Play,
  Pause,
  RotateCcw,
} from 'lucide-react';
import { LATENCY_NUMBERS, type LatencyEntry } from '../data/sdHandbook';

interface PipelineStage {
  id: string;
  zone: 'OUTSIDE' | 'INSIDE';
  shortLabel: string;
  label: string;
  baseMs: number;
  x: number;
  summary: string;
  whatIsUsed: string;
  whenItHappens: string;
  howItAffects: string;
  amplifiers: string[];
  mitigations: string[];
}

const STAGES: PipelineStage[] = [
  {
    id: 'client-dns',
    zone: 'OUTSIDE',
    shortLabel: 'Client & DNS',
    label: '1. Client, DNS, TCP & TLS Handshake',
    baseMs: 18,
    x: 65,
    summary: 'Browser/app resolves DNS, opens TCP (3-way handshake), and negotiates TLS before sending HTTP/gRPC frames.',
    whatIsUsed: 'Stub resolver, Anycast DNS, TCP sockets, TLS 1.3 ALPN, connection pools.',
    whenItHappens: 'Cold starts, expired keep-alive sockets, mobile network switches, or uncached DNS TTLs.',
    howItAffects: 'Adds 1–3 round trips before a single byte of business payload arrives; cross-region RTT multiplies it.',
    amplifiers: ['Short keep-alive TTL', 'Packet loss / retransmits', 'Cross-continent routing'],
    mitigations: ['HTTP/2 & HTTP/3 pooling', 'TLS session resumption', 'Edge Anycast termination'],
  },
  {
    id: 'edge-lb',
    zone: 'OUTSIDE',
    shortLabel: 'Edge & LB',
    label: '2. Edge Proxy, Load Balancer & Retry Queue',
    baseMs: 6,
    x: 205,
    summary: 'Requests enter ingress/LB queues, pass WAF/rate limiters, and wait for an available worker slot.',
    whatIsUsed: 'Envoy/Nginx, token-bucket limiters, ingress backlog queues, retry budgets.',
    whenItHappens: 'Traffic bursts, autoscaler lag, head-of-line blocking, or client retry storms.',
    howItAffects: 'By Little’s Law (L = λ × W), queueing turns tiny backend slowdowns into multi-second p99 spikes.',
    amplifiers: ['Un-jittered retries', 'Missing request deadlines', 'Thundering herd'],
    mitigations: ['Exponential backoff + jitter', 'Deadline propagation', 'Load shedding'],
  },
  {
    id: 'rpc-fanout',
    zone: 'INSIDE',
    shortLabel: 'RPC Mesh',
    label: '3. Service Mesh, Auth & RPC Fan-Out',
    baseMs: 4,
    x: 345,
    summary: 'Serialization (Protobuf/JSON), auth checks, and parallel/serial RPC calls to downstream services.',
    whatIsUsed: 'gRPC/HTTP2 frames, JWT/mTLS checks, thread/event-loop executors, hedged requests.',
    whenItHappens: 'Chained sync calls, N+1 queries, or scatter-gather reads waiting on the slowest replica.',
    howItAffects: 'Tail amplification: p99 across N parallel calls is much worse than a single call.',
    amplifiers: ['Chatty sync hops', 'Bloated payloads', 'No hedged reads'],
    mitigations: ['Parallel fan-out + caps', 'Compact binary codecs', 'Hedged requests on reads'],
  },
  {
    id: 'cache-gc',
    zone: 'INSIDE',
    shortLabel: 'Cache & GC',
    label: '4. L1/L2 Cache, Hot Keys & GC Pauses',
    baseMs: 1.5,
    x: 485,
    summary: 'In-process/Redis lookups, CPU cache-line hits/misses, and runtime garbage collection pauses.',
    whatIsUsed: 'Caffeine/local L1, Redis Cluster, CPU L1/L2/L3 caches, G1/ZGC.',
    whenItHappens: 'Cold cache after failover, synchronized TTL expiry, hot-key shard pinning, or heap allocation pressure.',
    howItAffects: 'Cache misses slam the DB; stop-the-world GC freezes every request thread on that JVM node.',
    amplifiers: ['Zero TTL jitter', 'Un-salted celebrity keys', 'Object churn'],
    mitigations: ['TTL jitter + singleflight', 'Key salting + L1 ring', 'Off-heap / ZGC tuning'],
  },
  {
    id: 'locks-thrash',
    zone: 'INSIDE',
    shortLabel: 'Locks & Thrash',
    label: '5. Mutexes, Row Locks, Deadlocks & Thrashing',
    baseMs: 12,
    x: 625,
    summary: 'Contention on CAS/mutexes, DB row/gap locks, pool exhaustion, and OS/JVM page thrashing.',
    whatIsUsed: 'ReentrantLock/CAS, row/gap locks, HikariCP/PgBouncer pools, OS virtual memory & page tables.',
    whenItHappens: 'Long DB transactions, lock-order inversions (deadlocks), pools > cores*2, or working set > RAM.',
    howItAffects: 'Causes lock queues, aborts/retries, context-switch storms, and non-linear p99 collapse.',
    amplifiers: ['I/O inside transactions', 'Oversized pools', 'Swap / page faults'],
    mitigations: ['Short tx + lock_timeout', 'Consistent lock ordering', 'PgBouncer + memory caps'],
  },
  {
    id: 'storage-repl',
    zone: 'INSIDE',
    shortLabel: 'DB & WAL',
    label: '6. Storage Engine, WAL, Compaction & Quorum',
    baseMs: 16,
    x: 765,
    summary: 'Buffer-pool misses, NVMe/HDD seeks, WAL fsync commits, LSM compaction stalls, and replica/quorum acks.',
    whatIsUsed: 'Buffer pools, WAL/commit logs, SSTables/compaction workers, Raft/Paxos/quorum replicas.',
    whenItHappens: 'Write amplification, tombstone storms, checkpoints/autovacuum, or sync cross-AZ/region quorum waits.',
    howItAffects: 'Sets the durability floor and creates p99.9 outliers when background merges contend with foreground I/O.',
    amplifiers: ['Missing indexes', 'Tombstone piles', 'Sync cross-region writes'],
    mitigations: ['Covering indexes + Bloom filters', 'Async compaction + TTLs', 'Local quorum + async lag UX'],
  },
];

const GLOSSARY_ITEMS = [
  {
    term: 'Thrashing (Memory / Page / CPU)',
    what: 'The node spends more time paging memory, GC-cycling, or context-switching threads than serving requests.',
    when: 'Working set exceeds RAM, heap is undersized, or thread pool >> CPU cores.',
    effect: 'Throughput collapses toward zero while CPU/disk/swap sits pegged at 100%.',
  },
  {
    term: 'Deadlocks & Lock Escalation',
    what: 'Transactions wait in a cycle for locks held by each other, or row locks escalate to page/table locks.',
    when: 'Inconsistent lock ordering across services or large unbatched updates.',
    effect: 'Aborts, retry storms, and collateral blocking of unrelated traffic.',
  },
  {
    term: 'Head-of-Line (HoL) Blocking',
    what: 'One slow or stalled request blocks fast requests behind it in a queue, TCP stream, or shard.',
    when: 'Un-isolated FIFO queues, large payloads, or hot Kafka partitions.',
    effect: 'Fast traffic inherits the tail latency of slow traffic.',
  },
  {
    term: 'Tail Amplification',
    what: 'Fanning out one request to N backends makes overall latency track the slowest outlier.',
    when: 'Microservice chains, scatter-gather reads, or un-hedged replicas.',
    effect: 'p99 spikes even when every service looks healthy on averages.',
  },
  {
    term: 'Compaction & Write Amplification',
    what: 'Background rewrites of SSTables/segments (LSM) or pages/FTL blocks (B-Tree/SSD) competing with live I/O.',
    when: 'Heavy overwrites/deletes, tiny streaming files, or low free disk headroom.',
    effect: 'Sudden p99 read/write spikes and memtable flush stalls.',
  },
  {
    term: 'Replication Lag & Quorum Stall',
    what: 'Delay before followers apply leader WAL/binlog entries, or waiting on W/R replicas across zones/regions.',
    when: 'Write bursts, slow replica disks, or network partitions.',
    effect: 'Stale reads, read-your-own-writes misses, or write timeouts.',
  },
];

export const LatencyEndToEndStudio: React.FC = () => {
  const [selectedStageId, setSelectedStageId] = useState<string>(STAGES[4].id);
  const [selectedEntry, setSelectedEntry] = useState<LatencyEntry>(LATENCY_NUMBERS[4]);
  const [animatePackets, setAnimatePackets] = useState<boolean>(true);

  // Interactive fault & workload toggles
  const [crossRegion, setCrossRegion] = useState<boolean>(false);
  const [cacheMissSpike, setCacheMissSpike] = useState<boolean>(false);
  const [lockThrashing, setLockThrashing] = useState<boolean>(false);
  const [compactionStall, setCompactionStall] = useState<boolean>(false);
  const [retryStormMult, setRetryStormMult] = useState<number>(1.0);
  const [fanoutHops, setFanoutHops] = useState<number>(3);

  const computedStages = useMemo(() => {
    return STAGES.map((st) => {
      let ms = st.baseMs;
      if (st.id === 'client-dns' && crossRegion) ms *= 5.5;
      if (st.id === 'edge-lb') ms *= retryStormMult;
      if (st.id === 'rpc-fanout') ms = st.baseMs * (1 + (fanoutHops - 1) * 0.35);
      if (st.id === 'cache-gc' && cacheMissSpike) ms *= 6.0;
      if (st.id === 'locks-thrash' && lockThrashing) ms *= 5.0;
      if (st.id === 'storage-repl') {
        if (compactionStall) ms *= 4.2;
        if (cacheMissSpike) ms *= 2.4;
        if (crossRegion) ms *= 2.2;
      }
      return { ...st, effectiveMs: Number(ms.toFixed(1)) };
    });
  }, [crossRegion, cacheMissSpike, lockThrashing, compactionStall, retryStormMult, fanoutHops]);

  const totalMs = useMemo(
    () => Number(computedStages.reduce((sum, s) => sum + s.effectiveMs, 0).toFixed(1)),
    [computedStages]
  );

  const activeStage = computedStages.find((s) => s.id === selectedStageId) || computedStages[0];
  const anyFault = crossRegion || cacheMissSpike || lockThrashing || compactionStall || retryStormMult > 1.5;
  const animDurationSec = Math.max(1.4, Math.min(6.5, totalMs / 45));

  const resetAll = () => {
    setCrossRegion(false);
    setCacheMissSpike(false);
    setLockThrashing(false);
    setCompactionStall(false);
    setRetryStormMult(1.0);
    setFanoutHops(3);
  };

  return (
    <div style={{ display: 'grid', gap: '20px' }}>
      <style>{`
        @keyframes pzPacketForward {
          0% { cx: 65; opacity: 0; }
          10% { opacity: 1; }
          90% { opacity: 1; }
          100% { cx: 765; opacity: 0; }
        }
        @keyframes pzPacketReturn {
          0% { cx: 765; opacity: 0; }
          10% { opacity: 1; }
          90% { opacity: 1; }
          100% { cx: 65; opacity: 0; }
        }
      `}</style>

      {/* 1. Animated End-to-End Packet Flow Diagram */}
      <section style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '20px', display: 'grid', gap: '14px' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
          <div>
            <div style={{ fontSize: '11px', fontWeight: 700, color: '#0f766e', textTransform: 'uppercase' }}>
              End-to-End Packet Flow & Latency Map
            </div>
            <h2 style={{ margin: '2px 0', fontSize: '20px' }}>
              Requests In (Packets) → Inside vs. Outside Boundaries → Responses Out
            </h2>
            <p style={{ margin: 0, fontSize: '13px', color: '#475569' }}>
              Green/indigo dots show live request packets going in; amber dots show responses coming back out. Click any node to inspect what runs there.
            </p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <button
              onClick={() => setAnimatePackets((a) => !a)}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', padding: '7px 12px', borderRadius: '9px', border: '1px solid #cbd5e1', background: '#faf8f5', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
            >
              {animatePackets ? <Pause size={13} /> : <Play size={13} />}
              <span>{animatePackets ? 'Pause Packets' : 'Play Packets'}</span>
            </button>
            <button
              onClick={resetAll}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', padding: '7px 12px', borderRadius: '9px', border: '1px solid #cbd5e1', background: '#ffffff', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
            >
              <RotateCcw size={13} />
              <span>Reset</span>
            </button>
            <div style={{ padding: '6px 12px', borderRadius: '10px', background: anyFault ? '#fef2f2' : '#f0fdfa', border: `1px solid ${anyFault ? '#fecaca' : '#99f6e4'}`, fontWeight: 800, fontSize: '15px', color: anyFault ? '#b91c1c' : '#0f766e' }}>
              {totalMs} ms
            </div>
          </div>
        </div>

        {/* SVG Flow Canvas */}
        <div style={{ width: '100%', overflowX: 'auto', background: '#faf8f5', borderRadius: '14px', border: '1px solid #e2e8f0', padding: '10px' }}>
          <svg viewBox="0 0 840 215" style={{ width: '100%', minWidth: '680px', height: 'auto', display: 'block' }}>
            {/* Zone Backgrounds */}
            <rect x="12" y="14" width="265" height="186" rx="12" fill="#eef2ff" opacity="0.55" />
            <text x="24" y="34" fontSize="11" fontWeight="700" fill="#4338ca">OUTSIDE SYSTEM (Network & Edge)</text>

            <rect x="290" y="14" width="538" height="186" rx="12" fill="#f0fdfa" opacity="0.65" />
            <text x="304" y="34" fontSize="11" fontWeight="700" fill="#0f766e">INSIDE SYSTEM (Compute, Locks, Cache & Storage)</text>

            {/* Request IN track */}
            <line x1="65" y1="86" x2="765" y2="86" stroke="#94a3b8" strokeWidth="3" strokeDasharray="6 4" />
            <text x="415" y="76" fontSize="10" fontWeight="700" fill="#4f46e5" textAnchor="middle">REQUESTS IN →</text>

            {/* Response OUT track */}
            <line x1="65" y1="146" x2="765" y2="146" stroke="#cbd5e1" strokeWidth="2.5" strokeDasharray="4 4" />
            <text x="415" y="164" fontSize="10" fontWeight="700" fill="#d97706" textAnchor="middle">← RESPONSES OUT</text>

            {/* Animated Request Packets */}
            {animatePackets && [0, 1, 2].map((i) => (
              <circle
                key={`req-${i}`}
                cx="65"
                cy="86"
                r="6"
                fill={anyFault ? '#dc2626' : '#4f46e5'}
                style={{
                  animation: `pzPacketForward ${animDurationSec}s linear infinite`,
                  animationDelay: `${-(i * animDurationSec) / 3}s`,
                }}
              />
            ))}

            {/* Animated Response Packets */}
            {animatePackets && [0, 1].map((i) => (
              <circle
                key={`res-${i}`}
                cx="765"
                cy="146"
                r="5"
                fill="#d97706"
                style={{
                  animation: `pzPacketReturn ${(animDurationSec * 1.15).toFixed(2)}s linear infinite`,
                  animationDelay: `${-(i * animDurationSec * 1.15) / 2}s`,
                }}
              />
            ))}

            {/* Stage Nodes */}
            {computedStages.map((st) => {
              const hot = st.effectiveMs > st.baseMs * 2.5;
              const isSel = st.id === activeStage.id;
              return (
                <g
                  key={st.id}
                  onClick={() => setSelectedStageId(st.id)}
                  style={{ cursor: 'pointer' }}
                >
                  <rect
                    x={st.x - 48}
                    y="92"
                    width="96"
                    height="48"
                    rx="10"
                    fill={hot ? '#fef2f2' : '#ffffff'}
                    stroke={isSel ? '#0f766e' : hot ? '#dc2626' : '#64748b'}
                    strokeWidth={isSel ? 2.5 : 1.5}
                  />
                  <text x={st.x} y="112" fontSize="10" fontWeight="700" fill="#0f172a" textAnchor="middle">
                    {st.shortLabel}
                  </text>
                  <text x={st.x} y="128" fontSize="10" fontWeight="800" fill={hot ? '#b91c1c' : '#0f766e'} textAnchor="middle">
                    {st.effectiveMs} ms
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Fault & Parameter Toggles */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '10px' }}>
          {[
            { label: 'Cross-Region RTT', active: crossRegion, toggle: () => setCrossRegion((v) => !v), icon: Globe },
            { label: 'Cache Miss / Stampede', active: cacheMissSpike, toggle: () => setCacheMissSpike((v) => !v), icon: Zap },
            { label: 'Thrashing / Deadlocks', active: lockThrashing, toggle: () => setLockThrashing((v) => !v), icon: Lock },
            { label: 'Compaction / I/O Stall', active: compactionStall, toggle: () => setCompactionStall((v) => !v), icon: HardDrive },
          ].map((ctrl) => {
            const Icon = ctrl.icon;
            return (
              <button
                key={ctrl.label}
                onClick={ctrl.toggle}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '10px 12px',
                  borderRadius: '10px',
                  border: ctrl.active ? '1.5px solid #dc2626' : '1px solid #cbd5e1',
                  backgroundColor: ctrl.active ? '#fef2f2' : '#faf8f5',
                  color: ctrl.active ? '#991b1b' : '#334155',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                <Icon size={14} />
                <span>{ctrl.label}: {ctrl.active ? 'ON' : 'OFF'}</span>
              </button>
            );
          })}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '14px' }}>
          <label style={{ fontSize: '12px', color: '#334155' }}>
            Retry / Queue Multiplier: <strong>{retryStormMult.toFixed(1)}x</strong>
            <input type="range" min={1} max={4} step={0.5} value={retryStormMult} onChange={(e) => setRetryStormMult(Number(e.target.value))} style={{ width: '100%' }} />
          </label>
          <label style={{ fontSize: '12px', color: '#334155' }}>
            Internal RPC Fan-Out Hops: <strong>{fanoutHops} hops</strong>
            <input type="range" min={1} max={12} step={1} value={fanoutHops} onChange={(e) => setFanoutHops(Number(e.target.value))} style={{ width: '100%' }} />
          </label>
        </div>

        {/* Stage Detail Card */}
        <div style={{ padding: '16px', borderRadius: '12px', background: '#faf8f5', border: '1px solid #e2e8f0', display: 'grid', gap: '7px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
            <strong style={{ fontSize: '15px' }}>{activeStage.label} ({activeStage.zone})</strong>
            <span style={{ fontSize: '12px', fontWeight: 700, color: '#0f766e' }}>
              Base {activeStage.baseMs} ms → Live {activeStage.effectiveMs} ms
            </span>
          </div>
          <div style={{ fontSize: '13px', color: '#1e293b' }}>{activeStage.summary}</div>
          <div style={{ fontSize: '12px', color: '#334155' }}><strong>What is used here:</strong> {activeStage.whatIsUsed}</div>
          <div style={{ fontSize: '12px', color: '#334155' }}><strong>When it happens:</strong> {activeStage.whenItHappens}</div>
          <div style={{ fontSize: '12px', color: '#334155' }}><strong>How it affects p99/SLA:</strong> {activeStage.howItAffects}</div>
          <div style={{ fontSize: '12px', color: '#b91c1c' }}><strong>Amplifiers:</strong> {activeStage.amplifiers.join(' · ')}</div>
          <div style={{ fontSize: '12px', color: '#0f766e' }}><strong>Mitigations:</strong> {activeStage.mitigations.join(' · ')}</div>
        </div>
      </section>

      {/* 2. Particular Latency Deep-Dive */}
      <section style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '20px', display: 'grid', gap: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700, fontSize: '16px' }}>
          <Cpu size={17} color="#4f46e5" />
          <span>Particular Latency Deep-Dive (What Each Hardware / Scale Anchor Means)</span>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
          {LATENCY_NUMBERS.map((entry) => {
            const active = entry.operation === selectedEntry.operation;
            return (
              <button
                key={entry.operation}
                onClick={() => setSelectedEntry(entry)}
                style={{
                  padding: '6px 11px',
                  borderRadius: '999px',
                  border: active ? '1.5px solid #4f46e5' : '1px solid #e2e8f0',
                  backgroundColor: active ? '#eef2ff' : '#faf8f5',
                  color: active ? '#4338ca' : '#334155',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                {entry.operation} ({entry.value})
              </button>
            );
          })}
        </div>

        <div style={{ padding: '16px', borderRadius: '12px', background: '#f0fdfa', border: '1px solid #99f6e4', display: 'grid', gap: '7px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
            <strong style={{ fontSize: '16px' }}>{selectedEntry.operation}</strong>
            <span style={{ fontSize: '13px', fontWeight: 700, color: '#0f766e' }}>
              {selectedEntry.tier} · {selectedEntry.value}
            </span>
          </div>
          <div style={{ fontSize: '13px', fontWeight: 600, color: '#0f172a' }}>{selectedEntry.impact}</div>
          <p style={{ margin: 0, fontSize: '13px', color: '#1e293b', lineHeight: 1.55 }}>{selectedEntry.deepDescription}</p>
          <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '12px', color: '#1e293b', display: 'grid', gap: '4px' }}>
            {selectedEntry.pointers.map((pt) => (
              <li key={pt}>{pt}</li>
            ))}
          </ul>
        </div>
      </section>

      {/* 3. Glossary */}
      <section style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '20px', display: 'grid', gap: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700, fontSize: '16px' }}>
          <Activity size={17} color="#0f766e" />
          <span>Full Explanation: Thrashing, Deadlocks, HoL Blocking & Tail Amplification</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '12px' }}>
          {GLOSSARY_ITEMS.map((g) => (
            <div key={g.term} style={{ padding: '14px', borderRadius: '12px', background: '#faf8f5', border: '1px solid #e2e8f0', display: 'grid', gap: '5px' }}>
              <div style={{ fontWeight: 700, fontSize: '14px', color: '#0f172a' }}>{g.term}</div>
              <div style={{ fontSize: '12px', color: '#334155' }}><strong>What it is:</strong> {g.what}</div>
              <div style={{ fontSize: '12px', color: '#475569' }}><strong>When it happens:</strong> {g.when}</div>
              <div style={{ fontSize: '12px', color: '#b45309' }}><strong>Effect:</strong> {g.effect}</div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default LatencyEndToEndStudio;

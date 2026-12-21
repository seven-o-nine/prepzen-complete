import React, { useState, useMemo } from 'react';
import {
  Activity,
  AlertTriangle,
  Cpu,
  Database,
  Globe,
  HardDrive,
  Lock,
  Layers,
  Zap,
  CheckCircle2,
} from 'lucide-react';
import { LATENCY_NUMBERS, type LatencyEntry } from '../data/sdHandbook';

interface PipelineStage {
  id: string;
  zone: 'OUTSIDE' | 'INSIDE';
  label: string;
  baseMs: number;
  summary: string;
  whenItHappens: string;
  howItAffects: string;
  amplifiers: string[];
  mitigations: string[];
}

const STAGES: PipelineStage[] = [
  {
    id: 'dns-tls',
    zone: 'OUTSIDE',
    label: '1. DNS + TCP + TLS Handshake',
    baseMs: 18,
    summary: 'Resolving hostname, 3-way TCP setup, and TLS negotiation before any HTTP payload moves.',
    whenItHappens: 'Cold connections, new mobile/edge sessions, expired keep-alive pools, or cache-miss DNS.',
    howItAffects: 'Adds 1–3 RTTs on first request; cross-region TLS spikes p99 on unpooled clients.',
    amplifiers: ['Connection churn', 'Short keep-alive TTL', 'Cross-continent routing'],
    mitigations: ['HTTP/2 or HTTP/3 connection pooling', 'TLS session resumption', 'Anycast edge / CDN'],
  },
  {
    id: 'edge-queue',
    zone: 'OUTSIDE',
    label: '2. Edge / LB Queueing & Retry Storm',
    baseMs: 6,
    summary: 'Time spent waiting in load balancer, ingress, or API gateway queues before a worker picks up the request.',
    whenItHappens: 'Traffic bursts, autoscaler lag, head-of-line blocking, or client retry storms.',
    howItAffects: 'Turns a 10ms backend hiccup into a multi-second tail spike (Little’s Law: L = λ × W).',
    amplifiers: ['Unbounded retries without jitter', 'Missing deadlines', 'Thundering herd'],
    mitigations: ['Token-bucket rate limits', 'Exponential backoff + jitter', 'Request coalescing'],
  },
  {
    id: 'auth-net',
    zone: 'INSIDE',
    label: '3. Service Mesh / RPC Fan-Out',
    baseMs: 4,
    summary: 'Serialization, auth checks, and serial/parallel RPC hops across internal microservices.',
    whenItHappens: 'Chained synchronous calls or N+1 fan-out where one slow replica stalls the whole call.',
    howItAffects: 'Tail at scale: p99 of 10 parallel calls is much worse than a single call.',
    amplifiers: ['Chatty RPCs', 'JSON over verbose headers', 'No hedged requests'],
    mitigations: ['Propagate deadlines', 'Batch/pipeline calls', 'Protobuf/gRPC + hedged reads'],
  },
  {
    id: 'cache-l1-l2',
    zone: 'INSIDE',
    label: '4. L1/L2 Cache & Hot-Key Contention',
    baseMs: 1.5,
    summary: 'In-process/Redis lookup latency plus CPU cache misses, false sharing, and GC pauses.',
    whenItHappens: 'Cold cache after failover, hot-key shard pinning, JVM stop-the-world GC, or large object deserialization.',
    howItAffects: 'A cold cache converts sub-ms reads into direct DB load; GC pauses freeze request threads.',
    amplifiers: ['Synchronized TTL expiry', 'Un-salted celebrity keys', 'Heap bloat'],
    mitigations: ['TTL jitter + singleflight', 'Local L1 ring buffer', 'Off-heap / G1-ZGC tuning'],
  },
  {
    id: 'lock-thrash',
    zone: 'INSIDE',
    label: '5. Lock Contention, Deadlocks & Thrashing',
    baseMs: 12,
    summary: 'Waiting on mutexes, row/gap locks, connection pools, or OS/JVM memory thrashing.',
    whenItHappens: 'Long transactions holding locks, oversized thread pools causing context switches, or swap/page thrashing.',
    howItAffects: 'Causes lock queues, deadlock aborts/retries, and non-linear p99 collapse.',
    amplifiers: ['Network I/O inside DB tx', 'Pool > cores*2', 'Working set > RAM'],
    mitigations: ['Short transactions + lock_timeout', 'Sharded/striped locks', 'PgBouncer + memory caps'],
  },
  {
    id: 'storage-io',
    zone: 'INSIDE',
    label: '6. Storage Engine, WAL, Compaction & Replication',
    baseMs: 16,
    summary: 'Page cache misses, NVMe/HDD seeks, fsync/WAL commits, LSM compaction stalls, and quorum/replica lag.',
    whenItHappens: 'Write amplification, tombstone storms, autovacuum/checkpoint I/O, or cross-AZ/region quorum waits.',
    howItAffects: 'Caps write throughput and creates severe p99.9 outliers when background merges contend with foreground reads.',
    amplifiers: ['Un-indexed scans', 'Missing Bloom filters', 'Sync cross-region writes'],
    mitigations: ['Composite/covering indexes', 'Async compaction + TTLs', 'Local quorum + async read lag UX'],
  },
];

const EXTRA_LATENCY_GLOSSARY = [
  {
    term: 'Thrashing (Memory / Page / CPU)',
    what: 'System spends more time paging memory or context-switching threads than doing useful work.',
    when: 'Working set exceeds RAM, JVM GC cycles back-to-back, or thread pool >> CPU cores.',
    effect: 'Throughput plunges toward zero while CPU/disk IOPS sit pegged at 100%.',
  },
  {
    term: 'Deadlock & Lock Escalation',
    what: 'Transactions wait in a cycle for each other’s locks, or row locks escalate to page/table locks.',
    when: 'Inconsistent lock ordering across services or bulk updates touching shared ranges.',
    effect: 'Aborts, retry storms, and blocked unrelated readers/writers.',
  },
  {
    term: 'Head-of-Line (HoL) Blocking',
    what: 'One slow or stalled request blocks fast requests behind it in a queue, TCP stream, or single-threaded shard.',
    when: 'FIFO queues without isolation, large payloads on HTTP/1.1, or hot Kafka partitions.',
    effect: 'Fast operations inherit the tail latency of slow ones.',
  },
  {
    term: 'Tail Amplification (Hedging / Fan-Out)',
    what: 'Requesting N backends means the slowest 1% drags down the combined response.',
    when: 'Scatter-gather reads, microservices calling 5–15 downstream APIs.',
    effect: 'p99 skyrockets even when each individual service looks healthy.',
  },
  {
    term: 'Compaction & Write Amplification',
    what: 'Background rewrites of SSTables/segments (LSM) or dirty pages (B-Tree/FTL) competing with live I/O.',
    when: 'High overwrite/delete rates, small streaming files, or low free disk headroom.',
    effect: 'Sudden p99 read/write spikes and stalled memtable flushes.',
  },
  {
    term: 'Replication Lag & Quorum Stall',
    what: 'Delay before followers apply leader WAL/binlog entries, or waiting on W/R replicas across AZs/regions.',
    when: 'Heavy write bursts, slow disks on replicas, or network partitions.',
    effect: 'Stale reads, read-your-own-writes misses, or write timeouts under strict quorums.',
  },
];

export const LatencyEndToEndStudio: React.FC = () => {
  const [selectedStageId, setSelectedStageId] = useState<string>(STAGES[4].id);
  const [selectedEntry, setSelectedEntry] = useState<LatencyEntry>(LATENCY_NUMBERS[4]);

  // Interactive System Parameters
  const [crossRegion, setCrossRegion] = useState<boolean>(false);
  const [cacheMissSpike, setCacheMissSpike] = useState<boolean>(false);
  const [lockThrashing, setLockThrashing] = useState<boolean>(false);
  const [compactionStall, setCompactionStall] = useState<boolean>(false);
  const [retryStormMult, setRetryStormMult] = useState<number>(1.0);
  const [fanoutHops, setFanoutHops] = useState<number>(3);

  const computedStages = useMemo(() => {
    return STAGES.map((st) => {
      let ms = st.baseMs;
      if (st.id === 'dns-tls' && crossRegion) ms *= 5.5;
      if (st.id === 'edge-queue') ms *= retryStormMult;
      if (st.id === 'cache-l1-l2' && cacheMissSpike) ms *= 6.0;
      if (st.id === 'lock-thrash' && lockThrashing) ms *= 5.0;
      if (st.id === 'storage-io') {
        if (compactionStall) ms *= 4.2;
        if (cacheMissSpike) ms *= 2.4;
        if (crossRegion) ms *= 2.2;
      }
      if (st.id === 'auth-net') {
        ms = st.baseMs * (1 + (fanoutHops - 1) * 0.35);
      }
      return { ...st, effectiveMs: Number(ms.toFixed(1)) };
    });
  }, [crossRegion, cacheMissSpike, lockThrashing, compactionStall, retryStormMult, fanoutHops]);

  const totalEndToEndMs = useMemo(
    () => Number(computedStages.reduce((acc, s) => acc + s.effectiveMs, 0).toFixed(1)),
    [computedStages]
  );

  const activeStage = computedStages.find((s) => s.id === selectedStageId) || computedStages[0];

  const activeAlerts = useMemo(() => {
    const alerts: string[] = [];
    if (lockThrashing) alerts.push('THRASHING / DEADLOCK RISK: Lock queues & context switches inflating stage 5.');
    if (compactionStall) alerts.push('COMPACTION / I/O STALL: Background merges & WAL fsync starving foreground reads.');
    if (cacheMissSpike) alerts.push('CACHE STAMPEDE: DB read load surging after misses.');
    if (crossRegion) alerts.push('CROSS-REGION RTT: Fiber floor dominating handshake & quorum writes.');
    if (retryStormMult > 1.5) alerts.push('RETRY AMPLIFICATION: Un-jittered retries lengthening edge queues.');
    return alerts;
  }, [lockThrashing, compactionStall, cacheMissSpike, crossRegion, retryStormMult]);

  return (
    <div style={{ display: 'grid', gap: '20px' }}>
      {/* 1. End-to-End Interactive System Latency Diagram */}
      <section style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '20px' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
          <div>
            <div style={{ fontSize: '11px', fontWeight: 700, color: '#0f766e', textTransform: 'uppercase' }}>
              End-to-End System Latency Map
            </div>
            <h2 style={{ margin: '2px 0', fontSize: '20px' }}>
              Outside vs. Inside the System (Interactive Failure & Parameter Simulator)
            </h2>
            <p style={{ margin: 0, fontSize: '13px', color: '#475569' }}>
              Toggle thrashing, deadlocks, compaction stalls, cache misses, cross-region RTT, and fan-out to watch where p99 goes.
            </p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '11px', color: '#64748b' }}>Estimated End-to-End Budget</div>
            <div style={{ fontSize: '22px', fontWeight: 800, color: totalEndToEndMs > 250 ? '#b91c1c' : '#0f766e' }}>
              {totalEndToEndMs} ms
            </div>
          </div>
        </div>

        {/* Parameter Controls */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '10px', marginBottom: '14px' }}>
          {[
            { label: 'Cross-Region RTT', active: crossRegion, toggle: () => setCrossRegion((v) => !v), icon: Globe },
            { label: 'Cache Miss / Stampede', active: cacheMissSpike, toggle: () => setCacheMissSpike((v) => !v), icon: Zap },
            { label: 'Lock / Thrashing / Deadlocks', active: lockThrashing, toggle: () => setLockThrashing((v) => !v), icon: Lock },
            { label: 'Compaction / Disk Stall', active: compactionStall, toggle: () => setCompactionStall((v) => !v), icon: HardDrive },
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

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '14px', marginBottom: '16px' }}>
          <label style={{ fontSize: '12px', color: '#334155' }}>
            Retry / Queue Multiplier: <strong>{retryStormMult.toFixed(1)}x</strong>
            <input type="range" min={1} max={4} step={0.5} value={retryStormMult} onChange={(e) => setRetryStormMult(Number(e.target.value))} style={{ width: '100%' }} />
          </label>
          <label style={{ fontSize: '12px', color: '#334155' }}>
            Internal RPC Fan-Out Hops: <strong>{fanoutHops} hops</strong>
            <input type="range" min={1} max={12} step={1} value={fanoutHops} onChange={(e) => setFanoutHops(Number(e.target.value))} style={{ width: '100%' }} />
          </label>
        </div>

        {activeAlerts.length > 0 && (
          <div style={{ display: 'grid', gap: '6px', marginBottom: '14px' }}>
            {activeAlerts.map((a) => (
              <div key={a} style={{ padding: '9px 12px', borderRadius: '9px', background: '#fffbeb', border: '1px solid #fde68a', color: '#92400e', fontSize: '12px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px' }}>
                <AlertTriangle size={14} />
                <span>{a}</span>
              </div>
            ))}
          </div>
        )}

        {/* Flow Nodes */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))', gap: '10px' }}>
          {computedStages.map((st) => {
            const isSel = st.id === activeStage.id;
            const hot = st.effectiveMs > st.baseMs * 2.5;
            return (
              <button
                key={st.id}
                onClick={() => setSelectedStageId(st.id)}
                style={{
                  textAlign: 'left',
                  padding: '12px',
                  borderRadius: '12px',
                  border: isSel ? '2px solid #0f766e' : hot ? '1.5px solid #dc2626' : '1px solid #e2e8f0',
                  backgroundColor: hot ? '#fef2f2' : isSel ? '#f0fdfa' : '#faf8f5',
                  cursor: 'pointer',
                  display: 'grid',
                  gap: '5px',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px', fontWeight: 700 }}>
                  <span style={{ color: st.zone === 'OUTSIDE' ? '#4f46e5' : '#0f766e' }}>{st.zone}</span>
                  <span style={{ color: hot ? '#b91c1c' : '#0f172a' }}>{st.effectiveMs} ms</span>
                </div>
                <div style={{ fontSize: '12px', fontWeight: 700, color: '#0f172a' }}>{st.label}</div>
                <div style={{ height: '6px', borderRadius: '999px', background: '#e2e8f0', overflow: 'hidden' }}>
                  <div
                    style={{
                      width: `${Math.min(100, (st.effectiveMs / Math.max(40, totalEndToEndMs)) * 140)}%`,
                      height: '100%',
                      background: hot ? '#dc2626' : '#0f766e',
                    }}
                  />
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Stage Breakdown */}
        <div style={{ marginTop: '14px', padding: '16px', borderRadius: '12px', background: '#faf8f5', border: '1px solid #e2e8f0', display: 'grid', gap: '8px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <strong style={{ fontSize: '15px' }}>{activeStage.label} ({activeStage.zone} system)</strong>
            <span style={{ fontSize: '12px', fontWeight: 700, color: '#0f766e' }}>
              Base {activeStage.baseMs} ms → Current {activeStage.effectiveMs} ms
            </span>
          </div>
          <p style={{ margin: 0, fontSize: '13px', color: '#1e293b' }}>{activeStage.summary}</p>
          <div style={{ fontSize: '12px', color: '#334155' }}><strong>When it happens:</strong> {activeStage.whenItHappens}</div>
          <div style={{ fontSize: '12px', color: '#334155' }}><strong>How it affects p99/SLA:</strong> {activeStage.howItAffects}</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', fontSize: '12px' }}>
            <span style={{ color: '#b91c1c' }}><strong>Amplifiers:</strong> {activeStage.amplifiers.join(' · ')}</span>
            <span style={{ color: '#0f766e' }}><strong>Mitigations:</strong> {activeStage.mitigations.join(' · ')}</span>
          </div>
        </div>
      </section>

      {/* 2. Particular Latency Deep-Dive Selector */}
      <section style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700, fontSize: '16px', marginBottom: '6px' }}>
          <Cpu size={17} color="#4f46e5" />
          <span>Particular Latency Inspector (Pick Any Hardware / Scale Anchor)</span>
        </div>
        <p style={{ margin: '0 0 12px 0', fontSize: '13px', color: '#475569' }}>
          Click any anchor below to see a dedicated subsystem view and full L5 explanation.
        </p>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '14px' }}>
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

        <div style={{ padding: '16px', borderRadius: '12px', background: '#f0fdfa', border: '1px solid #99f6e4', display: 'grid', gap: '8px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
            <strong style={{ fontSize: '16px', color: '#0f172a' }}>{selectedEntry.operation}</strong>
            <span style={{ fontSize: '13px', fontWeight: 700, color: '#0f766e' }}>
              {selectedEntry.tier} · {selectedEntry.value}
            </span>
          </div>
          <p style={{ margin: 0, fontSize: '13px', color: '#0f172a', lineHeight: 1.55 }}>{selectedEntry.deepDescription}</p>
          <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '12px', color: '#1e293b', display: 'grid', gap: '4px' }}>
            {selectedEntry.pointers.map((pt) => (
              <li key={pt}>{pt}</li>
            ))}
          </ul>
        </div>
      </section>

      {/* 3. Glossary of Unfamiliar System Latencies */}
      <section style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700, fontSize: '16px', marginBottom: '12px' }}>
          <Activity size={17} color="#0f766e" />
          <span>Complete Glossary: Thrashing, Deadlocks, HoL Blocking & Tail Amplification</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '12px' }}>
          {EXTRA_LATENCY_GLOSSARY.map((g) => (
            <div key={g.term} style={{ padding: '14px', borderRadius: '12px', background: '#faf8f5', border: '1px solid #e2e8f0', display: 'grid', gap: '5px' }}>
              <div style={{ fontWeight: 700, fontSize: '14px', color: '#0f172a' }}>{g.term}</div>
              <div style={{ fontSize: '12px', color: '#334155' }}><strong>What it is:</strong> {g.what}</div>
              <div style={{ fontSize: '12px', color: '#475569' }}><strong>When it comes up:</strong> {g.when}</div>
              <div style={{ fontSize: '12px', color: '#b45309' }}><strong>Impact:</strong> {g.effect}</div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default LatencyEndToEndStudio;

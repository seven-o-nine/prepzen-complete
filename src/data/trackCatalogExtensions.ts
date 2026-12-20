import type { V5Question } from './v5Catalog';

function makeBlueprint(
  dbLabel: string,
  maxQps: number,
  baseLatencyMs: number,
  nodeA: string,
  nodeB: string,
  toggleA: string,
  toggleB: string
) {
  return {
    dbOptions: [
      { id: 'primary', label: dbLabel, maxQps, baseLatencyMs, strength: 'Matched to primary workload', weakness: 'Needs sharding or compaction at extreme spikes' },
      { id: 'alt', label: 'Distributed KV / OLAP', maxQps: Math.round(maxQps * 1.4), baseLatencyMs: Math.max(4, Math.round(baseLatencyMs * 0.7)), strength: 'Horizontal scale', weakness: 'Eventual consistency trade-offs' },
    ],
    toggles: [
      { id: 't1', label: toggleA, effect: 'Reduces tail latency & absorbs burst traffic', qpsMultiplier: 2.1, latencyDeltaMs: -7 },
      { id: 't2', label: toggleB, effect: 'Protects correctness, replay, and isolation', qpsMultiplier: 1.5, latencyDeltaMs: -3 },
    ],
    nodes: [
      { id: 'client', label: 'Clients', sublabel: 'Ingress', x: 70, y: 140, type: 'client' as const },
      { id: 'edge', label: nodeA, sublabel: 'Control', x: 255, y: 140, type: 'edge' as const },
      { id: 'core', label: nodeB, sublabel: 'Engine', x: 455, y: 140, type: 'compute' as const },
      { id: 'store', label: dbLabel, sublabel: 'State / Sink', x: 650, y: 140, type: 'db' as const },
    ],
    edges: [
      { from: 'client', to: 'edge', color: '#2563eb' },
      { from: 'edge', to: 'core', label: 'route', color: '#059669' },
      { from: 'core', to: 'store', label: 'commit', color: '#7c3aed' },
    ],
  };
}

export const EXTRA_TRACK_QUESTIONS: V5Question[] = [
  // Data Engineering (DE)
  {
    id: 'de-cdc-lakehouse',
    track: 'DE',
    tier: 'Tier 2 · Composed',
    difficulty: 'Hard',
    title: 'Debezium CDC to Apache Iceberg (Upserts & Schema Evolution)',
    topic: 'Log-Based CDC, MERGE & Compaction',
    estMinutes: 45,
    companies: ['Databricks', 'Uber', 'Netflix'],
    summary: 'Capture OLTP row mutations without polling load and apply idempotent MERGE into Iceberg tables.',
    approachSteps: [
      'Stream WAL/binlog via Debezium into Kafka keyed by primary key with log compaction.',
      'Deduplicate by (pk, lsn/event_ts) in micro-batch or streaming jobs.',
      'Run Iceberg MERGE with Merge-on-Read (MoR) and schedule bin-pack compaction.'
    ],
    tricks: ['Use LSN/version ordering instead of ingestion time to survive out-of-order replays.'],
    drawbacks: ['Frequent small MERGE commits degrade read scans without async compaction.'],
    systemBlueprint: makeBlueprint('Iceberg (MoR)', 130, 18, 'Kafka CDC', 'Compactor', 'Keyed Compaction', 'DLQ + Schema Gate'),
  },
  {
    id: 'de-hive-cbo-arrays',
    track: 'DE',
    tier: 'Tier 2 · Composed',
    difficulty: 'Medium',
    title: 'Hive / Spark CBO on Nested Arrays & Query Tags',
    topic: 'Explode Skew, Statistics & Cost-Based Optimizer',
    estMinutes: 35,
    companies: ['Meta', 'Amazon', 'Uber'],
    summary: 'Diagnose slow Hive/Spark plans caused by stale column stats, lateral view explode blowups, and missing partitions.',
    approachSteps: [
      'Inspect EXPLAIN CBO plans and verify ANALYZE TABLE statistics on join keys.',
      'Filter and project before LATERAL VIEW EXPLODE to avoid Cartesian row inflation.',
      'Attach query tags and partition pruning predicates on ingestion dates.'
    ],
    tricks: ['Check array cardinality distribution before broadcasting or joining exploded structs.'],
    drawbacks: ['Unbounded explode on skewed arrays triggers executor OOMs.'],
    systemBlueprint: makeBlueprint('Hive / Spark', 95, 32, 'CBO Planner', 'Executor Pool', 'Predicate Pushdown', 'Skew Salting'),
  },
  {
    id: 'de-data-contracts-dq',
    track: 'DE',
    tier: 'Tier 3 · Flagship',
    difficulty: 'Medium',
    title: 'Schema Contracts, Backfills & Zero-Downtime Migrations',
    topic: 'Backward Compatibility & Quarantine',
    estMinutes: 40,
    companies: ['Stripe', 'Airbnb', 'Databricks'],
    summary: 'Prevent breaking downstream BI and ML consumers during upstream schema changes and historical backfills.',
    approachSteps: [
      'Enforce Registry compatibility checks (backward/additive only) before producer deploy.',
      'Quarantine bad records to an audit partition instead of failing the entire DAG.',
      'Execute dual-write or partition-swapped backfills with parity checks.'
    ],
    tricks: ['Version Gold views over Silver tables so consumers decouple from raw column renames.'],
    drawbacks: ['Silent quarantine without alerting hides data loss from stakeholders.'],
    systemBlueprint: makeBlueprint('Governed Lake', 110, 20, 'Schema Gate', 'Audit Router', 'Contract Checks', 'Partition Swap'),
  },
  // System Design / SE (HLD)
  {
    id: 'hld-distributed-search',
    track: 'HLD',
    tier: 'Tier 3 · Flagship',
    difficulty: 'Hard',
    title: 'Distributed Search & Autocomplete Typeahead',
    topic: 'Inverted Index, Prefix Tries & Scatter-Gather',
    estMinutes: 50,
    companies: ['Google', 'Amazon', 'LinkedIn'],
    summary: 'Serve sub-50ms prefix suggestions across billions of documents with fresh ranking updates.',
    approachSteps: [
      'Partition inverted index shards by document/term space with replicated read nodes.',
      'Aggregate top-K prefix suggestions via edge cache for popular queries.',
      'Update ranking weights asynchronously from clickstream rollups.'
    ],
    tricks: ['Cache top 1M prefixes at edge/Redis to skip scatter-gather for most keystrokes.'],
    drawbacks: ['Tail queries with rare prefixes still hit all shards and raise p99.'],
    systemBlueprint: makeBlueprint('Sharded Index', 140, 15, 'Edge Prefix', 'Scatter-Gather', 'Top-K Cache', 'Async Ranker'),
  },
  {
    id: 'hld-notification-fanout',
    track: 'HLD',
    tier: 'Tier 2 · Composed',
    difficulty: 'Medium',
    title: 'Multi-Channel Notification Engine (Push, SMS, Email)',
    topic: 'Priority Queues, Dedup & Provider Failover',
    estMinutes: 40,
    companies: ['Uber', 'Swiggy', 'Meta'],
    summary: 'Deliver OTPs immediately while throttling marketing blasts and deduplicating retries.',
    approachSteps: [
      'Separate OTP/critical queues from bulk campaign queues with dedicated workers.',
      'Enforce per-user frequency caps and idempotency keys in Redis.',
      'Route across multi-vendor gateways with circuit breakers and fallback.'
    ],
    tricks: ['Never let a marketing retry storm starve authentication SMS queues.'],
    drawbacks: ['Vendor webhooks can arrive out of order or duplicate.'],
    systemBlueprint: makeBlueprint('Delivery Ledger', 125, 19, 'Priority Router', 'Provider Pool', 'Quota Guard', 'Vendor Failover'),
  },
  // Low-Level Design (LLD)
  {
    id: 'lld-parking-lot',
    track: 'LLD',
    tier: 'Tier 1 · Primitive',
    difficulty: 'Medium',
    title: 'Thread-Safe Parking Lot & Spot Allocation',
    topic: 'State Machine, Strategy Pricing & Locking',
    estMinutes: 35,
    companies: ['Amazon', 'Flipkart', 'Uber'],
    summary: 'Allocate spots atomically across multiple entry gates with pluggable pricing strategies.',
    approachSteps: [
      'Model Floors, ParkingSpots (FREE/OCCUPIED/MAINTENANCE), Tickets, and Gates.',
      'Use per-vehicle-type queues or atomic spot reservation to avoid race conditions.',
      'Decouple hourly/surge fee calculation behind a PricingStrategy interface.'
    ],
    tricks: ['Keep spot-release idempotent so duplicate exit scans do not corrupt occupancy counts.'],
    drawbacks: ['Global lock on the entire lot serializes gate check-ins during rush hour.'],
    systemBlueprint: makeBlueprint('Spot Registry', 90, 12, 'Gate Router', 'Allocator', 'Per-Tier Lock', 'Pricing Strategy'),
  },
  {
    id: 'lld-pubsub-broker',
    track: 'LLD',
    tier: 'Tier 3 · Flagship',
    difficulty: 'Hard',
    title: 'In-Memory Pub/Sub Broker with Consumer Groups',
    topic: 'Offsets, Rebalancing & Backpressure',
    estMinutes: 50,
    companies: ['Confluent', 'Stripe', 'Google'],
    summary: 'Design topic partitions, consumer-group offset tracking, and bounded delivery in Java.',
    approachSteps: [
      'Partition topics into append-only logs with monotonic offsets.',
      'Track committed offsets per (groupId, partition) and isolate slow consumers.',
      'Support at-least-once acks with retry backoff and DLQ routing.'
    ],
    tricks: ['Use CopyOnWriteArrayList or per-partition executors to avoid lock inversion on dispatch.'],
    drawbacks: ['Unbounded per-consumer queues cause heap OOM under slow subscribers.'],
    systemBlueprint: makeBlueprint('Partition Log', 135, 10, 'Topic Router', 'Group Offset', 'Bounded Queue', 'Ack + Retry'),
  },
];

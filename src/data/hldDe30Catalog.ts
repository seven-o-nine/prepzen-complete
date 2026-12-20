import type { V5Question } from './v5Catalog';

export const HLD_30_QUESTIONS: V5Question[] = [
  {
    id: 'hld-30-1',
    track: 'HLD',
    tier: 'Tier 3 · Flagship',
    difficulty: 'Hard',
    title: 'Distributed Chat & Presence System (WhatsApp / Slack)',
    topic: 'WebSockets, Inbox Sharding & Heartbeats',
    estMinutes: 50,
    companies: ['Meta', 'Discord'],
    summary: 'Interactive HLD blueprint for Distributed Chat & Presence System (WhatsApp / Slack) with live QPS simulation, flow walkthrough, and trade-offs.',
    flowDescription: 'Clients/Producers -> Edge/Ingestion Router -> Stateful Processing & Cache -> Redis Pub/Sub + ScyllaDB (with async DLQ/telemetry fallback).',
    conceptsUsed: ['WebSockets', 'Inbox Sharding', 'Heartbeats'],
    approachSteps: [
      'Clarify SLA (p99 latency, throughput, consistency, and replay requirements).',
      'Trace the write/ingest path and read/serving path separately.',
      'Add caching, partitioning, idempotency, and DLQ/backpressure controls.'
    ],
    tricks: [
      'Isolate hot keys and bound state TTL before scaling compute nodes.'
    ],
    drawbacks: [
      'Over-indexing or tight synchronous coupling degrades tail latency under bursts.'
    ],
    systemBlueprint: {
      dbOptions: [
        { id: 'primary', label: 'Redis Pub/Sub + ScyllaDB', maxQps: 160, baseLatencyMs: 12, strength: 'Optimized for primary HLD workload', weakness: 'Needs partitioning/compaction at extreme spikes' },
        { id: 'alt', label: 'Sharded KV / Columnar', maxQps: 216, baseLatencyMs: 8, strength: 'Higher burst headroom', weakness: 'Eventual consistency & operational overhead' },
      ],
      toggles: [
        { id: 'cache', label: 'Edge / Hot Cache Layer', effect: 'Absorbs repeated reads & cuts p99', qpsMultiplier: 2.2, latencyDeltaMs: -6 },
        { id: 'dlq', label: 'Partitioning + DLQ Guard', effect: 'Prevents skew & poison-pill stalls', qpsMultiplier: 1.5, latencyDeltaMs: -2 },
      ],
      nodes: [
        { id: 'client', label: 'Clients', sublabel: 'Ingress', x: 70, y: 140, type: 'client' },
        { id: 'edge', label: 'Router / GW', sublabel: 'Auth & Key', x: 250, y: 140, type: 'edge' },
        { id: 'core', label: 'HLD Engine', sublabel: 'Stateful', x: 450, y: 140, type: 'compute' },
        { id: 'db', label: 'Redis Pub/Sub + ', sublabel: 'Primary', x: 650, y: 140, type: 'db' },
      ],
      edges: [
        { from: 'client', to: 'edge', color: '#2563eb' },
        { from: 'edge', to: 'core', label: 'flow', color: '#059669' },
        { from: 'core', to: 'db', label: 'persist', color: '#7c3aed' },
      ],
    },
  },
  {
    id: 'hld-30-2',
    track: 'HLD',
    tier: 'Tier 3 · Flagship',
    difficulty: 'Hard',
    title: 'Ride-Hailing Dispatch & Surge Pricing (Uber / Ola)',
    topic: 'Geo-Indexing, Matching Workers & ETA',
    estMinutes: 50,
    companies: ['Uber', 'Ola'],
    summary: 'Interactive HLD blueprint for Ride-Hailing Dispatch & Surge Pricing (Uber / Ola) with live QPS simulation, flow walkthrough, and trade-offs.',
    flowDescription: 'Clients/Producers -> Edge/Ingestion Router -> Stateful Processing & Cache -> Redis Geo + Postgres (with async DLQ/telemetry fallback).',
    conceptsUsed: ['Geo-Indexing', 'Matching Workers', 'ETA'],
    approachSteps: [
      'Clarify SLA (p99 latency, throughput, consistency, and replay requirements).',
      'Trace the write/ingest path and read/serving path separately.',
      'Add caching, partitioning, idempotency, and DLQ/backpressure controls.'
    ],
    tricks: [
      'Isolate hot keys and bound state TTL before scaling compute nodes.'
    ],
    drawbacks: [
      'Over-indexing or tight synchronous coupling degrades tail latency under bursts.'
    ],
    systemBlueprint: {
      dbOptions: [
        { id: 'primary', label: 'Redis Geo + Postgres', maxQps: 140, baseLatencyMs: 18, strength: 'Optimized for primary HLD workload', weakness: 'Needs partitioning/compaction at extreme spikes' },
        { id: 'alt', label: 'Sharded KV / Columnar', maxQps: 189, baseLatencyMs: 13, strength: 'Higher burst headroom', weakness: 'Eventual consistency & operational overhead' },
      ],
      toggles: [
        { id: 'cache', label: 'Edge / Hot Cache Layer', effect: 'Absorbs repeated reads & cuts p99', qpsMultiplier: 2.2, latencyDeltaMs: -6 },
        { id: 'dlq', label: 'Partitioning + DLQ Guard', effect: 'Prevents skew & poison-pill stalls', qpsMultiplier: 1.5, latencyDeltaMs: -2 },
      ],
      nodes: [
        { id: 'client', label: 'Clients', sublabel: 'Ingress', x: 70, y: 140, type: 'client' },
        { id: 'edge', label: 'Router / GW', sublabel: 'Auth & Key', x: 250, y: 140, type: 'edge' },
        { id: 'core', label: 'HLD Engine', sublabel: 'Stateful', x: 450, y: 140, type: 'compute' },
        { id: 'db', label: 'Redis Geo + Post', sublabel: 'Primary', x: 650, y: 140, type: 'db' },
      ],
      edges: [
        { from: 'client', to: 'edge', color: '#2563eb' },
        { from: 'edge', to: 'core', label: 'flow', color: '#059669' },
        { from: 'core', to: 'db', label: 'persist', color: '#7c3aed' },
      ],
    },
  },
  {
    id: 'hld-30-3',
    track: 'HLD',
    tier: 'Tier 3 · Flagship',
    difficulty: 'Hard',
    title: 'Food Delivery Live Order Tracking (Swiggy / Zomato)',
    topic: 'Courier Streams, State Machine & Fanout',
    estMinutes: 50,
    companies: ['Swiggy', 'DoorDash'],
    summary: 'Interactive HLD blueprint for Food Delivery Live Order Tracking (Swiggy / Zomato) with live QPS simulation, flow walkthrough, and trade-offs.',
    flowDescription: 'Clients/Producers -> Edge/Ingestion Router -> Stateful Processing & Cache -> Kafka + Redis Geo (with async DLQ/telemetry fallback).',
    conceptsUsed: ['Courier Streams', 'State Machine', 'Fanout'],
    approachSteps: [
      'Clarify SLA (p99 latency, throughput, consistency, and replay requirements).',
      'Trace the write/ingest path and read/serving path separately.',
      'Add caching, partitioning, idempotency, and DLQ/backpressure controls.'
    ],
    tricks: [
      'Isolate hot keys and bound state TTL before scaling compute nodes.'
    ],
    drawbacks: [
      'Over-indexing or tight synchronous coupling degrades tail latency under bursts.'
    ],
    systemBlueprint: {
      dbOptions: [
        { id: 'primary', label: 'Kafka + Redis Geo', maxQps: 135, baseLatencyMs: 16, strength: 'Optimized for primary HLD workload', weakness: 'Needs partitioning/compaction at extreme spikes' },
        { id: 'alt', label: 'Sharded KV / Columnar', maxQps: 182, baseLatencyMs: 11, strength: 'Higher burst headroom', weakness: 'Eventual consistency & operational overhead' },
      ],
      toggles: [
        { id: 'cache', label: 'Edge / Hot Cache Layer', effect: 'Absorbs repeated reads & cuts p99', qpsMultiplier: 2.2, latencyDeltaMs: -6 },
        { id: 'dlq', label: 'Partitioning + DLQ Guard', effect: 'Prevents skew & poison-pill stalls', qpsMultiplier: 1.5, latencyDeltaMs: -2 },
      ],
      nodes: [
        { id: 'client', label: 'Clients', sublabel: 'Ingress', x: 70, y: 140, type: 'client' },
        { id: 'edge', label: 'Router / GW', sublabel: 'Auth & Key', x: 250, y: 140, type: 'edge' },
        { id: 'core', label: 'HLD Engine', sublabel: 'Stateful', x: 450, y: 140, type: 'compute' },
        { id: 'db', label: 'Kafka + Redis Ge', sublabel: 'Primary', x: 650, y: 140, type: 'db' },
      ],
      edges: [
        { from: 'client', to: 'edge', color: '#2563eb' },
        { from: 'edge', to: 'core', label: 'flow', color: '#059669' },
        { from: 'core', to: 'db', label: 'persist', color: '#7c3aed' },
      ],
    },
  },
  {
    id: 'hld-30-4',
    track: 'HLD',
    tier: 'Tier 3 · Flagship',
    difficulty: 'Hard',
    title: 'Flash Sale Ticket & Inventory Reservation',
    topic: 'Distributed Locks, Queue & Idempotency',
    estMinutes: 50,
    companies: ['BookMyShow', 'Ticketmaster'],
    summary: 'Interactive HLD blueprint for Flash Sale Ticket & Inventory Reservation with live QPS simulation, flow walkthrough, and trade-offs.',
    flowDescription: 'Clients/Producers -> Edge/Ingestion Router -> Stateful Processing & Cache -> Redis Lua + Postgres (with async DLQ/telemetry fallback).',
    conceptsUsed: ['Distributed Locks', 'Queue', 'Idempotency'],
    approachSteps: [
      'Clarify SLA (p99 latency, throughput, consistency, and replay requirements).',
      'Trace the write/ingest path and read/serving path separately.',
      'Add caching, partitioning, idempotency, and DLQ/backpressure controls.'
    ],
    tricks: [
      'Isolate hot keys and bound state TTL before scaling compute nodes.'
    ],
    drawbacks: [
      'Over-indexing or tight synchronous coupling degrades tail latency under bursts.'
    ],
    systemBlueprint: {
      dbOptions: [
        { id: 'primary', label: 'Redis Lua + Postgres', maxQps: 150, baseLatencyMs: 14, strength: 'Optimized for primary HLD workload', weakness: 'Needs partitioning/compaction at extreme spikes' },
        { id: 'alt', label: 'Sharded KV / Columnar', maxQps: 203, baseLatencyMs: 10, strength: 'Higher burst headroom', weakness: 'Eventual consistency & operational overhead' },
      ],
      toggles: [
        { id: 'cache', label: 'Edge / Hot Cache Layer', effect: 'Absorbs repeated reads & cuts p99', qpsMultiplier: 2.2, latencyDeltaMs: -6 },
        { id: 'dlq', label: 'Partitioning + DLQ Guard', effect: 'Prevents skew & poison-pill stalls', qpsMultiplier: 1.5, latencyDeltaMs: -2 },
      ],
      nodes: [
        { id: 'client', label: 'Clients', sublabel: 'Ingress', x: 70, y: 140, type: 'client' },
        { id: 'edge', label: 'Router / GW', sublabel: 'Auth & Key', x: 250, y: 140, type: 'edge' },
        { id: 'core', label: 'HLD Engine', sublabel: 'Stateful', x: 450, y: 140, type: 'compute' },
        { id: 'db', label: 'Redis Lua + Post', sublabel: 'Primary', x: 650, y: 140, type: 'db' },
      ],
      edges: [
        { from: 'client', to: 'edge', color: '#2563eb' },
        { from: 'edge', to: 'core', label: 'flow', color: '#059669' },
        { from: 'core', to: 'db', label: 'persist', color: '#7c3aed' },
      ],
    },
  },
  {
    id: 'hld-30-5',
    track: 'HLD',
    tier: 'Tier 2 · Composed',
    difficulty: 'Medium',
    title: 'Video Streaming & Adaptive Bitrate CDN',
    topic: 'Chunking, Manifests & Origin Shield',
    estMinutes: 35,
    companies: ['Netflix', 'YouTube'],
    summary: 'Interactive HLD blueprint for Video Streaming & Adaptive Bitrate CDN with live QPS simulation, flow walkthrough, and trade-offs.',
    flowDescription: 'Clients/Producers -> Edge/Ingestion Router -> Stateful Processing & Cache -> Object Store + Edge (with async DLQ/telemetry fallback).',
    conceptsUsed: ['Chunking', 'Manifests', 'Origin Shield'],
    approachSteps: [
      'Clarify SLA (p99 latency, throughput, consistency, and replay requirements).',
      'Trace the write/ingest path and read/serving path separately.',
      'Add caching, partitioning, idempotency, and DLQ/backpressure controls.'
    ],
    tricks: [
      'Isolate hot keys and bound state TTL before scaling compute nodes.'
    ],
    drawbacks: [
      'Over-indexing or tight synchronous coupling degrades tail latency under bursts.'
    ],
    systemBlueprint: {
      dbOptions: [
        { id: 'primary', label: 'Object Store + Edge', maxQps: 190, baseLatencyMs: 9, strength: 'Optimized for primary HLD workload', weakness: 'Needs partitioning/compaction at extreme spikes' },
        { id: 'alt', label: 'Sharded KV / Columnar', maxQps: 257, baseLatencyMs: 6, strength: 'Higher burst headroom', weakness: 'Eventual consistency & operational overhead' },
      ],
      toggles: [
        { id: 'cache', label: 'Edge / Hot Cache Layer', effect: 'Absorbs repeated reads & cuts p99', qpsMultiplier: 2.2, latencyDeltaMs: -6 },
        { id: 'dlq', label: 'Partitioning + DLQ Guard', effect: 'Prevents skew & poison-pill stalls', qpsMultiplier: 1.5, latencyDeltaMs: -2 },
      ],
      nodes: [
        { id: 'client', label: 'Clients', sublabel: 'Ingress', x: 70, y: 140, type: 'client' },
        { id: 'edge', label: 'Router / GW', sublabel: 'Auth & Key', x: 250, y: 140, type: 'edge' },
        { id: 'core', label: 'HLD Engine', sublabel: 'Stateful', x: 450, y: 140, type: 'compute' },
        { id: 'db', label: 'Object Store + E', sublabel: 'Primary', x: 650, y: 140, type: 'db' },
      ],
      edges: [
        { from: 'client', to: 'edge', color: '#2563eb' },
        { from: 'edge', to: 'core', label: 'flow', color: '#059669' },
        { from: 'core', to: 'db', label: 'persist', color: '#7c3aed' },
      ],
    },
  },
  {
    id: 'hld-30-6',
    track: 'HLD',
    tier: 'Tier 3 · Flagship',
    difficulty: 'Hard',
    title: 'Collaborative Document Editor (Google Docs / Notion)',
    topic: 'CRDT / OT, Snapshot Store & Presence',
    estMinutes: 50,
    companies: ['Google', 'Figma'],
    summary: 'Interactive HLD blueprint for Collaborative Document Editor (Google Docs / Notion) with live QPS simulation, flow walkthrough, and trade-offs.',
    flowDescription: 'Clients/Producers -> Edge/Ingestion Router -> Stateful Processing & Cache -> Cassandra + Redis (with async DLQ/telemetry fallback).',
    conceptsUsed: ['CRDT / OT', 'Snapshot Store', 'Presence'],
    approachSteps: [
      'Clarify SLA (p99 latency, throughput, consistency, and replay requirements).',
      'Trace the write/ingest path and read/serving path separately.',
      'Add caching, partitioning, idempotency, and DLQ/backpressure controls.'
    ],
    tricks: [
      'Isolate hot keys and bound state TTL before scaling compute nodes.'
    ],
    drawbacks: [
      'Over-indexing or tight synchronous coupling degrades tail latency under bursts.'
    ],
    systemBlueprint: {
      dbOptions: [
        { id: 'primary', label: 'Cassandra + Redis', maxQps: 110, baseLatencyMs: 17, strength: 'Optimized for primary HLD workload', weakness: 'Needs partitioning/compaction at extreme spikes' },
        { id: 'alt', label: 'Sharded KV / Columnar', maxQps: 149, baseLatencyMs: 12, strength: 'Higher burst headroom', weakness: 'Eventual consistency & operational overhead' },
      ],
      toggles: [
        { id: 'cache', label: 'Edge / Hot Cache Layer', effect: 'Absorbs repeated reads & cuts p99', qpsMultiplier: 2.2, latencyDeltaMs: -6 },
        { id: 'dlq', label: 'Partitioning + DLQ Guard', effect: 'Prevents skew & poison-pill stalls', qpsMultiplier: 1.5, latencyDeltaMs: -2 },
      ],
      nodes: [
        { id: 'client', label: 'Clients', sublabel: 'Ingress', x: 70, y: 140, type: 'client' },
        { id: 'edge', label: 'Router / GW', sublabel: 'Auth & Key', x: 250, y: 140, type: 'edge' },
        { id: 'core', label: 'HLD Engine', sublabel: 'Stateful', x: 450, y: 140, type: 'compute' },
        { id: 'db', label: 'Cassandra + Redi', sublabel: 'Primary', x: 650, y: 140, type: 'db' },
      ],
      edges: [
        { from: 'client', to: 'edge', color: '#2563eb' },
        { from: 'edge', to: 'core', label: 'flow', color: '#059669' },
        { from: 'core', to: 'db', label: 'persist', color: '#7c3aed' },
      ],
    },
  },
  {
    id: 'hld-30-7',
    track: 'HLD',
    tier: 'Tier 3 · Flagship',
    difficulty: 'Hard',
    title: 'Distributed File Storage & Sync (Dropbox / Drive)',
    topic: 'Block Deduplication, Chunking & Delta Sync',
    estMinutes: 50,
    companies: ['Dropbox', 'Google'],
    summary: 'Interactive HLD blueprint for Distributed File Storage & Sync (Dropbox / Drive) with live QPS simulation, flow walkthrough, and trade-offs.',
    flowDescription: 'Clients/Producers -> Edge/Ingestion Router -> Stateful Processing & Cache -> S3 + Metadata SQL (with async DLQ/telemetry fallback).',
    conceptsUsed: ['Block Deduplication', 'Chunking', 'Delta Sync'],
    approachSteps: [
      'Clarify SLA (p99 latency, throughput, consistency, and replay requirements).',
      'Trace the write/ingest path and read/serving path separately.',
      'Add caching, partitioning, idempotency, and DLQ/backpressure controls.'
    ],
    tricks: [
      'Isolate hot keys and bound state TTL before scaling compute nodes.'
    ],
    drawbacks: [
      'Over-indexing or tight synchronous coupling degrades tail latency under bursts.'
    ],
    systemBlueprint: {
      dbOptions: [
        { id: 'primary', label: 'S3 + Metadata SQL', maxQps: 120, baseLatencyMs: 22, strength: 'Optimized for primary HLD workload', weakness: 'Needs partitioning/compaction at extreme spikes' },
        { id: 'alt', label: 'Sharded KV / Columnar', maxQps: 162, baseLatencyMs: 15, strength: 'Higher burst headroom', weakness: 'Eventual consistency & operational overhead' },
      ],
      toggles: [
        { id: 'cache', label: 'Edge / Hot Cache Layer', effect: 'Absorbs repeated reads & cuts p99', qpsMultiplier: 2.2, latencyDeltaMs: -6 },
        { id: 'dlq', label: 'Partitioning + DLQ Guard', effect: 'Prevents skew & poison-pill stalls', qpsMultiplier: 1.5, latencyDeltaMs: -2 },
      ],
      nodes: [
        { id: 'client', label: 'Clients', sublabel: 'Ingress', x: 70, y: 140, type: 'client' },
        { id: 'edge', label: 'Router / GW', sublabel: 'Auth & Key', x: 250, y: 140, type: 'edge' },
        { id: 'core', label: 'HLD Engine', sublabel: 'Stateful', x: 450, y: 140, type: 'compute' },
        { id: 'db', label: 'S3 + Metadata SQ', sublabel: 'Primary', x: 650, y: 140, type: 'db' },
      ],
      edges: [
        { from: 'client', to: 'edge', color: '#2563eb' },
        { from: 'edge', to: 'core', label: 'flow', color: '#059669' },
        { from: 'core', to: 'db', label: 'persist', color: '#7c3aed' },
      ],
    },
  },
  {
    id: 'hld-30-8',
    track: 'HLD',
    tier: 'Tier 3 · Flagship',
    difficulty: 'Hard',
    title: 'Metrics & Time-Series Monitoring (Prometheus / Datadog)',
    topic: 'Rollups, Downsampling & Inverted Tags',
    estMinutes: 50,
    companies: ['Datadog', 'Grafana'],
    summary: 'Interactive HLD blueprint for Metrics & Time-Series Monitoring (Prometheus / Datadog) with live QPS simulation, flow walkthrough, and trade-offs.',
    flowDescription: 'Clients/Producers -> Edge/Ingestion Router -> Stateful Processing & Cache -> ClickHouse / TSDB (with async DLQ/telemetry fallback).',
    conceptsUsed: ['Rollups', 'Downsampling', 'Inverted Tags'],
    approachSteps: [
      'Clarify SLA (p99 latency, throughput, consistency, and replay requirements).',
      'Trace the write/ingest path and read/serving path separately.',
      'Add caching, partitioning, idempotency, and DLQ/backpressure controls.'
    ],
    tricks: [
      'Isolate hot keys and bound state TTL before scaling compute nodes.'
    ],
    drawbacks: [
      'Over-indexing or tight synchronous coupling degrades tail latency under bursts.'
    ],
    systemBlueprint: {
      dbOptions: [
        { id: 'primary', label: 'ClickHouse / TSDB', maxQps: 180, baseLatencyMs: 15, strength: 'Optimized for primary HLD workload', weakness: 'Needs partitioning/compaction at extreme spikes' },
        { id: 'alt', label: 'Sharded KV / Columnar', maxQps: 243, baseLatencyMs: 11, strength: 'Higher burst headroom', weakness: 'Eventual consistency & operational overhead' },
      ],
      toggles: [
        { id: 'cache', label: 'Edge / Hot Cache Layer', effect: 'Absorbs repeated reads & cuts p99', qpsMultiplier: 2.2, latencyDeltaMs: -6 },
        { id: 'dlq', label: 'Partitioning + DLQ Guard', effect: 'Prevents skew & poison-pill stalls', qpsMultiplier: 1.5, latencyDeltaMs: -2 },
      ],
      nodes: [
        { id: 'client', label: 'Clients', sublabel: 'Ingress', x: 70, y: 140, type: 'client' },
        { id: 'edge', label: 'Router / GW', sublabel: 'Auth & Key', x: 250, y: 140, type: 'edge' },
        { id: 'core', label: 'HLD Engine', sublabel: 'Stateful', x: 450, y: 140, type: 'compute' },
        { id: 'db', label: 'ClickHouse / TSD', sublabel: 'Primary', x: 650, y: 140, type: 'db' },
      ],
      edges: [
        { from: 'client', to: 'edge', color: '#2563eb' },
        { from: 'edge', to: 'core', label: 'flow', color: '#059669' },
        { from: 'core', to: 'db', label: 'persist', color: '#7c3aed' },
      ],
    },
  },
  {
    id: 'hld-30-9',
    track: 'HLD',
    tier: 'Tier 3 · Flagship',
    difficulty: 'Hard',
    title: 'Distributed Log Aggregation & Trace Search',
    topic: 'Ingestion Pipeline, Indexing & Retention',
    estMinutes: 50,
    companies: ['Datadog', 'Splunk'],
    summary: 'Interactive HLD blueprint for Distributed Log Aggregation & Trace Search with live QPS simulation, flow walkthrough, and trade-offs.',
    flowDescription: 'Clients/Producers -> Edge/Ingestion Router -> Stateful Processing & Cache -> Kafka + OpenSearch (with async DLQ/telemetry fallback).',
    conceptsUsed: ['Ingestion Pipeline', 'Indexing', 'Retention'],
    approachSteps: [
      'Clarify SLA (p99 latency, throughput, consistency, and replay requirements).',
      'Trace the write/ingest path and read/serving path separately.',
      'Add caching, partitioning, idempotency, and DLQ/backpressure controls.'
    ],
    tricks: [
      'Isolate hot keys and bound state TTL before scaling compute nodes.'
    ],
    drawbacks: [
      'Over-indexing or tight synchronous coupling degrades tail latency under bursts.'
    ],
    systemBlueprint: {
      dbOptions: [
        { id: 'primary', label: 'Kafka + OpenSearch', maxQps: 175, baseLatencyMs: 24, strength: 'Optimized for primary HLD workload', weakness: 'Needs partitioning/compaction at extreme spikes' },
        { id: 'alt', label: 'Sharded KV / Columnar', maxQps: 236, baseLatencyMs: 17, strength: 'Higher burst headroom', weakness: 'Eventual consistency & operational overhead' },
      ],
      toggles: [
        { id: 'cache', label: 'Edge / Hot Cache Layer', effect: 'Absorbs repeated reads & cuts p99', qpsMultiplier: 2.2, latencyDeltaMs: -6 },
        { id: 'dlq', label: 'Partitioning + DLQ Guard', effect: 'Prevents skew & poison-pill stalls', qpsMultiplier: 1.5, latencyDeltaMs: -2 },
      ],
      nodes: [
        { id: 'client', label: 'Clients', sublabel: 'Ingress', x: 70, y: 140, type: 'client' },
        { id: 'edge', label: 'Router / GW', sublabel: 'Auth & Key', x: 250, y: 140, type: 'edge' },
        { id: 'core', label: 'HLD Engine', sublabel: 'Stateful', x: 450, y: 140, type: 'compute' },
        { id: 'db', label: 'Kafka + OpenSear', sublabel: 'Primary', x: 650, y: 140, type: 'db' },
      ],
      edges: [
        { from: 'client', to: 'edge', color: '#2563eb' },
        { from: 'edge', to: 'core', label: 'flow', color: '#059669' },
        { from: 'core', to: 'db', label: 'persist', color: '#7c3aed' },
      ],
    },
  },
  {
    id: 'hld-30-10',
    track: 'HLD',
    tier: 'Tier 3 · Flagship',
    difficulty: 'Hard',
    title: 'Feature Store for Real-Time ML Inference',
    topic: 'Online KV + Offline Parquet Parity',
    estMinutes: 50,
    companies: ['Uber', 'Meta'],
    summary: 'Interactive HLD blueprint for Feature Store for Real-Time ML Inference with live QPS simulation, flow walkthrough, and trade-offs.',
    flowDescription: 'Clients/Producers -> Edge/Ingestion Router -> Stateful Processing & Cache -> Redis + Iceberg (with async DLQ/telemetry fallback).',
    conceptsUsed: ['Online KV + Offline Parquet Parity'],
    approachSteps: [
      'Clarify SLA (p99 latency, throughput, consistency, and replay requirements).',
      'Trace the write/ingest path and read/serving path separately.',
      'Add caching, partitioning, idempotency, and DLQ/backpressure controls.'
    ],
    tricks: [
      'Isolate hot keys and bound state TTL before scaling compute nodes.'
    ],
    drawbacks: [
      'Over-indexing or tight synchronous coupling degrades tail latency under bursts.'
    ],
    systemBlueprint: {
      dbOptions: [
        { id: 'primary', label: 'Redis + Iceberg', maxQps: 155, baseLatencyMs: 11, strength: 'Optimized for primary HLD workload', weakness: 'Needs partitioning/compaction at extreme spikes' },
        { id: 'alt', label: 'Sharded KV / Columnar', maxQps: 209, baseLatencyMs: 8, strength: 'Higher burst headroom', weakness: 'Eventual consistency & operational overhead' },
      ],
      toggles: [
        { id: 'cache', label: 'Edge / Hot Cache Layer', effect: 'Absorbs repeated reads & cuts p99', qpsMultiplier: 2.2, latencyDeltaMs: -6 },
        { id: 'dlq', label: 'Partitioning + DLQ Guard', effect: 'Prevents skew & poison-pill stalls', qpsMultiplier: 1.5, latencyDeltaMs: -2 },
      ],
      nodes: [
        { id: 'client', label: 'Clients', sublabel: 'Ingress', x: 70, y: 140, type: 'client' },
        { id: 'edge', label: 'Router / GW', sublabel: 'Auth & Key', x: 250, y: 140, type: 'edge' },
        { id: 'core', label: 'HLD Engine', sublabel: 'Stateful', x: 450, y: 140, type: 'compute' },
        { id: 'db', label: 'Redis + Iceberg', sublabel: 'Primary', x: 650, y: 140, type: 'db' },
      ],
      edges: [
        { from: 'client', to: 'edge', color: '#2563eb' },
        { from: 'edge', to: 'core', label: 'flow', color: '#059669' },
        { from: 'core', to: 'db', label: 'persist', color: '#7c3aed' },
      ],
    },
  },
  {
    id: 'hld-30-11',
    track: 'HLD',
    tier: 'Tier 3 · Flagship',
    difficulty: 'Hard',
    title: 'Ad Click Attribution & Billing Engine',
    topic: 'Deduplication, Windowing & Payout Ledger',
    estMinutes: 50,
    companies: ['Meta', 'Google'],
    summary: 'Interactive HLD blueprint for Ad Click Attribution & Billing Engine with live QPS simulation, flow walkthrough, and trade-offs.',
    flowDescription: 'Clients/Producers -> Edge/Ingestion Router -> Stateful Processing & Cache -> Flink + Spanner (with async DLQ/telemetry fallback).',
    conceptsUsed: ['Deduplication', 'Windowing', 'Payout Ledger'],
    approachSteps: [
      'Clarify SLA (p99 latency, throughput, consistency, and replay requirements).',
      'Trace the write/ingest path and read/serving path separately.',
      'Add caching, partitioning, idempotency, and DLQ/backpressure controls.'
    ],
    tricks: [
      'Isolate hot keys and bound state TTL before scaling compute nodes.'
    ],
    drawbacks: [
      'Over-indexing or tight synchronous coupling degrades tail latency under bursts.'
    ],
    systemBlueprint: {
      dbOptions: [
        { id: 'primary', label: 'Flink + Spanner', maxQps: 165, baseLatencyMs: 16, strength: 'Optimized for primary HLD workload', weakness: 'Needs partitioning/compaction at extreme spikes' },
        { id: 'alt', label: 'Sharded KV / Columnar', maxQps: 223, baseLatencyMs: 11, strength: 'Higher burst headroom', weakness: 'Eventual consistency & operational overhead' },
      ],
      toggles: [
        { id: 'cache', label: 'Edge / Hot Cache Layer', effect: 'Absorbs repeated reads & cuts p99', qpsMultiplier: 2.2, latencyDeltaMs: -6 },
        { id: 'dlq', label: 'Partitioning + DLQ Guard', effect: 'Prevents skew & poison-pill stalls', qpsMultiplier: 1.5, latencyDeltaMs: -2 },
      ],
      nodes: [
        { id: 'client', label: 'Clients', sublabel: 'Ingress', x: 70, y: 140, type: 'client' },
        { id: 'edge', label: 'Router / GW', sublabel: 'Auth & Key', x: 250, y: 140, type: 'edge' },
        { id: 'core', label: 'HLD Engine', sublabel: 'Stateful', x: 450, y: 140, type: 'compute' },
        { id: 'db', label: 'Flink + Spanner', sublabel: 'Primary', x: 650, y: 140, type: 'db' },
      ],
      edges: [
        { from: 'client', to: 'edge', color: '#2563eb' },
        { from: 'edge', to: 'core', label: 'flow', color: '#059669' },
        { from: 'core', to: 'db', label: 'persist', color: '#7c3aed' },
      ],
    },
  },
  {
    id: 'hld-30-12',
    track: 'HLD',
    tier: 'Tier 2 · Composed',
    difficulty: 'Medium',
    title: 'Multi-Tenant Webhook Delivery Service',
    topic: 'Retry Backoff, Signing & Dead Letter Queue',
    estMinutes: 35,
    companies: ['Stripe', 'GitHub'],
    summary: 'Interactive HLD blueprint for Multi-Tenant Webhook Delivery Service with live QPS simulation, flow walkthrough, and trade-offs.',
    flowDescription: 'Clients/Producers -> Edge/Ingestion Router -> Stateful Processing & Cache -> SQS/Kafka + Postgres (with async DLQ/telemetry fallback).',
    conceptsUsed: ['Retry Backoff', 'Signing', 'Dead Letter Queue'],
    approachSteps: [
      'Clarify SLA (p99 latency, throughput, consistency, and replay requirements).',
      'Trace the write/ingest path and read/serving path separately.',
      'Add caching, partitioning, idempotency, and DLQ/backpressure controls.'
    ],
    tricks: [
      'Isolate hot keys and bound state TTL before scaling compute nodes.'
    ],
    drawbacks: [
      'Over-indexing or tight synchronous coupling degrades tail latency under bursts.'
    ],
    systemBlueprint: {
      dbOptions: [
        { id: 'primary', label: 'SQS/Kafka + Postgres', maxQps: 120, baseLatencyMs: 28, strength: 'Optimized for primary HLD workload', weakness: 'Needs partitioning/compaction at extreme spikes' },
        { id: 'alt', label: 'Sharded KV / Columnar', maxQps: 162, baseLatencyMs: 20, strength: 'Higher burst headroom', weakness: 'Eventual consistency & operational overhead' },
      ],
      toggles: [
        { id: 'cache', label: 'Edge / Hot Cache Layer', effect: 'Absorbs repeated reads & cuts p99', qpsMultiplier: 2.2, latencyDeltaMs: -6 },
        { id: 'dlq', label: 'Partitioning + DLQ Guard', effect: 'Prevents skew & poison-pill stalls', qpsMultiplier: 1.5, latencyDeltaMs: -2 },
      ],
      nodes: [
        { id: 'client', label: 'Clients', sublabel: 'Ingress', x: 70, y: 140, type: 'client' },
        { id: 'edge', label: 'Router / GW', sublabel: 'Auth & Key', x: 250, y: 140, type: 'edge' },
        { id: 'core', label: 'HLD Engine', sublabel: 'Stateful', x: 450, y: 140, type: 'compute' },
        { id: 'db', label: 'SQS/Kafka + Post', sublabel: 'Primary', x: 650, y: 140, type: 'db' },
      ],
      edges: [
        { from: 'client', to: 'edge', color: '#2563eb' },
        { from: 'edge', to: 'core', label: 'flow', color: '#059669' },
        { from: 'core', to: 'db', label: 'persist', color: '#7c3aed' },
      ],
    },
  },
  {
    id: 'hld-30-13',
    track: 'HLD',
    tier: 'Tier 3 · Flagship',
    difficulty: 'Hard',
    title: 'Distributed Job Scheduler & Cron Engine',
    topic: 'Leader Election, Sharded Timers & Leases',
    estMinutes: 50,
    companies: ['Uber', 'Temporal'],
    summary: 'Interactive HLD blueprint for Distributed Job Scheduler & Cron Engine with live QPS simulation, flow walkthrough, and trade-offs.',
    flowDescription: 'Clients/Producers -> Edge/Ingestion Router -> Stateful Processing & Cache -> etcd + Postgres (with async DLQ/telemetry fallback).',
    conceptsUsed: ['Leader Election', 'Sharded Timers', 'Leases'],
    approachSteps: [
      'Clarify SLA (p99 latency, throughput, consistency, and replay requirements).',
      'Trace the write/ingest path and read/serving path separately.',
      'Add caching, partitioning, idempotency, and DLQ/backpressure controls.'
    ],
    tricks: [
      'Isolate hot keys and bound state TTL before scaling compute nodes.'
    ],
    drawbacks: [
      'Over-indexing or tight synchronous coupling degrades tail latency under bursts.'
    ],
    systemBlueprint: {
      dbOptions: [
        { id: 'primary', label: 'etcd + Postgres', maxQps: 105, baseLatencyMs: 20, strength: 'Optimized for primary HLD workload', weakness: 'Needs partitioning/compaction at extreme spikes' },
        { id: 'alt', label: 'Sharded KV / Columnar', maxQps: 142, baseLatencyMs: 14, strength: 'Higher burst headroom', weakness: 'Eventual consistency & operational overhead' },
      ],
      toggles: [
        { id: 'cache', label: 'Edge / Hot Cache Layer', effect: 'Absorbs repeated reads & cuts p99', qpsMultiplier: 2.2, latencyDeltaMs: -6 },
        { id: 'dlq', label: 'Partitioning + DLQ Guard', effect: 'Prevents skew & poison-pill stalls', qpsMultiplier: 1.5, latencyDeltaMs: -2 },
      ],
      nodes: [
        { id: 'client', label: 'Clients', sublabel: 'Ingress', x: 70, y: 140, type: 'client' },
        { id: 'edge', label: 'Router / GW', sublabel: 'Auth & Key', x: 250, y: 140, type: 'edge' },
        { id: 'core', label: 'HLD Engine', sublabel: 'Stateful', x: 450, y: 140, type: 'compute' },
        { id: 'db', label: 'etcd + Postgres', sublabel: 'Primary', x: 650, y: 140, type: 'db' },
      ],
      edges: [
        { from: 'client', to: 'edge', color: '#2563eb' },
        { from: 'edge', to: 'core', label: 'flow', color: '#059669' },
        { from: 'core', to: 'db', label: 'persist', color: '#7c3aed' },
      ],
    },
  },
  {
    id: 'hld-30-14',
    track: 'HLD',
    tier: 'Tier 2 · Composed',
    difficulty: 'Medium',
    title: 'E-Commerce Cart, Pricing & Coupon Service',
    topic: 'Read-Through Cache & Optimistic Checkout',
    estMinutes: 35,
    companies: ['Amazon', 'Flipkart'],
    summary: 'Interactive HLD blueprint for E-Commerce Cart, Pricing & Coupon Service with live QPS simulation, flow walkthrough, and trade-offs.',
    flowDescription: 'Clients/Producers -> Edge/Ingestion Router -> Stateful Processing & Cache -> DynamoDB + Redis (with async DLQ/telemetry fallback).',
    conceptsUsed: ['Read-Through Cache', 'Optimistic Checkout'],
    approachSteps: [
      'Clarify SLA (p99 latency, throughput, consistency, and replay requirements).',
      'Trace the write/ingest path and read/serving path separately.',
      'Add caching, partitioning, idempotency, and DLQ/backpressure controls.'
    ],
    tricks: [
      'Isolate hot keys and bound state TTL before scaling compute nodes.'
    ],
    drawbacks: [
      'Over-indexing or tight synchronous coupling degrades tail latency under bursts.'
    ],
    systemBlueprint: {
      dbOptions: [
        { id: 'primary', label: 'DynamoDB + Redis', maxQps: 145, baseLatencyMs: 15, strength: 'Optimized for primary HLD workload', weakness: 'Needs partitioning/compaction at extreme spikes' },
        { id: 'alt', label: 'Sharded KV / Columnar', maxQps: 196, baseLatencyMs: 11, strength: 'Higher burst headroom', weakness: 'Eventual consistency & operational overhead' },
      ],
      toggles: [
        { id: 'cache', label: 'Edge / Hot Cache Layer', effect: 'Absorbs repeated reads & cuts p99', qpsMultiplier: 2.2, latencyDeltaMs: -6 },
        { id: 'dlq', label: 'Partitioning + DLQ Guard', effect: 'Prevents skew & poison-pill stalls', qpsMultiplier: 1.5, latencyDeltaMs: -2 },
      ],
      nodes: [
        { id: 'client', label: 'Clients', sublabel: 'Ingress', x: 70, y: 140, type: 'client' },
        { id: 'edge', label: 'Router / GW', sublabel: 'Auth & Key', x: 250, y: 140, type: 'edge' },
        { id: 'core', label: 'HLD Engine', sublabel: 'Stateful', x: 450, y: 140, type: 'compute' },
        { id: 'db', label: 'DynamoDB + Redis', sublabel: 'Primary', x: 650, y: 140, type: 'db' },
      ],
      edges: [
        { from: 'client', to: 'edge', color: '#2563eb' },
        { from: 'edge', to: 'core', label: 'flow', color: '#059669' },
        { from: 'core', to: 'db', label: 'persist', color: '#7c3aed' },
      ],
    },
  },
  {
    id: 'hld-30-15',
    track: 'HLD',
    tier: 'Tier 3 · Flagship',
    difficulty: 'Hard',
    title: 'Fraud & Risk Scoring Decision Engine',
    topic: 'Low-Latency Rules, Velocity Counters & ML',
    estMinutes: 50,
    companies: ['Stripe', 'PayPal'],
    summary: 'Interactive HLD blueprint for Fraud & Risk Scoring Decision Engine with live QPS simulation, flow walkthrough, and trade-offs.',
    flowDescription: 'Clients/Producers -> Edge/Ingestion Router -> Stateful Processing & Cache -> Aerospike + Kafka (with async DLQ/telemetry fallback).',
    conceptsUsed: ['Low-Latency Rules', 'Velocity Counters', 'ML'],
    approachSteps: [
      'Clarify SLA (p99 latency, throughput, consistency, and replay requirements).',
      'Trace the write/ingest path and read/serving path separately.',
      'Add caching, partitioning, idempotency, and DLQ/backpressure controls.'
    ],
    tricks: [
      'Isolate hot keys and bound state TTL before scaling compute nodes.'
    ],
    drawbacks: [
      'Over-indexing or tight synchronous coupling degrades tail latency under bursts.'
    ],
    systemBlueprint: {
      dbOptions: [
        { id: 'primary', label: 'Aerospike + Kafka', maxQps: 150, baseLatencyMs: 10, strength: 'Optimized for primary HLD workload', weakness: 'Needs partitioning/compaction at extreme spikes' },
        { id: 'alt', label: 'Sharded KV / Columnar', maxQps: 203, baseLatencyMs: 7, strength: 'Higher burst headroom', weakness: 'Eventual consistency & operational overhead' },
      ],
      toggles: [
        { id: 'cache', label: 'Edge / Hot Cache Layer', effect: 'Absorbs repeated reads & cuts p99', qpsMultiplier: 2.2, latencyDeltaMs: -6 },
        { id: 'dlq', label: 'Partitioning + DLQ Guard', effect: 'Prevents skew & poison-pill stalls', qpsMultiplier: 1.5, latencyDeltaMs: -2 },
      ],
      nodes: [
        { id: 'client', label: 'Clients', sublabel: 'Ingress', x: 70, y: 140, type: 'client' },
        { id: 'edge', label: 'Router / GW', sublabel: 'Auth & Key', x: 250, y: 140, type: 'edge' },
        { id: 'core', label: 'HLD Engine', sublabel: 'Stateful', x: 450, y: 140, type: 'compute' },
        { id: 'db', label: 'Aerospike + Kafk', sublabel: 'Primary', x: 650, y: 140, type: 'db' },
      ],
      edges: [
        { from: 'client', to: 'edge', color: '#2563eb' },
        { from: 'edge', to: 'core', label: 'flow', color: '#059669' },
        { from: 'core', to: 'db', label: 'persist', color: '#7c3aed' },
      ],
    },
  },
  {
    id: 'hld-30-16',
    track: 'HLD',
    tier: 'Tier 3 · Flagship',
    difficulty: 'Hard',
    title: 'Distributed Lock & Consensus Service (ZooKeeper/etcd)',
    topic: 'Raft Quorums, Fencing Tokens & Watches',
    estMinutes: 50,
    companies: ['Google', 'Confluent'],
    summary: 'Interactive HLD blueprint for Distributed Lock & Consensus Service (ZooKeeper/etcd) with live QPS simulation, flow walkthrough, and trade-offs.',
    flowDescription: 'Clients/Producers -> Edge/Ingestion Router -> Stateful Processing & Cache -> Raft State Store (with async DLQ/telemetry fallback).',
    conceptsUsed: ['Raft Quorums', 'Fencing Tokens', 'Watches'],
    approachSteps: [
      'Clarify SLA (p99 latency, throughput, consistency, and replay requirements).',
      'Trace the write/ingest path and read/serving path separately.',
      'Add caching, partitioning, idempotency, and DLQ/backpressure controls.'
    ],
    tricks: [
      'Isolate hot keys and bound state TTL before scaling compute nodes.'
    ],
    drawbacks: [
      'Over-indexing or tight synchronous coupling degrades tail latency under bursts.'
    ],
    systemBlueprint: {
      dbOptions: [
        { id: 'primary', label: 'Raft State Store', maxQps: 95, baseLatencyMs: 13, strength: 'Optimized for primary HLD workload', weakness: 'Needs partitioning/compaction at extreme spikes' },
        { id: 'alt', label: 'Sharded KV / Columnar', maxQps: 128, baseLatencyMs: 9, strength: 'Higher burst headroom', weakness: 'Eventual consistency & operational overhead' },
      ],
      toggles: [
        { id: 'cache', label: 'Edge / Hot Cache Layer', effect: 'Absorbs repeated reads & cuts p99', qpsMultiplier: 2.2, latencyDeltaMs: -6 },
        { id: 'dlq', label: 'Partitioning + DLQ Guard', effect: 'Prevents skew & poison-pill stalls', qpsMultiplier: 1.5, latencyDeltaMs: -2 },
      ],
      nodes: [
        { id: 'client', label: 'Clients', sublabel: 'Ingress', x: 70, y: 140, type: 'client' },
        { id: 'edge', label: 'Router / GW', sublabel: 'Auth & Key', x: 250, y: 140, type: 'edge' },
        { id: 'core', label: 'HLD Engine', sublabel: 'Stateful', x: 450, y: 140, type: 'compute' },
        { id: 'db', label: 'Raft State Store', sublabel: 'Primary', x: 650, y: 140, type: 'db' },
      ],
      edges: [
        { from: 'client', to: 'edge', color: '#2563eb' },
        { from: 'edge', to: 'core', label: 'flow', color: '#059669' },
        { from: 'core', to: 'db', label: 'persist', color: '#7c3aed' },
      ],
    },
  },
  {
    id: 'hld-30-17',
    track: 'HLD',
    tier: 'Tier 2 · Composed',
    difficulty: 'Medium',
    title: 'API Marketplace & Quota Billing Gateway',
    topic: 'Auth Caching, Metering & Rate Limits',
    estMinutes: 35,
    companies: ['Stripe', 'AWS'],
    summary: 'Interactive HLD blueprint for API Marketplace & Quota Billing Gateway with live QPS simulation, flow walkthrough, and trade-offs.',
    flowDescription: 'Clients/Producers -> Edge/Ingestion Router -> Stateful Processing & Cache -> Envoy + Redis (with async DLQ/telemetry fallback).',
    conceptsUsed: ['Auth Caching', 'Metering', 'Rate Limits'],
    approachSteps: [
      'Clarify SLA (p99 latency, throughput, consistency, and replay requirements).',
      'Trace the write/ingest path and read/serving path separately.',
      'Add caching, partitioning, idempotency, and DLQ/backpressure controls.'
    ],
    tricks: [
      'Isolate hot keys and bound state TTL before scaling compute nodes.'
    ],
    drawbacks: [
      'Over-indexing or tight synchronous coupling degrades tail latency under bursts.'
    ],
    systemBlueprint: {
      dbOptions: [
        { id: 'primary', label: 'Envoy + Redis', maxQps: 160, baseLatencyMs: 8, strength: 'Optimized for primary HLD workload', weakness: 'Needs partitioning/compaction at extreme spikes' },
        { id: 'alt', label: 'Sharded KV / Columnar', maxQps: 216, baseLatencyMs: 6, strength: 'Higher burst headroom', weakness: 'Eventual consistency & operational overhead' },
      ],
      toggles: [
        { id: 'cache', label: 'Edge / Hot Cache Layer', effect: 'Absorbs repeated reads & cuts p99', qpsMultiplier: 2.2, latencyDeltaMs: -6 },
        { id: 'dlq', label: 'Partitioning + DLQ Guard', effect: 'Prevents skew & poison-pill stalls', qpsMultiplier: 1.5, latencyDeltaMs: -2 },
      ],
      nodes: [
        { id: 'client', label: 'Clients', sublabel: 'Ingress', x: 70, y: 140, type: 'client' },
        { id: 'edge', label: 'Router / GW', sublabel: 'Auth & Key', x: 250, y: 140, type: 'edge' },
        { id: 'core', label: 'HLD Engine', sublabel: 'Stateful', x: 450, y: 140, type: 'compute' },
        { id: 'db', label: 'Envoy + Redis', sublabel: 'Primary', x: 650, y: 140, type: 'db' },
      ],
      edges: [
        { from: 'client', to: 'edge', color: '#2563eb' },
        { from: 'edge', to: 'core', label: 'flow', color: '#059669' },
        { from: 'core', to: 'db', label: 'persist', color: '#7c3aed' },
      ],
    },
  },
  {
    id: 'hld-30-18',
    track: 'HLD',
    tier: 'Tier 3 · Flagship',
    difficulty: 'Hard',
    title: 'Global DNS & Anycast Traffic Steering',
    topic: 'Geo Routing, Health Checks & TTL Caching',
    estMinutes: 50,
    companies: ['Cloudflare', 'AWS'],
    summary: 'Interactive HLD blueprint for Global DNS & Anycast Traffic Steering with live QPS simulation, flow walkthrough, and trade-offs.',
    flowDescription: 'Clients/Producers -> Edge/Ingestion Router -> Stateful Processing & Cache -> Anycast Edge KV (with async DLQ/telemetry fallback).',
    conceptsUsed: ['Geo Routing', 'Health Checks', 'TTL Caching'],
    approachSteps: [
      'Clarify SLA (p99 latency, throughput, consistency, and replay requirements).',
      'Trace the write/ingest path and read/serving path separately.',
      'Add caching, partitioning, idempotency, and DLQ/backpressure controls.'
    ],
    tricks: [
      'Isolate hot keys and bound state TTL before scaling compute nodes.'
    ],
    drawbacks: [
      'Over-indexing or tight synchronous coupling degrades tail latency under bursts.'
    ],
    systemBlueprint: {
      dbOptions: [
        { id: 'primary', label: 'Anycast Edge KV', maxQps: 200, baseLatencyMs: 6, strength: 'Optimized for primary HLD workload', weakness: 'Needs partitioning/compaction at extreme spikes' },
        { id: 'alt', label: 'Sharded KV / Columnar', maxQps: 270, baseLatencyMs: 5, strength: 'Higher burst headroom', weakness: 'Eventual consistency & operational overhead' },
      ],
      toggles: [
        { id: 'cache', label: 'Edge / Hot Cache Layer', effect: 'Absorbs repeated reads & cuts p99', qpsMultiplier: 2.2, latencyDeltaMs: -6 },
        { id: 'dlq', label: 'Partitioning + DLQ Guard', effect: 'Prevents skew & poison-pill stalls', qpsMultiplier: 1.5, latencyDeltaMs: -2 },
      ],
      nodes: [
        { id: 'client', label: 'Clients', sublabel: 'Ingress', x: 70, y: 140, type: 'client' },
        { id: 'edge', label: 'Router / GW', sublabel: 'Auth & Key', x: 250, y: 140, type: 'edge' },
        { id: 'core', label: 'HLD Engine', sublabel: 'Stateful', x: 450, y: 140, type: 'compute' },
        { id: 'db', label: 'Anycast Edge KV', sublabel: 'Primary', x: 650, y: 140, type: 'db' },
      ],
      edges: [
        { from: 'client', to: 'edge', color: '#2563eb' },
        { from: 'edge', to: 'core', label: 'flow', color: '#059669' },
        { from: 'core', to: 'db', label: 'persist', color: '#7c3aed' },
      ],
    },
  },
  {
    id: 'hld-30-19',
    track: 'HLD',
    tier: 'Tier 2 · Composed',
    difficulty: 'Medium',
    title: 'Social Graph & Friend Recommendation Service',
    topic: 'Adjacency Shards, Graph Walk & Batch Rank',
    estMinutes: 35,
    companies: ['LinkedIn', 'Meta'],
    summary: 'Interactive HLD blueprint for Social Graph & Friend Recommendation Service with live QPS simulation, flow walkthrough, and trade-offs.',
    flowDescription: 'Clients/Producers -> Edge/Ingestion Router -> Stateful Processing & Cache -> Taos/KV + Graph (with async DLQ/telemetry fallback).',
    conceptsUsed: ['Adjacency Shards', 'Graph Walk', 'Batch Rank'],
    approachSteps: [
      'Clarify SLA (p99 latency, throughput, consistency, and replay requirements).',
      'Trace the write/ingest path and read/serving path separately.',
      'Add caching, partitioning, idempotency, and DLQ/backpressure controls.'
    ],
    tricks: [
      'Isolate hot keys and bound state TTL before scaling compute nodes.'
    ],
    drawbacks: [
      'Over-indexing or tight synchronous coupling degrades tail latency under bursts.'
    ],
    systemBlueprint: {
      dbOptions: [
        { id: 'primary', label: 'Taos/KV + Graph', maxQps: 125, baseLatencyMs: 21, strength: 'Optimized for primary HLD workload', weakness: 'Needs partitioning/compaction at extreme spikes' },
        { id: 'alt', label: 'Sharded KV / Columnar', maxQps: 169, baseLatencyMs: 15, strength: 'Higher burst headroom', weakness: 'Eventual consistency & operational overhead' },
      ],
      toggles: [
        { id: 'cache', label: 'Edge / Hot Cache Layer', effect: 'Absorbs repeated reads & cuts p99', qpsMultiplier: 2.2, latencyDeltaMs: -6 },
        { id: 'dlq', label: 'Partitioning + DLQ Guard', effect: 'Prevents skew & poison-pill stalls', qpsMultiplier: 1.5, latencyDeltaMs: -2 },
      ],
      nodes: [
        { id: 'client', label: 'Clients', sublabel: 'Ingress', x: 70, y: 140, type: 'client' },
        { id: 'edge', label: 'Router / GW', sublabel: 'Auth & Key', x: 250, y: 140, type: 'edge' },
        { id: 'core', label: 'HLD Engine', sublabel: 'Stateful', x: 450, y: 140, type: 'compute' },
        { id: 'db', label: 'Taos/KV + Graph', sublabel: 'Primary', x: 650, y: 140, type: 'db' },
      ],
      edges: [
        { from: 'client', to: 'edge', color: '#2563eb' },
        { from: 'edge', to: 'core', label: 'flow', color: '#059669' },
        { from: 'core', to: 'db', label: 'persist', color: '#7c3aed' },
      ],
    },
  },
  {
    id: 'hld-30-20',
    track: 'HLD',
    tier: 'Tier 3 · Flagship',
    difficulty: 'Hard',
    title: 'Hotel & Flight Search Availability Engine',
    topic: 'Inventory Locks, Cache Warming & Ranking',
    estMinutes: 50,
    companies: ['Booking', 'Airbnb'],
    summary: 'Interactive HLD blueprint for Hotel & Flight Search Availability Engine with live QPS simulation, flow walkthrough, and trade-offs.',
    flowDescription: 'Clients/Producers -> Edge/Ingestion Router -> Stateful Processing & Cache -> Redis + Sharded SQL (with async DLQ/telemetry fallback).',
    conceptsUsed: ['Inventory Locks', 'Cache Warming', 'Ranking'],
    approachSteps: [
      'Clarify SLA (p99 latency, throughput, consistency, and replay requirements).',
      'Trace the write/ingest path and read/serving path separately.',
      'Add caching, partitioning, idempotency, and DLQ/backpressure controls.'
    ],
    tricks: [
      'Isolate hot keys and bound state TTL before scaling compute nodes.'
    ],
    drawbacks: [
      'Over-indexing or tight synchronous coupling degrades tail latency under bursts.'
    ],
    systemBlueprint: {
      dbOptions: [
        { id: 'primary', label: 'Redis + Sharded SQL', maxQps: 130, baseLatencyMs: 19, strength: 'Optimized for primary HLD workload', weakness: 'Needs partitioning/compaction at extreme spikes' },
        { id: 'alt', label: 'Sharded KV / Columnar', maxQps: 176, baseLatencyMs: 13, strength: 'Higher burst headroom', weakness: 'Eventual consistency & operational overhead' },
      ],
      toggles: [
        { id: 'cache', label: 'Edge / Hot Cache Layer', effect: 'Absorbs repeated reads & cuts p99', qpsMultiplier: 2.2, latencyDeltaMs: -6 },
        { id: 'dlq', label: 'Partitioning + DLQ Guard', effect: 'Prevents skew & poison-pill stalls', qpsMultiplier: 1.5, latencyDeltaMs: -2 },
      ],
      nodes: [
        { id: 'client', label: 'Clients', sublabel: 'Ingress', x: 70, y: 140, type: 'client' },
        { id: 'edge', label: 'Router / GW', sublabel: 'Auth & Key', x: 250, y: 140, type: 'edge' },
        { id: 'core', label: 'HLD Engine', sublabel: 'Stateful', x: 450, y: 140, type: 'compute' },
        { id: 'db', label: 'Redis + Sharded ', sublabel: 'Primary', x: 650, y: 140, type: 'db' },
      ],
      edges: [
        { from: 'client', to: 'edge', color: '#2563eb' },
        { from: 'edge', to: 'core', label: 'flow', color: '#059669' },
        { from: 'core', to: 'db', label: 'persist', color: '#7c3aed' },
      ],
    },
  },
  {
    id: 'hld-30-21',
    track: 'HLD',
    tier: 'Tier 3 · Flagship',
    difficulty: 'Hard',
    title: 'Code Execution Sandbox & CI Runner Queue',
    topic: 'Isolated Containers, Ephemeral Artifacts',
    estMinutes: 50,
    companies: ['GitHub', 'LeetCode'],
    summary: 'Interactive HLD blueprint for Code Execution Sandbox & CI Runner Queue with live QPS simulation, flow walkthrough, and trade-offs.',
    flowDescription: 'Clients/Producers -> Edge/Ingestion Router -> Stateful Processing & Cache -> Nomad/K8s + S3 (with async DLQ/telemetry fallback).',
    conceptsUsed: ['Isolated Containers', 'Ephemeral Artifacts'],
    approachSteps: [
      'Clarify SLA (p99 latency, throughput, consistency, and replay requirements).',
      'Trace the write/ingest path and read/serving path separately.',
      'Add caching, partitioning, idempotency, and DLQ/backpressure controls.'
    ],
    tricks: [
      'Isolate hot keys and bound state TTL before scaling compute nodes.'
    ],
    drawbacks: [
      'Over-indexing or tight synchronous coupling degrades tail latency under bursts.'
    ],
    systemBlueprint: {
      dbOptions: [
        { id: 'primary', label: 'Nomad/K8s + S3', maxQps: 85, baseLatencyMs: 45, strength: 'Optimized for primary HLD workload', weakness: 'Needs partitioning/compaction at extreme spikes' },
        { id: 'alt', label: 'Sharded KV / Columnar', maxQps: 115, baseLatencyMs: 31, strength: 'Higher burst headroom', weakness: 'Eventual consistency & operational overhead' },
      ],
      toggles: [
        { id: 'cache', label: 'Edge / Hot Cache Layer', effect: 'Absorbs repeated reads & cuts p99', qpsMultiplier: 2.2, latencyDeltaMs: -6 },
        { id: 'dlq', label: 'Partitioning + DLQ Guard', effect: 'Prevents skew & poison-pill stalls', qpsMultiplier: 1.5, latencyDeltaMs: -2 },
      ],
      nodes: [
        { id: 'client', label: 'Clients', sublabel: 'Ingress', x: 70, y: 140, type: 'client' },
        { id: 'edge', label: 'Router / GW', sublabel: 'Auth & Key', x: 250, y: 140, type: 'edge' },
        { id: 'core', label: 'HLD Engine', sublabel: 'Stateful', x: 450, y: 140, type: 'compute' },
        { id: 'db', label: 'Nomad/K8s + S3', sublabel: 'Primary', x: 650, y: 140, type: 'db' },
      ],
      edges: [
        { from: 'client', to: 'edge', color: '#2563eb' },
        { from: 'edge', to: 'core', label: 'flow', color: '#059669' },
        { from: 'core', to: 'db', label: 'persist', color: '#7c3aed' },
      ],
    },
  },
  {
    id: 'hld-30-22',
    track: 'HLD',
    tier: 'Tier 2 · Composed',
    difficulty: 'Medium',
    title: 'News & Trend Ranking Pipeline',
    topic: 'Decay Functions, Sliding Windows & Cache',
    estMinutes: 35,
    companies: ['Reddit', 'X'],
    summary: 'Interactive HLD blueprint for News & Trend Ranking Pipeline with live QPS simulation, flow walkthrough, and trade-offs.',
    flowDescription: 'Clients/Producers -> Edge/Ingestion Router -> Stateful Processing & Cache -> Kafka + Redis (with async DLQ/telemetry fallback).',
    conceptsUsed: ['Decay Functions', 'Sliding Windows', 'Cache'],
    approachSteps: [
      'Clarify SLA (p99 latency, throughput, consistency, and replay requirements).',
      'Trace the write/ingest path and read/serving path separately.',
      'Add caching, partitioning, idempotency, and DLQ/backpressure controls.'
    ],
    tricks: [
      'Isolate hot keys and bound state TTL before scaling compute nodes.'
    ],
    drawbacks: [
      'Over-indexing or tight synchronous coupling degrades tail latency under bursts.'
    ],
    systemBlueprint: {
      dbOptions: [
        { id: 'primary', label: 'Kafka + Redis', maxQps: 140, baseLatencyMs: 14, strength: 'Optimized for primary HLD workload', weakness: 'Needs partitioning/compaction at extreme spikes' },
        { id: 'alt', label: 'Sharded KV / Columnar', maxQps: 189, baseLatencyMs: 10, strength: 'Higher burst headroom', weakness: 'Eventual consistency & operational overhead' },
      ],
      toggles: [
        { id: 'cache', label: 'Edge / Hot Cache Layer', effect: 'Absorbs repeated reads & cuts p99', qpsMultiplier: 2.2, latencyDeltaMs: -6 },
        { id: 'dlq', label: 'Partitioning + DLQ Guard', effect: 'Prevents skew & poison-pill stalls', qpsMultiplier: 1.5, latencyDeltaMs: -2 },
      ],
      nodes: [
        { id: 'client', label: 'Clients', sublabel: 'Ingress', x: 70, y: 140, type: 'client' },
        { id: 'edge', label: 'Router / GW', sublabel: 'Auth & Key', x: 250, y: 140, type: 'edge' },
        { id: 'core', label: 'HLD Engine', sublabel: 'Stateful', x: 450, y: 140, type: 'compute' },
        { id: 'db', label: 'Kafka + Redis', sublabel: 'Primary', x: 650, y: 140, type: 'db' },
      ],
      edges: [
        { from: 'client', to: 'edge', color: '#2563eb' },
        { from: 'edge', to: 'core', label: 'flow', color: '#059669' },
        { from: 'core', to: 'db', label: 'persist', color: '#7c3aed' },
      ],
    },
  },
  {
    id: 'hld-30-23',
    track: 'HLD',
    tier: 'Tier 3 · Flagship',
    difficulty: 'Hard',
    title: 'Digital Wallet & P2P Transfer System',
    topic: 'Double-Entry Ledger, Holds & Settlement',
    estMinutes: 50,
    companies: ['NPCI', 'Stripe'],
    summary: 'Interactive HLD blueprint for Digital Wallet & P2P Transfer System with live QPS simulation, flow walkthrough, and trade-offs.',
    flowDescription: 'Clients/Producers -> Edge/Ingestion Router -> Stateful Processing & Cache -> Serializable SQL (with async DLQ/telemetry fallback).',
    conceptsUsed: ['Double-Entry Ledger', 'Holds', 'Settlement'],
    approachSteps: [
      'Clarify SLA (p99 latency, throughput, consistency, and replay requirements).',
      'Trace the write/ingest path and read/serving path separately.',
      'Add caching, partitioning, idempotency, and DLQ/backpressure controls.'
    ],
    tricks: [
      'Isolate hot keys and bound state TTL before scaling compute nodes.'
    ],
    drawbacks: [
      'Over-indexing or tight synchronous coupling degrades tail latency under bursts.'
    ],
    systemBlueprint: {
      dbOptions: [
        { id: 'primary', label: 'Serializable SQL', maxQps: 100, baseLatencyMs: 22, strength: 'Optimized for primary HLD workload', weakness: 'Needs partitioning/compaction at extreme spikes' },
        { id: 'alt', label: 'Sharded KV / Columnar', maxQps: 135, baseLatencyMs: 15, strength: 'Higher burst headroom', weakness: 'Eventual consistency & operational overhead' },
      ],
      toggles: [
        { id: 'cache', label: 'Edge / Hot Cache Layer', effect: 'Absorbs repeated reads & cuts p99', qpsMultiplier: 2.2, latencyDeltaMs: -6 },
        { id: 'dlq', label: 'Partitioning + DLQ Guard', effect: 'Prevents skew & poison-pill stalls', qpsMultiplier: 1.5, latencyDeltaMs: -2 },
      ],
      nodes: [
        { id: 'client', label: 'Clients', sublabel: 'Ingress', x: 70, y: 140, type: 'client' },
        { id: 'edge', label: 'Router / GW', sublabel: 'Auth & Key', x: 250, y: 140, type: 'edge' },
        { id: 'core', label: 'HLD Engine', sublabel: 'Stateful', x: 450, y: 140, type: 'compute' },
        { id: 'db', label: 'Serializable SQL', sublabel: 'Primary', x: 650, y: 140, type: 'db' },
      ],
      edges: [
        { from: 'client', to: 'edge', color: '#2563eb' },
        { from: 'edge', to: 'core', label: 'flow', color: '#059669' },
        { from: 'core', to: 'db', label: 'persist', color: '#7c3aed' },
      ],
    },
  },
  {
    id: 'hld-30-24',
    track: 'HLD',
    tier: 'Tier 2 · Composed',
    difficulty: 'Medium',
    title: 'Media Upload & Async Transcoding Pipeline',
    topic: 'Presigned URLs, DAG Workers & Webhooks',
    estMinutes: 35,
    companies: ['YouTube', 'Meta'],
    summary: 'Interactive HLD blueprint for Media Upload & Async Transcoding Pipeline with live QPS simulation, flow walkthrough, and trade-offs.',
    flowDescription: 'Clients/Producers -> Edge/Ingestion Router -> Stateful Processing & Cache -> S3 + Kafka Workers (with async DLQ/telemetry fallback).',
    conceptsUsed: ['Presigned URLs', 'DAG Workers', 'Webhooks'],
    approachSteps: [
      'Clarify SLA (p99 latency, throughput, consistency, and replay requirements).',
      'Trace the write/ingest path and read/serving path separately.',
      'Add caching, partitioning, idempotency, and DLQ/backpressure controls.'
    ],
    tricks: [
      'Isolate hot keys and bound state TTL before scaling compute nodes.'
    ],
    drawbacks: [
      'Over-indexing or tight synchronous coupling degrades tail latency under bursts.'
    ],
    systemBlueprint: {
      dbOptions: [
        { id: 'primary', label: 'S3 + Kafka Workers', maxQps: 115, baseLatencyMs: 30, strength: 'Optimized for primary HLD workload', weakness: 'Needs partitioning/compaction at extreme spikes' },
        { id: 'alt', label: 'Sharded KV / Columnar', maxQps: 155, baseLatencyMs: 21, strength: 'Higher burst headroom', weakness: 'Eventual consistency & operational overhead' },
      ],
      toggles: [
        { id: 'cache', label: 'Edge / Hot Cache Layer', effect: 'Absorbs repeated reads & cuts p99', qpsMultiplier: 2.2, latencyDeltaMs: -6 },
        { id: 'dlq', label: 'Partitioning + DLQ Guard', effect: 'Prevents skew & poison-pill stalls', qpsMultiplier: 1.5, latencyDeltaMs: -2 },
      ],
      nodes: [
        { id: 'client', label: 'Clients', sublabel: 'Ingress', x: 70, y: 140, type: 'client' },
        { id: 'edge', label: 'Router / GW', sublabel: 'Auth & Key', x: 250, y: 140, type: 'edge' },
        { id: 'core', label: 'HLD Engine', sublabel: 'Stateful', x: 450, y: 140, type: 'compute' },
        { id: 'db', label: 'S3 + Kafka Worke', sublabel: 'Primary', x: 650, y: 140, type: 'db' },
      ],
      edges: [
        { from: 'client', to: 'edge', color: '#2563eb' },
        { from: 'edge', to: 'core', label: 'flow', color: '#059669' },
        { from: 'core', to: 'db', label: 'persist', color: '#7c3aed' },
      ],
    },
  },
  {
    id: 'hld-30-25',
    track: 'HLD',
    tier: 'Tier 2 · Composed',
    difficulty: 'Medium',
    title: 'A/B Experimentation & Assignment Service',
    topic: 'Deterministic Bucketing & Exposure Logs',
    estMinutes: 35,
    companies: ['Meta', 'Netflix'],
    summary: 'Interactive HLD blueprint for A/B Experimentation & Assignment Service with live QPS simulation, flow walkthrough, and trade-offs.',
    flowDescription: 'Clients/Producers -> Edge/Ingestion Router -> Stateful Processing & Cache -> Edge Config + Kafka (with async DLQ/telemetry fallback).',
    conceptsUsed: ['Deterministic Bucketing', 'Exposure Logs'],
    approachSteps: [
      'Clarify SLA (p99 latency, throughput, consistency, and replay requirements).',
      'Trace the write/ingest path and read/serving path separately.',
      'Add caching, partitioning, idempotency, and DLQ/backpressure controls.'
    ],
    tricks: [
      'Isolate hot keys and bound state TTL before scaling compute nodes.'
    ],
    drawbacks: [
      'Over-indexing or tight synchronous coupling degrades tail latency under bursts.'
    ],
    systemBlueprint: {
      dbOptions: [
        { id: 'primary', label: 'Edge Config + Kafka', maxQps: 175, baseLatencyMs: 7, strength: 'Optimized for primary HLD workload', weakness: 'Needs partitioning/compaction at extreme spikes' },
        { id: 'alt', label: 'Sharded KV / Columnar', maxQps: 236, baseLatencyMs: 5, strength: 'Higher burst headroom', weakness: 'Eventual consistency & operational overhead' },
      ],
      toggles: [
        { id: 'cache', label: 'Edge / Hot Cache Layer', effect: 'Absorbs repeated reads & cuts p99', qpsMultiplier: 2.2, latencyDeltaMs: -6 },
        { id: 'dlq', label: 'Partitioning + DLQ Guard', effect: 'Prevents skew & poison-pill stalls', qpsMultiplier: 1.5, latencyDeltaMs: -2 },
      ],
      nodes: [
        { id: 'client', label: 'Clients', sublabel: 'Ingress', x: 70, y: 140, type: 'client' },
        { id: 'edge', label: 'Router / GW', sublabel: 'Auth & Key', x: 250, y: 140, type: 'edge' },
        { id: 'core', label: 'HLD Engine', sublabel: 'Stateful', x: 450, y: 140, type: 'compute' },
        { id: 'db', label: 'Edge Config + Ka', sublabel: 'Primary', x: 650, y: 140, type: 'db' },
      ],
      edges: [
        { from: 'client', to: 'edge', color: '#2563eb' },
        { from: 'edge', to: 'core', label: 'flow', color: '#059669' },
        { from: 'core', to: 'db', label: 'persist', color: '#7c3aed' },
      ],
    },
  },
  {
    id: 'hld-30-26',
    track: 'HLD',
    tier: 'Tier 3 · Flagship',
    difficulty: 'Hard',
    title: 'Inventory Warehouse Sync Across Regions',
    topic: 'Eventual Reconciliation & Conflict Rules',
    estMinutes: 50,
    companies: ['Amazon', 'Shopify'],
    summary: 'Interactive HLD blueprint for Inventory Warehouse Sync Across Regions with live QPS simulation, flow walkthrough, and trade-offs.',
    flowDescription: 'Clients/Producers -> Edge/Ingestion Router -> Stateful Processing & Cache -> Kafka + Sharded DB (with async DLQ/telemetry fallback).',
    conceptsUsed: ['Eventual Reconciliation', 'Conflict Rules'],
    approachSteps: [
      'Clarify SLA (p99 latency, throughput, consistency, and replay requirements).',
      'Trace the write/ingest path and read/serving path separately.',
      'Add caching, partitioning, idempotency, and DLQ/backpressure controls.'
    ],
    tricks: [
      'Isolate hot keys and bound state TTL before scaling compute nodes.'
    ],
    drawbacks: [
      'Over-indexing or tight synchronous coupling degrades tail latency under bursts.'
    ],
    systemBlueprint: {
      dbOptions: [
        { id: 'primary', label: 'Kafka + Sharded DB', maxQps: 120, baseLatencyMs: 23, strength: 'Optimized for primary HLD workload', weakness: 'Needs partitioning/compaction at extreme spikes' },
        { id: 'alt', label: 'Sharded KV / Columnar', maxQps: 162, baseLatencyMs: 16, strength: 'Higher burst headroom', weakness: 'Eventual consistency & operational overhead' },
      ],
      toggles: [
        { id: 'cache', label: 'Edge / Hot Cache Layer', effect: 'Absorbs repeated reads & cuts p99', qpsMultiplier: 2.2, latencyDeltaMs: -6 },
        { id: 'dlq', label: 'Partitioning + DLQ Guard', effect: 'Prevents skew & poison-pill stalls', qpsMultiplier: 1.5, latencyDeltaMs: -2 },
      ],
      nodes: [
        { id: 'client', label: 'Clients', sublabel: 'Ingress', x: 70, y: 140, type: 'client' },
        { id: 'edge', label: 'Router / GW', sublabel: 'Auth & Key', x: 250, y: 140, type: 'edge' },
        { id: 'core', label: 'HLD Engine', sublabel: 'Stateful', x: 450, y: 140, type: 'compute' },
        { id: 'db', label: 'Kafka + Sharded ', sublabel: 'Primary', x: 650, y: 140, type: 'db' },
      ],
      edges: [
        { from: 'client', to: 'edge', color: '#2563eb' },
        { from: 'edge', to: 'core', label: 'flow', color: '#059669' },
        { from: 'core', to: 'db', label: 'persist', color: '#7c3aed' },
      ],
    },
  },
  {
    id: 'hld-30-27',
    track: 'HLD',
    tier: 'Tier 2 · Composed',
    difficulty: 'Medium',
    title: 'Multiplayer Leaderboard & Top-K Service',
    topic: 'Sorted Sets, Tiered Buckets & Snapshots',
    estMinutes: 35,
    companies: ['Riot', 'Meta'],
    summary: 'Interactive HLD blueprint for Multiplayer Leaderboard & Top-K Service with live QPS simulation, flow walkthrough, and trade-offs.',
    flowDescription: 'Clients/Producers -> Edge/Ingestion Router -> Stateful Processing & Cache -> Redis ZSET + DB (with async DLQ/telemetry fallback).',
    conceptsUsed: ['Sorted Sets', 'Tiered Buckets', 'Snapshots'],
    approachSteps: [
      'Clarify SLA (p99 latency, throughput, consistency, and replay requirements).',
      'Trace the write/ingest path and read/serving path separately.',
      'Add caching, partitioning, idempotency, and DLQ/backpressure controls.'
    ],
    tricks: [
      'Isolate hot keys and bound state TTL before scaling compute nodes.'
    ],
    drawbacks: [
      'Over-indexing or tight synchronous coupling degrades tail latency under bursts.'
    ],
    systemBlueprint: {
      dbOptions: [
        { id: 'primary', label: 'Redis ZSET + DB', maxQps: 165, baseLatencyMs: 9, strength: 'Optimized for primary HLD workload', weakness: 'Needs partitioning/compaction at extreme spikes' },
        { id: 'alt', label: 'Sharded KV / Columnar', maxQps: 223, baseLatencyMs: 6, strength: 'Higher burst headroom', weakness: 'Eventual consistency & operational overhead' },
      ],
      toggles: [
        { id: 'cache', label: 'Edge / Hot Cache Layer', effect: 'Absorbs repeated reads & cuts p99', qpsMultiplier: 2.2, latencyDeltaMs: -6 },
        { id: 'dlq', label: 'Partitioning + DLQ Guard', effect: 'Prevents skew & poison-pill stalls', qpsMultiplier: 1.5, latencyDeltaMs: -2 },
      ],
      nodes: [
        { id: 'client', label: 'Clients', sublabel: 'Ingress', x: 70, y: 140, type: 'client' },
        { id: 'edge', label: 'Router / GW', sublabel: 'Auth & Key', x: 250, y: 140, type: 'edge' },
        { id: 'core', label: 'HLD Engine', sublabel: 'Stateful', x: 450, y: 140, type: 'compute' },
        { id: 'db', label: 'Redis ZSET + DB', sublabel: 'Primary', x: 650, y: 140, type: 'db' },
      ],
      edges: [
        { from: 'client', to: 'edge', color: '#2563eb' },
        { from: 'edge', to: 'core', label: 'flow', color: '#059669' },
        { from: 'core', to: 'db', label: 'persist', color: '#7c3aed' },
      ],
    },
  },
  {
    id: 'hld-30-28',
    track: 'HLD',
    tier: 'Tier 2 · Composed',
    difficulty: 'Medium',
    title: 'Document OCR & Semantic RAG Ingestion',
    topic: 'Chunking, Vector Index & Async Retries',
    estMinutes: 35,
    companies: ['OpenAI', 'Databricks'],
    summary: 'Interactive HLD blueprint for Document OCR & Semantic RAG Ingestion with live QPS simulation, flow walkthrough, and trade-offs.',
    flowDescription: 'Clients/Producers -> Edge/Ingestion Router -> Stateful Processing & Cache -> Vector DB + Queue (with async DLQ/telemetry fallback).',
    conceptsUsed: ['Chunking', 'Vector Index', 'Async Retries'],
    approachSteps: [
      'Clarify SLA (p99 latency, throughput, consistency, and replay requirements).',
      'Trace the write/ingest path and read/serving path separately.',
      'Add caching, partitioning, idempotency, and DLQ/backpressure controls.'
    ],
    tricks: [
      'Isolate hot keys and bound state TTL before scaling compute nodes.'
    ],
    drawbacks: [
      'Over-indexing or tight synchronous coupling degrades tail latency under bursts.'
    ],
    systemBlueprint: {
      dbOptions: [
        { id: 'primary', label: 'Vector DB + Queue', maxQps: 90, baseLatencyMs: 35, strength: 'Optimized for primary HLD workload', weakness: 'Needs partitioning/compaction at extreme spikes' },
        { id: 'alt', label: 'Sharded KV / Columnar', maxQps: 122, baseLatencyMs: 25, strength: 'Higher burst headroom', weakness: 'Eventual consistency & operational overhead' },
      ],
      toggles: [
        { id: 'cache', label: 'Edge / Hot Cache Layer', effect: 'Absorbs repeated reads & cuts p99', qpsMultiplier: 2.2, latencyDeltaMs: -6 },
        { id: 'dlq', label: 'Partitioning + DLQ Guard', effect: 'Prevents skew & poison-pill stalls', qpsMultiplier: 1.5, latencyDeltaMs: -2 },
      ],
      nodes: [
        { id: 'client', label: 'Clients', sublabel: 'Ingress', x: 70, y: 140, type: 'client' },
        { id: 'edge', label: 'Router / GW', sublabel: 'Auth & Key', x: 250, y: 140, type: 'edge' },
        { id: 'core', label: 'HLD Engine', sublabel: 'Stateful', x: 450, y: 140, type: 'compute' },
        { id: 'db', label: 'Vector DB + Queu', sublabel: 'Primary', x: 650, y: 140, type: 'db' },
      ],
      edges: [
        { from: 'client', to: 'edge', color: '#2563eb' },
        { from: 'edge', to: 'core', label: 'flow', color: '#059669' },
        { from: 'core', to: 'db', label: 'persist', color: '#7c3aed' },
      ],
    },
  },
  {
    id: 'hld-30-29',
    track: 'HLD',
    tier: 'Tier 2 · Composed',
    difficulty: 'Medium',
    title: 'SSO & OAuth2 Token Introspection Mesh',
    topic: 'JWKS Caching, Revocation & Key Rotation',
    estMinutes: 35,
    companies: ['Okta', 'Google'],
    summary: 'Interactive HLD blueprint for SSO & OAuth2 Token Introspection Mesh with live QPS simulation, flow walkthrough, and trade-offs.',
    flowDescription: 'Clients/Producers -> Edge/Ingestion Router -> Stateful Processing & Cache -> Redis + HSM/KMS (with async DLQ/telemetry fallback).',
    conceptsUsed: ['JWKS Caching', 'Revocation', 'Key Rotation'],
    approachSteps: [
      'Clarify SLA (p99 latency, throughput, consistency, and replay requirements).',
      'Trace the write/ingest path and read/serving path separately.',
      'Add caching, partitioning, idempotency, and DLQ/backpressure controls.'
    ],
    tricks: [
      'Isolate hot keys and bound state TTL before scaling compute nodes.'
    ],
    drawbacks: [
      'Over-indexing or tight synchronous coupling degrades tail latency under bursts.'
    ],
    systemBlueprint: {
      dbOptions: [
        { id: 'primary', label: 'Redis + HSM/KMS', maxQps: 170, baseLatencyMs: 8, strength: 'Optimized for primary HLD workload', weakness: 'Needs partitioning/compaction at extreme spikes' },
        { id: 'alt', label: 'Sharded KV / Columnar', maxQps: 230, baseLatencyMs: 6, strength: 'Higher burst headroom', weakness: 'Eventual consistency & operational overhead' },
      ],
      toggles: [
        { id: 'cache', label: 'Edge / Hot Cache Layer', effect: 'Absorbs repeated reads & cuts p99', qpsMultiplier: 2.2, latencyDeltaMs: -6 },
        { id: 'dlq', label: 'Partitioning + DLQ Guard', effect: 'Prevents skew & poison-pill stalls', qpsMultiplier: 1.5, latencyDeltaMs: -2 },
      ],
      nodes: [
        { id: 'client', label: 'Clients', sublabel: 'Ingress', x: 70, y: 140, type: 'client' },
        { id: 'edge', label: 'Router / GW', sublabel: 'Auth & Key', x: 250, y: 140, type: 'edge' },
        { id: 'core', label: 'HLD Engine', sublabel: 'Stateful', x: 450, y: 140, type: 'compute' },
        { id: 'db', label: 'Redis + HSM/KMS', sublabel: 'Primary', x: 650, y: 140, type: 'db' },
      ],
      edges: [
        { from: 'client', to: 'edge', color: '#2563eb' },
        { from: 'edge', to: 'core', label: 'flow', color: '#059669' },
        { from: 'core', to: 'db', label: 'persist', color: '#7c3aed' },
      ],
    },
  },
  {
    id: 'hld-30-30',
    track: 'HLD',
    tier: 'Tier 2 · Composed',
    difficulty: 'Medium',
    title: 'Parking & EV Charger Telemetry Platform',
    topic: 'Device Twins, Command Ack & Time Series',
    estMinutes: 35,
    companies: ['Tesla', 'ChargePoint'],
    summary: 'Interactive HLD blueprint for Parking & EV Charger Telemetry Platform with live QPS simulation, flow walkthrough, and trade-offs.',
    flowDescription: 'Clients/Producers -> Edge/Ingestion Router -> Stateful Processing & Cache -> MQTT/Kafka + TSDB (with async DLQ/telemetry fallback).',
    conceptsUsed: ['Device Twins', 'Command Ack', 'Time Series'],
    approachSteps: [
      'Clarify SLA (p99 latency, throughput, consistency, and replay requirements).',
      'Trace the write/ingest path and read/serving path separately.',
      'Add caching, partitioning, idempotency, and DLQ/backpressure controls.'
    ],
    tricks: [
      'Isolate hot keys and bound state TTL before scaling compute nodes.'
    ],
    drawbacks: [
      'Over-indexing or tight synchronous coupling degrades tail latency under bursts.'
    ],
    systemBlueprint: {
      dbOptions: [
        { id: 'primary', label: 'MQTT/Kafka + TSDB', maxQps: 130, baseLatencyMs: 17, strength: 'Optimized for primary HLD workload', weakness: 'Needs partitioning/compaction at extreme spikes' },
        { id: 'alt', label: 'Sharded KV / Columnar', maxQps: 176, baseLatencyMs: 12, strength: 'Higher burst headroom', weakness: 'Eventual consistency & operational overhead' },
      ],
      toggles: [
        { id: 'cache', label: 'Edge / Hot Cache Layer', effect: 'Absorbs repeated reads & cuts p99', qpsMultiplier: 2.2, latencyDeltaMs: -6 },
        { id: 'dlq', label: 'Partitioning + DLQ Guard', effect: 'Prevents skew & poison-pill stalls', qpsMultiplier: 1.5, latencyDeltaMs: -2 },
      ],
      nodes: [
        { id: 'client', label: 'Clients', sublabel: 'Ingress', x: 70, y: 140, type: 'client' },
        { id: 'edge', label: 'Router / GW', sublabel: 'Auth & Key', x: 250, y: 140, type: 'edge' },
        { id: 'core', label: 'HLD Engine', sublabel: 'Stateful', x: 450, y: 140, type: 'compute' },
        { id: 'db', label: 'MQTT/Kafka + TSD', sublabel: 'Primary', x: 650, y: 140, type: 'db' },
      ],
      edges: [
        { from: 'client', to: 'edge', color: '#2563eb' },
        { from: 'edge', to: 'core', label: 'flow', color: '#059669' },
        { from: 'core', to: 'db', label: 'persist', color: '#7c3aed' },
      ],
    },
  }
];

export const DE_30_QUESTIONS: V5Question[] = [
  {
    id: 'de-30-1',
    track: 'DE',
    tier: 'Tier 3 · Flagship',
    difficulty: 'Hard',
    title: 'Kafka Log Compaction & Topic Retention Tuning',
    topic: 'Tombstones, SegmentGC & Consumer Lag',
    estMinutes: 50,
    companies: ['Confluent', 'Uber'],
    summary: 'Interactive DE blueprint for Kafka Log Compaction & Topic Retention Tuning with live QPS simulation, flow walkthrough, and trade-offs.',
    flowDescription: 'Clients/Producers -> Edge/Ingestion Router -> Stateful Processing & Cache -> Kafka Tiered Store (with async DLQ/telemetry fallback).',
    conceptsUsed: ['Tombstones', 'SegmentGC', 'Consumer Lag'],
    approachSteps: [
      'Clarify SLA (p99 latency, throughput, consistency, and replay requirements).',
      'Trace the write/ingest path and read/serving path separately.',
      'Add caching, partitioning, idempotency, and DLQ/backpressure controls.'
    ],
    tricks: [
      'Isolate hot keys and bound state TTL before scaling compute nodes.'
    ],
    drawbacks: [
      'Over-indexing or tight synchronous coupling degrades tail latency under bursts.'
    ],
    systemBlueprint: {
      dbOptions: [
        { id: 'primary', label: 'Kafka Tiered Store', maxQps: 150, baseLatencyMs: 14, strength: 'Optimized for primary DE workload', weakness: 'Needs partitioning/compaction at extreme spikes' },
        { id: 'alt', label: 'Sharded KV / Columnar', maxQps: 203, baseLatencyMs: 10, strength: 'Higher burst headroom', weakness: 'Eventual consistency & operational overhead' },
      ],
      toggles: [
        { id: 'cache', label: 'Edge / Hot Cache Layer', effect: 'Absorbs repeated reads & cuts p99', qpsMultiplier: 2.2, latencyDeltaMs: -6 },
        { id: 'dlq', label: 'Partitioning + DLQ Guard', effect: 'Prevents skew & poison-pill stalls', qpsMultiplier: 1.5, latencyDeltaMs: -2 },
      ],
      nodes: [
        { id: 'client', label: 'Clients', sublabel: 'Ingress', x: 70, y: 140, type: 'client' },
        { id: 'edge', label: 'Router / GW', sublabel: 'Auth & Key', x: 250, y: 140, type: 'edge' },
        { id: 'core', label: 'DE Engine', sublabel: 'Stateful', x: 450, y: 140, type: 'compute' },
        { id: 'db', label: 'Kafka Tiered Sto', sublabel: 'Primary', x: 650, y: 140, type: 'db' },
      ],
      edges: [
        { from: 'client', to: 'edge', color: '#2563eb' },
        { from: 'edge', to: 'core', label: 'flow', color: '#059669' },
        { from: 'core', to: 'db', label: 'persist', color: '#7c3aed' },
      ],
    },
  },
  {
    id: 'de-30-2',
    track: 'DE',
    tier: 'Tier 3 · Flagship',
    difficulty: 'Hard',
    title: 'Apache Iceberg Snapshot Expiration & Compaction',
    topic: 'Bin-Packing, Metadata Pruning & Time Travel',
    estMinutes: 50,
    companies: ['Databricks', 'Netflix'],
    summary: 'Interactive DE blueprint for Apache Iceberg Snapshot Expiration & Compaction with live QPS simulation, flow walkthrough, and trade-offs.',
    flowDescription: 'Clients/Producers -> Edge/Ingestion Router -> Stateful Processing & Cache -> Iceberg Catalog (with async DLQ/telemetry fallback).',
    conceptsUsed: ['Bin-Packing', 'Metadata Pruning', 'Time Travel'],
    approachSteps: [
      'Clarify SLA (p99 latency, throughput, consistency, and replay requirements).',
      'Trace the write/ingest path and read/serving path separately.',
      'Add caching, partitioning, idempotency, and DLQ/backpressure controls.'
    ],
    tricks: [
      'Isolate hot keys and bound state TTL before scaling compute nodes.'
    ],
    drawbacks: [
      'Over-indexing or tight synchronous coupling degrades tail latency under bursts.'
    ],
    systemBlueprint: {
      dbOptions: [
        { id: 'primary', label: 'Iceberg Catalog', maxQps: 140, baseLatencyMs: 20, strength: 'Optimized for primary DE workload', weakness: 'Needs partitioning/compaction at extreme spikes' },
        { id: 'alt', label: 'Sharded KV / Columnar', maxQps: 189, baseLatencyMs: 14, strength: 'Higher burst headroom', weakness: 'Eventual consistency & operational overhead' },
      ],
      toggles: [
        { id: 'cache', label: 'Edge / Hot Cache Layer', effect: 'Absorbs repeated reads & cuts p99', qpsMultiplier: 2.2, latencyDeltaMs: -6 },
        { id: 'dlq', label: 'Partitioning + DLQ Guard', effect: 'Prevents skew & poison-pill stalls', qpsMultiplier: 1.5, latencyDeltaMs: -2 },
      ],
      nodes: [
        { id: 'client', label: 'Clients', sublabel: 'Ingress', x: 70, y: 140, type: 'client' },
        { id: 'edge', label: 'Router / GW', sublabel: 'Auth & Key', x: 250, y: 140, type: 'edge' },
        { id: 'core', label: 'DE Engine', sublabel: 'Stateful', x: 450, y: 140, type: 'compute' },
        { id: 'db', label: 'Iceberg Catalog', sublabel: 'Primary', x: 650, y: 140, type: 'db' },
      ],
      edges: [
        { from: 'client', to: 'edge', color: '#2563eb' },
        { from: 'edge', to: 'core', label: 'flow', color: '#059669' },
        { from: 'core', to: 'db', label: 'persist', color: '#7c3aed' },
      ],
    },
  },
  {
    id: 'de-30-3',
    track: 'DE',
    tier: 'Tier 3 · Flagship',
    difficulty: 'Hard',
    title: 'Spark AQE Skew Join & Adaptive Partitioning',
    topic: 'Runtime Stats, Salting & Spill Avoidance',
    estMinutes: 50,
    companies: ['Databricks', 'Amazon'],
    summary: 'Interactive DE blueprint for Spark AQE Skew Join & Adaptive Partitioning with live QPS simulation, flow walkthrough, and trade-offs.',
    flowDescription: 'Clients/Producers -> Edge/Ingestion Router -> Stateful Processing & Cache -> Spark 3.5 AQE (with async DLQ/telemetry fallback).',
    conceptsUsed: ['Runtime Stats', 'Salting', 'Spill Avoidance'],
    approachSteps: [
      'Clarify SLA (p99 latency, throughput, consistency, and replay requirements).',
      'Trace the write/ingest path and read/serving path separately.',
      'Add caching, partitioning, idempotency, and DLQ/backpressure controls.'
    ],
    tricks: [
      'Isolate hot keys and bound state TTL before scaling compute nodes.'
    ],
    drawbacks: [
      'Over-indexing or tight synchronous coupling degrades tail latency under bursts.'
    ],
    systemBlueprint: {
      dbOptions: [
        { id: 'primary', label: 'Spark 3.5 AQE', maxQps: 135, baseLatencyMs: 25, strength: 'Optimized for primary DE workload', weakness: 'Needs partitioning/compaction at extreme spikes' },
        { id: 'alt', label: 'Sharded KV / Columnar', maxQps: 182, baseLatencyMs: 18, strength: 'Higher burst headroom', weakness: 'Eventual consistency & operational overhead' },
      ],
      toggles: [
        { id: 'cache', label: 'Edge / Hot Cache Layer', effect: 'Absorbs repeated reads & cuts p99', qpsMultiplier: 2.2, latencyDeltaMs: -6 },
        { id: 'dlq', label: 'Partitioning + DLQ Guard', effect: 'Prevents skew & poison-pill stalls', qpsMultiplier: 1.5, latencyDeltaMs: -2 },
      ],
      nodes: [
        { id: 'client', label: 'Clients', sublabel: 'Ingress', x: 70, y: 140, type: 'client' },
        { id: 'edge', label: 'Router / GW', sublabel: 'Auth & Key', x: 250, y: 140, type: 'edge' },
        { id: 'core', label: 'DE Engine', sublabel: 'Stateful', x: 450, y: 140, type: 'compute' },
        { id: 'db', label: 'Spark 3.5 AQE', sublabel: 'Primary', x: 650, y: 140, type: 'db' },
      ],
      edges: [
        { from: 'client', to: 'edge', color: '#2563eb' },
        { from: 'edge', to: 'core', label: 'flow', color: '#059669' },
        { from: 'core', to: 'db', label: 'persist', color: '#7c3aed' },
      ],
    },
  },
  {
    id: 'de-30-4',
    track: 'DE',
    tier: 'Tier 2 · Composed',
    difficulty: 'Medium',
    title: 'SCD Type 2 Dimension Builder in SQL / dbt',
    topic: 'Effective Dates, Hash Diffs & Late Arrivals',
    estMinutes: 35,
    companies: ['Snowflake', 'Airbnb'],
    summary: 'Interactive DE blueprint for SCD Type 2 Dimension Builder in SQL / dbt with live QPS simulation, flow walkthrough, and trade-offs.',
    flowDescription: 'Clients/Producers -> Edge/Ingestion Router -> Stateful Processing & Cache -> Warehouse MERGE (with async DLQ/telemetry fallback).',
    conceptsUsed: ['Effective Dates', 'Hash Diffs', 'Late Arrivals'],
    approachSteps: [
      'Clarify SLA (p99 latency, throughput, consistency, and replay requirements).',
      'Trace the write/ingest path and read/serving path separately.',
      'Add caching, partitioning, idempotency, and DLQ/backpressure controls.'
    ],
    tricks: [
      'Isolate hot keys and bound state TTL before scaling compute nodes.'
    ],
    drawbacks: [
      'Over-indexing or tight synchronous coupling degrades tail latency under bursts.'
    ],
    systemBlueprint: {
      dbOptions: [
        { id: 'primary', label: 'Warehouse MERGE', maxQps: 110, baseLatencyMs: 30, strength: 'Optimized for primary DE workload', weakness: 'Needs partitioning/compaction at extreme spikes' },
        { id: 'alt', label: 'Sharded KV / Columnar', maxQps: 149, baseLatencyMs: 21, strength: 'Higher burst headroom', weakness: 'Eventual consistency & operational overhead' },
      ],
      toggles: [
        { id: 'cache', label: 'Edge / Hot Cache Layer', effect: 'Absorbs repeated reads & cuts p99', qpsMultiplier: 2.2, latencyDeltaMs: -6 },
        { id: 'dlq', label: 'Partitioning + DLQ Guard', effect: 'Prevents skew & poison-pill stalls', qpsMultiplier: 1.5, latencyDeltaMs: -2 },
      ],
      nodes: [
        { id: 'client', label: 'Clients', sublabel: 'Ingress', x: 70, y: 140, type: 'client' },
        { id: 'edge', label: 'Router / GW', sublabel: 'Auth & Key', x: 250, y: 140, type: 'edge' },
        { id: 'core', label: 'DE Engine', sublabel: 'Stateful', x: 450, y: 140, type: 'compute' },
        { id: 'db', label: 'Warehouse MERGE', sublabel: 'Primary', x: 650, y: 140, type: 'db' },
      ],
      edges: [
        { from: 'client', to: 'edge', color: '#2563eb' },
        { from: 'edge', to: 'core', label: 'flow', color: '#059669' },
        { from: 'core', to: 'db', label: 'persist', color: '#7c3aed' },
      ],
    },
  },
  {
    id: 'de-30-5',
    track: 'DE',
    tier: 'Tier 3 · Flagship',
    difficulty: 'Hard',
    title: 'Exactly-Once Sink Semantics (Kafka -> Flink -> DB)',
    topic: 'Checkpoints, 2PC & Idempotent Upserts',
    estMinutes: 50,
    companies: ['Stripe', 'Confluent'],
    summary: 'Interactive DE blueprint for Exactly-Once Sink Semantics (Kafka -> Flink -> DB) with live QPS simulation, flow walkthrough, and trade-offs.',
    flowDescription: 'Clients/Producers -> Edge/Ingestion Router -> Stateful Processing & Cache -> Flink + RocksDB (with async DLQ/telemetry fallback).',
    conceptsUsed: ['Checkpoints', '2PC', 'Idempotent Upserts'],
    approachSteps: [
      'Clarify SLA (p99 latency, throughput, consistency, and replay requirements).',
      'Trace the write/ingest path and read/serving path separately.',
      'Add caching, partitioning, idempotency, and DLQ/backpressure controls.'
    ],
    tricks: [
      'Isolate hot keys and bound state TTL before scaling compute nodes.'
    ],
    drawbacks: [
      'Over-indexing or tight synchronous coupling degrades tail latency under bursts.'
    ],
    systemBlueprint: {
      dbOptions: [
        { id: 'primary', label: 'Flink + RocksDB', maxQps: 145, baseLatencyMs: 16, strength: 'Optimized for primary DE workload', weakness: 'Needs partitioning/compaction at extreme spikes' },
        { id: 'alt', label: 'Sharded KV / Columnar', maxQps: 196, baseLatencyMs: 11, strength: 'Higher burst headroom', weakness: 'Eventual consistency & operational overhead' },
      ],
      toggles: [
        { id: 'cache', label: 'Edge / Hot Cache Layer', effect: 'Absorbs repeated reads & cuts p99', qpsMultiplier: 2.2, latencyDeltaMs: -6 },
        { id: 'dlq', label: 'Partitioning + DLQ Guard', effect: 'Prevents skew & poison-pill stalls', qpsMultiplier: 1.5, latencyDeltaMs: -2 },
      ],
      nodes: [
        { id: 'client', label: 'Clients', sublabel: 'Ingress', x: 70, y: 140, type: 'client' },
        { id: 'edge', label: 'Router / GW', sublabel: 'Auth & Key', x: 250, y: 140, type: 'edge' },
        { id: 'core', label: 'DE Engine', sublabel: 'Stateful', x: 450, y: 140, type: 'compute' },
        { id: 'db', label: 'Flink + RocksDB', sublabel: 'Primary', x: 650, y: 140, type: 'db' },
      ],
      edges: [
        { from: 'client', to: 'edge', color: '#2563eb' },
        { from: 'edge', to: 'core', label: 'flow', color: '#059669' },
        { from: 'core', to: 'db', label: 'persist', color: '#7c3aed' },
      ],
    },
  },
  {
    id: 'de-30-6',
    track: 'DE',
    tier: 'Tier 3 · Flagship',
    difficulty: 'Hard',
    title: 'Multi-Region Lakehouse Replication & Failover',
    topic: 'Catalog Sync, Object Mirroring & RPO',
    estMinutes: 50,
    companies: ['Uber', 'Meta'],
    summary: 'Interactive DE blueprint for Multi-Region Lakehouse Replication & Failover with live QPS simulation, flow walkthrough, and trade-offs.',
    flowDescription: 'Clients/Producers -> Edge/Ingestion Router -> Stateful Processing & Cache -> S3/GCS + Iceberg (with async DLQ/telemetry fallback).',
    conceptsUsed: ['Catalog Sync', 'Object Mirroring', 'RPO'],
    approachSteps: [
      'Clarify SLA (p99 latency, throughput, consistency, and replay requirements).',
      'Trace the write/ingest path and read/serving path separately.',
      'Add caching, partitioning, idempotency, and DLQ/backpressure controls.'
    ],
    tricks: [
      'Isolate hot keys and bound state TTL before scaling compute nodes.'
    ],
    drawbacks: [
      'Over-indexing or tight synchronous coupling degrades tail latency under bursts.'
    ],
    systemBlueprint: {
      dbOptions: [
        { id: 'primary', label: 'S3/GCS + Iceberg', maxQps: 125, baseLatencyMs: 28, strength: 'Optimized for primary DE workload', weakness: 'Needs partitioning/compaction at extreme spikes' },
        { id: 'alt', label: 'Sharded KV / Columnar', maxQps: 169, baseLatencyMs: 20, strength: 'Higher burst headroom', weakness: 'Eventual consistency & operational overhead' },
      ],
      toggles: [
        { id: 'cache', label: 'Edge / Hot Cache Layer', effect: 'Absorbs repeated reads & cuts p99', qpsMultiplier: 2.2, latencyDeltaMs: -6 },
        { id: 'dlq', label: 'Partitioning + DLQ Guard', effect: 'Prevents skew & poison-pill stalls', qpsMultiplier: 1.5, latencyDeltaMs: -2 },
      ],
      nodes: [
        { id: 'client', label: 'Clients', sublabel: 'Ingress', x: 70, y: 140, type: 'client' },
        { id: 'edge', label: 'Router / GW', sublabel: 'Auth & Key', x: 250, y: 140, type: 'edge' },
        { id: 'core', label: 'DE Engine', sublabel: 'Stateful', x: 450, y: 140, type: 'compute' },
        { id: 'db', label: 'S3/GCS + Iceberg', sublabel: 'Primary', x: 650, y: 140, type: 'db' },
      ],
      edges: [
        { from: 'client', to: 'edge', color: '#2563eb' },
        { from: 'edge', to: 'core', label: 'flow', color: '#059669' },
        { from: 'core', to: 'db', label: 'persist', color: '#7c3aed' },
      ],
    },
  },
  {
    id: 'de-30-7',
    track: 'DE',
    tier: 'Tier 3 · Flagship',
    difficulty: 'Hard',
    title: 'PII Tokenization & GDPR Crypto-Shredding',
    topic: 'Key Rotation, Column Masking & Audit',
    estMinutes: 50,
    companies: ['Stripe', 'Razorpay'],
    summary: 'Interactive DE blueprint for PII Tokenization & GDPR Crypto-Shredding with live QPS simulation, flow walkthrough, and trade-offs.',
    flowDescription: 'Clients/Producers -> Edge/Ingestion Router -> Stateful Processing & Cache -> KMS + Lakehouse (with async DLQ/telemetry fallback).',
    conceptsUsed: ['Key Rotation', 'Column Masking', 'Audit'],
    approachSteps: [
      'Clarify SLA (p99 latency, throughput, consistency, and replay requirements).',
      'Trace the write/ingest path and read/serving path separately.',
      'Add caching, partitioning, idempotency, and DLQ/backpressure controls.'
    ],
    tricks: [
      'Isolate hot keys and bound state TTL before scaling compute nodes.'
    ],
    drawbacks: [
      'Over-indexing or tight synchronous coupling degrades tail latency under bursts.'
    ],
    systemBlueprint: {
      dbOptions: [
        { id: 'primary', label: 'KMS + Lakehouse', maxQps: 115, baseLatencyMs: 22, strength: 'Optimized for primary DE workload', weakness: 'Needs partitioning/compaction at extreme spikes' },
        { id: 'alt', label: 'Sharded KV / Columnar', maxQps: 155, baseLatencyMs: 15, strength: 'Higher burst headroom', weakness: 'Eventual consistency & operational overhead' },
      ],
      toggles: [
        { id: 'cache', label: 'Edge / Hot Cache Layer', effect: 'Absorbs repeated reads & cuts p99', qpsMultiplier: 2.2, latencyDeltaMs: -6 },
        { id: 'dlq', label: 'Partitioning + DLQ Guard', effect: 'Prevents skew & poison-pill stalls', qpsMultiplier: 1.5, latencyDeltaMs: -2 },
      ],
      nodes: [
        { id: 'client', label: 'Clients', sublabel: 'Ingress', x: 70, y: 140, type: 'client' },
        { id: 'edge', label: 'Router / GW', sublabel: 'Auth & Key', x: 250, y: 140, type: 'edge' },
        { id: 'core', label: 'DE Engine', sublabel: 'Stateful', x: 450, y: 140, type: 'compute' },
        { id: 'db', label: 'KMS + Lakehouse', sublabel: 'Primary', x: 650, y: 140, type: 'db' },
      ],
      edges: [
        { from: 'client', to: 'edge', color: '#2563eb' },
        { from: 'edge', to: 'core', label: 'flow', color: '#059669' },
        { from: 'core', to: 'db', label: 'persist', color: '#7c3aed' },
      ],
    },
  },
  {
    id: 'de-30-8',
    track: 'DE',
    tier: 'Tier 2 · Composed',
    difficulty: 'Medium',
    title: 'ClickHouse Materialized Views for Real-Time BI',
    topic: 'SummingMergeTree, Projections & TTL',
    estMinutes: 35,
    companies: ['Uber', 'Cloudflare'],
    summary: 'Interactive DE blueprint for ClickHouse Materialized Views for Real-Time BI with live QPS simulation, flow walkthrough, and trade-offs.',
    flowDescription: 'Clients/Producers -> Edge/Ingestion Router -> Stateful Processing & Cache -> ClickHouse Cluster (with async DLQ/telemetry fallback).',
    conceptsUsed: ['SummingMergeTree', 'Projections', 'TTL'],
    approachSteps: [
      'Clarify SLA (p99 latency, throughput, consistency, and replay requirements).',
      'Trace the write/ingest path and read/serving path separately.',
      'Add caching, partitioning, idempotency, and DLQ/backpressure controls.'
    ],
    tricks: [
      'Isolate hot keys and bound state TTL before scaling compute nodes.'
    ],
    drawbacks: [
      'Over-indexing or tight synchronous coupling degrades tail latency under bursts.'
    ],
    systemBlueprint: {
      dbOptions: [
        { id: 'primary', label: 'ClickHouse Cluster', maxQps: 185, baseLatencyMs: 11, strength: 'Optimized for primary DE workload', weakness: 'Needs partitioning/compaction at extreme spikes' },
        { id: 'alt', label: 'Sharded KV / Columnar', maxQps: 250, baseLatencyMs: 8, strength: 'Higher burst headroom', weakness: 'Eventual consistency & operational overhead' },
      ],
      toggles: [
        { id: 'cache', label: 'Edge / Hot Cache Layer', effect: 'Absorbs repeated reads & cuts p99', qpsMultiplier: 2.2, latencyDeltaMs: -6 },
        { id: 'dlq', label: 'Partitioning + DLQ Guard', effect: 'Prevents skew & poison-pill stalls', qpsMultiplier: 1.5, latencyDeltaMs: -2 },
      ],
      nodes: [
        { id: 'client', label: 'Clients', sublabel: 'Ingress', x: 70, y: 140, type: 'client' },
        { id: 'edge', label: 'Router / GW', sublabel: 'Auth & Key', x: 250, y: 140, type: 'edge' },
        { id: 'core', label: 'DE Engine', sublabel: 'Stateful', x: 450, y: 140, type: 'compute' },
        { id: 'db', label: 'ClickHouse Clust', sublabel: 'Primary', x: 650, y: 140, type: 'db' },
      ],
      edges: [
        { from: 'client', to: 'edge', color: '#2563eb' },
        { from: 'edge', to: 'core', label: 'flow', color: '#059669' },
        { from: 'core', to: 'db', label: 'persist', color: '#7c3aed' },
      ],
    },
  },
  {
    id: 'de-30-9',
    track: 'DE',
    tier: 'Tier 2 · Composed',
    difficulty: 'Medium',
    title: 'Airflow / Dagster Backfill Orchestration at Scale',
    topic: 'Idempotent Partitions, Sensors & SLA Alerts',
    estMinutes: 35,
    companies: ['Airbnb', 'Swiggy'],
    summary: 'Interactive DE blueprint for Airflow / Dagster Backfill Orchestration at Scale with live QPS simulation, flow walkthrough, and trade-offs.',
    flowDescription: 'Clients/Producers -> Edge/Ingestion Router -> Stateful Processing & Cache -> Dagster / Airflow (with async DLQ/telemetry fallback).',
    conceptsUsed: ['Idempotent Partitions', 'Sensors', 'SLA Alerts'],
    approachSteps: [
      'Clarify SLA (p99 latency, throughput, consistency, and replay requirements).',
      'Trace the write/ingest path and read/serving path separately.',
      'Add caching, partitioning, idempotency, and DLQ/backpressure controls.'
    ],
    tricks: [
      'Isolate hot keys and bound state TTL before scaling compute nodes.'
    ],
    drawbacks: [
      'Over-indexing or tight synchronous coupling degrades tail latency under bursts.'
    ],
    systemBlueprint: {
      dbOptions: [
        { id: 'primary', label: 'Dagster / Airflow', maxQps: 100, baseLatencyMs: 40, strength: 'Optimized for primary DE workload', weakness: 'Needs partitioning/compaction at extreme spikes' },
        { id: 'alt', label: 'Sharded KV / Columnar', maxQps: 135, baseLatencyMs: 28, strength: 'Higher burst headroom', weakness: 'Eventual consistency & operational overhead' },
      ],
      toggles: [
        { id: 'cache', label: 'Edge / Hot Cache Layer', effect: 'Absorbs repeated reads & cuts p99', qpsMultiplier: 2.2, latencyDeltaMs: -6 },
        { id: 'dlq', label: 'Partitioning + DLQ Guard', effect: 'Prevents skew & poison-pill stalls', qpsMultiplier: 1.5, latencyDeltaMs: -2 },
      ],
      nodes: [
        { id: 'client', label: 'Clients', sublabel: 'Ingress', x: 70, y: 140, type: 'client' },
        { id: 'edge', label: 'Router / GW', sublabel: 'Auth & Key', x: 250, y: 140, type: 'edge' },
        { id: 'core', label: 'DE Engine', sublabel: 'Stateful', x: 450, y: 140, type: 'compute' },
        { id: 'db', label: 'Dagster / Airflo', sublabel: 'Primary', x: 650, y: 140, type: 'db' },
      ],
      edges: [
        { from: 'client', to: 'edge', color: '#2563eb' },
        { from: 'edge', to: 'core', label: 'flow', color: '#059669' },
        { from: 'core', to: 'db', label: 'persist', color: '#7c3aed' },
      ],
    },
  },
  {
    id: 'de-30-10',
    track: 'DE',
    tier: 'Tier 3 · Flagship',
    difficulty: 'Hard',
    title: 'Handling Out-of-Order IoT Telemetry Windows',
    topic: 'Watermarks, Allowed Lateness & Side Outputs',
    estMinutes: 50,
    companies: ['Tesla', 'Siemens'],
    summary: 'Interactive DE blueprint for Handling Out-of-Order IoT Telemetry Windows with live QPS simulation, flow walkthrough, and trade-offs.',
    flowDescription: 'Clients/Producers -> Edge/Ingestion Router -> Stateful Processing & Cache -> Flink + Iceberg (with async DLQ/telemetry fallback).',
    conceptsUsed: ['Watermarks', 'Allowed Lateness', 'Side Outputs'],
    approachSteps: [
      'Clarify SLA (p99 latency, throughput, consistency, and replay requirements).',
      'Trace the write/ingest path and read/serving path separately.',
      'Add caching, partitioning, idempotency, and DLQ/backpressure controls.'
    ],
    tricks: [
      'Isolate hot keys and bound state TTL before scaling compute nodes.'
    ],
    drawbacks: [
      'Over-indexing or tight synchronous coupling degrades tail latency under bursts.'
    ],
    systemBlueprint: {
      dbOptions: [
        { id: 'primary', label: 'Flink + Iceberg', maxQps: 155, baseLatencyMs: 15, strength: 'Optimized for primary DE workload', weakness: 'Needs partitioning/compaction at extreme spikes' },
        { id: 'alt', label: 'Sharded KV / Columnar', maxQps: 209, baseLatencyMs: 11, strength: 'Higher burst headroom', weakness: 'Eventual consistency & operational overhead' },
      ],
      toggles: [
        { id: 'cache', label: 'Edge / Hot Cache Layer', effect: 'Absorbs repeated reads & cuts p99', qpsMultiplier: 2.2, latencyDeltaMs: -6 },
        { id: 'dlq', label: 'Partitioning + DLQ Guard', effect: 'Prevents skew & poison-pill stalls', qpsMultiplier: 1.5, latencyDeltaMs: -2 },
      ],
      nodes: [
        { id: 'client', label: 'Clients', sublabel: 'Ingress', x: 70, y: 140, type: 'client' },
        { id: 'edge', label: 'Router / GW', sublabel: 'Auth & Key', x: 250, y: 140, type: 'edge' },
        { id: 'core', label: 'DE Engine', sublabel: 'Stateful', x: 450, y: 140, type: 'compute' },
        { id: 'db', label: 'Flink + Iceberg', sublabel: 'Primary', x: 650, y: 140, type: 'db' },
      ],
      edges: [
        { from: 'client', to: 'edge', color: '#2563eb' },
        { from: 'edge', to: 'core', label: 'flow', color: '#059669' },
        { from: 'core', to: 'db', label: 'persist', color: '#7c3aed' },
      ],
    },
  },
  {
    id: 'de-30-11',
    track: 'DE',
    tier: 'Tier 2 · Composed',
    difficulty: 'Medium',
    title: 'Parquet / ORC Predicate Pushdown & Z-Ordering',
    topic: 'Row Groups, Bloom Filters & Scan Cost',
    estMinutes: 35,
    companies: ['Databricks', 'Meta'],
    summary: 'Interactive DE blueprint for Parquet / ORC Predicate Pushdown & Z-Ordering with live QPS simulation, flow walkthrough, and trade-offs.',
    flowDescription: 'Clients/Producers -> Edge/Ingestion Router -> Stateful Processing & Cache -> Columnar Lake (with async DLQ/telemetry fallback).',
    conceptsUsed: ['Row Groups', 'Bloom Filters', 'Scan Cost'],
    approachSteps: [
      'Clarify SLA (p99 latency, throughput, consistency, and replay requirements).',
      'Trace the write/ingest path and read/serving path separately.',
      'Add caching, partitioning, idempotency, and DLQ/backpressure controls.'
    ],
    tricks: [
      'Isolate hot keys and bound state TTL before scaling compute nodes.'
    ],
    drawbacks: [
      'Over-indexing or tight synchronous coupling degrades tail latency under bursts.'
    ],
    systemBlueprint: {
      dbOptions: [
        { id: 'primary', label: 'Columnar Lake', maxQps: 160, baseLatencyMs: 18, strength: 'Optimized for primary DE workload', weakness: 'Needs partitioning/compaction at extreme spikes' },
        { id: 'alt', label: 'Sharded KV / Columnar', maxQps: 216, baseLatencyMs: 13, strength: 'Higher burst headroom', weakness: 'Eventual consistency & operational overhead' },
      ],
      toggles: [
        { id: 'cache', label: 'Edge / Hot Cache Layer', effect: 'Absorbs repeated reads & cuts p99', qpsMultiplier: 2.2, latencyDeltaMs: -6 },
        { id: 'dlq', label: 'Partitioning + DLQ Guard', effect: 'Prevents skew & poison-pill stalls', qpsMultiplier: 1.5, latencyDeltaMs: -2 },
      ],
      nodes: [
        { id: 'client', label: 'Clients', sublabel: 'Ingress', x: 70, y: 140, type: 'client' },
        { id: 'edge', label: 'Router / GW', sublabel: 'Auth & Key', x: 250, y: 140, type: 'edge' },
        { id: 'core', label: 'DE Engine', sublabel: 'Stateful', x: 450, y: 140, type: 'compute' },
        { id: 'db', label: 'Columnar Lake', sublabel: 'Primary', x: 650, y: 140, type: 'db' },
      ],
      edges: [
        { from: 'client', to: 'edge', color: '#2563eb' },
        { from: 'edge', to: 'core', label: 'flow', color: '#059669' },
        { from: 'core', to: 'db', label: 'persist', color: '#7c3aed' },
      ],
    },
  },
  {
    id: 'de-30-12',
    track: 'DE',
    tier: 'Tier 3 · Flagship',
    difficulty: 'Hard',
    title: 'Deduplicating At-Least-Once Mobile Events',
    topic: 'Bloom Pre-Filter, RocksDB TTL & Keys',
    estMinutes: 50,
    companies: ['Meta', 'TikTok'],
    summary: 'Interactive DE blueprint for Deduplicating At-Least-Once Mobile Events with live QPS simulation, flow walkthrough, and trade-offs.',
    flowDescription: 'Clients/Producers -> Edge/Ingestion Router -> Stateful Processing & Cache -> Flink + Redis (with async DLQ/telemetry fallback).',
    conceptsUsed: ['Bloom Pre-Filter', 'RocksDB TTL', 'Keys'],
    approachSteps: [
      'Clarify SLA (p99 latency, throughput, consistency, and replay requirements).',
      'Trace the write/ingest path and read/serving path separately.',
      'Add caching, partitioning, idempotency, and DLQ/backpressure controls.'
    ],
    tricks: [
      'Isolate hot keys and bound state TTL before scaling compute nodes.'
    ],
    drawbacks: [
      'Over-indexing or tight synchronous coupling degrades tail latency under bursts.'
    ],
    systemBlueprint: {
      dbOptions: [
        { id: 'primary', label: 'Flink + Redis', maxQps: 170, baseLatencyMs: 12, strength: 'Optimized for primary DE workload', weakness: 'Needs partitioning/compaction at extreme spikes' },
        { id: 'alt', label: 'Sharded KV / Columnar', maxQps: 230, baseLatencyMs: 8, strength: 'Higher burst headroom', weakness: 'Eventual consistency & operational overhead' },
      ],
      toggles: [
        { id: 'cache', label: 'Edge / Hot Cache Layer', effect: 'Absorbs repeated reads & cuts p99', qpsMultiplier: 2.2, latencyDeltaMs: -6 },
        { id: 'dlq', label: 'Partitioning + DLQ Guard', effect: 'Prevents skew & poison-pill stalls', qpsMultiplier: 1.5, latencyDeltaMs: -2 },
      ],
      nodes: [
        { id: 'client', label: 'Clients', sublabel: 'Ingress', x: 70, y: 140, type: 'client' },
        { id: 'edge', label: 'Router / GW', sublabel: 'Auth & Key', x: 250, y: 140, type: 'edge' },
        { id: 'core', label: 'DE Engine', sublabel: 'Stateful', x: 450, y: 140, type: 'compute' },
        { id: 'db', label: 'Flink + Redis', sublabel: 'Primary', x: 650, y: 140, type: 'db' },
      ],
      edges: [
        { from: 'client', to: 'edge', color: '#2563eb' },
        { from: 'edge', to: 'core', label: 'flow', color: '#059669' },
        { from: 'core', to: 'db', label: 'persist', color: '#7c3aed' },
      ],
    },
  },
  {
    id: 'de-30-13',
    track: 'DE',
    tier: 'Tier 3 · Flagship',
    difficulty: 'Hard',
    title: 'Cross-DC CDC Dual-Write Migration Without Downtime',
    topic: 'Shadow Reads, Parity Diff & Cutover',
    estMinutes: 50,
    companies: ['Stripe', 'Flipkart'],
    summary: 'Interactive DE blueprint for Cross-DC CDC Dual-Write Migration Without Downtime with live QPS simulation, flow walkthrough, and trade-offs.',
    flowDescription: 'Clients/Producers -> Edge/Ingestion Router -> Stateful Processing & Cache -> Debezium + Kafka (with async DLQ/telemetry fallback).',
    conceptsUsed: ['Shadow Reads', 'Parity Diff', 'Cutover'],
    approachSteps: [
      'Clarify SLA (p99 latency, throughput, consistency, and replay requirements).',
      'Trace the write/ingest path and read/serving path separately.',
      'Add caching, partitioning, idempotency, and DLQ/backpressure controls.'
    ],
    tricks: [
      'Isolate hot keys and bound state TTL before scaling compute nodes.'
    ],
    drawbacks: [
      'Over-indexing or tight synchronous coupling degrades tail latency under bursts.'
    ],
    systemBlueprint: {
      dbOptions: [
        { id: 'primary', label: 'Debezium + Kafka', maxQps: 120, baseLatencyMs: 24, strength: 'Optimized for primary DE workload', weakness: 'Needs partitioning/compaction at extreme spikes' },
        { id: 'alt', label: 'Sharded KV / Columnar', maxQps: 162, baseLatencyMs: 17, strength: 'Higher burst headroom', weakness: 'Eventual consistency & operational overhead' },
      ],
      toggles: [
        { id: 'cache', label: 'Edge / Hot Cache Layer', effect: 'Absorbs repeated reads & cuts p99', qpsMultiplier: 2.2, latencyDeltaMs: -6 },
        { id: 'dlq', label: 'Partitioning + DLQ Guard', effect: 'Prevents skew & poison-pill stalls', qpsMultiplier: 1.5, latencyDeltaMs: -2 },
      ],
      nodes: [
        { id: 'client', label: 'Clients', sublabel: 'Ingress', x: 70, y: 140, type: 'client' },
        { id: 'edge', label: 'Router / GW', sublabel: 'Auth & Key', x: 250, y: 140, type: 'edge' },
        { id: 'core', label: 'DE Engine', sublabel: 'Stateful', x: 450, y: 140, type: 'compute' },
        { id: 'db', label: 'Debezium + Kafka', sublabel: 'Primary', x: 650, y: 140, type: 'db' },
      ],
      edges: [
        { from: 'client', to: 'edge', color: '#2563eb' },
        { from: 'edge', to: 'core', label: 'flow', color: '#059669' },
        { from: 'core', to: 'db', label: 'persist', color: '#7c3aed' },
      ],
    },
  },
  {
    id: 'de-30-14',
    track: 'DE',
    tier: 'Tier 2 · Composed',
    difficulty: 'Medium',
    title: 'Cost Attribution for Hive / Spark / Snowflake',
    topic: 'Query Tags, Chargeback & Idle Pruning',
    estMinutes: 35,
    companies: ['Uber', 'Amazon'],
    summary: 'Interactive DE blueprint for Cost Attribution for Hive / Spark / Snowflake with live QPS simulation, flow walkthrough, and trade-offs.',
    flowDescription: 'Clients/Producers -> Edge/Ingestion Router -> Stateful Processing & Cache -> Telemetry Mart (with async DLQ/telemetry fallback).',
    conceptsUsed: ['Query Tags', 'Chargeback', 'Idle Pruning'],
    approachSteps: [
      'Clarify SLA (p99 latency, throughput, consistency, and replay requirements).',
      'Trace the write/ingest path and read/serving path separately.',
      'Add caching, partitioning, idempotency, and DLQ/backpressure controls.'
    ],
    tricks: [
      'Isolate hot keys and bound state TTL before scaling compute nodes.'
    ],
    drawbacks: [
      'Over-indexing or tight synchronous coupling degrades tail latency under bursts.'
    ],
    systemBlueprint: {
      dbOptions: [
        { id: 'primary', label: 'Telemetry Mart', maxQps: 130, baseLatencyMs: 26, strength: 'Optimized for primary DE workload', weakness: 'Needs partitioning/compaction at extreme spikes' },
        { id: 'alt', label: 'Sharded KV / Columnar', maxQps: 176, baseLatencyMs: 18, strength: 'Higher burst headroom', weakness: 'Eventual consistency & operational overhead' },
      ],
      toggles: [
        { id: 'cache', label: 'Edge / Hot Cache Layer', effect: 'Absorbs repeated reads & cuts p99', qpsMultiplier: 2.2, latencyDeltaMs: -6 },
        { id: 'dlq', label: 'Partitioning + DLQ Guard', effect: 'Prevents skew & poison-pill stalls', qpsMultiplier: 1.5, latencyDeltaMs: -2 },
      ],
      nodes: [
        { id: 'client', label: 'Clients', sublabel: 'Ingress', x: 70, y: 140, type: 'client' },
        { id: 'edge', label: 'Router / GW', sublabel: 'Auth & Key', x: 250, y: 140, type: 'edge' },
        { id: 'core', label: 'DE Engine', sublabel: 'Stateful', x: 450, y: 140, type: 'compute' },
        { id: 'db', label: 'Telemetry Mart', sublabel: 'Primary', x: 650, y: 140, type: 'db' },
      ],
      edges: [
        { from: 'client', to: 'edge', color: '#2563eb' },
        { from: 'edge', to: 'core', label: 'flow', color: '#059669' },
        { from: 'core', to: 'db', label: 'persist', color: '#7c3aed' },
      ],
    },
  },
  {
    id: 'de-30-15',
    track: 'DE',
    tier: 'Tier 2 · Composed',
    difficulty: 'Medium',
    title: 'Small Files Compaction Daemon for S3/HDFS',
    topic: 'Manifest Scans, NameNode Relief & Lock',
    estMinutes: 35,
    companies: ['Netflix', 'LinkedIn'],
    summary: 'Interactive DE blueprint for Small Files Compaction Daemon for S3/HDFS with live QPS simulation, flow walkthrough, and trade-offs.',
    flowDescription: 'Clients/Producers -> Edge/Ingestion Router -> Stateful Processing & Cache -> Compaction Fleet (with async DLQ/telemetry fallback).',
    conceptsUsed: ['Manifest Scans', 'NameNode Relief', 'Lock'],
    approachSteps: [
      'Clarify SLA (p99 latency, throughput, consistency, and replay requirements).',
      'Trace the write/ingest path and read/serving path separately.',
      'Add caching, partitioning, idempotency, and DLQ/backpressure controls.'
    ],
    tricks: [
      'Isolate hot keys and bound state TTL before scaling compute nodes.'
    ],
    drawbacks: [
      'Over-indexing or tight synchronous coupling degrades tail latency under bursts.'
    ],
    systemBlueprint: {
      dbOptions: [
        { id: 'primary', label: 'Compaction Fleet', maxQps: 140, baseLatencyMs: 21, strength: 'Optimized for primary DE workload', weakness: 'Needs partitioning/compaction at extreme spikes' },
        { id: 'alt', label: 'Sharded KV / Columnar', maxQps: 189, baseLatencyMs: 15, strength: 'Higher burst headroom', weakness: 'Eventual consistency & operational overhead' },
      ],
      toggles: [
        { id: 'cache', label: 'Edge / Hot Cache Layer', effect: 'Absorbs repeated reads & cuts p99', qpsMultiplier: 2.2, latencyDeltaMs: -6 },
        { id: 'dlq', label: 'Partitioning + DLQ Guard', effect: 'Prevents skew & poison-pill stalls', qpsMultiplier: 1.5, latencyDeltaMs: -2 },
      ],
      nodes: [
        { id: 'client', label: 'Clients', sublabel: 'Ingress', x: 70, y: 140, type: 'client' },
        { id: 'edge', label: 'Router / GW', sublabel: 'Auth & Key', x: 250, y: 140, type: 'edge' },
        { id: 'core', label: 'DE Engine', sublabel: 'Stateful', x: 450, y: 140, type: 'compute' },
        { id: 'db', label: 'Compaction Fleet', sublabel: 'Primary', x: 650, y: 140, type: 'db' },
      ],
      edges: [
        { from: 'client', to: 'edge', color: '#2563eb' },
        { from: 'edge', to: 'core', label: 'flow', color: '#059669' },
        { from: 'core', to: 'db', label: 'persist', color: '#7c3aed' },
      ],
    },
  },
  {
    id: 'de-30-16',
    track: 'DE',
    tier: 'Tier 3 · Flagship',
    difficulty: 'Hard',
    title: 'Streaming Join Between Orders & FX Rates',
    topic: 'Temporal Joins, Versioned State & Lag',
    estMinutes: 50,
    companies: ['Stripe', 'Wise'],
    summary: 'Interactive DE blueprint for Streaming Join Between Orders & FX Rates with live QPS simulation, flow walkthrough, and trade-offs.',
    flowDescription: 'Clients/Producers -> Edge/Ingestion Router -> Stateful Processing & Cache -> Flink State Store (with async DLQ/telemetry fallback).',
    conceptsUsed: ['Temporal Joins', 'Versioned State', 'Lag'],
    approachSteps: [
      'Clarify SLA (p99 latency, throughput, consistency, and replay requirements).',
      'Trace the write/ingest path and read/serving path separately.',
      'Add caching, partitioning, idempotency, and DLQ/backpressure controls.'
    ],
    tricks: [
      'Isolate hot keys and bound state TTL before scaling compute nodes.'
    ],
    drawbacks: [
      'Over-indexing or tight synchronous coupling degrades tail latency under bursts.'
    ],
    systemBlueprint: {
      dbOptions: [
        { id: 'primary', label: 'Flink State Store', maxQps: 135, baseLatencyMs: 17, strength: 'Optimized for primary DE workload', weakness: 'Needs partitioning/compaction at extreme spikes' },
        { id: 'alt', label: 'Sharded KV / Columnar', maxQps: 182, baseLatencyMs: 12, strength: 'Higher burst headroom', weakness: 'Eventual consistency & operational overhead' },
      ],
      toggles: [
        { id: 'cache', label: 'Edge / Hot Cache Layer', effect: 'Absorbs repeated reads & cuts p99', qpsMultiplier: 2.2, latencyDeltaMs: -6 },
        { id: 'dlq', label: 'Partitioning + DLQ Guard', effect: 'Prevents skew & poison-pill stalls', qpsMultiplier: 1.5, latencyDeltaMs: -2 },
      ],
      nodes: [
        { id: 'client', label: 'Clients', sublabel: 'Ingress', x: 70, y: 140, type: 'client' },
        { id: 'edge', label: 'Router / GW', sublabel: 'Auth & Key', x: 250, y: 140, type: 'edge' },
        { id: 'core', label: 'DE Engine', sublabel: 'Stateful', x: 450, y: 140, type: 'compute' },
        { id: 'db', label: 'Flink State Stor', sublabel: 'Primary', x: 650, y: 140, type: 'db' },
      ],
      edges: [
        { from: 'client', to: 'edge', color: '#2563eb' },
        { from: 'edge', to: 'core', label: 'flow', color: '#059669' },
        { from: 'core', to: 'db', label: 'persist', color: '#7c3aed' },
      ],
    },
  },
  {
    id: 'de-30-17',
    track: 'DE',
    tier: 'Tier 2 · Composed',
    difficulty: 'Medium',
    title: 'Data Lineage & Column-Level Impact Graph',
    topic: 'SQL Parsing, OpenLineage & CI Checks',
    estMinutes: 35,
    companies: ['Atlan', 'Databricks'],
    summary: 'Interactive DE blueprint for Data Lineage & Column-Level Impact Graph with live QPS simulation, flow walkthrough, and trade-offs.',
    flowDescription: 'Clients/Producers -> Edge/Ingestion Router -> Stateful Processing & Cache -> Metadata Graph (with async DLQ/telemetry fallback).',
    conceptsUsed: ['SQL Parsing', 'OpenLineage', 'CI Checks'],
    approachSteps: [
      'Clarify SLA (p99 latency, throughput, consistency, and replay requirements).',
      'Trace the write/ingest path and read/serving path separately.',
      'Add caching, partitioning, idempotency, and DLQ/backpressure controls.'
    ],
    tricks: [
      'Isolate hot keys and bound state TTL before scaling compute nodes.'
    ],
    drawbacks: [
      'Over-indexing or tight synchronous coupling degrades tail latency under bursts.'
    ],
    systemBlueprint: {
      dbOptions: [
        { id: 'primary', label: 'Metadata Graph', maxQps: 110, baseLatencyMs: 32, strength: 'Optimized for primary DE workload', weakness: 'Needs partitioning/compaction at extreme spikes' },
        { id: 'alt', label: 'Sharded KV / Columnar', maxQps: 149, baseLatencyMs: 22, strength: 'Higher burst headroom', weakness: 'Eventual consistency & operational overhead' },
      ],
      toggles: [
        { id: 'cache', label: 'Edge / Hot Cache Layer', effect: 'Absorbs repeated reads & cuts p99', qpsMultiplier: 2.2, latencyDeltaMs: -6 },
        { id: 'dlq', label: 'Partitioning + DLQ Guard', effect: 'Prevents skew & poison-pill stalls', qpsMultiplier: 1.5, latencyDeltaMs: -2 },
      ],
      nodes: [
        { id: 'client', label: 'Clients', sublabel: 'Ingress', x: 70, y: 140, type: 'client' },
        { id: 'edge', label: 'Router / GW', sublabel: 'Auth & Key', x: 250, y: 140, type: 'edge' },
        { id: 'core', label: 'DE Engine', sublabel: 'Stateful', x: 450, y: 140, type: 'compute' },
        { id: 'db', label: 'Metadata Graph', sublabel: 'Primary', x: 650, y: 140, type: 'db' },
      ],
      edges: [
        { from: 'client', to: 'edge', color: '#2563eb' },
        { from: 'edge', to: 'core', label: 'flow', color: '#059669' },
        { from: 'core', to: 'db', label: 'persist', color: '#7c3aed' },
      ],
    },
  },
  {
    id: 'de-30-18',
    track: 'DE',
    tier: 'Tier 3 · Flagship',
    difficulty: 'Hard',
    title: 'Incremental Materialized Views Over 50TB Logs',
    topic: 'Delta Change Feeds & Partition Watermarks',
    estMinutes: 50,
    companies: ['Snowflake', 'Meta'],
    summary: 'Interactive DE blueprint for Incremental Materialized Views Over 50TB Logs with live QPS simulation, flow walkthrough, and trade-offs.',
    flowDescription: 'Clients/Producers -> Edge/Ingestion Router -> Stateful Processing & Cache -> Delta / Iceberg (with async DLQ/telemetry fallback).',
    conceptsUsed: ['Delta Change Feeds', 'Partition Watermarks'],
    approachSteps: [
      'Clarify SLA (p99 latency, throughput, consistency, and replay requirements).',
      'Trace the write/ingest path and read/serving path separately.',
      'Add caching, partitioning, idempotency, and DLQ/backpressure controls.'
    ],
    tricks: [
      'Isolate hot keys and bound state TTL before scaling compute nodes.'
    ],
    drawbacks: [
      'Over-indexing or tight synchronous coupling degrades tail latency under bursts.'
    ],
    systemBlueprint: {
      dbOptions: [
        { id: 'primary', label: 'Delta / Iceberg', maxQps: 145, baseLatencyMs: 22, strength: 'Optimized for primary DE workload', weakness: 'Needs partitioning/compaction at extreme spikes' },
        { id: 'alt', label: 'Sharded KV / Columnar', maxQps: 196, baseLatencyMs: 15, strength: 'Higher burst headroom', weakness: 'Eventual consistency & operational overhead' },
      ],
      toggles: [
        { id: 'cache', label: 'Edge / Hot Cache Layer', effect: 'Absorbs repeated reads & cuts p99', qpsMultiplier: 2.2, latencyDeltaMs: -6 },
        { id: 'dlq', label: 'Partitioning + DLQ Guard', effect: 'Prevents skew & poison-pill stalls', qpsMultiplier: 1.5, latencyDeltaMs: -2 },
      ],
      nodes: [
        { id: 'client', label: 'Clients', sublabel: 'Ingress', x: 70, y: 140, type: 'client' },
        { id: 'edge', label: 'Router / GW', sublabel: 'Auth & Key', x: 250, y: 140, type: 'edge' },
        { id: 'core', label: 'DE Engine', sublabel: 'Stateful', x: 450, y: 140, type: 'compute' },
        { id: 'db', label: 'Delta / Iceberg', sublabel: 'Primary', x: 650, y: 140, type: 'db' },
      ],
      edges: [
        { from: 'client', to: 'edge', color: '#2563eb' },
        { from: 'edge', to: 'core', label: 'flow', color: '#059669' },
        { from: 'core', to: 'db', label: 'persist', color: '#7c3aed' },
      ],
    },
  },
  {
    id: 'de-30-19',
    track: 'DE',
    tier: 'Tier 2 · Composed',
    difficulty: 'Medium',
    title: 'Anomaly Detection on Daily Row Counts & Nulls',
    topic: 'Z-Score Baselines, Quarantine & PagerDuty',
    estMinutes: 35,
    companies: ['Airbnb', 'Uber'],
    summary: 'Interactive DE blueprint for Anomaly Detection on Daily Row Counts & Nulls with live QPS simulation, flow walkthrough, and trade-offs.',
    flowDescription: 'Clients/Producers -> Edge/Ingestion Router -> Stateful Processing & Cache -> DQ Engine (with async DLQ/telemetry fallback).',
    conceptsUsed: ['Z-Score Baselines', 'Quarantine', 'PagerDuty'],
    approachSteps: [
      'Clarify SLA (p99 latency, throughput, consistency, and replay requirements).',
      'Trace the write/ingest path and read/serving path separately.',
      'Add caching, partitioning, idempotency, and DLQ/backpressure controls.'
    ],
    tricks: [
      'Isolate hot keys and bound state TTL before scaling compute nodes.'
    ],
    drawbacks: [
      'Over-indexing or tight synchronous coupling degrades tail latency under bursts.'
    ],
    systemBlueprint: {
      dbOptions: [
        { id: 'primary', label: 'DQ Engine', maxQps: 120, baseLatencyMs: 29, strength: 'Optimized for primary DE workload', weakness: 'Needs partitioning/compaction at extreme spikes' },
        { id: 'alt', label: 'Sharded KV / Columnar', maxQps: 162, baseLatencyMs: 20, strength: 'Higher burst headroom', weakness: 'Eventual consistency & operational overhead' },
      ],
      toggles: [
        { id: 'cache', label: 'Edge / Hot Cache Layer', effect: 'Absorbs repeated reads & cuts p99', qpsMultiplier: 2.2, latencyDeltaMs: -6 },
        { id: 'dlq', label: 'Partitioning + DLQ Guard', effect: 'Prevents skew & poison-pill stalls', qpsMultiplier: 1.5, latencyDeltaMs: -2 },
      ],
      nodes: [
        { id: 'client', label: 'Clients', sublabel: 'Ingress', x: 70, y: 140, type: 'client' },
        { id: 'edge', label: 'Router / GW', sublabel: 'Auth & Key', x: 250, y: 140, type: 'edge' },
        { id: 'core', label: 'DE Engine', sublabel: 'Stateful', x: 450, y: 140, type: 'compute' },
        { id: 'db', label: 'DQ Engine', sublabel: 'Primary', x: 650, y: 140, type: 'db' },
      ],
      edges: [
        { from: 'client', to: 'edge', color: '#2563eb' },
        { from: 'edge', to: 'core', label: 'flow', color: '#059669' },
        { from: 'core', to: 'db', label: 'persist', color: '#7c3aed' },
      ],
    },
  },
  {
    id: 'de-30-20',
    track: 'DE',
    tier: 'Tier 3 · Flagship',
    difficulty: 'Hard',
    title: 'Kafka Consumer Rebalance Storm Prevention',
    topic: 'Cooperative Sticky Assignor & Poll Tuning',
    estMinutes: 50,
    companies: ['Confluent', 'LinkedIn'],
    summary: 'Interactive DE blueprint for Kafka Consumer Rebalance Storm Prevention with live QPS simulation, flow walkthrough, and trade-offs.',
    flowDescription: 'Clients/Producers -> Edge/Ingestion Router -> Stateful Processing & Cache -> Kafka Brokers (with async DLQ/telemetry fallback).',
    conceptsUsed: ['Cooperative Sticky Assignor', 'Poll Tuning'],
    approachSteps: [
      'Clarify SLA (p99 latency, throughput, consistency, and replay requirements).',
      'Trace the write/ingest path and read/serving path separately.',
      'Add caching, partitioning, idempotency, and DLQ/backpressure controls.'
    ],
    tricks: [
      'Isolate hot keys and bound state TTL before scaling compute nodes.'
    ],
    drawbacks: [
      'Over-indexing or tight synchronous coupling degrades tail latency under bursts.'
    ],
    systemBlueprint: {
      dbOptions: [
        { id: 'primary', label: 'Kafka Brokers', maxQps: 150, baseLatencyMs: 15, strength: 'Optimized for primary DE workload', weakness: 'Needs partitioning/compaction at extreme spikes' },
        { id: 'alt', label: 'Sharded KV / Columnar', maxQps: 203, baseLatencyMs: 11, strength: 'Higher burst headroom', weakness: 'Eventual consistency & operational overhead' },
      ],
      toggles: [
        { id: 'cache', label: 'Edge / Hot Cache Layer', effect: 'Absorbs repeated reads & cuts p99', qpsMultiplier: 2.2, latencyDeltaMs: -6 },
        { id: 'dlq', label: 'Partitioning + DLQ Guard', effect: 'Prevents skew & poison-pill stalls', qpsMultiplier: 1.5, latencyDeltaMs: -2 },
      ],
      nodes: [
        { id: 'client', label: 'Clients', sublabel: 'Ingress', x: 70, y: 140, type: 'client' },
        { id: 'edge', label: 'Router / GW', sublabel: 'Auth & Key', x: 250, y: 140, type: 'edge' },
        { id: 'core', label: 'DE Engine', sublabel: 'Stateful', x: 450, y: 140, type: 'compute' },
        { id: 'db', label: 'Kafka Brokers', sublabel: 'Primary', x: 650, y: 140, type: 'db' },
      ],
      edges: [
        { from: 'client', to: 'edge', color: '#2563eb' },
        { from: 'edge', to: 'core', label: 'flow', color: '#059669' },
        { from: 'core', to: 'db', label: 'persist', color: '#7c3aed' },
      ],
    },
  },
  {
    id: 'de-30-21',
    track: 'DE',
    tier: 'Tier 2 · Composed',
    difficulty: 'Medium',
    title: 'Hudi vs Iceberg vs Delta Table Format Trade-Offs',
    topic: 'MOR/COW, Concurrency & Ecosystem Lock-In',
    estMinutes: 35,
    companies: ['Uber', 'Databricks'],
    summary: 'Interactive DE blueprint for Hudi vs Iceberg vs Delta Table Format Trade-Offs with live QPS simulation, flow walkthrough, and trade-offs.',
    flowDescription: 'Clients/Producers -> Edge/Ingestion Router -> Stateful Processing & Cache -> Open Table Lake (with async DLQ/telemetry fallback).',
    conceptsUsed: ['MOR/COW', 'Concurrency', 'Ecosystem Lock-In'],
    approachSteps: [
      'Clarify SLA (p99 latency, throughput, consistency, and replay requirements).',
      'Trace the write/ingest path and read/serving path separately.',
      'Add caching, partitioning, idempotency, and DLQ/backpressure controls.'
    ],
    tricks: [
      'Isolate hot keys and bound state TTL before scaling compute nodes.'
    ],
    drawbacks: [
      'Over-indexing or tight synchronous coupling degrades tail latency under bursts.'
    ],
    systemBlueprint: {
      dbOptions: [
        { id: 'primary', label: 'Open Table Lake', maxQps: 135, baseLatencyMs: 20, strength: 'Optimized for primary DE workload', weakness: 'Needs partitioning/compaction at extreme spikes' },
        { id: 'alt', label: 'Sharded KV / Columnar', maxQps: 182, baseLatencyMs: 14, strength: 'Higher burst headroom', weakness: 'Eventual consistency & operational overhead' },
      ],
      toggles: [
        { id: 'cache', label: 'Edge / Hot Cache Layer', effect: 'Absorbs repeated reads & cuts p99', qpsMultiplier: 2.2, latencyDeltaMs: -6 },
        { id: 'dlq', label: 'Partitioning + DLQ Guard', effect: 'Prevents skew & poison-pill stalls', qpsMultiplier: 1.5, latencyDeltaMs: -2 },
      ],
      nodes: [
        { id: 'client', label: 'Clients', sublabel: 'Ingress', x: 70, y: 140, type: 'client' },
        { id: 'edge', label: 'Router / GW', sublabel: 'Auth & Key', x: 250, y: 140, type: 'edge' },
        { id: 'core', label: 'DE Engine', sublabel: 'Stateful', x: 450, y: 140, type: 'compute' },
        { id: 'db', label: 'Open Table Lake', sublabel: 'Primary', x: 650, y: 140, type: 'db' },
      ],
      edges: [
        { from: 'client', to: 'edge', color: '#2563eb' },
        { from: 'edge', to: 'core', label: 'flow', color: '#059669' },
        { from: 'core', to: 'db', label: 'persist', color: '#7c3aed' },
      ],
    },
  },
  {
    id: 'de-30-22',
    track: 'DE',
    tier: 'Tier 3 · Flagship',
    difficulty: 'Hard',
    title: 'Lambda to Kappa Migration for Fraud Features',
    topic: 'Unified Feature Code & Replay Parity',
    estMinutes: 50,
    companies: ['Stripe', 'PayPal'],
    summary: 'Interactive DE blueprint for Lambda to Kappa Migration for Fraud Features with live QPS simulation, flow walkthrough, and trade-offs.',
    flowDescription: 'Clients/Producers -> Edge/Ingestion Router -> Stateful Processing & Cache -> Kafka + Flink (with async DLQ/telemetry fallback).',
    conceptsUsed: ['Unified Feature Code', 'Replay Parity'],
    approachSteps: [
      'Clarify SLA (p99 latency, throughput, consistency, and replay requirements).',
      'Trace the write/ingest path and read/serving path separately.',
      'Add caching, partitioning, idempotency, and DLQ/backpressure controls.'
    ],
    tricks: [
      'Isolate hot keys and bound state TTL before scaling compute nodes.'
    ],
    drawbacks: [
      'Over-indexing or tight synchronous coupling degrades tail latency under bursts.'
    ],
    systemBlueprint: {
      dbOptions: [
        { id: 'primary', label: 'Kafka + Flink', maxQps: 160, baseLatencyMs: 13, strength: 'Optimized for primary DE workload', weakness: 'Needs partitioning/compaction at extreme spikes' },
        { id: 'alt', label: 'Sharded KV / Columnar', maxQps: 216, baseLatencyMs: 9, strength: 'Higher burst headroom', weakness: 'Eventual consistency & operational overhead' },
      ],
      toggles: [
        { id: 'cache', label: 'Edge / Hot Cache Layer', effect: 'Absorbs repeated reads & cuts p99', qpsMultiplier: 2.2, latencyDeltaMs: -6 },
        { id: 'dlq', label: 'Partitioning + DLQ Guard', effect: 'Prevents skew & poison-pill stalls', qpsMultiplier: 1.5, latencyDeltaMs: -2 },
      ],
      nodes: [
        { id: 'client', label: 'Clients', sublabel: 'Ingress', x: 70, y: 140, type: 'client' },
        { id: 'edge', label: 'Router / GW', sublabel: 'Auth & Key', x: 250, y: 140, type: 'edge' },
        { id: 'core', label: 'DE Engine', sublabel: 'Stateful', x: 450, y: 140, type: 'compute' },
        { id: 'db', label: 'Kafka + Flink', sublabel: 'Primary', x: 650, y: 140, type: 'db' },
      ],
      edges: [
        { from: 'client', to: 'edge', color: '#2563eb' },
        { from: 'edge', to: 'core', label: 'flow', color: '#059669' },
        { from: 'core', to: 'db', label: 'persist', color: '#7c3aed' },
      ],
    },
  },
  {
    id: 'de-30-23',
    track: 'DE',
    tier: 'Tier 2 · Composed',
    difficulty: 'Medium',
    title: 'Nested JSON / Avro Flattening & Schema Drift',
    topic: 'Evolution Rules, Variant Types & DLQ',
    estMinutes: 35,
    companies: ['Snowflake', 'Swiggy'],
    summary: 'Interactive DE blueprint for Nested JSON / Avro Flattening & Schema Drift with live QPS simulation, flow walkthrough, and trade-offs.',
    flowDescription: 'Clients/Producers -> Edge/Ingestion Router -> Stateful Processing & Cache -> Lakehouse Ingest (with async DLQ/telemetry fallback).',
    conceptsUsed: ['Evolution Rules', 'Variant Types', 'DLQ'],
    approachSteps: [
      'Clarify SLA (p99 latency, throughput, consistency, and replay requirements).',
      'Trace the write/ingest path and read/serving path separately.',
      'Add caching, partitioning, idempotency, and DLQ/backpressure controls.'
    ],
    tricks: [
      'Isolate hot keys and bound state TTL before scaling compute nodes.'
    ],
    drawbacks: [
      'Over-indexing or tight synchronous coupling degrades tail latency under bursts.'
    ],
    systemBlueprint: {
      dbOptions: [
        { id: 'primary', label: 'Lakehouse Ingest', maxQps: 130, baseLatencyMs: 22, strength: 'Optimized for primary DE workload', weakness: 'Needs partitioning/compaction at extreme spikes' },
        { id: 'alt', label: 'Sharded KV / Columnar', maxQps: 176, baseLatencyMs: 15, strength: 'Higher burst headroom', weakness: 'Eventual consistency & operational overhead' },
      ],
      toggles: [
        { id: 'cache', label: 'Edge / Hot Cache Layer', effect: 'Absorbs repeated reads & cuts p99', qpsMultiplier: 2.2, latencyDeltaMs: -6 },
        { id: 'dlq', label: 'Partitioning + DLQ Guard', effect: 'Prevents skew & poison-pill stalls', qpsMultiplier: 1.5, latencyDeltaMs: -2 },
      ],
      nodes: [
        { id: 'client', label: 'Clients', sublabel: 'Ingress', x: 70, y: 140, type: 'client' },
        { id: 'edge', label: 'Router / GW', sublabel: 'Auth & Key', x: 250, y: 140, type: 'edge' },
        { id: 'core', label: 'DE Engine', sublabel: 'Stateful', x: 450, y: 140, type: 'compute' },
        { id: 'db', label: 'Lakehouse Ingest', sublabel: 'Primary', x: 650, y: 140, type: 'db' },
      ],
      edges: [
        { from: 'client', to: 'edge', color: '#2563eb' },
        { from: 'edge', to: 'core', label: 'flow', color: '#059669' },
        { from: 'core', to: 'db', label: 'persist', color: '#7c3aed' },
      ],
    },
  },
  {
    id: 'de-30-24',
    track: 'DE',
    tier: 'Tier 2 · Composed',
    difficulty: 'Medium',
    title: 'Pre-Aggregated Cube Serving for Dashboards',
    topic: 'Rollup Hierarchies, Cache TTL & Refresh',
    estMinutes: 35,
    companies: ['Apache Pinot', 'Meta'],
    summary: 'Interactive DE blueprint for Pre-Aggregated Cube Serving for Dashboards with live QPS simulation, flow walkthrough, and trade-offs.',
    flowDescription: 'Clients/Producers -> Edge/Ingestion Router -> Stateful Processing & Cache -> Pinot / Druid (with async DLQ/telemetry fallback).',
    conceptsUsed: ['Rollup Hierarchies', 'Cache TTL', 'Refresh'],
    approachSteps: [
      'Clarify SLA (p99 latency, throughput, consistency, and replay requirements).',
      'Trace the write/ingest path and read/serving path separately.',
      'Add caching, partitioning, idempotency, and DLQ/backpressure controls.'
    ],
    tricks: [
      'Isolate hot keys and bound state TTL before scaling compute nodes.'
    ],
    drawbacks: [
      'Over-indexing or tight synchronous coupling degrades tail latency under bursts.'
    ],
    systemBlueprint: {
      dbOptions: [
        { id: 'primary', label: 'Pinot / Druid', maxQps: 175, baseLatencyMs: 12, strength: 'Optimized for primary DE workload', weakness: 'Needs partitioning/compaction at extreme spikes' },
        { id: 'alt', label: 'Sharded KV / Columnar', maxQps: 236, baseLatencyMs: 8, strength: 'Higher burst headroom', weakness: 'Eventual consistency & operational overhead' },
      ],
      toggles: [
        { id: 'cache', label: 'Edge / Hot Cache Layer', effect: 'Absorbs repeated reads & cuts p99', qpsMultiplier: 2.2, latencyDeltaMs: -6 },
        { id: 'dlq', label: 'Partitioning + DLQ Guard', effect: 'Prevents skew & poison-pill stalls', qpsMultiplier: 1.5, latencyDeltaMs: -2 },
      ],
      nodes: [
        { id: 'client', label: 'Clients', sublabel: 'Ingress', x: 70, y: 140, type: 'client' },
        { id: 'edge', label: 'Router / GW', sublabel: 'Auth & Key', x: 250, y: 140, type: 'edge' },
        { id: 'core', label: 'DE Engine', sublabel: 'Stateful', x: 450, y: 140, type: 'compute' },
        { id: 'db', label: 'Pinot / Druid', sublabel: 'Primary', x: 650, y: 140, type: 'db' },
      ],
      edges: [
        { from: 'client', to: 'edge', color: '#2563eb' },
        { from: 'edge', to: 'core', label: 'flow', color: '#059669' },
        { from: 'core', to: 'db', label: 'persist', color: '#7c3aed' },
      ],
    },
  },
  {
    id: 'de-30-25',
    track: 'DE',
    tier: 'Tier 2 · Composed',
    difficulty: 'Medium',
    title: 'Cold Storage Tiering & Replay Cost Control',
    topic: 'Glacier/Archive Lifecycle & Selective Scan',
    estMinutes: 35,
    companies: ['AWS', 'Netflix'],
    summary: 'Interactive DE blueprint for Cold Storage Tiering & Replay Cost Control with live QPS simulation, flow walkthrough, and trade-offs.',
    flowDescription: 'Clients/Producers -> Edge/Ingestion Router -> Stateful Processing & Cache -> Tiered Object Store (with async DLQ/telemetry fallback).',
    conceptsUsed: ['Glacier/Archive Lifecycle', 'Selective Scan'],
    approachSteps: [
      'Clarify SLA (p99 latency, throughput, consistency, and replay requirements).',
      'Trace the write/ingest path and read/serving path separately.',
      'Add caching, partitioning, idempotency, and DLQ/backpressure controls.'
    ],
    tricks: [
      'Isolate hot keys and bound state TTL before scaling compute nodes.'
    ],
    drawbacks: [
      'Over-indexing or tight synchronous coupling degrades tail latency under bursts.'
    ],
    systemBlueprint: {
      dbOptions: [
        { id: 'primary', label: 'Tiered Object Store', maxQps: 125, baseLatencyMs: 35, strength: 'Optimized for primary DE workload', weakness: 'Needs partitioning/compaction at extreme spikes' },
        { id: 'alt', label: 'Sharded KV / Columnar', maxQps: 169, baseLatencyMs: 25, strength: 'Higher burst headroom', weakness: 'Eventual consistency & operational overhead' },
      ],
      toggles: [
        { id: 'cache', label: 'Edge / Hot Cache Layer', effect: 'Absorbs repeated reads & cuts p99', qpsMultiplier: 2.2, latencyDeltaMs: -6 },
        { id: 'dlq', label: 'Partitioning + DLQ Guard', effect: 'Prevents skew & poison-pill stalls', qpsMultiplier: 1.5, latencyDeltaMs: -2 },
      ],
      nodes: [
        { id: 'client', label: 'Clients', sublabel: 'Ingress', x: 70, y: 140, type: 'client' },
        { id: 'edge', label: 'Router / GW', sublabel: 'Auth & Key', x: 250, y: 140, type: 'edge' },
        { id: 'core', label: 'DE Engine', sublabel: 'Stateful', x: 450, y: 140, type: 'compute' },
        { id: 'db', label: 'Tiered Object St', sublabel: 'Primary', x: 650, y: 140, type: 'db' },
      ],
      edges: [
        { from: 'client', to: 'edge', color: '#2563eb' },
        { from: 'edge', to: 'core', label: 'flow', color: '#059669' },
        { from: 'core', to: 'db', label: 'persist', color: '#7c3aed' },
      ],
    },
  },
  {
    id: 'de-30-26',
    track: 'DE',
    tier: 'Tier 2 · Composed',
    difficulty: 'Medium',
    title: 'Distributed Rate-Limited API Ingestion Connectors',
    topic: 'Checkpoints, Backoff & Token Buckets',
    estMinutes: 35,
    companies: ['Fivetran', 'Airbyte'],
    summary: 'Interactive DE blueprint for Distributed Rate-Limited API Ingestion Connectors with live QPS simulation, flow walkthrough, and trade-offs.',
    flowDescription: 'Clients/Producers -> Edge/Ingestion Router -> Stateful Processing & Cache -> Connector Workers (with async DLQ/telemetry fallback).',
    conceptsUsed: ['Checkpoints', 'Backoff', 'Token Buckets'],
    approachSteps: [
      'Clarify SLA (p99 latency, throughput, consistency, and replay requirements).',
      'Trace the write/ingest path and read/serving path separately.',
      'Add caching, partitioning, idempotency, and DLQ/backpressure controls.'
    ],
    tricks: [
      'Isolate hot keys and bound state TTL before scaling compute nodes.'
    ],
    drawbacks: [
      'Over-indexing or tight synchronous coupling degrades tail latency under bursts.'
    ],
    systemBlueprint: {
      dbOptions: [
        { id: 'primary', label: 'Connector Workers', maxQps: 105, baseLatencyMs: 30, strength: 'Optimized for primary DE workload', weakness: 'Needs partitioning/compaction at extreme spikes' },
        { id: 'alt', label: 'Sharded KV / Columnar', maxQps: 142, baseLatencyMs: 21, strength: 'Higher burst headroom', weakness: 'Eventual consistency & operational overhead' },
      ],
      toggles: [
        { id: 'cache', label: 'Edge / Hot Cache Layer', effect: 'Absorbs repeated reads & cuts p99', qpsMultiplier: 2.2, latencyDeltaMs: -6 },
        { id: 'dlq', label: 'Partitioning + DLQ Guard', effect: 'Prevents skew & poison-pill stalls', qpsMultiplier: 1.5, latencyDeltaMs: -2 },
      ],
      nodes: [
        { id: 'client', label: 'Clients', sublabel: 'Ingress', x: 70, y: 140, type: 'client' },
        { id: 'edge', label: 'Router / GW', sublabel: 'Auth & Key', x: 250, y: 140, type: 'edge' },
        { id: 'core', label: 'DE Engine', sublabel: 'Stateful', x: 450, y: 140, type: 'compute' },
        { id: 'db', label: 'Connector Worker', sublabel: 'Primary', x: 650, y: 140, type: 'db' },
      ],
      edges: [
        { from: 'client', to: 'edge', color: '#2563eb' },
        { from: 'edge', to: 'core', label: 'flow', color: '#059669' },
        { from: 'core', to: 'db', label: 'persist', color: '#7c3aed' },
      ],
    },
  },
  {
    id: 'de-30-27',
    track: 'DE',
    tier: 'Tier 3 · Flagship',
    difficulty: 'Hard',
    title: 'Sessionization of Clickstream Events in SQL/Flink',
    topic: 'Gap Windows, User Keys & Late Merge',
    estMinutes: 50,
    companies: ['Amplitude', 'Meta'],
    summary: 'Interactive DE blueprint for Sessionization of Clickstream Events in SQL/Flink with live QPS simulation, flow walkthrough, and trade-offs.',
    flowDescription: 'Clients/Producers -> Edge/Ingestion Router -> Stateful Processing & Cache -> Flink Session Store (with async DLQ/telemetry fallback).',
    conceptsUsed: ['Gap Windows', 'User Keys', 'Late Merge'],
    approachSteps: [
      'Clarify SLA (p99 latency, throughput, consistency, and replay requirements).',
      'Trace the write/ingest path and read/serving path separately.',
      'Add caching, partitioning, idempotency, and DLQ/backpressure controls.'
    ],
    tricks: [
      'Isolate hot keys and bound state TTL before scaling compute nodes.'
    ],
    drawbacks: [
      'Over-indexing or tight synchronous coupling degrades tail latency under bursts.'
    ],
    systemBlueprint: {
      dbOptions: [
        { id: 'primary', label: 'Flink Session Store', maxQps: 150, baseLatencyMs: 16, strength: 'Optimized for primary DE workload', weakness: 'Needs partitioning/compaction at extreme spikes' },
        { id: 'alt', label: 'Sharded KV / Columnar', maxQps: 203, baseLatencyMs: 11, strength: 'Higher burst headroom', weakness: 'Eventual consistency & operational overhead' },
      ],
      toggles: [
        { id: 'cache', label: 'Edge / Hot Cache Layer', effect: 'Absorbs repeated reads & cuts p99', qpsMultiplier: 2.2, latencyDeltaMs: -6 },
        { id: 'dlq', label: 'Partitioning + DLQ Guard', effect: 'Prevents skew & poison-pill stalls', qpsMultiplier: 1.5, latencyDeltaMs: -2 },
      ],
      nodes: [
        { id: 'client', label: 'Clients', sublabel: 'Ingress', x: 70, y: 140, type: 'client' },
        { id: 'edge', label: 'Router / GW', sublabel: 'Auth & Key', x: 250, y: 140, type: 'edge' },
        { id: 'core', label: 'DE Engine', sublabel: 'Stateful', x: 450, y: 140, type: 'compute' },
        { id: 'db', label: 'Flink Session St', sublabel: 'Primary', x: 650, y: 140, type: 'db' },
      ],
      edges: [
        { from: 'client', to: 'edge', color: '#2563eb' },
        { from: 'edge', to: 'core', label: 'flow', color: '#059669' },
        { from: 'core', to: 'db', label: 'persist', color: '#7c3aed' },
      ],
    },
  },
  {
    id: 'de-30-28',
    track: 'DE',
    tier: 'Tier 2 · Composed',
    difficulty: 'Medium',
    title: 'Zero-Copy Sharing Between Engineering & BI',
    topic: 'Catalog Federation & Row-Level Policies',
    estMinutes: 35,
    companies: ['Databricks', 'Snowflake'],
    summary: 'Interactive DE blueprint for Zero-Copy Sharing Between Engineering & BI with live QPS simulation, flow walkthrough, and trade-offs.',
    flowDescription: 'Clients/Producers -> Edge/Ingestion Router -> Stateful Processing & Cache -> Unity / Iceberg (with async DLQ/telemetry fallback).',
    conceptsUsed: ['Catalog Federation', 'Row-Level Policies'],
    approachSteps: [
      'Clarify SLA (p99 latency, throughput, consistency, and replay requirements).',
      'Trace the write/ingest path and read/serving path separately.',
      'Add caching, partitioning, idempotency, and DLQ/backpressure controls.'
    ],
    tricks: [
      'Isolate hot keys and bound state TTL before scaling compute nodes.'
    ],
    drawbacks: [
      'Over-indexing or tight synchronous coupling degrades tail latency under bursts.'
    ],
    systemBlueprint: {
      dbOptions: [
        { id: 'primary', label: 'Unity / Iceberg', maxQps: 140, baseLatencyMs: 19, strength: 'Optimized for primary DE workload', weakness: 'Needs partitioning/compaction at extreme spikes' },
        { id: 'alt', label: 'Sharded KV / Columnar', maxQps: 189, baseLatencyMs: 13, strength: 'Higher burst headroom', weakness: 'Eventual consistency & operational overhead' },
      ],
      toggles: [
        { id: 'cache', label: 'Edge / Hot Cache Layer', effect: 'Absorbs repeated reads & cuts p99', qpsMultiplier: 2.2, latencyDeltaMs: -6 },
        { id: 'dlq', label: 'Partitioning + DLQ Guard', effect: 'Prevents skew & poison-pill stalls', qpsMultiplier: 1.5, latencyDeltaMs: -2 },
      ],
      nodes: [
        { id: 'client', label: 'Clients', sublabel: 'Ingress', x: 70, y: 140, type: 'client' },
        { id: 'edge', label: 'Router / GW', sublabel: 'Auth & Key', x: 250, y: 140, type: 'edge' },
        { id: 'core', label: 'DE Engine', sublabel: 'Stateful', x: 450, y: 140, type: 'compute' },
        { id: 'db', label: 'Unity / Iceberg', sublabel: 'Primary', x: 650, y: 140, type: 'db' },
      ],
      edges: [
        { from: 'client', to: 'edge', color: '#2563eb' },
        { from: 'edge', to: 'core', label: 'flow', color: '#059669' },
        { from: 'core', to: 'db', label: 'persist', color: '#7c3aed' },
      ],
    },
  },
  {
    id: 'de-30-29',
    track: 'DE',
    tier: 'Tier 2 · Composed',
    difficulty: 'Medium',
    title: 'Handling Poison Pill Messages in Streaming',
    topic: 'Schema Validation, Quarantine & Replay CLI',
    estMinutes: 35,
    companies: ['Confluent', 'Uber'],
    summary: 'Interactive DE blueprint for Handling Poison Pill Messages in Streaming with live QPS simulation, flow walkthrough, and trade-offs.',
    flowDescription: 'Clients/Producers -> Edge/Ingestion Router -> Stateful Processing & Cache -> Kafka + DLQ (with async DLQ/telemetry fallback).',
    conceptsUsed: ['Schema Validation', 'Quarantine', 'Replay CLI'],
    approachSteps: [
      'Clarify SLA (p99 latency, throughput, consistency, and replay requirements).',
      'Trace the write/ingest path and read/serving path separately.',
      'Add caching, partitioning, idempotency, and DLQ/backpressure controls.'
    ],
    tricks: [
      'Isolate hot keys and bound state TTL before scaling compute nodes.'
    ],
    drawbacks: [
      'Over-indexing or tight synchronous coupling degrades tail latency under bursts.'
    ],
    systemBlueprint: {
      dbOptions: [
        { id: 'primary', label: 'Kafka + DLQ', maxQps: 160, baseLatencyMs: 14, strength: 'Optimized for primary DE workload', weakness: 'Needs partitioning/compaction at extreme spikes' },
        { id: 'alt', label: 'Sharded KV / Columnar', maxQps: 216, baseLatencyMs: 10, strength: 'Higher burst headroom', weakness: 'Eventual consistency & operational overhead' },
      ],
      toggles: [
        { id: 'cache', label: 'Edge / Hot Cache Layer', effect: 'Absorbs repeated reads & cuts p99', qpsMultiplier: 2.2, latencyDeltaMs: -6 },
        { id: 'dlq', label: 'Partitioning + DLQ Guard', effect: 'Prevents skew & poison-pill stalls', qpsMultiplier: 1.5, latencyDeltaMs: -2 },
      ],
      nodes: [
        { id: 'client', label: 'Clients', sublabel: 'Ingress', x: 70, y: 140, type: 'client' },
        { id: 'edge', label: 'Router / GW', sublabel: 'Auth & Key', x: 250, y: 140, type: 'edge' },
        { id: 'core', label: 'DE Engine', sublabel: 'Stateful', x: 450, y: 140, type: 'compute' },
        { id: 'db', label: 'Kafka + DLQ', sublabel: 'Primary', x: 650, y: 140, type: 'db' },
      ],
      edges: [
        { from: 'client', to: 'edge', color: '#2563eb' },
        { from: 'edge', to: 'core', label: 'flow', color: '#059669' },
        { from: 'core', to: 'db', label: 'persist', color: '#7c3aed' },
      ],
    },
  },
  {
    id: 'de-30-30',
    track: 'DE',
    tier: 'Tier 3 · Flagship',
    difficulty: 'Hard',
    title: 'Real-Time Inventory Snapshot from Binlog',
    topic: 'State Compaction, Snapshots & Drift Audit',
    estMinutes: 50,
    companies: ['Amazon', 'Shopify'],
    summary: 'Interactive DE blueprint for Real-Time Inventory Snapshot from Binlog with live QPS simulation, flow walkthrough, and trade-offs.',
    flowDescription: 'Clients/Producers -> Edge/Ingestion Router -> Stateful Processing & Cache -> CDC + KV Sink (with async DLQ/telemetry fallback).',
    conceptsUsed: ['State Compaction', 'Snapshots', 'Drift Audit'],
    approachSteps: [
      'Clarify SLA (p99 latency, throughput, consistency, and replay requirements).',
      'Trace the write/ingest path and read/serving path separately.',
      'Add caching, partitioning, idempotency, and DLQ/backpressure controls.'
    ],
    tricks: [
      'Isolate hot keys and bound state TTL before scaling compute nodes.'
    ],
    drawbacks: [
      'Over-indexing or tight synchronous coupling degrades tail latency under bursts.'
    ],
    systemBlueprint: {
      dbOptions: [
        { id: 'primary', label: 'CDC + KV Sink', maxQps: 145, baseLatencyMs: 17, strength: 'Optimized for primary DE workload', weakness: 'Needs partitioning/compaction at extreme spikes' },
        { id: 'alt', label: 'Sharded KV / Columnar', maxQps: 196, baseLatencyMs: 12, strength: 'Higher burst headroom', weakness: 'Eventual consistency & operational overhead' },
      ],
      toggles: [
        { id: 'cache', label: 'Edge / Hot Cache Layer', effect: 'Absorbs repeated reads & cuts p99', qpsMultiplier: 2.2, latencyDeltaMs: -6 },
        { id: 'dlq', label: 'Partitioning + DLQ Guard', effect: 'Prevents skew & poison-pill stalls', qpsMultiplier: 1.5, latencyDeltaMs: -2 },
      ],
      nodes: [
        { id: 'client', label: 'Clients', sublabel: 'Ingress', x: 70, y: 140, type: 'client' },
        { id: 'edge', label: 'Router / GW', sublabel: 'Auth & Key', x: 250, y: 140, type: 'edge' },
        { id: 'core', label: 'DE Engine', sublabel: 'Stateful', x: 450, y: 140, type: 'compute' },
        { id: 'db', label: 'CDC + KV Sink', sublabel: 'Primary', x: 650, y: 140, type: 'db' },
      ],
      edges: [
        { from: 'client', to: 'edge', color: '#2563eb' },
        { from: 'edge', to: 'core', label: 'flow', color: '#059669' },
        { from: 'core', to: 'db', label: 'persist', color: '#7c3aed' },
      ],
    },
  }
];

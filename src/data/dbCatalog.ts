export type ComponentSlot =
  | 'Client / Edge'
  | 'API / Compute'
  | 'Cache Layer'
  | 'Primary Store'
  | 'Stream / Log'
  | 'Analytical / Lake';

export interface DbEngineSpec {
  id: string;
  name: string;
  slot: ComponentSlot;
  storageEngine: string;
  consistencyModel: string;
  typicalLatency: string;
  readQpsAnchor: string;
  writeQpsAnchor: string;
  bestFor: string[];
  avoidWhen: string[];
  ddiaPointers: string[];
  failureModes: string[];
  estimatedP99Ms: number;
  maxSustainedQps: number;
  operationalComplexity: number; // 1-5
}

export const DB_CATALOG: DbEngineSpec[] = [
  {
    id: 'postgres',
    name: 'PostgreSQL (Primary + Read Replicas)',
    slot: 'Primary Store',
    storageEngine: 'Heap + B-Tree indexes + MVCC + WAL',
    consistencyModel: 'ACID / Read Committed to Serializable',
    typicalLatency: '1–10 ms (indexed)',
    readQpsAnchor: '10k–50k+ QPS (with replicas & pooler)',
    writeQpsAnchor: '2k–15k QPS (single primary; partition for more)',
    bestFor: [
      'Financial ledgers, orders, foreign keys, relational joins',
      'Strong constraints, idempotency keys, transactional outbox',
    ],
    avoidWhen: [
      'Unbounded multi-terabyte raw clickstream ingestion on one node',
      'Write-heavy global multi-region active-active without sharding',
    ],
    ddiaPointers: [
      'B-trees overwrite pages in place and require a WAL so crashes do not corrupt indexes.',
      'MVCC avoids reader/writer blocking, but dead tuples need VACUUM to prevent bloat.',
      'Use PgBouncer/transaction pooling—connection count is not free concurrency.',
    ],
    failureModes: ['XID wraparound / vacuum lag', 'Lock queue cascades', 'Long ALTER TABLE locks'],
    estimatedP99Ms: 14,
    maxSustainedQps: 25000,
    operationalComplexity: 2,
  },
  {
    id: 'scylla-cassandra',
    name: 'Cassandra / ScyllaDB',
    slot: 'Primary Store',
    storageEngine: 'LSM-Tree (MemTable + SSTables + CommitLog)',
    consistencyModel: 'Tunable quorum (LOCAL_QUORUM, ONE, ALL)',
    typicalLatency: '1–8 ms (Scylla) / 5–20 ms (Cassandra)',
    readQpsAnchor: '50k–500k+ QPS across cluster',
    writeQpsAnchor: '100k–1M+ QPS (append-friendly)',
    bestFor: [
      'Time-series, IoT telemetry, chat history, high-write KV by partition key',
      'Multi-AZ availability where linear write scaling matters',
    ],
    avoidWhen: [
      'Ad-hoc joins, arbitrary secondary filters, or heavy read-before-write LWTs',
      'Unbounded wide partitions (hot-partition tombstones)',
    ],
    ddiaPointers: [
      'LSM trees turn random writes into sequential SSTable flushes, trading read & compaction work.',
      'Data modeling is strictly query-driven: design partition keys to avoid hot spots and ALLOW FILTERING.',
      'Tombstones are markers, not deletions—read amplification spikes if TTLs/deletes are sloppy.',
    ],
    failureModes: ['Compaction backpressure', 'Tombstone read timeouts', 'Repair / hinted handoff lag'],
    estimatedP99Ms: 11,
    maxSustainedQps: 250000,
    operationalComplexity: 4,
  },
  {
    id: 'dynamodb',
    name: 'DynamoDB (Single-Table / Partitioned KV)',
    slot: 'Primary Store',
    storageEngine: 'Managed B-Tree/SSD storage nodes + Paxos replication',
    consistencyModel: 'Eventually consistent default; strong read option',
    typicalLatency: '2–10 ms single-digit',
    readQpsAnchor: '100k+ QPS (provisioned/on-demand with DAX/cache)',
    writeQpsAnchor: '50k–200k+ QPS (watch adaptive capacity on hot keys)',
    bestFor: [
      'Predictable PK/SK access patterns, serverless/managed ops',
      'Session state, cart items, workflow state machines',
    ],
    avoidWhen: [
      'Complex analytical aggregations or changing ad-hoc query shapes',
      'Strict cross-table SQL transactions at massive fan-out',
    ],
    ddiaPointers: [
      'Partitioning + leaderless/quorum replication still suffers from skew if keys are un-salted.',
      'Conditional writes act as compare-and-set linearizability primitives per item.',
    ],
    failureModes: ['Throttled hot partitions', 'GSI replication lag', 'Item size / projection bloat'],
    estimatedP99Ms: 9,
    maxSustainedQps: 150000,
    operationalComplexity: 1,
  },
  {
    id: 'redis-cluster',
    name: 'Redis Cluster (In-Memory + AOF/RDB)',
    slot: 'Cache Layer',
    storageEngine: 'RAM hash/skip-list/zset + optional persistence',
    consistencyModel: 'Async replica failover (can lose un-replicated writes)',
    typicalLatency: '0.2–1.5 ms',
    readQpsAnchor: '200k–1M+ QPS across shards',
    writeQpsAnchor: '100k–500k+ QPS (pipelined/Lua)',
    bestFor: [
      'Hot read-through caches, rate limiters, leaderboards, locks (with caveats)',
      'Sub-ms feature lookups before DB calls',
    ],
    avoidWhen: [
      'Sole durable source of truth for money or non-reconstructible state',
      'Huge values causing eviction thrash and network stalls',
    ],
    ddiaPointers: [
      'Caches are derived state (like DDIA indexes)—invalidations and stampedes are the hard part.',
      'Add TTL jitter + singleflight coalescing so cold starts do not DDoS the primary DB.',
    ],
    failureModes: ['Cache stampede / thundering herd', 'Split-brain on async failover', 'Hot-key shard pinning'],
    estimatedP99Ms: 2,
    maxSustainedQps: 500000,
    operationalComplexity: 2,
  },
  {
    id: 'kafka',
    name: 'Apache Kafka (Partitioned Commit Log)',
    slot: 'Stream / Log',
    storageEngine: 'Segmented append-only logs + OS page cache + zero-copy',
    consistencyModel: 'Per-partition ordered log; ISR replication + acks=all',
    typicalLatency: '2–15 ms end-to-end (batching dependent)',
    readQpsAnchor: '500k+ msg/s fan-out (page-cache served)',
    writeQpsAnchor: '100k–1M+ msg/s across brokers',
    bestFor: [
      'Event backbone, CDC transport, replayable consumers, decoupling spikes',
      'Transactional outbox fan-out to microservices & lakes',
    ],
    avoidWhen: [
      'Random point lookups by secondary key or low-latency OLTP SQL',
      'Global total ordering across unrelated tenants in one topic',
    ],
    ddiaPointers: [
      'DDIA Ch. 11: separating the log from DB state lets you rebuild derived indexes and caches.',
      'At-least-once + idempotent consumers/dedup keys beats fragile distributed 2PC.',
    ],
    failureModes: ['Hot-key partition lag', 'Consumer GC rebalance storms', 'ISR shrink / under-replicated partitions'],
    estimatedP99Ms: 12,
    maxSustainedQps: 400000,
    operationalComplexity: 3,
  },
  {
    id: 'iceberg-lake',
    name: 'Apache Iceberg / ClickHouse (OLAP & Lakehouse)',
    slot: 'Analytical / Lake',
    storageEngine: 'Columnar Parquet/MergeTree + manifest snapshots',
    consistencyModel: 'Snapshot isolation / atomic metadata commits',
    typicalLatency: '50 ms (ClickHouse) – seconds (Lake SQL)',
    readQpsAnchor: 'Hundreds–thousands QPS (high concurrency needs serving tier)',
    writeQpsAnchor: 'Micro-batch / streaming appends (avoid 1-row/s files)',
    bestFor: [
      'Historical BI, ML backfills, CDC merges, time-travel, petabyte scans',
      'Real-time rollups & dashboards (ClickHouse)',
    ],
    avoidWhen: [
      'High-frequency row-level OLTP updates or per-user point auth checks',
    ],
    ddiaPointers: [
      'Columnar compression + predicate pushdown shrink I/O by 5–20x on wide analytical schemas.',
      'Decouple ingestion cadence from compaction so small files do not starve query planning.',
    ],
    failureModes: ['Small-file metadata explosion', 'Unpruned partition scans', 'Compaction I/O contention'],
    estimatedP99Ms: 180,
    maxSustainedQps: 20000,
    operationalComplexity: 3,
  },
];

export const SLOT_ALTERNATIVES: Record<ComponentSlot, { label: string; options: string[] }> = {
  'Client / Edge': { label: 'Client / Edge', options: ['CDN + WAF + Anycast', 'API Gateway + Token Bucket', 'Mobile/Web + Retry Jitter'] },
  'API / Compute': { label: 'API / Compute', options: ['Stateless JVM/Go + Circuit Breaker', 'Async Worker Pool + Backpressure', 'Edge Workers + Coalescing'] },
  'Cache Layer': { label: 'Cache Layer', options: ['Redis Cluster + Jitter', 'Local L1 + Redis L2', 'No Cache (Direct DB)'] },
  'Primary Store': { label: 'Primary Store', options: ['PostgreSQL + Replicas', 'Cassandra / ScyllaDB', 'DynamoDB KV'] },
  'Stream / Log': { label: 'Stream / Log', options: ['Kafka + Outbox CDC', 'SQS/PubSub + DLQ', 'Direct Sync (No Log)'] },
  'Analytical / Lake': { label: 'Analytical / Lake', options: ['Iceberg + Spark/Trino', 'ClickHouse Real-Time', 'Batch Warehouse Only'] },
};

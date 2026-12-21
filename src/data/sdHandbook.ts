export interface ExternalRef {
  label: string;
  url: string;
  kind: 'Spec' | 'Guide' | 'Benchmark' | 'Paper';
}

export interface LatencyEntry {
  operation: string;
  value: string;
  nsEquivalent: number;
  tier: 'CPU / Memory' | 'Local Storage' | 'Network' | 'Scale Math';
  impact: string;
  deepDescription: string;
  pointers: string[];
  refs: ExternalRef[];
}

export interface PlaybookRule {
  id: string;
  situation: string;
  choose: string;
  why: string;
  avoidWhen: string;
  refs: ExternalRef[];
}

export interface MistakeItem {
  id: string;
  mistake: string;
  severity: 'Critical' | 'High' | 'Medium';
  fix: string;
  l5Probe: string;
}

export interface DbPitfall {
  id: string;
  dbFamily: string;
  pitfall: string;
  symptom: string;
  mitigation: string;
}

export interface ProductionIncident {
  id: string;
  title: string;
  domain: 'Kafka & Streaming' | 'Databases & Storage' | 'Caching & APIs' | 'Lakehouse & Batch';
  severity: 'SEV-1' | 'SEV-2';
  symptoms: string;
  rootCause: string;
  immediateFix: string;
  preventiveGuardrail: string;
  interviewTakeaway: string;
}

export interface LimitSizeRow {
  entity: string;
  ruleOfThumb: string;
  notes: string;
}

export interface DbChooserRow {
  accessPattern: string;
  latencyTarget: string;
  primaryPick: string;
  secondaryPick: string;
  modelingRule: string;
}

export const LATENCY_NUMBERS: LatencyEntry[] = [
  {
    operation: 'L1 cache reference',
    value: '~0.5 ns',
    nsEquivalent: 0.5,
    tier: 'CPU / Memory',
    impact: 'Hot inner loops stay here.',
    deepDescription:
      'Private per-core instruction and data cache. In JVM/Spark/Kafka hot paths, keeping working sets small avoids pipeline stalls and memory bus saturation.',
    pointers: [
      'Avoid false sharing across threads (padding / @Contended).',
      'Prefer flat primitive arrays over boxed object graphs.',
      'Measure IPC & cache misses with perf / async-profiler.',
    ],
    refs: [
      { label: 'Latency Numbers Every Programmer Should Know', url: 'https://gist.github.com/jboner/2841832', kind: 'Benchmark' },
      { label: 'What Every Programmer Should Know About Memory', url: 'https://people.freebsd.org/~lstewart/articles/cpumemory.pdf', kind: 'Guide' },
    ],
  },
  {
    operation: 'Branch mispredict',
    value: '~5 ns',
    nsEquivalent: 5,
    tier: 'CPU / Memory',
    impact: '10x L1; avoid unpredictable branches in hot paths.',
    deepDescription:
      'When speculative execution guesses wrong, the CPU flushes instructions down the pipeline (~10-20 cycles). Data-dependent branches inside tight loops hurt throughput.',
    pointers: [
      'Sort keys before binary/branchy scans when amortised.',
      'Use branchless predicates or vectorized SIMD filters where applicable.',
      'Keep hot-path null/error checks predictable.',
    ],
    refs: [
      { label: 'Brendan Gregg Linux Perf', url: 'https://www.brendangregg.com/perf.html', kind: 'Guide' },
    ],
  },
  {
    operation: 'L2 cache reference',
    value: '~7 ns',
    nsEquivalent: 7,
    tier: 'CPU / Memory',
    impact: 'Contiguous arrays beat pointer chasing.',
    deepDescription:
      'Larger than L1 but still orders of magnitude faster than DRAM. Pointer-chasing structures (linked lists, unaligned trees) thrash both L1 and L2.',
    pointers: [
      'B-trees / cache-conscious layouts beat binary search trees.',
      'Batch record processing in columnar/vectorized chunks.',
    ],
    refs: [
      { label: 'Mechanical Sympathy', url: 'https://mechanical-sympathy.blogspot.com/', kind: 'Guide' },
    ],
  },
  {
    operation: 'Mutex lock / unlock (uncontended)',
    value: '~25 ns',
    nsEquivalent: 25,
    tier: 'CPU / Memory',
    impact: 'Contention spikes p99 fast; shard/partition locks.',
    deepDescription:
      'Fast-path CAS locks are cheap when uncontended, but under high thread counts kernel parking, futexes, and priority inversion destroy p99 latency.',
    pointers: [
      'Use Striped locks / ConcurrentHashMap / per-partition queues.',
      'Never perform network or disk I/O inside a lock.',
      'Prefer immutable snapshots or optimistic concurrency (CAS/versioning).',
    ],
    refs: [
      { label: 'Java Concurrency in Practice Notes', url: 'https://jcip.net/', kind: 'Guide' },
    ],
  },
  {
    operation: 'Main memory (RAM) reference',
    value: '~100 ns',
    nsEquivalent: 100,
    tier: 'CPU / Memory',
    impact: 'Great for hot indexes; watch JVM GC pauses.',
    deepDescription:
      'DRAM access is ~200x slower than L1. In distributed systems, RAM hosts buffer pools, memtables, and caches—but NUMA effects and GC stop-the-world pauses govern tail latency.',
    pointers: [
      'Account for OS page cache vs heap allocation.',
      'Size off-heap/RocksDB block cache explicitly.',
      'Track p99.9 GC pause budgets in SLA math.',
    ],
    refs: [
      { label: 'System Design Primer (Numbers)', url: 'https://github.com/donnemartin/system-design-primer#latency-numbers-every-programmer-should-know', kind: 'Guide' },
    ],
  },
  {
    operation: 'Sequential read 1 MB (RAM)',
    value: '~250 us',
    nsEquivalent: 250_000,
    tier: 'CPU / Memory',
    impact: 'Vectorized scans crush random lookups.',
    deepDescription:
      'Memory bandwidth and prefetchers shine on contiguous scans. In-memory columnar engines and ring buffers exploit this for analytics and log reads.',
    pointers: [
      'Align batch sizes to cache/page boundaries.',
      'Minimize unnecessary memory copies between serialization layers.',
    ],
    refs: [
      { label: 'Kleppmann DDIA', url: 'https://dataintensive.net/', kind: 'Guide' },
    ],
  },
  {
    operation: 'Same-DC RPC round trip',
    value: '~0.5 ms',
    nsEquivalent: 500_000,
    tier: 'Network',
    impact: 'Chained RPCs compound; batch or fan-out in parallel.',
    deepDescription:
      'A single internal call is sub-millisecond, but 15 sequential microservice hops add 7.5 ms before any DB work, plus serialization, TLS, and queue wait.',
    pointers: [
      'Fan out independent calls in parallel with bounded deadlines.',
      'Collapse chatty endpoints; propagate request budgets/cancellation.',
      'Watch tail amplification (p99 of 10 calls is much worse than 1 call).',
    ],
    refs: [
      { label: 'Tail at Scale (Dean & Barroso)', url: 'https://research.google/pubs/pub40801/', kind: 'Paper' },
    ],
  },
  {
    operation: 'NVMe SSD random read',
    value: '~16 us',
    nsEquivalent: 16_000,
    tier: 'Local Storage',
    impact: 'Viable for point reads with proper IOPS budget.',
    deepDescription:
      'Modern NVMe SSDs dramatically narrow the gap between disk and RAM for point lookups, enabling RocksDB/B-tree engines to hold larger working sets on flash.',
    pointers: [
      'Use Bloom filters to skip SSTables that do not contain the key.',
      'Monitor queue depth, IOPS throttling, and NVMe wear/GC.',
    ],
    refs: [
      { label: 'RocksDB Tuning Guide', url: 'https://github.com/facebook/rocksdb/wiki/RocksDB-Tuning-Guide', kind: 'Guide' },
    ],
  },
  {
    operation: 'Sequential read 1 MB (SSD)',
    value: '~1 ms',
    nsEquivalent: 1_000_000,
    tier: 'Local Storage',
    impact: 'Sweet spot for Parquet/ORC segments and WAL.',
    deepDescription:
      'Sequential flash reads sustain high MB/s throughput, making append-only commit logs, WAL catch-up, and columnar scans far cheaper than random reads.',
    pointers: [
      'Target 128 MB - 1 GB file sizes in lakehouse storage.',
      'Compact small streaming files asynchronously.',
    ],
    refs: [
      { label: 'Apache Iceberg Spec', url: 'https://iceberg.apache.org/spec/', kind: 'Spec' },
    ],
  },
  {
    operation: 'Snappy compress 1 MB',
    value: '~3 ms',
    nsEquivalent: 3_000_000,
    tier: 'CPU / Memory',
    impact: 'Enable on Kafka & object stores; avoid heavy Zstd on sync hot paths.',
    deepDescription:
      'Compression trades CPU for network/storage I/O. Fast codecs (LZ4/Snappy) often lower end-to-end latency on WAN or S3/HDFS transfers.',
    pointers: [
      'Benchmark CPU vs payload reduction on real JSON/Avro/Parquet samples.',
      'Enable producer batching so compression amortises across records.',
    ],
    refs: [
      { label: 'Kafka Documentation', url: 'https://kafka.apache.org/documentation/', kind: 'Spec' },
    ],
  },
  {
    operation: 'HDD seek',
    value: '~10 ms',
    nsEquivalent: 10_000_000,
    tier: 'Local Storage',
    impact: 'Append-only sequential writes only.',
    deepDescription:
      'Mechanical arm movement dominates HDD latency. Random writes destroy throughput; sequential appends keep HDDs viable for cold/archive tiers.',
    pointers: [
      'Never run un-partitioned random OLTP updates on spinning disks.',
      'Use tiered storage to move cold segments to object stores.',
    ],
    refs: [
      { label: 'Designing Data-Intensive Applications', url: 'https://dataintensive.net/', kind: 'Guide' },
    ],
  },
  {
    operation: 'Cross-continent RTT (US/EU/India)',
    value: '~150-250 ms',
    nsEquivalent: 180_000_000,
    tier: 'Network',
    impact: 'Avoid synchronous global quorum writes on user path.',
    deepDescription:
      'Speed of light in fiber sets a hard floor. Synchronous multi-region consensus adds one or more RTTs to every write.',
    pointers: [
      'Prefer regional leaders + async replication with clear staleness UX.',
      'Use edge CDNs, Anycast, and regional read replicas for reads.',
    ],
    refs: [
      { label: 'Spanner Paper', url: 'https://research.google/pubs/pub39966/', kind: 'Paper' },
    ],
  },
  {
    operation: 'Seconds in a day (QPS anchor)',
    value: '86,400 s (~1e5)',
    nsEquivalent: 1_000_000_000,
    tier: 'Scale Math',
    impact: '100k/day ~ 1.15 QPS; 8.64B/day ~ 100k QPS.',
    deepDescription:
      'Quick mental anchor for capacity estimation. Always multiply average QPS by 3x-5x for diurnal peaks and account for flash sales/retries.',
    pointers: [
      '1M/day ~ 11.6 QPS; 100M/day ~ 1.15k QPS.',
      'Separate read QPS, write QPS, and fan-out amplification.',
    ],
    refs: [
      { label: 'ByteByteGo System Design', url: 'https://bytebytego.com/', kind: 'Guide' },
    ],
  },
  {
    operation: '1 Gbps link practical ceiling',
    value: '~100-125 MB/s',
    nsEquivalent: 2_000_000_000,
    tier: 'Network',
    impact: 'Budget ~25% headroom for TLS, framing, retries.',
    deepDescription:
      'Bits vs bytes trip up candidates constantly. TCP windowing, packet loss, and TLS overhead cap usable throughput below raw line rate.',
    pointers: [
      'Convert Gbps -> GB/s by dividing by 8, then apply safety factor.',
      'Watch NIC/NAT conntrack saturation on fan-out proxies.',
    ],
    refs: [
      { label: 'High Scalability', url: 'https://highscalability.com/', kind: 'Guide' },
    ],
  },
  {
    operation: "Little's Law (L = lambda * W)",
    value: 'Concurrency = QPS * RT',
    nsEquivalent: 5_000_000_000,
    tier: 'Scale Math',
    impact: '10k QPS * 50ms = 500 in-flight requests.',
    deepDescription:
      'Relates arrival rate, service time, and concurrency for any stable queue. Explains why a 10x latency regression triggers thread/connection pool exhaustion.',
    pointers: [
      'Use p99/tail latency when sizing queues and backpressure buffers.',
      'Pair with bounded semaphores and circuit breakers.',
    ],
    refs: [
      { label: 'AWS Builders Library (Timeouts & Retries)', url: 'https://aws.amazon.com/builders-library/', kind: 'Guide' },
    ],
  },
  {
    operation: 'Bloom filter @ 1% FPR',
    value: '~9.6 bits / key',
    nsEquivalent: 8_000_000_000,
    tier: 'Scale Math',
    impact: '100M keys ~ 120 MB RAM to skip disk misses.',
    deepDescription:
      'Probabilistic membership filter that eliminates unnecessary disk/SSTable reads for non-existent keys with zero false negatives.',
    pointers: [
      '10x fewer false positives costs ~4.8 extra bits/key.',
      'Use partitioned/ribbon filters where memory is tight.',
    ],
    refs: [
      { label: 'Database Internals (Alex Petrov)', url: 'https://www.databass.dev/', kind: 'Guide' },
    ],
  },
];

export const WHAT_TO_USE_PLAYBOOK: PlaybookRule[] = [
  {
    id: 'p1',
    situation: 'High-throughput event ingestion & replayable consumers',
    choose: 'Kafka / Pulsar partitioned log + idempotent consumers',
    why: 'Ordered per partition key, durable retention, decoupled backpressure.',
    avoidWhen: 'You need transactional SQL joins across entities inside the broker.',
    refs: [{ label: 'Kafka Docs', url: 'https://kafka.apache.org/documentation/', kind: 'Spec' }],
  },
  {
    id: 'p2',
    situation: 'Strict financial ledger / double-entry balances',
    choose: 'PostgreSQL / NewSQL (SERIALIZABLE or ledger table + idempotency key)',
    why: 'ACID guarantees, auditability, deterministic reconciliation.',
    avoidWhen: 'Unbounded analytical scans over years of raw ticks.',
    refs: [{ label: 'PostgreSQL Docs', url: 'https://www.postgresql.org/docs/', kind: 'Spec' }],
  },
  {
    id: 'p3',
    situation: 'Hot read-through cache & distributed rate limiter',
    choose: 'Redis Cluster (Lua/atomic scripts + jittered TTL)',
    why: 'Sub-millisecond reads, atomic counters, sorted sets.',
    avoidWhen: 'Your dataset exceeds RAM budget with no eviction tolerance.',
    refs: [{ label: 'Redis Docs', url: 'https://redis.io/docs/latest/', kind: 'Spec' }],
  },
  {
    id: 'p4',
    situation: 'Lakehouse analytics, CDC merges & time-travel',
    choose: 'Apache Iceberg / Delta Lake on S3 + Hive/Catalog + Spark/Trino',
    why: 'Schema evolution, ACID commits, partition pruning, cheap object storage.',
    avoidWhen: 'Sub-10ms OLTP point updates per user.',
    refs: [{ label: 'Iceberg Spec', url: 'https://iceberg.apache.org/spec/', kind: 'Spec' }],
  },
  {
    id: 'p5',
    situation: 'Low-latency search, autocomplete & fuzzy filtering',
    choose: 'Elasticsearch / OpenSearch (async indexed from CDC)',
    why: 'Inverted indexes, analyzers, facets.',
    avoidWhen: 'Using it as the source of truth for writes.',
    refs: [{ label: 'OpenSearch Docs', url: 'https://opensearch.org/docs/latest/', kind: 'Spec' }],
  },
  {
    id: 'p6',
    situation: 'Wide-column time-series or massive key-range writes',
    choose: 'Cassandra / ScyllaDB / HBase',
    why: 'Linear write scaling via LSM trees and tunable consistency.',
    avoidWhen: 'Ad-hoc multi-column joins or unpredictable secondary filters.',
    refs: [{ label: 'ScyllaDB Docs', url: 'https://opensource.docs.scylladb.com/', kind: 'Spec' }],
  },
];

export const COMMON_DESIGN_MISTAKES: MistakeItem[] = [
  {
    id: 'm1',
    mistake: 'Designing for average QPS instead of peak + retry storms',
    severity: 'Critical',
    fix: 'Model 3x-5x diurnal peak, add circuit breakers, token buckets, and exponential backoff with jitter.',
    l5Probe: 'What happens when downstream p99 doubles and clients retry immediately?',
  },
  {
    id: 'm2',
    mistake: 'Ignoring hot-key / partition skew',
    severity: 'Critical',
    fix: 'Salt hot partition keys, separate VIP/celebrity tenants, or absorb reads in a local L1 cache.',
    l5Probe: 'How do you handle 1 tenant generating 40% of Kafka/DB traffic?',
  },
  {
    id: 'm3',
    mistake: 'Synchronous distributed transactions across microservices',
    severity: 'High',
    fix: 'Use Outbox pattern + async sagas + compensating actions + idempotency keys.',
    l5Probe: 'How do you prevent partial writes if the network drops after commit?',
  },
  {
    id: 'm4',
    mistake: 'Unbounded fan-out on reads or writes',
    severity: 'High',
    fix: 'Cap pagination, use hybrid push/pull fan-out, and enforce async queues for spikes.',
    l5Probe: 'What breaks first at 10x follower count?',
  },
  {
    id: 'm5',
    mistake: 'Skipping backfill, schema evolution & replay stories',
    severity: 'Medium',
    fix: 'Plan dual-writes, shadow reads, versioned Avro/Protobuf schemas, and dead-letter queues.',
    l5Probe: 'How do you backfill 2 years of data without starving live SLAs?',
  },
];

export const DB_PITFALLS: DbPitfall[] = [
  {
    id: 'db1',
    dbFamily: 'Relational (Postgres / MySQL)',
    pitfall: 'B-tree index bloat, lock contention & missing composite index order',
    symptom: 'Sudden p99 spikes during autovacuum/compaction or long ALTER TABLE locks.',
    mitigation: 'Keep transactions short, use online migrations, partition large tables, monitor bloat.',
  },
  {
    id: 'db2',
    dbFamily: 'LSM Databases (RocksDB / Cassandra / HBase)',
    pitfall: 'Write amplification, compaction stalls & tombstone storms',
    symptom: 'Read latency degrades sharply on range scans or deletes.',
    mitigation: 'Bound TTLs, avoid wide partitions, tune compaction & Bloom filters.',
  },
  {
    id: 'db3',
    dbFamily: 'Caching (Redis / Memcached)',
    pitfall: 'Cache stampede, thundering herd & silent eviction of hot keys',
    symptom: 'DB CPU hits 100% right after key expiry or failover.',
    mitigation: 'Singleflight/request coalescing, probabilistic early expiration, TTL jitter.',
  },
  {
    id: 'db4',
    dbFamily: 'Data Lake / Hive / Iceberg',
    pitfall: 'Small file explosion & partition skew',
    symptom: 'Metadata overhead, YARN/Spark OOMs, slow planning.',
    mitigation: 'Compact files asynchronously, use Z-order/bucketing, enforce query tags & pruning.',
  },
];

export const PRODUCTION_INCIDENTS: ProductionIncident[] = [
  {
    id: 'inc-kafka-skew',
    title: 'Hot-Key Kafka Consumer Lag & Rebalance Storm',
    domain: 'Kafka & Streaming',
    severity: 'SEV-1',
    symptoms: 'One partition lag climbs into millions while others stay near zero; consumer group repeatedly triggers stop-the-world rebalances.',
    rootCause: 'Un-salted hot key (e.g., viral merchant/tenant) + GC pause exceeding max.poll.interval.ms.',
    immediateFix: 'Enable cooperative sticky assignor, scale/isolate hot-key consumer pool, shed non-critical downstream enrichment.',
    preventiveGuardrail: 'Key salting for skewed streams, bounded consumer concurrency, per-partition lag alerts.',
    interviewTakeaway: 'Always separate partition ordering requirements from consumer processing time.',
  },
  {
    id: 'inc-compaction-tombstone',
    title: 'LSM Tombstone Storm & Compaction Stall',
    domain: 'Databases & Storage',
    severity: 'SEV-1',
    symptoms: 'Point/range read p99 jumps 20x with timeouts while disk write IOPS pegs at 100%.',
    rootCause: 'High TTL-less deletes / overwrites creating tombstone piles and pending compaction backlog.',
    immediateFix: 'Throttle background ingestion rate, raise temporary read timeouts/circuit breakers, inspect compaction queue.',
    preventiveGuardrail: 'Use TTLs/partition rotation instead of mass deletes; monitor compaction debt & Bloom filter stats.',
    interviewTakeaway: 'Deletes in LSM engines are writes—they tax both compaction and reads.',
  },
  {
    id: 'inc-redis-stampede',
    title: 'Cache Stampede & Connection Exhaustion After Failover',
    domain: 'Caching & APIs',
    severity: 'SEV-1',
    symptoms: 'Redis failover or mass TTL expiry causes DB CPU to spike to 100% and thread pools to saturate.',
    rootCause: 'Synchronized TTL expiration without jitter or request coalescing, plus unbounded retries.',
    immediateFix: 'Enable request coalescing/singleflight, serve stale fallback where safe, apply rate limits & retry budgets.',
    preventiveGuardrail: 'Jittered TTLs, XFetch/early refresh, local L1 ring buffer for ultra-hot keys.',
    interviewTakeaway: 'A cold cache is a load test against your primary database.',
  },
  {
    id: 'inc-hive-small-files',
    title: 'Small-File Explosion & Metastore/YARN Bottleneck',
    domain: 'Lakehouse & Batch',
    severity: 'SEV-2',
    symptoms: 'Spark/Hive planning takes minutes, NameNode/Metastore slows down, and executors OOM on task splits.',
    rootCause: 'Micro-batch streaming writing thousands of tiny Parquet/ORC files per partition.',
    immediateFix: 'Pause high-frequency partition commits if safe, run targeted compaction jobs on hot date partitions.',
    preventiveGuardrail: 'Async compaction (Iceberg/Delta), adaptive file sizing (128MB-1GB), partition pruning & query tags.',
    interviewTakeaway: 'Streaming ingestion cadence and table layout compaction must be decoupled.',
  },
  {
    id: 'inc-postgres-lock-queue',
    title: 'Connection Pool Saturation & Lock Queue Cascade',
    domain: 'Databases & Storage',
    severity: 'SEV-1',
    symptoms: 'API latency cascades across unrelated endpoints; DB active connections hit max limit.',
    rootCause: 'Long-running transaction holding row/table locks while upstream retries multiply concurrency.',
    immediateFix: 'Kill blocked idle-in-transaction sessions, fail fast with short statement timeouts, shed retries at edge.',
    preventiveGuardrail: 'PgBouncer/transaction pooling, explicit lock_timeout, keep DB transactions free of network I/O.',
    interviewTakeaway: 'More connections rarely fix a slow DB—bounded queues and fast timeouts save the cluster.',
  },
  {
    id: 'inc-cdc-duplication',
    title: 'Duplicate Ledger / Warehouse Rows After Replay',
    domain: 'Kafka & Streaming',
    severity: 'SEV-2',
    symptoms: 'Revenue/GMV totals double-count after offset reset or connector restart.',
    rootCause: 'At-least-once delivery without idempotent upserts/dedup keys or deterministic MERGE logic.',
    immediateFix: 'Quarantine affected partition window, run deterministic dedup/MERGE by (event_id, version) or ledger txn_id.',
    preventiveGuardrail: 'Idempotency keys, transactional outbox, MERGE/dedup step in bronze-to-silver pipelines.',
    interviewTakeaway: 'Assume at-least-once delivery by default and design consumers to be idempotent.',
  },
];

export const LIMITS_AND_SIZES: LimitSizeRow[] = [
  { entity: 'Single Kafka / MQ message payload', ruleOfThumb: '~1 MB sweet spot (keep < 10 MB)', notes: 'Store large blobs in S3/GCS and pass signed pointers.' },
  { entity: 'Partition / shard target size', ruleOfThumb: '50 GB - 500 GB (DB) / ~10-50k msg/s (Kafka)', notes: 'Smaller shards speed up rebalancing and recovery.' },
  { entity: 'Sync API p99 budget', ruleOfThumb: '50-200 ms user-facing; < 10 ms cache', notes: 'Cap serial RPC hops to 2-3.' },
  { entity: 'Connection pool sizing', ruleOfThumb: 'Small (cores * 2 + spindles)', notes: 'Oversized pools cause context switching and DB thrashing.' },
  { entity: 'Batch / Parquet file size', ruleOfThumb: '128 MB - 1 GB', notes: 'Balances HDFS/S3 throughput against memory pressure.' },
  { entity: 'Retry budget', ruleOfThumb: 'Max 2-3 retries + jitter + cap', notes: 'Never retry non-idempotent POSTs without idempotency keys.' },
];

export const DB_CHOOSER_MATRIX: DbChooserRow[] = [
  {
    accessPattern: 'Relational joins, ACID, strong consistency',
    latencyTarget: '1-10 ms',
    primaryPick: 'PostgreSQL',
    secondaryPick: 'Vitess / Spanner / CockroachDB',
    modelingRule: 'Normalize core entities; index exact query predicates.',
  },
  {
    accessPattern: 'Predictable high-scale KV / time-series lookups',
    latencyTarget: '1-10 ms',
    primaryPick: 'DynamoDB / ScyllaDB',
    secondaryPick: 'Cassandra',
    modelingRule: 'Single-table / query-driven partition + sort keys.',
  },
  {
    accessPattern: 'Hot counters, leaderboards, session state',
    latencyTarget: '< 1 ms',
    primaryPick: 'Redis',
    secondaryPick: 'Dragonfly / KeyDB',
    modelingRule: 'Explicit TTL, memory policy, small value sizes.',
  },
  {
    accessPattern: 'Historical OLAP, BI, ML feature backfills',
    latencyTarget: 'Seconds - Minutes',
    primaryPick: 'Iceberg / Delta Lake',
    secondaryPick: 'ClickHouse / BigQuery',
    modelingRule: 'Partition by date/event time; columnar + compacted.',
  },
  {
    accessPattern: 'Full-text search, facets, geo queries',
    latencyTarget: '10-50 ms',
    primaryPick: 'OpenSearch / Elasticsearch',
    secondaryPick: 'Postgres GIN (small scale)',
    modelingRule: 'Denormalize search docs; rebuild safely from CDC.',
  },
];

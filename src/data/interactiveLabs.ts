export type LabCategory = 'HLD' | 'DE_HLD' | 'DSA_TRICKS';

export interface DbOption {
  id: string;
  label: string;
  maxQps: number;
  baseLatencyMs: number;
  strength: string;
  weakness: string;
}

export interface ToggleOption {
  id: string;
  label: string;
  effect: string;
  qpsMultiplier: number;
  latencyDeltaMs: number;
}

export interface LabNode {
  id: string;
  label: string;
  sublabel: string;
  x: number;
  y: number;
  type: 'client' | 'edge' | 'compute' | 'cache' | 'queue' | 'db' | 'analytics';
  requiresToggle?: string;
}

export interface LabEdge {
  from: string;
  to: string;
  label?: string;
  requiresToggle?: string;
  hideWhenToggle?: string;
  color?: string;
}

export interface InteractiveLabItem {
  id: string;
  category: LabCategory;
  tier: 'Tier 1 · Primitive' | 'Tier 2 · Composed' | 'Tier 3 · Flagship';
  title: string;
  companies: string[];
  leetcodeUrl?: string;
  summary: string;
  dbOptions: DbOption[];
  toggles: ToggleOption[];
  nodes: LabNode[];
  edges: LabEdge[];
  approach: string[];
  tricks: string[];
  failureModes: string[];
}

export const INTERACTIVE_LABS: InteractiveLabItem[] = [
  {
    id: 'lab-url-shortener',
    category: 'HLD',
    tier: 'Tier 1 · Primitive',
    title: 'URL Shortener & Analytics (TinyURL)',
    companies: ['Google', 'Meta', 'Amazon'],
    summary: '100:1 read-heavy redirect system. See how CDN + Redis absorb read storms while Kafka decouples click analytics.',
    dbOptions: [
      { id: 'pg', label: 'Single Postgres', maxQps: 15, baseLatencyMs: 28, strength: 'Strong ACID & unique slug constraints', weakness: 'CPU saturates above ~15k QPS on viral links' },
      { id: 'dynamo', label: 'Sharded KV (DynamoDB)', maxQps: 120, baseLatencyMs: 12, strength: 'Horizontal O(1) key lookups at massive scale', weakness: 'Hot-partition throttling without caching' },
      { id: 'cass', label: 'Cassandra Cluster', maxQps: 100, baseLatencyMs: 18, strength: 'High write availability across regions', weakness: 'Eventual consistency; extra ops overhead' },
    ],
    toggles: [
      { id: 'cdn', label: 'CDN / Edge Cache', effect: 'Serves 70% of viral redirects at edge (<5ms)', qpsMultiplier: 3.0, latencyDeltaMs: -10 },
      { id: 'redis', label: 'Redis Read Cache', effect: 'Absorbs 90% of DB reads in ~1ms', qpsMultiplier: 4.0, latencyDeltaMs: -14 },
      { id: 'kafka', label: 'Async Kafka Clicks', effect: 'Decouples analytics writes from redirect path', qpsMultiplier: 1.4, latencyDeltaMs: -8 },
    ],
    nodes: [
      { id: 'client', label: 'Clients', sublabel: 'GET /abc123', x: 70, y: 140, type: 'client' },
      { id: 'cdn', label: 'CDN Edge', sublabel: '301/302 Cache', x: 220, y: 70, type: 'edge', requiresToggle: 'cdn' },
      { id: 'api', label: 'Redirect API', sublabel: 'Base62 / KGS', x: 360, y: 140, type: 'compute' },
      { id: 'redis', label: 'Redis Cache', sublabel: 'LRU Hot Slugs', x: 520, y: 65, type: 'cache', requiresToggle: 'redis' },
      { id: 'db', label: 'Primary DB', sublabel: 'Slug -> URL', x: 660, y: 140, type: 'db' },
      { id: 'kafka', label: 'Kafka + OLAP', sublabel: 'Click Stream', x: 520, y: 225, type: 'queue', requiresToggle: 'kafka' },
    ],
    edges: [
      { from: 'client', to: 'cdn', requiresToggle: 'cdn', color: '#2563eb' },
      { from: 'cdn', to: 'api', label: 'miss', requiresToggle: 'cdn', color: '#64748b' },
      { from: 'client', to: 'api', hideWhenToggle: 'cdn', color: '#2563eb' },
      { from: 'api', to: 'redis', requiresToggle: 'redis', color: '#059669' },
      { from: 'redis', to: 'db', label: 'miss', requiresToggle: 'redis', color: '#64748b' },
      { from: 'api', to: 'db', hideWhenToggle: 'redis', color: '#d97706' },
      { from: 'api', to: 'kafka', label: 'async', requiresToggle: 'kafka', color: '#7c3aed' },
    ],
    approach: [
      'Generate collision-free 64-bit IDs (Snowflake or pre-allocated KGS) and Base62-encode into 7 chars (3.5T URLs).',
      'Cache hot slug->URL mappings in Redis with LRU eviction + single-flight request coalescing.',
      'Return HTTP 302 if you need exact click analytics; HTTP 301 if you want browsers to cache and save bandwidth.',
      'Push click telemetry asynchronously to Kafka -> ClickHouse so redirects stay under 20ms.'
    ],
    tricks: [
      'Napkin Math: 62^7 ≈ 3.5 trillion combinations -> 7 chars is plenty for 100+ years.',
      'Cache Stampede Trick: Use TTL jitter + single-flight locking so 10k concurrent misses only trigger 1 DB query.'
    ],
    failureModes: [
      'Without Redis or CDN, a single viral link melts a primary SQL DB.',
      'Synchronous analytics writes double redirect latency and couple availability to the analytics DB.'
    ],
  },
  {
    id: 'lab-rate-limiter',
    category: 'HLD',
    tier: 'Tier 1 · Primitive',
    title: 'Distributed API Rate Limiter',
    companies: ['Stripe', 'Cloudflare', 'Google', 'Uber'],
    summary: 'Protect upstream services from traffic spikes. Compare local counters vs Redis Lua scripts and see fail-open behavior.',
    dbOptions: [
      { id: 'redis-lua', label: 'Redis Cluster + Lua', maxQps: 150, baseLatencyMs: 2, strength: 'Atomic Token Bucket check in 1 RTT (~1-2ms)', weakness: 'Single hot tenant key can saturate 1 shard' },
      { id: 'pg-lock', label: 'Postgres Row Lock', maxQps: 8, baseLatencyMs: 35, strength: 'Durable & ACID', weakness: 'Lock contention collapses under high QPS' },
      { id: 'local', label: 'In-Memory Local Only', maxQps: 250, baseLatencyMs: 1, strength: 'Zero network hop', weakness: 'Inaccurate across N gateway nodes (N× over-limit)' },
    ],
    toggles: [
      { id: 'gateway', label: 'API Gateway Layer', effect: 'Drops 429s at edge before hitting microservices', qpsMultiplier: 1.5, latencyDeltaMs: -5 },
      { id: 'local-cache', label: 'Local Burst Sync', effect: 'Batches quota sync every 200ms to cut Redis load', qpsMultiplier: 2.5, latencyDeltaMs: -1 },
      { id: 'fallback', label: 'Fail-Open Circuit Breaker', effect: 'Keeps traffic flowing if Redis times out', qpsMultiplier: 1.2, latencyDeltaMs: 0 },
    ],
    nodes: [
      { id: 'client', label: 'API Clients', sublabel: 'Burst Traffic', x: 70, y: 140, type: 'client' },
      { id: 'gw', label: 'API Gateway', sublabel: 'Token Bucket', x: 250, y: 140, type: 'edge' },
      { id: 'redis', label: 'Quota Store', sublabel: 'Atomic Lua', x: 440, y: 65, type: 'cache' },
      { id: 'svc', label: 'Upstream APIs', sublabel: 'Protected', x: 640, y: 140, type: 'compute' },
      { id: 'metrics', label: '429 Telemetry', sublabel: 'Retry-After', x: 440, y: 225, type: 'analytics', requiresToggle: 'gateway' },
    ],
    edges: [
      { from: 'client', to: 'gw', color: '#2563eb' },
      { from: 'gw', to: 'redis', label: 'eval', color: '#059669' },
      { from: 'gw', to: 'svc', label: 'allow', color: '#16a34a' },
      { from: 'gw', to: 'metrics', label: '429', requiresToggle: 'gateway', color: '#dc2626' },
    ],
    approach: [
      'Place the rate limiter at the API Gateway so bad traffic never reaches app servers.',
      'Use a single Redis Lua script to atomically refill tokens and decrement remaining quota (eliminates race conditions).',
      'Return HTTP 429 with X-RateLimit-Remaining and Retry-After headers.',
      'Choose Fail-Open for normal reads (availability) and Fail-Closed for billing/auth (safety).'
    ],
    tricks: [
      'Token Bucket allows short bursts; Sliding Window Counter prevents boundary-spike exploits with O(1) memory.',
      'Never use GET then SET in Redis from app code — race conditions will leak quota; always use Lua.'
    ],
    failureModes: [
      'Using Postgres row locks for rate limiting turns your limiter into the primary outage cause.',
      'Clock skew across nodes breaks fixed-window counters if app timestamps are used instead of Redis TIME.'
    ],
  },
  {
    id: 'lab-payment-ledger',
    category: 'HLD',
    tier: 'Tier 3 · Flagship',
    title: 'Payment System & Double-Entry Ledger (Stripe / UPI)',
    companies: ['Stripe', 'Razorpay', 'Google Pay', 'Amazon'],
    summary: 'Zero double-charges under retries. Toggle Idempotency Keys, Transactional Outbox, and Reconciliation to see why ACID SQL wins.',
    dbOptions: [
      { id: 'pg-acid', label: 'ACID Postgres / Spanner', maxQps: 60, baseLatencyMs: 22, strength: 'Strict serializable ACID for double-entry ledger', weakness: 'Hot merchant rows need sub-account sharding' },
      { id: 'nosql', label: 'Eventual NoSQL', maxQps: 140, baseLatencyMs: 10, strength: 'High raw write throughput', weakness: 'DANGER: Eventual consistency risks double-spend!' },
    ],
    toggles: [
      { id: 'idemp', label: 'Idempotency-Key Guard', effect: 'Blocks duplicate charges on network retries', qpsMultiplier: 1.2, latencyDeltaMs: 2 },
      { id: 'outbox', label: 'Transactional Outbox + CDC', effect: 'Guarantees PSP call never desyncs from DB commit', qpsMultiplier: 1.6, latencyDeltaMs: -6 },
      { id: 'recon', label: 'T+1 Reconciliation', effect: 'Catches silent PSP webhook mismatches nightly', qpsMultiplier: 1.1, latencyDeltaMs: 0 },
    ],
    nodes: [
      { id: 'client', label: 'Checkout App', sublabel: 'Idemp-Key', x: 70, y: 140, type: 'client' },
      { id: 'api', label: 'Payment API', sublabel: 'Dedup + Auth', x: 240, y: 140, type: 'compute' },
      { id: 'db', label: 'Ledger DB', sublabel: 'Debit + Credit = 0', x: 430, y: 140, type: 'db' },
      { id: 'outbox', label: 'Outbox / Kafka', sublabel: 'Async Worker', x: 590, y: 70, type: 'queue', requiresToggle: 'outbox' },
      { id: 'psp', label: 'Bank / NPCI / Visa', sublabel: 'External PSP', x: 670, y: 185, type: 'edge' },
    ],
    edges: [
      { from: 'client', to: 'api', color: '#2563eb' },
      { from: 'api', to: 'db', label: 'ACID tx', color: '#059669' },
      { from: 'db', to: 'outbox', requiresToggle: 'outbox', color: '#7c3aed' },
      { from: 'outbox', to: 'psp', requiresToggle: 'outbox', color: '#d97706' },
      { from: 'api', to: 'psp', label: 'sync risk', hideWhenToggle: 'outbox', color: '#dc2626' },
    ],
    approach: [
      'Require an Idempotency-Key header on every POST /payments and enforce a UNIQUE constraint in Postgres.',
      'Write PaymentIntent + Outbox row in one ACID transaction; never call external PSPs inside an open DB transaction.',
      'Record immutable double-entry ledger rows (Debit Buyer, Credit Merchant) — refunds are new compensating rows, never UPDATEs.',
      'Run nightly T+1 reconciliation comparing internal ledger against bank/PSP settlement files.'
    ],
    tricks: [
      'Never use floating point (double/float) for money — always store integer minor units (paise/cents).',
      'External PSP timeout = UNKNOWN state, NOT failed. Poll status or wait for webhook before refunding.'
    ],
    failureModes: [
      'Calling PSP synchronously before DB commit causes ghost charges if the app crashes mid-flight.',
      'Using eventual NoSQL for account balances leads to race-condition double spends.'
    ],
  },
  {
    id: 'lab-de-clickstream',
    category: 'DE_HLD',
    tier: 'Tier 3 · Flagship',
    title: 'Real-Time Clickstream & Fraud Pipeline',
    companies: ['Databricks', 'Google', 'Uber', 'Stripe'],
    summary: '500k+ events/sec streaming architecture. Crank traffic up and toggle Watermarking, OLAP, and Iceberg Lakehouse.',
    dbOptions: [
      { id: 'olap-lake', label: 'ClickHouse + Iceberg', maxQps: 180, baseLatencyMs: 15, strength: 'Sub-second BI dashboards + cheap petabyte replay', weakness: 'Requires dual-sink monitoring' },
      { id: 'pg-only', label: 'Postgres Only', maxQps: 12, baseLatencyMs: 65, strength: 'Simple SQL', weakness: 'Collapses under 500k/s ingestion & analytical scans' },
      { id: 'hdfs-batch', label: 'Hourly Batch Hive', maxQps: 100, baseLatencyMs: 900, strength: 'Cheap throughput', weakness: 'Misses <1s fraud alert SLA completely' },
    ],
    toggles: [
      { id: 'kafka-part', label: 'Kafka Key Partitioning', effect: 'Orders events per user_id & buffers traffic spikes', qpsMultiplier: 2.5, latencyDeltaMs: -10 },
      { id: 'watermark', label: 'Watermarks + RocksDB TTL', effect: 'Bounds dedup state so streaming never OOMs', qpsMultiplier: 1.8, latencyDeltaMs: -5 },
      { id: 'dlq', label: 'Schema Registry + DLQ', effect: 'Isolates poison pills without halting pipeline', qpsMultiplier: 1.2, latencyDeltaMs: 0 },
    ],
    nodes: [
      { id: 'app', label: 'Web / Mobile', sublabel: '500k ev/sec', x: 65, y: 140, type: 'client' },
      { id: 'kafka', label: 'Kafka', sublabel: 'Key: user_id', x: 225, y: 140, type: 'queue' },
      { id: 'flink', label: 'Flink / Spark', sublabel: 'Watermarks', x: 405, y: 140, type: 'compute' },
      { id: 'redis', label: 'Fraud Engine', sublabel: 'Alerts <1s', x: 620, y: 55, type: 'cache' },
      { id: 'db', label: 'OLAP + Iceberg', sublabel: 'BI & Replay', x: 620, y: 170, type: 'db' },
      { id: 'dlq', label: 'DLQ', sublabel: 'Bad Events', x: 405, y: 240, type: 'analytics', requiresToggle: 'dlq' },
    ],
    edges: [
      { from: 'app', to: 'kafka', color: '#2563eb' },
      { from: 'kafka', to: 'flink', color: '#7c3aed' },
      { from: 'flink', to: 'redis', label: '<1s', color: '#dc2626' },
      { from: 'flink', to: 'db', label: 'sink', color: '#059669' },
      { from: 'flink', to: 'dlq', label: 'invalid', requiresToggle: 'dlq', color: '#d97706' },
    ],
    approach: [
      'Use idempotent Kafka producers (acks=all, enable.idempotence=true) partitioned by user_id.',
      'Process in Flink/Spark Structured Streaming with event-time watermarks and RocksDB state TTL for bounded deduplication.',
      'Fan out: <1s fraud alerts -> Redis/Rules Engine; live dashboards -> ClickHouse/Pinot; raw replay -> Apache Iceberg.',
      'Route malformed or ultra-late events to a Dead Letter Queue (DLQ) so one bad payload never stalls consumer lag.'
    ],
    tricks: [
      'Kappa Architecture (Kafka + Iceberg replay) beats Lambda because you maintain 1 codebase instead of separate batch + stream logic.',
      'Always mention RocksDB state TTL in DE interviews — unbounded stateful dedup is the #1 streaming OOM cause.'
    ],
    failureModes: [
      'Hot bot/celebrity user_id skewing one Kafka partition and causing lag.',
      'Writing raw clickstream directly into OLTP Postgres.'
    ],
  },
  {
    id: 'lab-de-spark-skew',
    category: 'DE_HLD',
    tier: 'Tier 2 · Composed',
    title: 'Spark: Data Skew, OOM & 200GB Shuffle Spill',
    companies: ['Databricks', 'Amazon', 'Meta', 'Swiggy'],
    summary: 'Simulate a skewed Spark join where 199 tasks finish and 1 straggler spills 200GB. Toggle AQE, Broadcast, and Salting to fix it.',
    dbOptions: [
      { id: 'sort-merge', label: 'Default Sort-Merge Join', maxQps: 25, baseLatencyMs: 85, strength: 'Handles large-to-large tables', weakness: 'Full shuffle; straggler partition OOMs on hot keys' },
      { id: 'broadcast', label: 'Broadcast Hash Join', maxQps: 140, baseLatencyMs: 14, strength: 'Zero shuffle on large fact table', weakness: 'Driver OOM if dimension table > ~100-200MB' },
    ],
    toggles: [
      { id: 'nulls', label: 'Isolate NULL / Sentinel Keys', effect: 'Removes 40% skew from user_id = NULL / -1', qpsMultiplier: 1.8, latencyDeltaMs: -20 },
      { id: 'aqe', label: 'Enable AQE Skew Join', effect: 'Auto-splits skewed partitions at runtime', qpsMultiplier: 2.2, latencyDeltaMs: -25 },
      { id: 'salt', label: 'Salting Hot Keys (0..K-1)', effect: 'Spreads extreme hot keys across K executors', qpsMultiplier: 2.8, latencyDeltaMs: -30 },
    ],
    nodes: [
      { id: 'raw', label: 'Skewed Input', sublabel: 'Hot Key = 60%', x: 75, y: 140, type: 'client' },
      { id: 'prep', label: 'Filter / Salt', sublabel: 'Nulls + 0..K-1', x: 265, y: 140, type: 'compute' },
      { id: 'join', label: 'Spark Executors', sublabel: 'Join Stage', x: 465, y: 140, type: 'queue' },
      { id: 'out', label: 'Iceberg / Parquet', sublabel: '128-256MB Files', x: 660, y: 140, type: 'db' },
    ],
    edges: [
      { from: 'raw', to: 'prep', color: '#d97706' },
      { from: 'prep', to: 'join', color: '#7c3aed' },
      { from: 'join', to: 'out', color: '#059669' },
    ],
    approach: [
      'Open Spark UI -> Stages -> Summary Metrics: confirm 99th percentile task duration & Shuffle Spill (Disk) >> median.',
      'Step 1: Separate NULL / default sentinel keys before joining.',
      'Step 2: Enable AQE (spark.sql.adaptive.enabled=true, skewJoin.enabled=true) and broadcast small tables.',
      'Step 3: For extreme large-to-large skew, salt hot keys with random 0..K-1 on left, explode 0..K-1 on right, join, then unsalt.'
    ],
    tricks: [
      'Target output Parquet file size: 128 MB – 256 MB (avoids Small Files NameNode/S3 listing pressure).',
      'Exit code 137 = container killed by YARN/K8s OOM -> bump spark.executor.memoryOverhead, not just heap.'
    ],
    failureModes: [
      'Leaving spark.sql.shuffle.partitions at default 200 for a 5TB shuffle causes massive disk spills.',
      'Forcing broadcast() on a 2GB table crashes the Spark Driver.'
    ],
  },
  {
    id: 'lab-dsa-sliding-window',
    category: 'DSA_TRICKS',
    tier: 'Tier 1 · Primitive',
    title: 'Sliding Window & Two Pointers Master Pattern',
    companies: ['Google', 'Meta', 'Amazon', 'Databricks'],
    leetcodeUrl: 'https://leetcode.com/problems/minimum-window-substring/description/?envType=problem-list-v2&envId=plakya4j',
    summary: 'Turn O(N^2) subarray/substring brute force into O(N) by expanding Right to satisfy the invariant and shrinking Left to optimize.',
    dbOptions: [
      { id: 'optimal', label: 'O(N) Sliding Window', maxQps: 200, baseLatencyMs: 2, strength: 'Each pointer moves at most N times -> O(N)', weakness: 'Only works when window condition is monotonic' },
      { id: 'brute', label: 'O(N^2) Nested Loops', maxQps: 15, baseLatencyMs: 95, strength: 'Trivial to verify', weakness: 'TLE when N = 10^5' },
    ],
    toggles: [
      { id: 'freq', label: 'int[128] Freq Array', effect: 'Faster than HashMap<Character, Integer> in Java', qpsMultiplier: 1.5, latencyDeltaMs: -1 },
      { id: 'formed', label: 'Track "formed" Counter', effect: 'O(1) validity check instead of O(26) map scan', qpsMultiplier: 1.8, latencyDeltaMs: -1 },
    ],
    nodes: [
      { id: 'in', label: 'Input Array / String', sublabel: 'N <= 10^5', x: 80, y: 140, type: 'client' },
      { id: 'r', label: 'Expand Right (R++)', sublabel: 'Add to Window', x: 270, y: 140, type: 'compute' },
      { id: 'inv', label: 'Check Invariant', sublabel: 'formed == required', x: 465, y: 140, type: 'cache' },
      { id: 'l', label: 'Shrink Left (L++)', sublabel: 'Update Best Ans', x: 655, y: 140, type: 'db' },
    ],
    edges: [
      { from: 'in', to: 'r', color: '#2563eb' },
      { from: 'r', to: 'inv', color: '#059669' },
      { from: 'inv', to: 'l', label: 'valid', color: '#7c3aed' },
    ],
    approach: [
      'Pattern Signal: "contiguous subarray / substring" + "longest / shortest / count" + N <= 10^5.',
      'Initialize left = 0, state map/int[128], and best answer.',
      'Loop right from 0..N-1: add nums[right] into window state.',
      'While window is valid (for shortest) or invalid (for longest): update answer and shrink from left++.'
    ],
    tricks: [
      'Negative numbers break standard Sliding Window monotonicity — switch to Prefix Sum + HashMap (LC 560).',
      'In Java, use int[128] for ASCII strings to avoid boxing Integer overhead.'
    ],
    failureModes: [
      'Forgetting to decrement window state before incrementing left.',
      'Using Sliding Window on negative-number subarray sum problems.'
    ],
  },
];

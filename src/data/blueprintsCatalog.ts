export interface BlueprintItem {
  id: string;
  tier: 1 | 2 | 3;
  tierLabel: string;
  track: 'HLD' | 'DE_HLD' | 'LLD' | 'LC_DESIGN';
  title: string;
  companies: string[];
  buildsOn: string[];
  unlocks: string[];
  scale: string;
  summary: string;
  steps: string[];
  tradeoffs: string[];
  bottlenecks: string[];
  mermaid_diagram: string;
  leetcode_url?: string;
}

export const BLUEPRINTS_CATALOG: BlueprintItem[] = [
  // =========================================================================
  // TIER 1: CORE BUILDING BLOCKS (Primitives used by every larger system)
  // =========================================================================
  {
    id: 'bp-lc-lru-lfu',
    tier: 1,
    tierLabel: 'Tier 1 · Building Blocks',
    track: 'LC_DESIGN',
    title: 'LRU & LFU Cache (LC 146 / 460)',
    companies: ['Google', 'Meta', 'Amazon', 'Databricks'],
    buildsOn: ['HashMap O(1) lookup', 'Doubly Linked List O(1) eviction'],
    unlocks: ['Distributed Cache (Redis)', 'CDN Edge Caching', 'URL Shortener'],
    scale: 'O(1) get/put, thread-safe with ReadWriteLock or striped locks',
    summary: 'Combine a HashMap (key -> DLL node) with a Doubly Linked List (recency order) for O(1) reads, writes, and evictions. LFU adds a minFreq pointer and frequency-bucketed DLLs.',
    steps: [
      'Use dummy head/tail sentinel nodes to eliminate null pointer checks.',
      'On get(k): lookup node in map, unlink from current position, move to head.',
      'On put(k,v): update + move to head if exists; else insert at head and evict tail.prev if over capacity.',
      'For concurrency (LLD): shard into N segments (like ConcurrentHashMap) so locks do not serialize all reads.'
    ],
    tradeoffs: [
      'LRU is simple and fast but vulnerable to sequential scan pollution.',
      'LFU protects hot keys better but requires frequency decay to avoid stale popularity.'
    ],
    bottlenecks: [
      'Global lock contention on get() because even reads mutate the DLL.',
      'Memory overhead of extra prev/next pointers per entry.'
    ],
    leetcode_url: 'https://leetcode.com/problems/lru-cache/description/',
    mermaid_diagram: `flowchart LR
  Req[get / put key] --> Map[(HashMap: key -> Node)]
  Map --> DLL[Doubly Linked List: Head MRU <-> Tail LRU]
  DLL -->|Over Capacity| Evict[Evict Tail.prev & Delete from Map]`
  },
  {
    id: 'bp-lc-time-kv',
    tier: 1,
    tierLabel: 'Tier 1 · Building Blocks',
    track: 'LC_DESIGN',
    title: 'Time-Based Key-Value Store (LC 981)',
    companies: ['Google', 'Databricks', 'Stripe', 'Airbnb'],
    buildsOn: ['HashMap', 'Binary Search on sorted timestamps'],
    unlocks: ['MVCC Databases', 'ML Feature Store (Point-in-Time)', 'Iceberg Time Travel'],
    scale: 'O(1) append write, O(log V) point-in-time read',
    summary: 'Store an append-only list of (timestamp, value) pairs per key. Since timestamps are strictly increasing, binary search finds the largest timestamp <= target in O(log V).',
    steps: [
      'Map<String, List<Pair<Integer, String>>> stores version history per key.',
      'set(k, v, ts): append to the key list in O(1).',
      'get(k, ts): binary search for rightmost entry with entry.ts <= ts.',
      'Production bridge: this is the exact mental model behind MVCC snapshots and Iceberg time-travel queries.'
    ],
    tradeoffs: [
      'Append-only writes avoid in-place locks, trading off storage growth (needs TTL/compaction).',
      'TreeMap gives O(log V) out-of-order inserts vs ArrayList O(1) strictly ordered appends.'
    ],
    bottlenecks: [
      'Unbounded version lists for hot keys without compaction/TTL.',
      'Clock skew across distributed writers if client timestamps are trusted.'
    ],
    leetcode_url: 'https://leetcode.com/problems/time-based-key-value-store/description/',
    mermaid_diagram: `flowchart LR
  W[set key, val, ts] --> M[(Map: key -> Append-Only List)]
  R[get key, target_ts] --> M
  M --> BS[Binary Search: max ts <= target_ts] --> Out[Historical Value]`
  },
  {
    id: 'bp-hld-snowflake-id',
    tier: 1,
    tierLabel: 'Tier 1 · Building Blocks',
    track: 'HLD',
    title: 'Distributed Unique ID Generator (Snowflake)',
    companies: ['Twitter/X', 'Discord', 'Meta', 'Stripe'],
    buildsOn: ['Bitwise Packing', 'Logical vs Physical Clocks'],
    unlocks: ['URL Shortener', 'Chat Message Ordering', 'Payment Ledger IDs', 'Sharded DBs'],
    scale: '4,096 IDs/ms per node (~4M IDs/sec per node), 64-bit sortable integers',
    summary: 'Generate globally unique, roughly time-sorted 64-bit IDs without a central DB bottleneck: 1 sign bit + 41-bit timestamp + 10-bit worker ID + 12-bit per-ms sequence.',
    steps: [
      'Assign each generator node a unique 10-bit worker ID via ZooKeeper/etcd at startup.',
      'Pack (now - customEpoch) << 22 | workerId << 12 | sequence.',
      'If >4096 requests hit the same millisecond, spin-wait until the next millisecond.',
      'Use NTP with slew mode (never jump clocks backward); refuse or wait on clock rollback.'
    ],
    tradeoffs: [
      'Snowflake IDs are 64-bit & B-tree index friendly (sequential inserts) vs UUIDv4 (128-bit, random page splits).',
      'Depends on synchronized clocks; UUIDv7 is a modern standard alternative.'
    ],
    bottlenecks: [
      'Clock drift / NTP backward jumps causing duplicate IDs.',
      'Worker ID exhaustion if ephemeral containers churn rapidly.'
    ],
    mermaid_diagram: `flowchart LR
  Client[Service Request] --> Gen[Snowflake Worker]
  Gen --> Bits[64-bit: 41b Time | 10b Worker | 12b Seq]
  ZK[(ZooKeeper / etcd)] -.->|Lease Worker ID| Gen
  Bits --> DB[(B-Tree Friendly Sequential PK)]`
  },
  {
    id: 'bp-hld-rate-limiter',
    tier: 1,
    tierLabel: 'Tier 1 · Building Blocks',
    track: 'HLD',
    title: 'Distributed API Rate Limiter',
    companies: ['Stripe', 'Cloudflare', 'Google', 'Uber'],
    buildsOn: ['Token Bucket / Sliding Window', 'Atomic Redis Lua Scripts'],
    unlocks: ['API Gateway', 'Notification Platform', 'Payment APIs', 'LLM Gateways'],
    scale: '100k+ QPS, <2ms p99 overhead',
    summary: 'Enforce per-user/tenant quotas at the API Gateway using atomic Redis Lua scripts (Token Bucket or Sliding Window Counter) with explicit fail-open vs fail-closed policies.',
    steps: [
      'Place limiter at the API Gateway / Edge before upstream services.',
      'Execute a single Redis Lua script per check to read tokens, refill by elapsed time, and decrement atomically.',
      'Return HTTP 429 with Retry-After and X-RateLimit-Remaining headers.',
      'Use local in-memory burst caches or fail-open if Redis is unreachable (fail-closed for billing/auth).'
    ],
    tradeoffs: [
      'Token Bucket allows controlled bursts; Leaky Bucket smooths output rate strictly.',
      'Centralized Redis is accurate but adds 1 RTT; local counters are faster but allow slight over-runs.'
    ],
    bottlenecks: [
      'Hot tenant keys saturating a single Redis shard.',
      'Cross-region synchronization latency for global quotas.'
    ],
    mermaid_diagram: `flowchart LR
  C[Client] --> GW[API Gateway]
  GW -->|Atomic Lua Script| R[(Redis Cluster)]
  R -->|Allow| Svc[Upstream Service]
  R -->|Deny 429 + Retry-After| C
  GW -.->|Redis Down| Fallback[Fail-Open / Fail-Closed Policy]`
  },
  {
    id: 'bp-hld-consistent-hashing',
    tier: 1,
    tierLabel: 'Tier 1 · Building Blocks',
    track: 'HLD',
    title: 'Consistent Hashing & Virtual Nodes',
    companies: ['Amazon (Dynamo)', 'Discord', 'Databricks', 'Netflix'],
    buildsOn: ['Hash Ring', 'Binary Search / TreeMap'],
    unlocks: ['Distributed KV Store', 'Redis Cluster', 'Kafka Partitioning', 'Sharded Databases'],
    scale: 'Minimal key movement (K/N) when adding or removing nodes',
    summary: 'Map both servers and keys onto a 0..2^32-1 hash ring. Each key routes to the first server clockwise. Virtual nodes (100-200 per physical server) prevent uneven load distribution.',
    steps: [
      'Hash each physical node with V virtual replicas (e.g., nodeA#1..nodeA#150) into a sorted TreeMap.',
      'To route a key, compute hash(key) and find ceilingEntry() on the ring (wrap to firstEntry if null).',
      'When a node joins/leaves, only keys between it and its predecessor migrate.',
      'For replication factor R, walk clockwise to the next R distinct physical nodes.'
    ],
    tradeoffs: [
      'More virtual nodes = smoother load balance, but larger routing table metadata.',
      'Still needs hot-key salting if one single key gets 50% of all traffic.'
    ],
    bottlenecks: [
      'Cascading failure if a dying node dumps its load onto one neighbor (vnodes mitigate this).',
      'Celebrity/hot keys ignoring ring balance.'
    ],
    mermaid_diagram: `flowchart LR
  Key[hash key] --> Ring((Hash Ring 0..2^32-1))
  Ring -->|Clockwise Lookup| VNode[Virtual Node -> Physical Shard]
  VNode --> Rep1[(Primary Node)]
  VNode --> Rep2[(Replica Node)]`
  },
  {
    id: 'bp-hld-url-shortener',
    tier: 1,
    tierLabel: 'Tier 1 · Building Blocks',
    track: 'HLD',
    title: 'URL Shortener & Click Analytics (TinyURL)',
    companies: ['Google', 'Meta', 'Amazon', 'Bitly'],
    buildsOn: ['Snowflake ID / Base62', 'LRU Cache / Redis'],
    unlocks: ['Read-Heavy Caching Patterns', 'Async Telemetry Pipelines'],
    scale: '100:1 read/write ratio, <20ms p99 redirect',
    summary: 'Encode unique 64-bit IDs into 7-char Base62 slugs (62^7 ≈ 3.5T URLs). Serve redirects from CDN/Redis cache and publish click events asynchronously to Kafka.',
    steps: [
      'Write path: generate unique ID (Snowflake/KGS) -> Base62 encode -> store in KV/SQL -> return short URL.',
      'Read path: check CDN/Redis cache; on miss, read DB, populate cache with TTL, return 302 (tracks clicks) or 301 (browser-cached).',
      'Analytics path: emit click event async to Kafka -> OLAP (ClickHouse) so redirects never block on analytics.'
    ],
    tradeoffs: [
      'HTTP 301 reduces server load (browser caches) but breaks accurate click analytics.',
      'HTTP 302 hits your server every time, giving exact metrics at higher infra cost.'
    ],
    bottlenecks: [
      'Cache stampede when a viral short link expires (use single-flight / request coalescing).',
      'Abuse/phishing links (add async safety scanner + rate limiter).'
    ],
    mermaid_diagram: `flowchart LR
  U[User] --> CDN[CDN / Edge]
  CDN -->|Miss| API[Redirect Service]
  API --> R[(Redis Cache)]
  API --> DB[(Sharded KV Store)]
  API -.->|Async Click| K[(Kafka)] --> OLAP[(ClickHouse)]`
  },
  {
    id: 'bp-de-cdc-platform',
    tier: 1,
    tierLabel: 'Tier 1 · Building Blocks',
    track: 'DE_HLD',
    title: 'Log-Based CDC Ingestion Platform (Debezium + Kafka)',
    companies: ['Databricks', 'Uber', 'Airbnb', 'Netflix'],
    buildsOn: ['Database WAL/Binlog', 'Schema Registry', 'Idempotent Upserts'],
    unlocks: ['Medallion Lakehouse', 'ML Feature Store', 'Payment Reconciliation', 'Search Indexing'],
    scale: '50+ OLTP microservices, zero polling load on primary DBs',
    summary: 'Capture row-level inserts/updates/deletes directly from Postgres WAL or MySQL Binlog via Debezium into Kafka, enforcing schema compatibility and routing bad records to DLQ.',
    steps: [
      'Take an initial consistent snapshot, then tail WAL/binlog continuously via Debezium.',
      'Validate every event against Schema Registry (BACKWARD/FULL compatibility).',
      'Partition Kafka topics by primary key so all mutations for one row stay strictly ordered.',
      'Downstream consumers apply idempotent MERGE/upserts using (pk, lsn/commit_ts).'
    ],
    tradeoffs: [
      'Log-based CDC adds near-zero query load vs JDBC polling, and captures hard deletes.',
      'Outbox pattern is cleaner for domain events; raw CDC couples consumers to DB table schemas.'
    ],
    bottlenecks: [
      'Long-running OLTP transactions pinning WAL disk space.',
      'Breaking DDL changes (column drops/renames) halting downstream connectors.'
    ],
    mermaid_diagram: `flowchart LR
  DB[(OLTP Postgres/MySQL)] -->|WAL / Binlog| Deb[Debezium Connect]
  Deb --> SR[Schema Registry]
  Deb --> K[(Kafka Partitioned by PK)]
  K --> Sink[Idempotent Upsert Sink]
  Deb -->|Schema / Parse Error| DLQ[(Dead Letter Queue)]`
  },

  // =========================================================================
  // TIER 2: COMPOSED SYSTEMS (Combine Tier 1 primitives)
  // =========================================================================
  {
    id: 'bp-lc-autocomplete',
    tier: 2,
    tierLabel: 'Tier 2 · Composed Systems',
    track: 'LC_DESIGN',
    title: 'Search Autocomplete / Typeahead (LC 642 + HLD)',
    companies: ['Google', 'Amazon', 'Meta', 'LinkedIn'],
    buildsOn: ['Trie (Prefix Tree)', 'Top-K Min-Heap', 'Redis Caching'],
    unlocks: ['Global Search Systems', 'E-commerce Product Discovery'],
    scale: '<50ms p99 keystroke latency, 100k+ QPS',
    summary: 'Pre-compute Top-K popular queries at every Trie node so lookups are O(prefix_length) instead of traversing the whole subtree. Update frequencies asynchronously via batch/stream aggregation.',
    steps: [
      'LC 642 core: TrieNode holds children[] + top-3/top-K hot sentences cached directly at the node.',
      'Read path: client debounces keystrokes (100ms) -> Edge/Redis cache -> Trie service returns cached Top-K.',
      'Write path: log searches to Kafka -> Flink/Spark aggregates hourly/daily counts -> rebuild Trie snapshot & swap atomically.',
      'Shard Trie by first 1-2 characters (e.g., aa-am, an-az) using a ZooKeeper shard map.'
    ],
    tradeoffs: [
      'Caching Top-K at every Trie node uses more RAM but guarantees O(L) read latency.',
      'Offline/periodic Trie rebuilds avoid read/write lock contention during live queries.'
    ],
    bottlenecks: [
      'Trending sudden spikes (breaking news) need a fast-lane streaming overlay.',
      'Hot prefix shards (e.g., "a", "s", "how") need range splitting.'
    ],
    leetcode_url: 'https://leetcode.com/problems/design-search-autocomplete-system/description/',
    mermaid_diagram: `flowchart LR
  U[Keystroke + Debounce] --> Edge[CDN / Redis Prefix Cache]
  Edge -->|Miss| Trie[Sharded Trie Service: Top-K at Node]
  U -.->|Search Log| K[(Kafka)] --> Agg[Spark/Flink Top-K Aggregator]
  Agg -->|Atomic Snapshot Swap| Trie`
  },
  {
    id: 'bp-hld-notification',
    tier: 2,
    tierLabel: 'Tier 2 · Composed Systems',
    track: 'HLD',
    title: 'Multi-Channel Notification Platform',
    companies: ['Amazon', 'Uber', 'Swiggy', 'Meta'],
    buildsOn: ['Rate Limiter', 'Idempotency Keys', 'Priority Queues & DLQ'],
    unlocks: ['Order Tracking', 'OTP Auth Flows', 'Fraud Alerts'],
    scale: 'Millions of push/SMS/email/min, <2s OTP SLA',
    summary: 'Isolate latency-sensitive OTPs from bulk marketing via separate priority queues. Deduplicate with idempotency keys, check user preferences/quiet hours, and protect vendors with circuit breakers.',
    steps: [
      'Ingestion API validates payload, checks Redis idempotency key (prevents duplicate sends on retry), and applies per-user rate limits.',
      'Route OTP/transactional messages to High-Priority Queue and promos to Bulk Queue.',
      'Channel workers fetch templates, check quiet-hours/opt-out DB, and call provider adapters (FCM/APNs/SES/Twilio).',
      'Exponential backoff + jitter on 5xx; move exhausted messages to DLQ for replay.'
    ],
    tradeoffs: [
      'Priority-isolated queues prevent marketing blasts from starving OTP delivery.',
      'At-least-once delivery is standard; idempotency keys minimize user-visible duplicates.'
    ],
    bottlenecks: [
      'Third-party vendor throttling/outages (mitigate with multi-vendor failover + circuit breaker).',
      'Retry storms amplifying a degraded downstream provider.'
    ],
    mermaid_diagram: `flowchart LR
  Svc[Upstream Services] --> API[Notification API + Dedup + Rate Limit]
  API --> Q1[(OTP Priority Queue)]
  API --> Q2[(Bulk / Digest Queue)]
  Q1 --> W[Channel Workers + Quiet Hours]
  Q2 --> W
  W --> CB[Vendor Router + Circuit Breaker]
  CB --> Ext[FCM / APNs / SES / SMS]
  W -->|Max Retries| DLQ[(Dead Letter Queue)]`
  },
  {
    id: 'bp-hld-job-scheduler',
    tier: 2,
    tierLabel: 'Tier 2 · Composed Systems',
    track: 'HLD',
    title: 'Distributed Cron / Job Scheduler',
    companies: ['Google', 'Databricks', 'Airbnb', 'Uber'],
    buildsOn: ['Snowflake ID', 'Priority Queue / Time Buckets', 'Distributed Leases'],
    unlocks: ['Airflow / DAG Orchestrators', 'Delayed Retries', 'Billing Cycles'],
    scale: 'Millions of scheduled jobs, at-least-once execution with fencing tokens',
    summary: 'Partition jobs by execution time bucket in a durable DB. Coordinator nodes claim due jobs using atomic leases, push them to a worker queue, and track heartbeats to recover crashed workers.',
    steps: [
      'Store jobs indexed by (status, next_run_time_bucket) in a sharded relational/KV store.',
      'Poller nodes lease upcoming 1-minute buckets using SELECT ... FOR UPDATE SKIP LOCKED.',
      'Dispatch leased jobs to Kafka/SQS; workers execute idempotently and heartbeat back.',
      'If a worker dies before ack, lease expires and another worker safely retries.'
    ],
    tradeoffs: [
      'Polling time buckets is simple and durable; sub-second precision needs in-memory timing wheels.',
      'At-least-once is achievable; workers must be idempotent for effective exactly-once.'
    ],
    bottlenecks: [
      'Thundering herd at top-of-the-hour (00:00) cron triggers (add jitter + worker autoscaling).',
      'Zombie workers executing after lease expiry (use monotonic fencing tokens).'
    ],
    mermaid_diagram: `flowchart LR
  User[Submit Job / Cron] --> API[Scheduler API]
  API --> DB[(Time-Bucketed Job DB)]
  Poller[Lease Poller: SKIP LOCKED] -->|Claim Due Jobs| DB
  Poller --> Q[(Execution Queue)]
  Q --> W[Idempotent Workers + Heartbeat]
  W -->|Status & Metrics| DB`
  },
  {
    id: 'bp-de-medallion-lakehouse',
    tier: 2,
    tierLabel: 'Tier 2 · Composed Systems',
    track: 'DE_HLD',
    title: 'Multi-TB Medallion Lakehouse (Iceberg / Delta)',
    companies: ['Databricks', 'Snowflake', 'Uber', 'Netflix'],
    buildsOn: ['Log-Based CDC', 'Parquet/Columnar Storage', 'ACID Snapshots'],
    unlocks: ['BI Analytics', 'ML Feature Store', 'GDPR Compliance & Replay'],
    scale: '10+ TB/day, ACID MERGE, time travel, GDPR row deletes',
    summary: 'Organize data into immutable Bronze (raw), conformed/deduped Silver (ACID MERGE + SCD Type 2), and business-ready Gold marts, backed by Iceberg/Delta metadata and scheduled compaction.',
    steps: [
      'Bronze: append raw Kafka/CDC events partitioned by ingestion_date with schema evolution.',
      'Data Quality Gate: validate nulls, schema, row-count anomalies before promoting.',
      'Silver: deterministic MERGE (upsert/SCD2) keyed by business PK + event_ts; supports GDPR DELETE.',
      'Gold: pre-aggregated star schemas / marts; run async compaction (128-256MB files) + Z-order/clustering.'
    ],
    tradeoffs: [
      'Copy-on-Write (CoW) gives fastest reads; Merge-on-Read (MoR) gives faster heavy upserts.',
      'More layers improve governance/replayability but increase end-to-end freshness latency.'
    ],
    bottlenecks: [
      'Small files problem destroying NameNode / S3 listing & query planning speed.',
      'Unpruned full-table scans when partition/sort keys mismatch query filters.'
    ],
    mermaid_diagram: `flowchart LR
  Src[CDC / Kafka / APIs] --> B[(Bronze: Raw Append)]
  B --> DQ[Data Quality & Contract Gate]
  DQ --> S[(Silver: ACID MERGE / SCD2)]
  S --> G[(Gold: Star Schema & Marts)]
  G --> BI[BI / SQL / ML]
  Maint[Compaction + Snapshot Expiry] -.-> S
  Maint -.-> G`
  },
  {
    id: 'bp-de-spark-skew',
    tier: 2,
    tierLabel: 'Tier 2 · Composed Systems',
    track: 'DE_HLD',
    title: 'Spark: Debugging Data Skew, OOM & 200GB Shuffle Spills',
    companies: ['Databricks', 'Amazon', 'Meta', 'Swiggy'],
    buildsOn: ['Hash Partitioning', 'Shuffle & Sort-Merge Join', 'AQE'],
    unlocks: ['Petabyte ETL Reliability', 'Cost-Optimized Data Pipelines'],
    scale: 'Eliminate 99th-percentile straggler tasks & executor OOMs',
    summary: 'Diagnose straggler tasks in Spark UI (max vs median duration + shuffle spill). Fix by isolating null/default keys, enabling AQE skew join, broadcasting small tables, or salting extreme hot keys.',
    steps: [
      'Inspect Spark UI -> Stages -> Summary Metrics: look for 199/200 tasks done and 1 task spilling GBs.',
      'Isolate skewed NULL or sentinel keys (e.g., user_id = -1) before the join.',
      'Enable AQE (spark.sql.adaptive.enabled + skewJoin.enabled) and broadcast tables <100MB.',
      'For extreme large-to-large skew: salt hot keys with random 0..K-1 on left, explode 0..K-1 on right, join, then unsalt.'
    ],
    tradeoffs: [
      'Salting eliminates stragglers but multiplies the other side of the join by K.',
      'Oversized broadcast joins risk Driver OOM.'
    ],
    bottlenecks: [
      'Insufficient spark.executor.memoryOverhead causing YARN/K8s container kills (exit 137).',
      'Too few shuffle partitions (default 200) on multi-TB shuffles.'
    ],
    mermaid_diagram: `flowchart LR
  In[Skewed Dataset] --> Split{Null / Hot Key?}
  Split -->|Normal Keys| AQE[Standard / AQE Join]
  Split -->|Hot Keys| Salt[Salt 0..K-1 + Explode Right] --> SJoin[Salted Join] --> Unsalt[Remove Salt]
  AQE --> Out[(Compacted 128-256MB Parquet)]
  Unsalt --> Out`
  },
  {
    id: 'bp-lc-twitter',
    tier: 2,
    tierLabel: 'Tier 2 · Composed Systems',
    track: 'LC_DESIGN',
    title: 'Design Twitter / Mini Feed (LC 355)',
    companies: ['Twitter/X', 'Meta', 'LinkedIn', 'Snap'],
    buildsOn: ['HashMap', 'Merge K Sorted Lists (Min/Max Heap)'],
    unlocks: ['Global News Feed HLD (Fan-out Hybrid)', 'Activity Streams'],
    scale: 'O(F log F) or O(K log F) top-10 feed merge',
    summary: 'Model followees as a Set per user and tweets as a per-user linked list/array with monotonic timestamps. Generate the top-10 news feed using a K-way merge Max-Heap across followees.',
    steps: [
      'Map<UserId, Set<UserId>> for follow graph; Map<UserId, List<Tweet>> for user posts.',
      'postTweet(): append with global atomic timestamp.',
      'getNewsFeed(): push each followee latest tweet into a Max-Heap, pop top 10, pushing the previous tweet of the popped author.',
      'HLD bridge: this is Fan-Out on Read — great for celebrities, combined with Fan-Out on Write for normal users.'
    ],
    tradeoffs: [
      'Pull (K-way merge) makes writes O(1) but reads slow if following 10k users.',
      'Push (pre-computed inbox) makes reads O(1) but explodes writes for celebrities.'
    ],
    bottlenecks: [
      'Unbounded followee list during K-way merge.',
      'Hot celebrity timelines.'
    ],
    leetcode_url: 'https://leetcode.com/problems/design-twitter/description/',
    mermaid_diagram: `flowchart LR
  U[getNewsFeed userId] --> Graph[(Follow Graph)]
  Graph --> Lists[Followee Tweet Lists]
  Lists --> Heap[K-Way Merge Max-Heap] --> Top10[Top 10 Recent Tweets]`
  },

  // =========================================================================
  // TIER 3: FLAGSHIP LARGE-SCALE SYSTEMS (Top Companies L5/Staff)
  // =========================================================================
  {
    id: 'bp-hld-news-feed',
    tier: 3,
    tierLabel: 'Tier 3 · Flagship Systems',
    track: 'HLD',
    title: 'News Feed / Timeline Service (Meta / X)',
    companies: ['Meta', 'Twitter/X', 'LinkedIn', 'Instagram'],
    buildsOn: ['Snowflake ID', 'Redis Cache', 'Async Queues', 'Design Twitter (K-Way Merge)'],
    unlocks: ['Personalized Ranking & Social Graph Scale'],
    scale: '500M DAU, <200ms feed load, celebrity fan-out (50M+ followers)',
    summary: 'Use a Hybrid Fan-Out: push post IDs to followers Redis timelines asynchronously for normal users (Fan-out on Write), and merge celebrity posts on the fly at read time (Fan-out on Read).',
    steps: [
      'Write path: Post Service saves post (Snowflake ID) -> publishes to Kafka.',
      'Fan-out Workers check author follower count: if <10k, push post_id into each active follower Redis List.',
      'Read path: fetch pre-computed post_ids from Redis + pull recent posts from followed celebrities -> hydrate post content from cache/DB -> rank.',
      'Media (images/video) served directly from Object Storage + CDN.'
    ],
    tradeoffs: [
      'Hybrid fan-out avoids the 50M-write celebrity storm while keeping normal user reads O(1).',
      'Only pre-compute timelines for active users (logged in within 30 days) to save Redis RAM.'
    ],
    bottlenecks: [
      'Kafka lag during viral events or celebrity posts.',
      'Hydrating thousands of post objects + like counts (use multi-get batching).'
    ],
    mermaid_diagram: `flowchart LR
  Post[Create Post] --> PS[Post Service + Snowflake ID]
  PS --> DB[(Post DB)]
  PS --> K[(Kafka)] --> FW[Fan-Out Workers]
  FW -->|Normal Users| TL[(Redis User Timelines)]
  Read[Get Feed] --> Agg[Feed Aggregator]
  Agg --> TL
  Agg -->|Celebrity Merge| Cel[(Celebrity Posts Cache)]
  Agg --> Rank[ML Ranker] --> Client[Mobile App]`
  },
  {
    id: 'bp-hld-chat-whatsapp',
    tier: 3,
    tierLabel: 'Tier 3 · Flagship Systems',
    track: 'HLD',
    title: 'Real-Time Chat System (WhatsApp / Slack)',
    companies: ['Meta (WhatsApp)', 'Slack', 'Discord', 'Microsoft'],
    buildsOn: ['Snowflake ID', 'Consistent Hashing', 'Notification Platform', 'KV Store'],
    unlocks: ['Bi-Directional Real-Time Messaging & Presence'],
    scale: '100M+ concurrent WebSockets, strict per-chat message ordering',
    summary: 'Maintain persistent WebSocket connections on stateful Chat Servers tracked via a Redis Presence/Session registry. Persist messages in a wide-column store (Cassandra/ScyllaDB) partitioned by channel_id + message_id.',
    steps: [
      'Client connects via Load Balancer to a Chat Server over WebSocket; register user_id -> server_id in Redis.',
      'Send message: assign Snowflake ID, write to Cassandra (PK: channel_id, CK: message_id), ack sender.',
      'Lookup recipient server_id in Redis: if online, forward via internal RPC/pub-sub; if offline, push to Notification Service.',
      'For group chats (>100 members), use a message broker/fan-out worker per channel.'
    ],
    tradeoffs: [
      'Cassandra/ScyllaDB excels at high write throughput & range scans by (channel_id, message_id).',
      'Presence heartbeats every 30s balance accuracy vs battery/server load.'
    ],
    bottlenecks: [
      'Reconnect storms when a Chat Server crashes (use exponential backoff + jitter).',
      'Hot mega-groups (cap real-time presence broadcasting for large channels).'
    ],
    mermaid_diagram: `flowchart LR
  A[User A] <-->|WebSocket| CS1[Chat Server 1]
  B[User B] <-->|WebSocket| CS2[Chat Server 2]
  CS1 --> Reg[(Redis Session / Presence)]
  CS1 --> DB[(Cassandra: channel_id, msg_id)]
  CS1 -->|Online Route| CS2
  CS1 -.->|Offline| Notif[Notification Platform]`
  },
  {
    id: 'bp-hld-payment-ledger',
    tier: 3,
    tierLabel: 'Tier 3 · Flagship Systems',
    track: 'HLD',
    title: 'Payment System & Double-Entry Ledger (Stripe / UPI)',
    companies: ['Stripe', 'Razorpay', 'Google Pay', 'Amazon'],
    buildsOn: ['Snowflake ID', 'Idempotency Keys', 'CDC / Outbox Pattern', 'Rate Limiter'],
    unlocks: ['Financial-Grade Consistency & Reconciliation'],
    scale: 'Zero double-charges, strict ACID ledger, async PSP settlement',
    summary: 'Enforce idempotency keys on every payment intent, record immutable double-entry ledger rows (debit + credit sum to 0) inside a single ACID transaction, and use the Transactional Outbox to call external PSPs safely.',
    steps: [
      'Client sends Idempotency-Key header; API checks unique constraint in Postgres before creating a PaymentIntent.',
      'Write PaymentIntent + Outbox event in one ACID DB transaction.',
      'Executor worker calls external PSP (Visa/NPCI/Bank) with the same idempotency key.',
      'On PSP webhook callback, append immutable double-entry ledger entries (Debit Buyer, Credit Merchant) and run nightly T+1 reconciliation.'
    ],
    tradeoffs: [
      'ACID SQL (Postgres/Spanner) over NoSQL because financial correctness > raw write speed.',
      'Immutable append-only ledger (compensating entries for refunds) gives a perfect audit trail.'
    ],
    bottlenecks: [
      'PSP timeouts (unknown state) -> require async status polling + reconciliation.',
      'Hot merchant account row locks (use sub-account sharding + periodic rollups).'
    ],
    mermaid_diagram: `flowchart LR
  C[Client + Idempotency-Key] --> API[Payment API]
  API --> DB[(ACID SQL: Payment + Ledger + Outbox)]
  DB -->|CDC / Outbox| W[PSP Executor]
  W --> PSP[External Bank / NPCI / Card Network]
  PSP -->|Webhook| API
  DB -.-> Recon[Nightly Reconciliation Engine]`
  },
  {
    id: 'bp-hld-uber-matching',
    tier: 3,
    tierLabel: 'Tier 3 · Flagship Systems',
    track: 'HLD',
    title: 'Ride-Matching & Geospatial Dispatch (Uber)',
    companies: ['Uber', 'Ola', 'Swiggy', 'DoorDash'],
    buildsOn: ['Consistent Hashing', 'Geospatial Indexing (H3 / QuadTree)', 'Distributed Locks'],
    unlocks: ['Real-Time Location & Dispatch Systems'],
    scale: '1M+ active drivers sending GPS every 4s (~250k writes/sec)',
    summary: 'Index driver locations in memory using Uber H3 hexagonal cells (or Geohash). Match riders by querying k-ring neighbor hexagons, computing ETA via routing engine, and locking a driver atomically.',
    steps: [
      'Drivers stream GPS pings every 4s -> Location Ingestion -> update H3 cell index in Redis/in-memory geo-shards.',
      'Rider requests ride -> Dispatch queries rider H3 cell + surrounding k-ring cells for available drivers.',
      'Rank candidate drivers by road ETA (OSRM/routing service), not straight-line distance.',
      'Acquire short TTL Redis lock on chosen driver while sending 15s accept offer; fallback to next driver on timeout.'
    ],
    tradeoffs: [
      'H3 hexagons have uniform neighbor distances (unlike Geohash boundary distortion).',
      'In-memory geo-index is ephemeral (OK because GPS pings refresh every 4s).'
    ],
    bottlenecks: [
      'Airport/concert surge zones overloading one geo-cell.',
      'Double-dispatching the same driver to two riders simultaneously (solved by atomic driver lock).'
    ],
    mermaid_diagram: `flowchart LR
  Drv[Drivers GPS / 4s] --> Loc[Location Service] --> Geo[(In-Memory H3 Geo-Index)]
  Rid[Rider Request] --> Disp[Dispatch Service]
  Disp -->|k-Ring Query| Geo
  Disp --> ETA[Routing / ETA Engine]
  Disp -->|Atomic TTL Lock| Lock[(Redis Driver Lock)] --> Offer[Push Offer to Driver]`
  },
  {
    id: 'bp-de-clickstream-fraud',
    tier: 3,
    tierLabel: 'Tier 3 · Flagship Systems',
    track: 'DE_HLD',
    title: 'Real-Time Clickstream & Fraud Analytics Pipeline',
    companies: ['Databricks', 'Google', 'Uber', 'Stripe'],
    buildsOn: ['Kafka Partitioning', 'Watermarking & RocksDB State', 'Medallion Lakehouse'],
    unlocks: ['Sub-Second Streaming Analytics & Kappa Architecture'],
    scale: '500k+ events/sec, <1s fraud alerts, exact historical replay',
    summary: 'Ingest events via idempotent producers into Kafka partitioned by user/entity ID. Process with Flink/Spark Structured Streaming using event-time watermarks for bounded dedup & windowed fraud rules, fanning out to Redis (alerts), ClickHouse (BI), and Iceberg (replay).',
    steps: [
      'Ingestion API validates schema and produces to Kafka keyed by user_id (acks=all, idempotence=true).',
      'Flink/Spark applies event-time watermarks + bounded RocksDB state TTL to deduplicate and compute 5-min velocity features.',
      'Hot path: push fraud alerts to Redis/Decision Engine in <1s.',
      'Warm/Cold path: sink aggregates to ClickHouse/Pinot for live dashboards and raw events to Iceberg for ML & backfills.'
    ],
    tradeoffs: [
      'Tighter watermarks lower latency but drop more late-arriving mobile events (route late data to side-output).',
      'Kappa architecture (single stream + Iceberg replay) avoids Lambda dual-codebase drift.'
    ],
    bottlenecks: [
      'Hot user/bot keys skewing a single Kafka partition and Flink subtask.',
      'Unbounded RocksDB state growth without TTL causing OOM/checkpoint timeouts.'
    ],
    mermaid_diagram: `flowchart LR
  App[Web / Mobile Events] --> GW[Ingestion API] --> K[(Kafka Partitioned by user_id)]
  K --> SP[Flink / Spark Streaming + Watermarks]
  SP -->|Alerts <1s| Redis[(Redis / Fraud Engine)]
  SP -->|Live BI| OLAP[(ClickHouse / Pinot)]
  SP -->|Replay & ML| Lake[(Iceberg Lakehouse)]`
  },
  {
    id: 'bp-de-feature-store',
    tier: 3,
    tierLabel: 'Tier 3 · Flagship Systems',
    track: 'DE_HLD',
    title: 'ML Feature Store (Offline + Online Parity)',
    companies: ['Databricks', 'Uber (Michelangelo)', 'Airbnb', 'DoorDash'],
    buildsOn: ['Time-Based KV (Point-in-Time)', 'Medallion Lakehouse', 'Redis Cache', 'CDC'],
    unlocks: ['Zero Training-Serving Skew Production ML'],
    scale: 'TB-scale offline point-in-time joins, <10ms p99 online inference lookups',
    summary: 'Define feature transformations once in a registry. Materialize historical point-in-time training datasets in Iceberg/Parquet (preventing data leakage) and push latest entity feature vectors to Redis/DynamoDB for <10ms serving.',
    steps: [
      'Feature Registry stores versioned feature definitions, owners, and schemas.',
      'Batch/Stream pipelines compute features and write to BOTH Offline Store (Iceberg) and Online Store (Redis/DynamoDB).',
      'Training uses AS-OF / point-in-time joins (feature_ts <= label_ts) so future data never leaks into training.',
      'Online inference fetches latest vector by entity_id in <10ms with TTL and safe default fallbacks.'
    ],
    tradeoffs: [
      'Dual-materialization guarantees low latency online + cheap scans offline, at the cost of sync monitoring.',
      'Streaming features give freshness; batch features are cheaper for 30-day rolling windows.'
    ],
    bottlenecks: [
      'Training-serving skew when offline SQL logic diverges from online Java/Python logic.',
      'Stale online keys after backfill jobs.'
    ],
    mermaid_diagram: `flowchart LR
  Src[(Events & CDC)] --> TF[Shared Feature Transforms]
  TF -->|Point-in-Time History| Off[(Offline Iceberg / Parquet)]
  TF -->|Latest Vector| On[(Online Redis / DynamoDB)]
  Off -->|AS-OF Join| Train[Model Training]
  On -->|<10ms Lookup| Serve[Online ML Inference]`
  },
  {
    id: 'bp-lld-bookmyshow',
    tier: 3,
    tierLabel: 'Tier 3 · Flagship Systems',
    track: 'LLD',
    title: 'BookMyShow / Ticketmaster (Seat Locking & Concurrency)',
    companies: ['BookMyShow', 'Amazon', 'Google', 'Uber'],
    buildsOn: ['Optimistic Locking / Distributed Locks', 'Payment Idempotency', 'State Machine'],
    unlocks: ['High-Contention Inventory & Flash-Sale Systems'],
    scale: 'Zero double-booked seats under 50k concurrent flash-sale clicks',
    summary: 'Use a 2-phase seat reservation: temporary Redis TTL lock (or DB row version + hold_expiry) during the 10-minute checkout window, transitioning atomically to BOOKED upon payment webhook.',
    steps: [
      'Core entities: Show, ShowSeat (AVAILABLE | LOCKED | BOOKED), Booking, Payment.',
      'Select seats: acquire Redis distributed lock (SET key user_id NX EX 600) or SQL UPDATE ... WHERE status=AVAILABLE AND version=v.',
      'If payment succeeds before TTL, transition ShowSeat -> BOOKED in one transaction.',
      'If payment fails or TTL expires, seats automatically become AVAILABLE again.'
    ],
    tradeoffs: [
      'Optimistic locking (version column) scales better than pessimistic SELECT FOR UPDATE under moderate contention.',
      'Virtual waiting room (queue) protects DB during extreme Coldplay/IPL-level flash sales.'
    ],
    bottlenecks: [
      'Hot show_id rows causing DB lock contention.',
      'Payment webhook arriving 1 second after seat TTL expired (buffer grace period before releasing).'
    ],
    mermaid_diagram: `flowchart LR
  U[User Selects Seats] --> Lock[(Redis TTL Lock 10m / DB Version)]
  Lock -->|Acquired| Pay[Payment Gateway + Idempotency]
  Pay -->|Success| Book[(Commit ShowSeat = BOOKED)]
  Pay -->|Timeout / Fail| Rel[Release Lock -> AVAILABLE]`
  }
];

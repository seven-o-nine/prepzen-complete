export interface CompanyCaseStudy {
  company: string;
  useCase: string;
  scale: string;
  howTheySolvedIt: string;
  diagram: string;
}

export interface StorageInterviewQA {
  q: string;
  a: string;
}

export interface StorageAlternative {
  name: string;
  id?: string;
  reason: string;
  docUrl: string;
}

export interface StorageSystemEntry {
  id: string;
  name: string;
  category: string;
  tagline: string;
  loadCapacity: string;
  scalingModel: string;
  replicationModel: string;
  overviewProse: string;
  companies: CompanyCaseStudy[];
  pitfalls: string[];
  interviewQuestions: StorageInterviewQA[];
  alternatives: StorageAlternative[];
}

export const STORAGE_ENCYCLOPEDIA: StorageSystemEntry[] = [
  {
    "id": "postgresql",
    "name": "PostgreSQL",
    "category": "OLTP Relational",
    "tagline": "The gold-standard open-source ACID relational database with MVCC, B-Trees, and extensibility.",
    "loadCapacity": "Single primary: 5k\u201315k write TPS, 20k\u201350k+ read QPS (with read replicas & PgBouncer). Petabyte-scale with Citus/sharding.",
    "scalingModel": "Vertical scaling + Read Replicas (streaming WAL) + Declarative Partitioning + Horizontal Sharding (Citus / app-level).",
    "replicationModel": "Single-leader physical WAL streaming (async or semi-sync) + Logical replication for CDC/zero-downtime upgrades.",
    "overviewProse": "PostgreSQL is an open-source, object-relational database management system (ORDBMS) renowned for strict SQL compliance, rock-solid ACID guarantees, and an extensible architecture. Unlike databases that bolt on transactions as an afterthought, PostgreSQL was built from day one around Multi-Version Concurrency Control (MVCC). Under MVCC, readers never block writers and writers never block readers: when a row is updated, PostgreSQL does not overwrite the old tuple in place; instead, it writes a new version of the row into the heap file and marks the old tuple with an expiration transaction ID (xmax). Concurrent transactions see a consistent snapshot based on their transaction ID, eliminating dirty reads and non-repeatable reads.\n\nUnder the hood, PostgreSQL stores table data in 8 KB slotted pages inside heap files, while indexes (most commonly B+-Trees, plus GIN for JSONB/full-text, GiST for geospatial PostGIS, and BRIN for huge time-ordered tables) live in separate files pointing to heap tuple locations (CTIDs). Every modification is first written sequentially to the Write-Ahead Log (WAL) before dirty pages in shared_buffers are flushed to disk during checkpoints. This guarantees durability (crash recovery replays WAL from the last checkpoint) and enables streaming replication: followers continuously pull WAL segments from the leader and apply them byte-for-byte.\n\nIn terms of load and scale, a well-tuned modern PostgreSQL primary on NVMe SSDs comfortably handles 5,000 to 15,000 write transactions per second and 20,000 to 50,000+ indexed point reads per second. Because PostgreSQL spawns a separate OS process per client connection, raw connection counts above a few hundred cause severe context-switching overhead; production deployments always place a connection pooler like PgBouncer (in transaction pooling mode) in front of Postgres to multiplex tens of thousands of app connections onto ~100\u2013200 active DB backends. When read traffic outgrows one node, you add streaming read replicas. When write volume or table size exceeds a few terabytes, you use native declarative partitioning (by date or tenant) or horizontal sharding via Citus or application-level shard routing.\n\nBecause MVCC leaves dead tuples behind after updates and deletes, PostgreSQL relies on a background daemon called Autovacuum to reclaim dead space, update visibility maps (enabling fast Index-Only Scans), and freeze old transaction IDs to prevent the infamous 32-bit Transaction ID (XID) wraparound shutdown. Mastering PostgreSQL at an L5 level means understanding MVCC bloat, HOT (Heap-Only Tuple) updates, composite index column ordering, connection pooling, and lock queues during online schema migrations.",
    "companies": [
      {
        "company": "Instagram (Meta)",
        "useCase": "Core user profiles, social graph metadata, and media captions",
        "scale": "Hundreds of millions of users, billions of rows across thousands of logical shards",
        "howTheySolvedIt": "Sharded PostgreSQL into thousands of logical schemas mapped to physical nodes using 64-bit time-sortable IDs (epoch + shard ID + sequence) generated in PL/pgSQL, fronted by PgBouncer.",
        "diagram": "App \u2500\u25ba PgBouncer \u2500\u25ba Shard Router (ID >> 13 % 4096) \u2500\u25ba PG Physical Node (Logical Shards)\n                                                         \u2514\u2500\u25ba Streaming Read Replicas"
      },
      {
        "company": "Stripe",
        "useCase": "Double-entry financial ledgers and idempotent payment state machines",
        "scale": "10k\u2013100k+ API req/s during Black Friday peaks with zero double-charges",
        "howTheySolvedIt": "Uses strict ACID transactions, unique idempotency key constraints, and serializable/row-locked ledger transitions so retried merchant requests never double-debit.",
        "diagram": "Merchant API (Idempotency-Key) \u2500\u25ba Payment Service \u2500\u25ba PG Primary (ACID Ledger + Unique Key)\n                                                         \u2514\u2500\u25ba Outbox \u2500\u25ba Async Settlement"
      },
      {
        "company": "Notion",
        "useCase": "Block-based workspace documents and permissions",
        "scale": "20B+ blocks across 480+ logical shards on 32+ physical Postgres clusters",
        "howTheySolvedIt": "Migrated from a single monolith Postgres to application-sharded Postgres by workspace_id using double-writes, shadow reads, and logical replication for zero-downtime cutover.",
        "diagram": "Client \u2500\u25ba API \u2500\u25ba Workspace Shard Map \u2500\u25ba PG Cluster [0..31] (Logical Shards)\n                                           \u2514\u2500\u25ba CDC \u2500\u25ba Search / Analytics"
      },
      {
        "company": "Uber (Early & Core Services)",
        "useCase": "Trip metadata, billing, and driver/rider accounts",
        "scale": "Millions of daily trips requiring strict relational integrity",
        "howTheySolvedIt": "Used Postgres with PostGIS for early geospatial queries and ACID trip state before later moving high-churn write-heavy trip storage to Schemaless/MySQL due to secondary-index write amplification.",
        "diagram": "Trip Service \u2500\u25ba PgBouncer \u2500\u25ba PG Primary (ACID Trip State + PostGIS)\n                                 \u2514\u2500\u25ba Async Replica (Reporting)"
      },
      {
        "company": "Robinhood",
        "useCase": "Brokerage accounts, order history, and settlement records",
        "scale": "Millions of retail traders with massive 9:30 AM market-open spikes",
        "howTheySolvedIt": "Partitioned high-volume order tables, enforced strict statement/lock timeouts, and offloaded analytical queries to read replicas and downstream warehouses.",
        "diagram": "Order Gateway \u2500\u25ba PgBouncer \u2500\u25ba PG Primary (Partitioned Orders)\n                                 \u251c\u2500\u25ba Sync Standby (HA Failover)\n                                 \u2514\u2500\u25ba Kafka CDC \u2500\u25ba Risk & Analytics"
      }
    ],
    "pitfalls": [
      "Write Amplification on Secondary Indexes: Because secondary indexes point to physical heap CTIDs, any non-HOT update that moves a row requires updating EVERY secondary index on the table.",
      "Autovacuum Lag & Bloat: High-churn tables with long-running idle-in-transaction sessions block vacuum from reclaiming dead tuples, causing table bloat and XID wraparound emergencies.",
      "Connection Pool Exhaustion: Opening 2,000 direct app connections without PgBouncer thrashes CPU and memory.",
      "Lock Queue Cascades: Running `ALTER TABLE` that acquires an AccessExclusiveLock waits behind a long SELECT, and blocks all subsequent queries behind it.",
      "When NOT to use: Unbounded multi-petabyte OLAP scans (use Iceberg/ClickHouse/BigQuery) or 500k+ writes/sec raw IoT/GPS telemetry on a single node (use ScyllaDB/Kafka)."
    ],
    "interviewQuestions": [
      {
        "q": "How does MVCC work in PostgreSQL and why does it require VACUUM?",
        "a": "Every row stores xmin (creating tx ID) and xmax (deleting/updating tx ID). Updates insert a new row version instead of overwriting in place, so readers see a consistent snapshot without locks. VACUUM is needed to reclaim dead row versions once no active transaction can see them, and to freeze old xmin values before 32-bit XID wraparound."
      },
      {
        "q": "Why does PostgreSQL need PgBouncer in production?",
        "a": "Postgres uses a process-per-connection model (~5-10 MB RAM + OS context switching per connection). PgBouncer in transaction pooling mode multiplexes thousands of short-lived app connections onto a small, optimal pool (roughly 2x CPU cores) of Postgres backends."
      },
      {
        "q": "How do you run a zero-downtime schema migration on a 500 GB Postgres table?",
        "a": "Use `CREATE INDEX CONCURRENTLY`, add nullable columns without volatile defaults (instant metadata-only in PG 11+), set a short `lock_timeout`, backfill in small batches, and add `NOT NULL` constraints using `NOT VALID` followed by `VALIDATE CONSTRAINT`."
      },
      {
        "q": "What is a HOT (Heap-Only Tuple) update?",
        "a": "If an UPDATE does not modify any indexed column AND there is free space on the same 8 KB heap page, Postgres stores the new tuple on the same page and chains it from the old tuple\u2014avoiding all secondary index updates."
      }
    ],
    "alternatives": [
      {
        "name": "MySQL (InnoDB)",
        "id": "mysql",
        "reason": "Clustered primary index (IOT), great for read-heavy PK lookups and mature Vitess sharding.",
        "docUrl": "https://dev.mysql.com/doc/"
      },
      {
        "name": "CockroachDB / Spanner",
        "id": "spanner-cockroach",
        "reason": "When you need global multi-region active-active SQL with automatic horizontal sharding.",
        "docUrl": "https://www.cockroachlabs.com/docs/"
      },
      {
        "name": "Amazon DynamoDB",
        "id": "dynamodb",
        "reason": "When you have simple key-value access patterns and want zero-ops infinite scaling.",
        "docUrl": "https://docs.aws.amazon.com/dynamodb/"
      }
    ]
  },
  {
    "id": "mysql",
    "name": "MySQL (InnoDB)",
    "category": "OLTP Relational",
    "tagline": "The ubiquitous web-scale relational engine powered by InnoDB clustered B+-Trees and Vitess sharding.",
    "loadCapacity": "Single primary: 5k\u201320k TPS; scales to millions of QPS horizontally with Vitess (YouTube/Slack/GitHub).",
    "scalingModel": "Vertical + Async/Semi-Sync Read Replicas + Horizontal Sharding via Vitess or ProxySQL.",
    "replicationModel": "Binlog replication (Row-Based Replication / GTIDs) for replicas and Debezium CDC.",
    "overviewProse": "MySQL with the InnoDB storage engine is the workhorse behind much of the modern web. Its defining architectural difference from PostgreSQL is that InnoDB stores every table as a Clustered Index (Index-Organized Table) ordered by the Primary Key. The leaf pages of the primary B+-Tree contain the actual full row data, not pointers to a separate heap file. Consequently, primary key lookups and range scans on the primary key are blazingly fast because they require zero extra hops.\n\nSecondary indexes in InnoDB store the indexed column value alongside the Primary Key (not a physical page offset). When a query uses a secondary index that doesn't cover all requested columns, InnoDB performs a double lookup: first finding the PK in the secondary index, then looking up the row in the clustered primary index. While this adds a read hop, it provides a huge write advantage: when a row moves during a page split, secondary indexes do NOT need to be updated because the Primary Key hasn't changed. This is one reason Uber famously migrated from Postgres to MySQL.\n\nFor durability and concurrency, InnoDB uses a Buffer Pool (caching 16 KB pages in RAM), a Redo Log (WAL) for crash recovery, and an Undo Log for MVCC snapshots and rollbacks. Unlike Postgres, InnoDB updates rows in-place and writes old versions to the Undo Log, which avoids heap table bloat on updates. Replication is driven by the Binary Log (binlog) in Row-Based format with Global Transaction Identifiers (GTIDs), making failover and Change Data Capture (via Debezium/Maxwell) clean and reliable.\n\nA single well-tuned MySQL primary handles 5,000\u201320,000 TPS. At massive scale, companies pair MySQL with Vitess (originally built at YouTube), a cloud-native sharding middleware that handles connection pooling, query routing, online resharding, and read/write splitting transparently\u2014allowing MySQL to power millions of QPS across hundreds of shards.",
    "companies": [
      {
        "company": "YouTube (Google)",
        "useCase": "Video metadata, channels, comments, and subscriptions",
        "scale": "Millions of QPS across thousands of MySQL instances",
        "howTheySolvedIt": "Built Vitess on top of MySQL to provide transparent horizontal sharding, connection pooling, and zero-downtime resharding.",
        "diagram": "YouTube App \u2500\u25ba Vitess VTGate \u2500\u25ba VTTablet \u2500\u25ba MySQL Shard [0..N]\n                                              \u2514\u2500\u25ba Binlog Replicas"
      },
      {
        "company": "Uber",
        "useCase": "Schemaless trip storage and core marketplace entities",
        "scale": "Millions of trips/day, massive write throughput",
        "howTheySolvedIt": "Built 'Schemaless'\u2014an append-only sharded KV/cell layer on top of MySQL InnoDB to avoid Postgres secondary-index write amplification and simplify replication.",
        "diagram": "Trip Service \u2500\u25ba Schemaless Worker \u2500\u25ba Sharded MySQL InnoDB Nodes\n                                        \u2514\u2500\u25ba Binlog Trigger \u2500\u25ba Kafka"
      },
      {
        "company": "GitHub",
        "useCase": "Repositories, issues, pull requests, and user metadata",
        "scale": "Hundreds of thousands of QPS with strict availability SLAs",
        "howTheySolvedIt": "Uses MySQL clusters with Orchestrator for automated topology/failover management and gh-ost for lock-free online schema migrations.",
        "diagram": "Rails API \u2500\u25ba ProxySQL \u2500\u25ba MySQL Primary (Orchestrator HA)\n                            \u251c\u2500\u25ba Read Replicas\n                            \u2514\u2500\u25ba gh-ost (Online Schema Migration)"
      },
      {
        "company": "Slack",
        "useCase": "Workspace channels, messages, and enterprise metadata",
        "scale": "Millions of concurrent users, billions of messages",
        "howTheySolvedIt": "Migrated from manually sharded MySQL to Vitess, sharding by workspace_id with automated shard splitting as enterprise customers grew.",
        "diagram": "Slack Webapp \u2500\u25ba Vitess VTGate \u2500\u25ba Sharded MySQL (by workspace_id)\n                                    \u2514\u2500\u25ba Async Binlog \u2500\u25ba Search Index"
      },
      {
        "company": "Meta (Facebook)",
        "useCase": "TAO social graph backing store and user data",
        "scale": "Petabytes of graph data behind millions of QPS",
        "howTheySolvedIt": "Shards MySQL with custom RocksDB (MyRocks) storage engine to cut SSD space amplification in half, fronted by TAO regional caches.",
        "diagram": "Web Tier \u2500\u25ba TAO Regional Cache \u2500\u25ba MySQL / MyRocks Shards (Primary Region)"
      }
    ],
    "pitfalls": [
      "UUIDv4 Primary Keys: Because InnoDB is a clustered index, random UUIDs cause constant mid-tree page splits, fragmentation, and terrible buffer pool hit rates. Always use monotonic IDs (AUTO_INCREMENT, ULID, UUIDv7, or Snowflake IDs).",
      "Large Primary Keys: Every secondary index embeds the PK, so a 64-byte string PK bloats every secondary index on the table.",
      "Repeatable Read Gap Locks: InnoDB's default Repeatable Read uses next-key/gap locks that can cause unexpected deadlocks under high concurrent inserts.",
      "When NOT to use: Heavy analytical OLAP aggregations over billions of rows or schema-less high-velocity time-series."
    ],
    "interviewQuestions": [
      {
        "q": "Why are random UUIDs bad as Primary Keys in MySQL InnoDB?",
        "a": "InnoDB stores rows physically sorted by PK in a clustered B+-Tree. Random UUIDs insert into random leaf pages, causing frequent 50% page splits, random disk I/O, poor buffer pool locality, and bloated secondary indexes."
      },
      {
        "q": "How does InnoDB MVCC differ from PostgreSQL MVCC?",
        "a": "InnoDB updates rows in-place and stores old versions in an Undo Log (avoiding table bloat), whereas PostgreSQL appends new row versions directly into the heap file and relies on VACUUM to clean dead tuples."
      },
      {
        "q": "How does Vitess scale MySQL horizontally?",
        "a": "Vitess acts as a proxy layer (VTGate + VTTablet) that parses SQL, routes queries to the right MySQL shard based on a Vindex (sharding key), pools connections, and orchestrates live resharding using binlog streaming."
      }
    ],
    "alternatives": [
      {
        "name": "PostgreSQL",
        "id": "postgresql",
        "reason": "Richer SQL features, JSONB, PostGIS, and superior query optimizer for complex joins.",
        "docUrl": "https://www.postgresql.org/docs/"
      },
      {
        "name": "CockroachDB / Spanner",
        "id": "spanner-cockroach",
        "reason": "Native distributed SQL without external sharding middleware.",
        "docUrl": "https://www.cockroachlabs.com/docs/"
      }
    ]
  },
  {
    "id": "spanner-cockroach",
    "name": "Google Spanner / CockroachDB",
    "category": "Distributed SQL (NewSQL)",
    "tagline": "Globally distributed, horizontally scalable ACID SQL with Raft/Paxos consensus.",
    "loadCapacity": "Scales linearly to millions of QPS and petabytes across global regions by adding nodes.",
    "scalingModel": "Automatic range-based horizontal sharding (splits at 64 MB\u2013512 MB) with automatic rebalancing.",
    "replicationModel": "Per-range Raft (CockroachDB) or Paxos (Spanner) consensus groups across AZs/regions.",
    "overviewProse": "Google Spanner and its open-source inspired counterpart CockroachDB represent the 'NewSQL' or Distributed SQL tier: they combine the relational schema, SQL joins, and ACID transactions of PostgreSQL with the horizontal scalability and multi-region survival of NoSQL systems. Traditional sharded SQL forces application code to manage shard routing and gives up cross-shard ACID transactions; Spanner and CockroachDB handle both transparently.\n\nUnder the hood, the entire keyspace is sorted and automatically split into contiguous chunks (called Splits in Spanner or Ranges in CockroachDB, typically 64 MB\u2013512 MB) stored on top of an LSM-Tree engine (Pebble/RocksDB/Colossus). Every single range is replicated across 3 or 5 nodes in different Availability Zones or Regions using a consensus protocol\u2014Paxos in Spanner, Raft in CockroachDB. This means even if an entire datacenter burns down, the remaining majority quorum automatically elects a new range leader within seconds with zero data loss (RPO = 0).\n\nFor multi-range transactions, both systems combine Two-Phase Commit (2PC) on top of the consensus groups so that the 2PC coordinator itself is fault-tolerant and never blocks. Spanner's famous superpower is External Consistency (strict serializability) powered by TrueTime\u2014GPS receivers and atomic clocks in every Google datacenter that bound clock uncertainty (epsilon, typically <7 ms). Spanner performs a short 'commit wait' (~2*epsilon) before releasing locks so that if Transaction B starts in real time after Transaction A commits, B is guaranteed to get a higher timestamp. CockroachDB runs on commodity cloud VMs without atomic clocks, using Hybrid Logical Clocks (HLC) and serializable snapshot isolation with read-restart retries when clock skew is detected.\n\nWhile they scale linearly to millions of QPS, distributed consensus is bound by the speed of light: a synchronous write across US-East, US-West, and Europe pays a cross-continent RTT (~100\u2013200 ms). Production teams minimize this using geo-partitioning (pinning Indian users' ranges to Mumbai/Bengaluru leaders and US users to US leaders) and follower reads for slightly stale historical queries.",
    "companies": [
      {
        "company": "Google (Ads, Play, Gmail)",
        "useCase": "Global ad-billing, Google Play purchases, and mission-critical metadata",
        "scale": "Millions of QPS, petabytes of globally replicated relational data",
        "howTheySolvedIt": "Built Spanner with Paxos groups and TrueTime hardware clocks to get 99.999% availability and globally consistent SQL without manual sharding.",
        "diagram": "Global Client \u2500\u25ba Spanner Zone \u2500\u25ba Paxos Group (TrueTime Commit Wait) \u2500\u25ba Colossus FS"
      },
      {
        "company": "DoorDash",
        "useCase": "Mission-critical merchant, order, and financial ledger services",
        "scale": "Hundreds of thousands of peak QPS across multi-AZ cloud clusters",
        "howTheySolvedIt": "Adopted CockroachDB to eliminate manual Postgres sharding and survive full AWS AZ outages with zero manual failover.",
        "diagram": "Order Service \u2500\u25ba CockroachDB SQL Gateway \u2500\u25ba Raft Range Groups (AZ-1 / AZ-2 / AZ-3)"
      },
      {
        "company": "Netflix",
        "useCase": "Global studio production & rights-management transactional metadata",
        "scale": "Global multi-region teams needing strong consistency",
        "howTheySolvedIt": "Uses CockroachDB for active-active multi-region SQL where strong relational invariants and zero-downtime upgrades are mandatory.",
        "diagram": "Studio App \u2500\u25ba CRDB Multi-Region \u2500\u25ba Geo-Partitioned Raft Leaders"
      },
      {
        "company": "Form3 (UK Banking Payments)",
        "useCase": "Real-time interbank payment processing",
        "scale": "High-reliability financial clearing across multiple cloud providers",
        "howTheySolvedIt": "Runs multi-cloud CockroachDB clusters to meet strict financial regulator RPO=0 and multi-cloud resilience mandates.",
        "diagram": "Payment Switch \u2500\u25ba CRDB (AWS + GCP + Azure Raft Quorum) \u2500\u25ba Bank Rail"
      },
      {
        "company": "Spotify",
        "useCase": "Playlist & catalog metadata synchronization",
        "scale": "Hundreds of millions of users globally",
        "howTheySolvedIt": "Uses Google Cloud Spanner for globally consistent metadata with low-latency regional read replicas.",
        "diagram": "Spotify API \u2500\u25ba Cloud Spanner (Multi-Region) \u2500\u25ba Interleaved Child Tables"
      }
    ],
    "pitfalls": [
      "Cross-Region Write Latency: Putting Raft/Paxos voters across continents adds 100\u2013200 ms to every write. Use regional-by-row geo-partitioning.",
      "Monotonic Auto-Increment Hotspots: Sequential IDs put all inserts onto the single rightmost range leader. Use UUIDs or hash-sharded indexes in Distributed SQL (exact opposite of single-node InnoDB!).",
      "Contention Retries: Under Serializable isolation, hot rows cause transaction retry storms; keep transactions tiny.",
      "When NOT to use: Simple single-region startups where a single managed PostgreSQL is 5x cheaper and faster."
    ],
    "interviewQuestions": [
      {
        "q": "Why does Spanner need TrueTime and a commit wait?",
        "a": "TrueTime bounds clock uncertainty to epsilon. Waiting 2*epsilon before confirming a commit guarantees that any subsequent transaction in real time receives a strictly higher timestamp, achieving External Consistency (linearizability + serializability)."
      },
      {
        "q": "Why are sequential auto-increment IDs an anti-pattern in Spanner/CockroachDB?",
        "a": "Because data is range-partitioned by primary key. Monotonically increasing keys funnel 100% of writes to the last range's single Raft/Paxos leader, creating a write hotspot."
      },
      {
        "q": "How does Spanner avoid the blocking problem of 2PC?",
        "a": "Instead of a single machine acting as the 2PC coordinator, an entire Paxos/Raft consensus group acts as the coordinator, so if one node crashes, another takes over and completes the commit."
      }
    ],
    "alternatives": [
      {
        "name": "PostgreSQL",
        "id": "postgresql",
        "reason": "Lower latency and cost for single-region workloads.",
        "docUrl": "https://www.postgresql.org/docs/"
      },
      {
        "name": "Amazon DynamoDB",
        "id": "dynamodb",
        "reason": "Simpler, cheaper managed KV when SQL joins and cross-table ACID aren't needed.",
        "docUrl": "https://docs.aws.amazon.com/dynamodb/"
      }
    ]
  },
  {
    "id": "dynamodb",
    "name": "Amazon DynamoDB",
    "category": "NoSQL Key-Value / Wide-Column",
    "tagline": "Fully managed, serverless AWS NoSQL delivering single-digit millisecond latency at any scale.",
    "loadCapacity": "Scales virtually infinitely (millions of QPS, petabytes); single partition limit: 1,000 WCU / 3,000 RCU.",
    "scalingModel": "Automatic horizontal hash partitioning by Partition Key + Adaptive Capacity + On-Demand auto-scaling.",
    "replicationModel": "Synchronous 3-AZ Paxos leader-based replication per partition; Global Tables for async multi-region active-active.",
    "overviewProse": "Amazon DynamoDB is a fully managed, serverless key-value and document database designed for predictable single-digit millisecond performance at massive scale\u2014without ever provisioning servers, patching OSes, or tuning compaction. While inspired by the 2007 Dynamo paper, modern DynamoDB actually uses a Paxos-based leader-follower consensus group across 3 Availability Zones for every 10 GB storage partition, eliminating the messy vector-clock sibling conflicts of leaderless Dynamo.\n\nEvery item is uniquely identified by a Partition Key (PK) and an optional Sort Key (SK). DynamoDB hashes the PK to route the request via a fleet of stateless Request Routers to the exact storage partition leader. Within a partition, items are stored sorted by SK in a B-Tree, enabling ultra-fast point lookups and range queries (`SK BETWEEN a AND b`). By default, reads are eventually consistent (can hit any of the 3 AZ replicas for half the cost), while Strongly Consistent reads route strictly to the Paxos leader.\n\nEach partition supports up to 3,000 Read Capacity Units (RCUs, 4 KB each) and 1,000 Write Capacity Units (WCUs, 1 KB each), and up to 10 GB of storage. Because DynamoDB has no SQL JOINs, senior engineers use Single-Table Design: modeling multiple entity types in one table using overloaded PK/SK patterns and Global Secondary Indexes (GSIs) so an entire access pattern is served in a single O(1) query. DynamoDB Streams captures every item-level change in order (like a built-in Kafka topic per table), making it effortless to trigger AWS Lambda functions, sync Elasticsearch, or stream to an Iceberg/S3 lakehouse.\n\nDynamoDB shines for predictable, high-scale operational workloads (shopping carts, session state, order tracking, workflow state machines) where zero operational toil is a huge win. Its main limits are a 400 KB max item size, lack of ad-hoc querying/aggregations, and hot-partition throttling if your Partition Key has low cardinality.",
    "companies": [
      {
        "company": "Amazon.com (Prime Day)",
        "useCase": "Shopping carts, order pipelines, inventory, and Alexa state",
        "scale": "100M+ requests per second across Amazon during Prime Day peaks",
        "howTheySolvedIt": "Replaced legacy Oracle clusters with DynamoDB using strict PK/SK access patterns and Global Tables for multi-region resilience.",
        "diagram": "Checkout API \u2500\u25ba DynamoDB Router \u2500\u25ba 3-AZ Paxos Partition (PK=user_id)\n                                      \u2514\u2500\u25ba DynamoDB Streams \u2500\u25ba Fulfillment"
      },
      {
        "company": "Disney+ / Hotstar",
        "useCase": "Watchlists, continue-watching bookmarks, and user profiles",
        "scale": "Tens of millions of concurrent viewers during live sports/releases",
        "howTheySolvedIt": "Used DynamoDB Global Tables with DAX / Redis caching in front for sub-ms profile reads across continents.",
        "diagram": "Viewer App \u2500\u25ba Edge/Redis \u2500\u25ba DynamoDB Global Tables (US / EU / India)"
      },
      {
        "company": "Snap (Snapchat)",
        "useCase": "Snap metadata, stories, and high-throughput messaging state",
        "scale": "Millions of writes/sec with strict mobile latency budgets",
        "howTheySolvedIt": "Used DynamoDB with TTL auto-expiration so ephemeral Snap metadata is automatically purged without expensive delete queries.",
        "diagram": "Snap Gateway \u2500\u25ba DynamoDB (TTL Auto-Expire) \u2500\u25ba Streams \u2500\u25ba Analytics S3"
      },
      {
        "company": "Lyft",
        "useCase": "Ride-tracking state and driver/passenger session data",
        "scale": "Hundreds of thousands of concurrent rides",
        "howTheySolvedIt": "Used DynamoDB for predictable low-latency state transitions with conditional writes (`attribute_not_exists`) for idempotency.",
        "diagram": "Ride Service \u2500\u25ba DynamoDB (Conditional Writes) \u2500\u25ba Streams \u2500\u25ba Billing"
      },
      {
        "company": "Duolingo",
        "useCase": "User learning progress, streaks, and XP leaderboards",
        "scale": "30B+ items stored, tens of thousands of QPS",
        "howTheySolvedIt": "Migrated user progress to DynamoDB for zero-ops scaling during daily streak-reminder notification spikes.",
        "diagram": "Mobile App \u2500\u25ba API \u2500\u25ba DynamoDB (PK=user_id, SK=lesson_id)"
      }
    ],
    "pitfalls": [
      "Hot Partition Throttling: Sending >1,000 WCU/s to a single Partition Key (e.g., `PK = '2026-12-21'`) causes `ProvisionedThroughputExceededException`. Always use high-cardinality PKs or write sharding (salting).",
      "Full Table Scans: Running `Scan` instead of `Query` reads every item in the table, burning massive RCUs and latency.",
      "GSI Backpressure: If a Global Secondary Index is under-provisioned, it throttles writes on the BASE table!",
      "When NOT to use: Ad-hoc BI/SQL analytics, complex many-to-many joins, or items > 400 KB (store blobs in S3 and save the S3 URI in DynamoDB)."
    ],
    "interviewQuestions": [
      {
        "q": "How do you prevent hot partitions in DynamoDB?",
        "a": "Choose a high-cardinality partition key (like `user_id` or `order_id`), or append a random suffix (`0..N`) for write-sharding hot keys, and place Redis/DAX in front for hot reads."
      },
      {
        "q": "What happens if a GSI runs out of write capacity?",
        "a": "DynamoDB buffers updates briefly, then throttles writes on the main base table to prevent the GSI from falling infinitely behind."
      },
      {
        "q": "How do you implement optimistic locking / idempotency in DynamoDB?",
        "a": "Use `ConditionExpression` (e.g., `attribute_not_exists(idempotency_key)` or `version = :old_v`), which executes atomically on the partition leader."
      }
    ],
    "alternatives": [
      {
        "name": "Cassandra / ScyllaDB",
        "id": "cassandra-scylla",
        "reason": "Cloud-agnostic, no 400 KB limit, and cheaper at sustained multi-terabyte scale.",
        "docUrl": "https://cassandra.apache.org/doc/latest/"
      },
      {
        "name": "PostgreSQL",
        "id": "postgresql",
        "reason": "When you need ad-hoc SQL, joins, and flexible query patterns.",
        "docUrl": "https://www.postgresql.org/docs/"
      }
    ]
  },
  {
    "id": "cassandra-scylla",
    "name": "Apache Cassandra / ScyllaDB",
    "category": "NoSQL Wide-Column (LSM)",
    "tagline": "Masterless, linearly scalable LSM-Tree databases built for massive write throughput and multi-DC uptime.",
    "loadCapacity": "Scales linearly: 100k\u20131M+ writes/sec across clusters; ScyllaDB hits 1M+ ops/sec per few nodes with <5ms p99.",
    "scalingModel": "Masterless consistent-hashing ring; add nodes to scale reads, writes, and storage linearly.",
    "replicationModel": "Leaderless peer-to-peer replication with tunable consistency (ONE, LOCAL_QUORUM, QUORUM, ALL).",
    "overviewProse": "Apache Cassandra and ScyllaDB (its C++ shard-per-core drop-in rewrite) are masterless, distributed wide-column databases modeled after Amazon's Dynamo (ring topology, leaderless replication) and Google's Bigtable (LSM-Tree storage engine). Because there is no single leader node, any node in the ring can accept a write or read as a coordinator, routing it via consistent hashing to the N replica nodes responsible for that partition key. This eliminates single points of failure and enables true multi-datacenter active-active writes.\n\nUnder the hood, every node runs an LSM-Tree storage engine: incoming writes are appended sequentially to a CommitLog (WAL) on disk and inserted into an in-memory MemTable, returning immediately without random disk seeks. When the MemTable fills, it flushes sequentially to an immutable SSTable on disk. Reads check the MemTable, Bloom filters (to skip SSTables that don't have the key), partition key caches, and then merge-sort matching SSTables. Background compaction merges SSTables and discards shadowed values and expired tombstones (using Size-Tiered, Leveled, or Time-Window Compaction Strategy\u2014TWCS\u2014which is magical for TTL time-series data).\n\nConsistency is tunable per query using the quorum formula `W + R > N`. Setting `LOCAL_QUORUM` for both reads and writes with `RF=3` gives strong consistency within a datacenter while surviving 1 node outage. Cassandra runs on the JVM (making GC pauses a classic tail-latency risk), whereas ScyllaDB is written in C++ using the Seastar shared-nothing framework\u2014pinning one thread, memory pool, and NVMe queue per CPU core to achieve 5x\u201310x higher throughput with sub-5ms p99 latency.\n\nData modeling in Cassandra/Scylla is strictly query-driven: you design one table per query pattern, using a Partition Key (hashed to pick the node) and Clustering Keys (sorted on disk inside that partition for fast range scans). You never do joins or `ALLOW FILTERING`.",
    "companies": [
      {
        "company": "Discord",
        "useCase": "Storing trillions of chat messages across millions of servers",
        "scale": "Trillions of messages, millions of reads/writes per second",
        "howTheySolvedIt": "Migrated from 177 Cassandra nodes to 72 ScyllaDB nodes (eliminating JVM GC pauses) and added Rust request-coalescing services in front to absorb hot-channel stampedes.",
        "diagram": "Discord Client \u2500\u25ba Rust Data Service (Singleflight) \u2500\u25ba ScyllaDB Ring (PK=channel_id, bucket)"
      },
      {
        "company": "Netflix",
        "useCase": "Global viewing history, playback bookmarks, and telemetry",
        "scale": "Millions of writes/sec across multi-region AWS clusters",
        "howTheySolvedIt": "Runs massive multi-region Cassandra clusters with `LOCAL_QUORUM` and automated chaos-monkey resilience testing.",
        "diagram": "Playback Service \u2500\u25ba Cassandra Multi-Region Ring (US-East \u2194 US-West \u2194 EU)"
      },
      {
        "company": "Apple",
        "useCase": "iCloud metadata, Siri, and global telemetry storage",
        "scale": "Over 100,000+ Cassandra nodes storing hundreds of petabytes",
        "howTheySolvedIt": "Uses Cassandra's linear horizontal scaling and masterless architecture for massive multi-DC availability.",
        "diagram": "iCloud Services \u2500\u25ba Consistent Hash Ring (100k+ Cassandra Nodes)"
      },
      {
        "company": "Uber",
        "useCase": "Real-time driver/trip time-series and geospatial logs",
        "scale": "High-velocity append workloads across global cities",
        "howTheySolvedIt": "Uses Cassandra with Time-Window Compaction Strategy (TWCS) and TTLs so expired time-series SSTables drop cleanly without compaction storms.",
        "diagram": "Telemetry Ingest \u2500\u25ba Kafka \u2500\u25ba Cassandra (TWCS + 30-day TTL)"
      },
      {
        "company": "Instagram",
        "useCase": "Activity feeds, fraud detection signals, and inbox metadata",
        "scale": "Billions of daily events",
        "howTheySolvedIt": "Offloaded high-write, time-ordered activity logs from PostgreSQL to Cassandra to scale writes linearly.",
        "diagram": "Activity Service \u2500\u25ba Cassandra (PK=user_id, CK=timestamp DESC)"
      }
    ],
    "pitfalls": [
      "Tombstone Storms: Issuing mass DELETEs creates millions of tombstones that force range scans to time out. Use TTLs + TWCS instead of manual deletes.",
      "Unbounded Wide Partitions: Putting all events for a celebrity into one partition without time-bucketing (`PK = (user_id, month)`) creates >100 MB partitions that OOM nodes.",
      "Lightweight Transactions (LWT / Paxos): Using `IF NOT EXISTS` requires 4 round trips of Paxos and cuts throughput by 5x\u201310x.",
      "When NOT to use: Complex ad-hoc queries, multi-table ACID transactions, or relational joins."
    ],
    "interviewQuestions": [
      {
        "q": "How do you prevent wide partitions in Cassandra/ScyllaDB?",
        "a": "Add a time bucket or synthetic shard to the partition key (e.g., `PRIMARY KEY ((channel_id, bucket_10d), message_id)`) so no single partition grows beyond ~50\u2013100 MB."
      },
      {
        "q": "Why did Discord move from Cassandra to ScyllaDB?",
        "a": "Cassandra's JVM garbage collection pauses and compaction overhead caused severe p99 latency spikes on hot channels. ScyllaDB's C++ shard-per-core architecture eliminated GC pauses and cut node count by >50%."
      },
      {
        "q": "What is the difference between Size-Tiered, Leveled, and Time-Window Compaction?",
        "a": "Size-Tiered minimizes write amp (great for heavy ingest, needs 50% disk headroom). Leveled minimizes read & space amp (great for read-heavy updates). TWCS groups SSTables by time window so expired TTL data drops whole files with zero compaction."
      }
    ],
    "alternatives": [
      {
        "name": "Amazon DynamoDB",
        "id": "dynamodb",
        "reason": "Fully managed serverless AWS alternative if you don't want to operate a ring.",
        "docUrl": "https://docs.aws.amazon.com/dynamodb/"
      },
      {
        "name": "Apache HBase",
        "id": "hive-hdfs",
        "reason": "Strong consistency per row on top of HDFS if you are already deep in Hadoop.",
        "docUrl": "https://hbase.apache.org/"
      }
    ]
  },
  {
    "id": "mongodb",
    "name": "MongoDB",
    "category": "NoSQL Document",
    "tagline": "Flexible JSON/BSON document store with WiredTiger B-Tree engine, rich secondary indexes, and sharding.",
    "loadCapacity": "Single replica set: 10k\u201340k ops/s; scales horizontally via sharded clusters (mongos routers).",
    "scalingModel": "Vertical + Read Replicas + Horizontal Range/Hash Sharding via `mongos` routers and config servers.",
    "replicationModel": "Single-leader Replica Sets (Raft-like election) streaming the Oplog to secondaries.",
    "overviewProse": "MongoDB is the most widely used document-oriented NoSQL database, storing records as BSON (Binary JSON) documents inside collections. Its core appeal is developer velocity and storage locality: when your domain naturally forms a self-contained 1-to-many tree (such as a product catalog item with nested variants, specs, and attributes, or a user profile), storing the entire object in one document eliminates multi-table joins and ORM impedance mismatch.\n\nUnder the hood, MongoDB uses the WiredTiger storage engine, which implements a Lazy B-Tree with in-memory skiplist update buffers, document-level concurrency control, MVCC snapshots, and Snappy/Zstd block compression. Writes are journaled to a Write-Ahead Log (WAL) and replicated via an idempotent Oplog (operations log) to secondary nodes in a Replica Set. If the primary fails, secondaries hold a Raft-like election and promote a new primary automatically in seconds.\n\nUnlike pure key-value stores, MongoDB supports rich secondary indexes (compound, multikey for arrays, text, geospatial 2dsphere) and a powerful Aggregation Pipeline. Since version 4.0+, it also supports multi-document ACID transactions (though they carry a performance penalty compared to single-document atomic writes). When a single replica set hits CPU or storage limits, MongoDB scales horizontally using Sharded Clusters: stateless `mongos` routers direct queries to the appropriate shard based on a Shard Key.\n\nMongoDB is ideal for content management, product catalogs, mobile/IoT configs, and rapidly evolving schemas (schema-on-read). However, it is a poor fit when your data evolves into deeply interconnected many-to-many graphs requiring heavy cross-collection joins (`$lookup`), or when documents grow unboundedly (16 MB hard BSON limit).",
    "companies": [
      {
        "company": "eBay",
        "useCase": "Product catalog metadata, media metadata, and search suggestions",
        "scale": "Hundreds of millions of heterogeneous product listings",
        "howTheySolvedIt": "Used MongoDB's flexible document schema so laptops, shoes, and car parts can each carry completely different nested attributes without sparse 500-column SQL tables.",
        "diagram": "Catalog API \u2500\u25ba mongos Router \u2500\u25ba Sharded MongoDB (WiredTiger) \u2500\u25ba CDC \u2500\u25ba Search"
      },
      {
        "company": "Forbes",
        "useCase": "CMS articles, contributor profiles, and publishing workflows",
        "scale": "Millions of articles and rapid editorial schema iterations",
        "howTheySolvedIt": "Stored articles with embedded metadata and tags in MongoDB, cutting CMS launch time and simplifying full-page rendering to a single document fetch.",
        "diagram": "CMS \u2500\u25ba MongoDB Replica Set (Primary + Secondaries) \u2500\u25ba CDN Edge Cache"
      },
      {
        "company": "Toyota / Bosch (IoT)",
        "useCase": "Connected vehicle configurations and telematics profiles",
        "scale": "Millions of vehicles with varied firmware/sensor payloads",
        "howTheySolvedIt": "Used sharded MongoDB with time-series collections and flexible BSON documents to ingest heterogeneous sensor schemas across car models.",
        "diagram": "Vehicle Gateway \u2500\u25ba Kafka \u2500\u25ba MongoDB Sharded Cluster (Time-Series)"
      },
      {
        "company": "Shutterfly",
        "useCase": "Photo metadata, albums, and custom print product catalogs",
        "scale": "Billions of photos and high holiday-season spikes",
        "howTheySolvedIt": "Migrated from Oracle to MongoDB for flexible album/photo metadata and horizontal sharding during peak Q4 print seasons.",
        "diagram": "Web App \u2500\u25ba mongos \u2500\u25ba MongoDB Shards (Metadata) + S3 (Raw Images)"
      },
      {
        "company": "Coinbase (Select Services)",
        "useCase": "User session/compliance document workflows and audit snapshots",
        "scale": "Tens of millions of users",
        "howTheySolvedIt": "Used MongoDB for variable-structure KYC/compliance JSON documents while keeping core financial ledgers in strict relational stores.",
        "diagram": "Compliance Service \u2500\u25ba MongoDB Replica Set (KYC JSON Docs)"
      }
    ],
    "pitfalls": [
      "Unbounded Arrays Inside Documents: Appending comments or logs into an array inside a parent document causes constant document relocation and eventually hits the 16 MB BSON limit.",
      "Bad Shard Key Choice: Choosing a monotonically increasing shard key (`_id` / timestamp) without hashed sharding funnels all writes to one shard.",
      "Working Set Exceeding RAM: WiredTiger slows down sharply once active indexes + hot documents spill out of the WiredTiger cache.",
      "When NOT to use: Heavy many-to-many relational joins, double-entry financial ledgers, or OLAP data warehousing."
    ],
    "interviewQuestions": [
      {
        "q": "When should you embed vs. reference data in MongoDB?",
        "a": "Embed for bounded 1-to-few relationships read together (e.g., user addresses). Reference (by ID) for unbounded 1-to-many or many-to-many relationships (e.g., comments on a viral post) to avoid hitting the 16 MB limit and document rewrites."
      },
      {
        "q": "How does MongoDB WiredTiger handle concurrency?",
        "a": "WiredTiger uses document-level optimistic concurrency control with MVCC snapshots and in-memory skiplist update buffers, avoiding the legacy global/collection locks of MMAPv1."
      }
    ],
    "alternatives": [
      {
        "name": "PostgreSQL (JSONB)",
        "id": "postgresql",
        "reason": "Gives you JSONB document storage + GIN indexing alongside full SQL joins and ACID.",
        "docUrl": "https://www.postgresql.org/docs/"
      },
      {
        "name": "Amazon DynamoDB",
        "id": "dynamodb",
        "reason": "Serverless managed AWS option for simpler key-based document lookups.",
        "docUrl": "https://docs.aws.amazon.com/dynamodb/"
      }
    ]
  },
  {
    "id": "redis",
    "name": "Redis",
    "category": "In-Memory Cache & Data Structure Store",
    "tagline": "Sub-millisecond in-memory data structures: caches, rate limiters, leaderboards, and pub/sub.",
    "loadCapacity": "Single shard: 100k\u2013200k ops/s; Redis Cluster scales horizontally to 1M\u201310M+ ops/s.",
    "scalingModel": "Vertical (fast CPU/RAM) + Read Replicas + Horizontal Hash-Slot Sharding (16,384 slots in Redis Cluster).",
    "replicationModel": "Async primary-to-replica replication + optional RDB snapshots & AOF (Append-Only File) persistence.",
    "overviewProse": "Redis is an in-memory key-value and data-structure store delivering sub-millisecond (0.2\u20131.5 ms) latency. Unlike simple caches that only store opaque byte strings, Redis natively understands rich data structures: Strings, Hashes, Lists, Sets, Sorted Sets (Skip Lists\u2014perfect for real-time leaderboards), HyperLogLogs (cardinality estimation in 12 KB), Bitmaps, Geospatial indexes, and Streams. Because Redis executes commands on a single main event-loop thread using non-blocking I/O multiplexing (`epoll`/`kqueue`), there is zero lock contention on individual operations, and Lua scripts execute atomically.\n\nRedis is primarily used as a Cache-Aside or Write-Through layer in front of disk-backed databases (absorbing 80\u201399% of hot read traffic), as a distributed Rate Limiter (atomic `INCR` + `EXPIRE` or Lua token-bucket/sliding-window scripts), as a session store, and for short-lived seat/inventory holds. While Redis supports persistence via RDB (point-in-time fork snapshots) and AOF (append-only command log), replication to followers is asynchronous by default\u2014meaning a sudden primary crash can lose the last few milliseconds of acknowledged writes.\n\nTo scale beyond a single node's RAM or 100k+ ops/sec ceiling, Redis Cluster partitions the keyspace into 16,384 hash slots (`CRC16(key) % 16384`) distributed across multiple primary shards. In production, the hardest challenges with Redis are not throughput, but cache failure modes: Cache Stampedes (when a popular key expires and 10,000 threads hit the DB simultaneously), Hot Keys (pinning 100% of traffic to one shard), and Big Keys (deleting or reading a 50 MB hash blocks the single-threaded event loop for everyone else).",
    "companies": [
      {
        "company": "Twitter / X",
        "useCase": "Home timeline mailbox caches for active users",
        "scale": "300k+ timeline reads/sec",
        "howTheySolvedIt": "Maintains a Redis list of recent tweet IDs per active user's home timeline so opening the app is a single sub-ms RAM read instead of a multi-table SQL join.",
        "diagram": "Tweet Post \u2500\u25ba Fan-out Workers \u2500\u25ba Redis Timeline Lists (User Mailboxes) \u2500\u25ba Home Feed"
      },
      {
        "company": "GitHub",
        "useCase": "Rate limiting, session caching, and background job queues (Resque)",
        "scale": "Hundreds of thousands of API requests/sec",
        "howTheySolvedIt": "Uses atomic Redis counters with TTLs to enforce per-user and per-IP API rate limits at the edge before requests touch MySQL.",
        "diagram": "API Gateway \u2500\u25ba Redis (Lua Token Bucket) \u2500\u25ba Pass \u2500\u25ba App / MySQL"
      },
      {
        "company": "BookMyShow / Ticketmaster",
        "useCase": "Temporary 10-minute seat holds during flash sales",
        "scale": "Massive burst concurrency targeting hundreds of seats",
        "howTheySolvedIt": "Uses atomic `SET seat_key user_id NX EX 600` in Redis to lock seats in sub-ms before persisting confirmed bookings to SQL.",
        "diagram": "User Click \u2500\u25ba Redis (SET NX EX 600) \u2500\u25ba Payment \u2500\u25ba SQL Confirm"
      },
      {
        "company": "Swiggy / Uber",
        "useCase": "Live rider geo-proximity lookups and surge counters",
        "scale": "Hundreds of thousands of live GPS updates/sec",
        "howTheySolvedIt": "Uses Redis GEO / in-memory spatial indexes with short TTLs so nearby rider matching runs in <2 ms.",
        "diagram": "Rider App (GPS) \u2500\u25ba Redis GEOADD (TTL 30s) \u25c4\u2500 Dispatch GEORADIUS"
      },
      {
        "company": "Stack Overflow",
        "useCase": "Full-page & fragment caching for Q&A views",
        "scale": "Billions of monthly page views on a tiny server footprint",
        "howTheySolvedIt": "Combines local L1 in-process memory cache with Redis L2 so 99%+ of anonymous reads never touch SQL Server.",
        "diagram": "Web Server \u2500\u25ba L1 Local RAM \u2500(miss)\u2500\u25ba Redis L2 \u2500(miss)\u2500\u25ba SQL Server"
      }
    ],
    "pitfalls": [
      "Cache Stampede (Thundering Herd): Mass synchronized TTL expiration slams the DB. Fix with TTL jitter, singleflight/request coalescing, or probabilistic early refresh.",
      "Big Keys & Slow Commands: Running `KEYS *` or deleting a 1M-element Set blocks the single thread! Use `SCAN` and `UNLINK` (async delete).",
      "Redlock / Distributed Locks: Never rely on Redis locks alone for financial correctness without fencing tokens\u2014GC pauses or async failover can grant two clients the same lock.",
      "When NOT to use: As the sole durable source of truth for financial ledgers or datasets larger than your RAM budget."
    ],
    "interviewQuestions": [
      {
        "q": "How do you prevent a Cache Stampede in Redis?",
        "a": "Add random jitter to TTLs so keys don't expire together, use singleflight/request coalescing in the app tier so only 1 thread queries the DB on a miss, and use local L1 caches for ultra-hot keys."
      },
      {
        "q": "Why is Redis single-threaded and still so fast?",
        "a": "All data is in RAM (nanosecond access), there is zero lock/mutex contention or thread context switching, and it uses OS I/O multiplexing (epoll/kqueue) to handle tens of thousands of connections."
      },
      {
        "q": "How does Redis Cluster shard keys?",
        "a": "It hashes keys into 16,384 hash slots (`CRC16(key) % 16384`). Each primary shard owns a subset of slots; you can use `{hash_tags}` in key names to force related keys onto the same slot."
      }
    ],
    "alternatives": [
      {
        "name": "Memcached",
        "id": "memcached",
        "reason": "Multi-threaded, simpler pure KV cache with lower memory overhead for large plain-string caching.",
        "docUrl": "https://memcached.org/"
      },
      {
        "name": "Dragonfly / Valkey",
        "id": "redis",
        "reason": "Multi-threaded/open-source drop-in Redis-compatible engines.",
        "docUrl": "https://valkey.io/"
      }
    ]
  },
  {
    "id": "memcached",
    "name": "Memcached",
    "category": "In-Memory Cache",
    "tagline": "Ultra-simple, multi-threaded, volatile in-memory key-value cache for massive read offloading.",
    "loadCapacity": "Single node: 500k\u20131M+ ops/sec (scales across CPU cores); scales horizontally via client-side consistent hashing.",
    "scalingModel": "Client-side consistent hashing across independent, shared-nothing Memcached nodes.",
    "replicationModel": "None natively (pure volatile cache; misses fall back to DB or mcrouter pools).",
    "overviewProse": "Memcached is a minimalist, high-performance, multi-threaded in-memory key-value cache. Unlike Redis, Memcached deliberately omits persistence, replication, Lua scripting, and complex data structures\u2014it stores only simple key-value pairs (keys up to 250 bytes, values up to 1 MB) using a slab-allocator memory model that prevents memory fragmentation.\n\nBecause Memcached is multi-threaded, a single beefy 64-core server can saturate network interfaces at over 1 million simple GET/SET operations per second without needing to run 32 separate processes like single-threaded Redis. Scaling Memcached horizontally is completely decoupled: nodes do not even know about each other. Instead, the client library (or a proxy like Meta's `mcrouter`) uses consistent hashing to map each key to a node. If a node dies, only `1/N` of the keys miss and warm back up from the database.\n\nMemcached is the purest choice when you just need a giant, multi-threaded, low-overhead RAM cache for rendered HTML fragments, database query results, or session blobs, and you don't need Redis's sorted sets, atomic scripts, or persistence.",
    "companies": [
      {
        "company": "Meta (Facebook)",
        "useCase": "Massive look-aside cache in front of MySQL",
        "scale": "Billions of requests/sec across tens of thousands of Memcached servers",
        "howTheySolvedIt": "Built `mcrouter` and regional cache pools with lease tokens to prevent thundering herds and stale sets on concurrent misses.",
        "diagram": "Web Tier \u2500\u25ba mcrouter (Consistent Hash) \u2500\u25ba Memcached Pool \u2500(miss)\u2500\u25ba MySQL"
      },
      {
        "company": "Wikipedia",
        "useCase": "Caching parsed MediaWiki HTML pages and user sessions",
        "scale": "Hundreds of thousands of page reads/sec globally",
        "howTheySolvedIt": "Offloads expensive wikitext-to-HTML rendering into Memcached pools behind Varnish CDN.",
        "diagram": "Varnish CDN \u2500\u25ba MediaWiki \u2500\u25ba Memcached (Parsed HTML) \u2500(miss)\u2500\u25ba MariaDB"
      },
      {
        "company": "YouTube (Early & Core)",
        "useCase": "Caching video watch-page metadata and channel lookups",
        "scale": "Millions of reads/sec",
        "howTheySolvedIt": "Placed multi-threaded Memcached clusters in front of Vitess/MySQL to keep read latency under 1 ms.",
        "diagram": "Watch API \u2500\u25ba Memcached \u2500(miss)\u2500\u25ba Vitess / MySQL"
      },
      {
        "company": "Reddit",
        "useCase": "Caching rendered post listings and subreddit metadata",
        "scale": "Hundreds of thousands of QPS",
        "howTheySolvedIt": "Uses Memcached for high-throughput volatile object caching alongside Redis for stateful rate limits.",
        "diagram": "Reddit API \u2500\u25ba Memcached (Listings) + Redis (Counters) \u2500\u25ba Postgres"
      },
      {
        "company": "Shopify",
        "useCase": "Storefront fragment and Liquid template caching",
        "scale": "Millions of requests/min during Black Friday flash sales",
        "howTheySolvedIt": "Uses Memcached with consistent hashing and aggressive fragment caching to protect MySQL pods.",
        "diagram": "Storefront \u2500\u25ba Memcached Pod \u2500(miss)\u2500\u25ba Sharded MySQL"
      }
    ],
    "pitfalls": [
      "Slab Calcification: If your value sizes shift over time (e.g., from 1 KB to 10 KB), old slabs stay allocated to 1 KB chunks unless slab automove is enabled.",
      "Cold Cluster After Restart: Because there is no persistence or replication, restarting a node drops 100% of its cache\u2014always restart one node at a time.",
      "When NOT to use: When you need sorted sets, atomic Lua rate limiters, persistence, or values > 1 MB (use Redis)."
    ],
    "interviewQuestions": [
      {
        "q": "When would you pick Memcached over Redis?",
        "a": "When you only need a simple, volatile key-value cache and want multi-threaded vertical scaling with lower memory overhead per key and zero operational complexity of cluster replication."
      },
      {
        "q": "How did Facebook solve the Memcached thundering herd problem?",
        "a": "Using Leases: on a cache miss, Memcached hands the first client a 64-bit lease token to fetch from MySQL; other concurrent clients are told to wait a few milliseconds and retry Memcached instead of all hitting MySQL."
      }
    ],
    "alternatives": [
      {
        "name": "Redis",
        "id": "redis",
        "reason": "Rich data structures, Lua scripts, persistence, and built-in replication.",
        "docUrl": "https://redis.io/docs/latest/"
      }
    ]
  },
  {
    "id": "kafka",
    "name": "Apache Kafka",
    "category": "Distributed Event Streaming & Commit Log",
    "tagline": "High-throughput, durable, replayable partitioned commit log for event-driven architectures and CDC.",
    "loadCapacity": "Single broker: 100k\u2013500k msg/s (NIC-bound); clusters scale linearly to 10M+ msg/s and trillions of events/day.",
    "scalingModel": "Horizontal partitioning of topics across brokers; consumer groups scale parallelism up to the partition count.",
    "replicationModel": "Per-partition Leader + In-Sync Replicas (ISR) with configurable `acks=all` and `min.insync.replicas`.",
    "overviewProse": "Apache Kafka is not a traditional message queue\u2014it is a distributed, partitioned, append-only commit log. Traditional brokers (like RabbitMQ) track per-message delivery state in memory and delete messages as soon as a consumer acknowledges them. Kafka flips this model: messages are appended sequentially to immutable disk segment files and retained for days, weeks, or forever (with Log Compaction). Consumers simply track their own integer offset, meaning 10 independent teams (Search, Analytics, Billing, Fraud ML) can all read the exact same stream at their own pace and replay history whenever they fix a bug.\n\nKafka achieves astonishing throughput (hundreds of MB/s per broker) through four mechanical sympathy tricks: (1) Sequential disk I/O (append-only writes are as fast as memory on modern OSes), (2) Heavy reliance on the OS Page Cache instead of JVM heap (avoiding GC pauses), (3) Zero-copy `sendfile()` system calls that transfer bytes straight from page cache to the network card without copying through user space, and (4) Producer batching (`linger.ms`, `batch.size`) + LZ4/Snappy compression.\n\nOrdering in Kafka is guaranteed strictly WITHIN a single partition, not across an entire topic. Therefore, choosing the partition key (e.g., `order_id` or `user_id`) is the most critical design decision. Durability is controlled by `replication.factor=3`, `acks=all`, and `min.insync.replicas=2`: a write is only acknowledged once the leader and at least one follower have persisted it. Kafka also supports Log Compaction (retaining only the latest value per key, turning a topic into a durable changelog/KV store) and Exactly-Once Semantics (EOS) via idempotent producers and transactional commits.\n\nIn modern data engineering, Kafka is the central nervous system connecting OLTP databases (via Debezium CDC / Outbox pattern) to real-time stream processors (Flink, Spark Streaming) and lakehouses (Iceberg, Delta Lake, Hive).",
    "companies": [
      {
        "company": "LinkedIn",
        "useCase": "Creator of Kafka; activity tracking, metrics, and CDC pipelines",
        "scale": "7+ trillion messages per day across 100+ Kafka clusters",
        "howTheySolvedIt": "Replaced brittle point-to-point ETL with a unified partitioned commit log feeding search, feed ranking, and offline Hadoop/Iceberg.",
        "diagram": "Espresso DB (CDC) \u2500\u25ba Kafka Clusters \u2500\u252c\u2500\u25ba Search Index\n                                     \u251c\u2500\u25ba Feed ML\n                                     \u2514\u2500\u25ba Iceberg Lakehouse"
      },
      {
        "company": "Uber",
        "useCase": "Real-time surge pricing, ETA, rider/driver events, and billing",
        "scale": "Trillions of messages/day, petabytes/day across global regions",
        "howTheySolvedIt": "Uses multi-region Kafka with uReplicator and Flink consumers to compute live surge pricing and trip billing asynchronously.",
        "diagram": "Trip / GPS Events \u2500\u25ba Kafka \u2500\u25ba Apache Flink (Surge / ETA) \u2500\u25ba Dispatch\n                           \u2514\u2500\u25ba Pinot / Hive (Analytics)"
      },
      {
        "company": "Netflix",
        "useCase": "Playback telemetry, personalization, and real-time operational monitoring",
        "scale": "Hundreds of billions of events/day, multi-GB/s ingress",
        "howTheySolvedIt": "Uses Kafka as the front-door shock absorber (Keystone pipeline) routing streams to Elasticsearch, Iceberg, and Flink.",
        "diagram": "Player Telemetry \u2500\u25ba Kafka (Keystone) \u2500\u252c\u2500\u25ba Flink \u2500\u25ba Elasticsearch\n                                      \u2514\u2500\u25ba Iceberg on S3"
      },
      {
        "company": "PhonePe / Paytm",
        "useCase": "Payment event streaming, fraud detection, and ledger CDC",
        "scale": "Tens of thousands of TPS with strict audit & replay requirements",
        "howTheySolvedIt": "Publishes payment state transitions via Transactional Outbox to Kafka partitioned by `txn_id` for real-time fraud scoring and warehouse sync.",
        "diagram": "Payment DB (Outbox) \u2500\u25ba Kafka (key=txn_id) \u2500\u252c\u2500\u25ba Fraud Engine\n                                           \u2514\u2500\u25ba Reconciliation / Hive"
      },
      {
        "company": "Shopify",
        "useCase": "Order processing, webhook delivery, and merchant analytics",
        "scale": "Millions of events/min during Black Friday flash sales",
        "howTheySolvedIt": "Decouples checkout from downstream inventory, email, and analytics using Kafka topics so checkout stays fast under burst load.",
        "diagram": "Checkout \u2500\u25ba Kafka \u2500\u252c\u2500\u25ba Webhook Workers\n                   \u251c\u2500\u25ba Inventory Sync\n                   \u2514\u2500\u25ba BigQuery / Iceberg"
      }
    ],
    "pitfalls": [
      "Hot-Key Partition Skew: If one celebrity merchant generates 40% of traffic on `key=merchant_id`, one partition lags into millions while others sit idle. Fix by salting keys or isolating VIP topics.",
      "Consumer Rebalance Storms: If processing a batch takes longer than `max.poll.interval.ms`, the broker kicks the consumer out, triggering stop-the-world rebalances. Use Cooperative Sticky Assignor and small `max.poll.records`.",
      "Large Messages (>1 MB): Kafka is built for KB-sized events. Store large blobs in S3 and pass the S3 pointer in Kafka.",
      "When NOT to use: Complex per-message routing/priority queues (use RabbitMQ/SQS) or random point lookups by ID."
    ],
    "interviewQuestions": [
      {
        "q": "How does Kafka achieve such high throughput compared to traditional brokers?",
        "a": "Sequential append-only disk writes, OS page cache instead of JVM heap, zero-copy `sendfile()` network transfers, and producer batching with LZ4/Snappy compression."
      },
      {
        "q": "How do you guarantee zero data loss in Kafka?",
        "a": "Set `replication.factor=3`, `min.insync.replicas=2`, producer `acks=all`, `enable.idempotence=true`, `unclean.leader.election.enable=false`, and commit consumer offsets only after idempotent sink writes succeed."
      },
      {
        "q": "How does Kafka Log Compaction work?",
        "a": "A background cleaner thread merges older segments and keeps only the latest value for each key (deleting keys marked with a null-value tombstone after `delete.retention.ms`), allowing a topic to act as a durable state changelog."
      }
    ],
    "alternatives": [
      {
        "name": "RabbitMQ",
        "id": "rabbitmq",
        "reason": "Better for complex routing rules, per-message ACKs, and priority task queues.",
        "docUrl": "https://www.rabbitmq.com/docs"
      },
      {
        "name": "Amazon SQS",
        "id": "sqs",
        "reason": "Zero-ops serverless AWS queue when you don't need event replay or stream fan-out.",
        "docUrl": "https://docs.aws.amazon.com/sqs/"
      }
    ]
  },
  {
    "id": "rabbitmq",
    "name": "RabbitMQ",
    "category": "Message Broker & Task Queue",
    "tagline": "Smart-broker AMQP/MQTT queue for complex routing, delayed jobs, and per-message worker ACKs.",
    "loadCapacity": "Single node: 20k\u201350k msg/s; clusters scale with Quorum Queues and Shovel/Federation.",
    "scalingModel": "Multiple worker consumers competing on a queue + Quorum Queues across 3\u20135 nodes + Federation for multi-DC.",
    "replicationModel": "Raft-based Quorum Queues (replaces legacy mirrored queues) for durable, fault-tolerant replication.",
    "overviewProse": "RabbitMQ is a classic 'smart broker, dumb consumer' message queue implementing AMQP. Unlike Kafka\u2014which is a dumb append-only log where consumers pull and track offsets\u2014RabbitMQ actively routes, filters, prioritizes, and pushes messages to competing worker processes, deleting each message once a worker sends an explicit ACK.\n\nIts superpower is routing flexibility via Exchanges: producers publish to an Exchange (Direct, Topic with wildcard patterns like `orders.india.*`, Fanout, or Headers), which binds and routes messages into one or more Queues. RabbitMQ natively supports per-message TTLs, Dead-Letter Exchanges (DLX) for failed jobs, priority queues, and individual message NACK/requeue\u2014things that are awkward to build in Kafka.\n\nModern RabbitMQ uses Raft-based Quorum Queues for high availability and durability, keeping messages safe across node crashes. However, RabbitMQ is designed for transient work queues (keep queues short!), not multi-day event retention: if consumers fall behind and millions of messages pile up in a RabbitMQ queue, memory pressure and disk paging degrade performance sharply\u2014a problem Kafka handles effortlessly.",
    "companies": [
      {
        "company": "Instagram (Early)",
        "useCase": "Async image resizing, push notifications, and feed tasks",
        "scale": "Millions of background Celery/Python tasks per day",
        "howTheySolvedIt": "Used RabbitMQ to distribute short-lived background jobs across stateless worker pools with automatic retries on worker crash.",
        "diagram": "Upload API \u2500\u25ba RabbitMQ (Direct Exchange) \u2500\u25ba Celery Workers (Resize / Notify)"
      },
      {
        "company": "Reddit",
        "useCase": "Vote counting, spam filtering, and background email/notification jobs",
        "scale": "Tens of thousands of async tasks/sec",
        "howTheySolvedIt": "Routed distinct background task types through Topic Exchanges to dedicated worker queues with DLX for poison pills.",
        "diagram": "Web App \u2500\u25ba RabbitMQ (Topic Exchange) \u2500\u252c\u2500\u25ba Spam Workers\n                                      \u2514\u2500\u25ba Notification Workers"
      },
      {
        "company": "Bloomberg",
        "useCase": "Low-latency financial news & alert routing",
        "scale": "High-priority real-time routing with strict delivery rules",
        "howTheySolvedIt": "Leveraged RabbitMQ's rich topic/header routing and priority queues to dispatch market alerts to subscribers.",
        "diagram": "News Feed \u2500\u25ba RabbitMQ (Header/Topic Exchange) \u2500\u25ba Subscriber Queues"
      },
      {
        "company": "Trivago",
        "useCase": "Hotel price scraping and asynchronous inventory updates",
        "scale": "Millions of hotel price updates",
        "howTheySolvedIt": "Used RabbitMQ competing consumers to parallelize slow external partner scrapes with per-task ACKs.",
        "diagram": "Scheduler \u2500\u25ba RabbitMQ Queue \u2500\u25ba Scraper Pool (ACK on Finish)"
      },
      {
        "company": "Robinhood (Background Jobs)",
        "useCase": "Asynchronous document generation, emails, and tax statements",
        "scale": "Burst traffic during tax season and market close",
        "howTheySolvedIt": "Used RabbitMQ with Dead-Letter Queues and exponential backoff plugins for reliable background job execution.",
        "diagram": "Core API \u2500\u25ba RabbitMQ (Quorum Queue) \u2500\u25ba PDF/Email Workers \u2500(fail)\u2500\u25ba DLX"
      }
    ],
    "pitfalls": [
      "Deep Queues (Millions of Unconsumed Messages): RabbitMQ slows down drastically when queues back up; if you need multi-day buffering/replay, use Kafka.",
      "Unbounded Prefetch: Setting `basic.qos` prefetch too high lets one worker hoard messages and starve others or OOM.",
      "When NOT to use: Event sourcing, stream replay, or >200k msg/s firehose telemetry (use Kafka)."
    ],
    "interviewQuestions": [
      {
        "q": "When should you choose RabbitMQ over Kafka?",
        "a": "Choose RabbitMQ for background task queues with competing workers, complex wildcard/topic routing, per-message ACKs/retries, priority queues, and Dead-Letter Exchanges where you do NOT need historical replay."
      }
    ],
    "alternatives": [
      {
        "name": "Apache Kafka",
        "id": "kafka",
        "reason": "High-throughput event log with multi-day replay and stream processing.",
        "docUrl": "https://kafka.apache.org/documentation/"
      },
      {
        "name": "Amazon SQS",
        "id": "sqs",
        "reason": "Zero-ops serverless AWS queue.",
        "docUrl": "https://docs.aws.amazon.com/sqs/"
      }
    ]
  },
  {
    "id": "sqs",
    "name": "Amazon SQS",
    "category": "Cloud Managed Queue",
    "tagline": "Serverless, infinitely scalable AWS message queue for decoupling microservices with zero ops.",
    "loadCapacity": "Standard Queue: virtually unlimited TPS. FIFO Queue: up to 3,000\u201370,000 msg/s (with high-throughput mode).",
    "scalingModel": "Fully managed serverless horizontal scaling across AWS AZs.",
    "replicationModel": "Automatically replicated across multiple AWS Availability Zones.",
    "overviewProse": "Amazon Simple Queue Service (SQS) is a fully managed, serverless message queue that eliminates all broker operations\u2014no clusters, no ZooKeeper/KRaft, no disk sizing, and no upgrades. It comes in two flavors: Standard Queues (virtually unlimited throughput, at-least-once delivery, best-effort ordering) and FIFO Queues (strict ordering per `MessageGroupId` and built-in 5-minute deduplication).\n\nSQS uses a pull model with a Visibility Timeout: when a worker polls a message, SQS hides it from other workers for N seconds. If the worker finishes and calls `DeleteMessage`, it is removed. If the worker crashes before deleting, the visibility timeout expires and another worker automatically picks it up. After `maxReceiveCount` failures, SQS moves the poison-pill message into a Dead-Letter Queue (DLQ) for inspection. Combined with Amazon SNS (for 1-to-many fan-out), SNS + SQS is the standard serverless decoupling pattern on AWS.",
    "companies": [
      {
        "company": "Amazon.com",
        "useCase": "Decoupling order fulfillment, shipping, and notification microservices",
        "scale": "Tens of millions of messages/sec on Prime Day",
        "howTheySolvedIt": "Uses SNS + SQS fan-out so checkout publishes once and 10+ downstream services process independently with DLQs.",
        "diagram": "Order Service \u2500\u25ba SNS Topic \u2500\u252c\u2500\u25ba SQS (Billing) \u2500\u25ba Workers\n                            \u2514\u2500\u25ba SQS (Shipping) \u2500\u25ba Workers \u2500\u25ba DLQ"
      },
      {
        "company": "Airbnb",
        "useCase": "Async booking confirmation emails, photo processing, and payout jobs",
        "scale": "Millions of async tasks/day",
        "howTheySolvedIt": "Uses SQS + DLQs to isolate flaky third-party email/SMS providers from core checkout latency.",
        "diagram": "Booking API \u2500\u25ba SQS \u2500\u25ba Notification Workers \u2500(retry 3x)\u2500\u25ba DLQ"
      },
      {
        "company": "Capital One",
        "useCase": "Serverless financial alert pipelines and Lambda triggers",
        "scale": "High-reliability event processing across AWS accounts",
        "howTheySolvedIt": "Pairs SQS FIFO queues with AWS Lambda event-source mappings for ordered per-account processing.",
        "diagram": "Account Event \u2500\u25ba SQS FIFO (GroupId=acct_id) \u2500\u25ba AWS Lambda"
      },
      {
        "company": "Lyft",
        "useCase": "Async receipt generation and ride-summary pipelines",
        "scale": "Millions of daily rides",
        "howTheySolvedIt": "Uses SQS to absorb evening rush-hour completion spikes without over-provisioning receipt workers.",
        "diagram": "Trip Complete \u2500\u25ba SQS Standard \u2500\u25ba Auto-Scaled Receipt Workers"
      },
      {
        "company": "Canva",
        "useCase": "Heavy PDF/video export rendering jobs",
        "scale": "Millions of design exports/day",
        "howTheySolvedIt": "Queues export jobs in SQS and scales GPU/CPU render fleets based on SQS queue depth (`ApproximateNumberOfMessagesVisible`).",
        "diagram": "Export Click \u2500\u25ba SQS \u2500\u25ba Auto-Scaled Render Fleet \u2500\u25ba S3"
      }
    ],
    "pitfalls": [
      "Standard Queue Duplicates: Always make SQS consumers idempotent because Standard queues guarantee at-least-once delivery.",
      "Short Visibility Timeout: If a job takes 60s but visibility timeout is 30s, a second worker picks up the same job while the first is still running!",
      "No Event Replay: Once deleted, messages are gone forever (use Kafka or Kinesis if you need replay)."
    ],
    "interviewQuestions": [
      {
        "q": "How do you get 1-to-many fan-out with SQS?",
        "a": "Publish to an Amazon SNS topic and subscribe multiple SQS queues to it (the SNS+SQS Fan-out pattern). Each downstream service gets its own independent queue and DLQ."
      }
    ],
    "alternatives": [
      {
        "name": "Apache Kafka",
        "id": "kafka",
        "reason": "When you need multi-day event replay, log compaction, or stream processing.",
        "docUrl": "https://kafka.apache.org/documentation/"
      },
      {
        "name": "RabbitMQ",
        "id": "rabbitmq",
        "reason": "Cloud-agnostic self-hosted broker with complex AMQP routing.",
        "docUrl": "https://www.rabbitmq.com/docs"
      }
    ]
  },
  {
    "id": "redshift",
    "name": "Amazon Redshift",
    "category": "Cloud OLAP Data Warehouse",
    "tagline": "AWS columnar MPP data warehouse built for petabyte-scale SQL analytics and BI.",
    "loadCapacity": "Petabyte-scale storage; tens to hundreds of concurrent complex analytical SQL queries (scales via Concurrency Scaling).",
    "scalingModel": "Massively Parallel Processing (MPP) cluster: Leader Node + Compute Nodes sliced into parallel Slices; Redshift Serverless auto-scales.",
    "replicationModel": "Automated snapshots to S3 + Managed Storage (RA3 nodes) decoupling compute from S3-backed storage.",
    "overviewProse": "Amazon Redshift is a cloud-managed, Massively Parallel Processing (MPP), column-oriented OLAP data warehouse. Unlike OLTP databases that optimize for fetching 1 row by ID, Redshift is built to scan billions of rows across 3\u20135 columns to compute complex aggregations (`SUM`, `GROUP BY`, window functions) for BI dashboards and executive reporting.\n\nRedshift's architecture consists of a Leader Node (which parses SQL, builds distributed query plans, and merges final results) and multiple Compute Nodes divided into parallel Slices, each with its own CPU, RAM, and local NVMe cache. Data is stored in 1 MB columnar blocks with aggressive encoding (RLE, Delta, Zstd) and Zone Maps (min/max metadata per 1 MB block) so queries skip 95%+ of blocks without reading them. Modern RA3 nodes decouple compute from storage by keeping cold data in S3 (Redshift Managed Storage) and caching hot blocks on local NVMe.\n\nGetting top performance out of Redshift depends on two physical design choices: (1) Distribution Style (`KEY` to co-locate joined tables on the same slice and avoid network shuffles, `ALL` to broadcast small dimension tables to every node, or `EVEN`), and (2) Sort Keys (sorting rows by `event_date` so Zone Maps prune irrelevant blocks instantly). Never insert 1 row at a time into Redshift\u2014always bulk-load from S3 using the parallel `COPY` command.",
    "companies": [
      {
        "company": "Lyft",
        "useCase": "BI reporting, marketplace analytics, and financial warehousing",
        "scale": "Petabytes of trip and pricing analytics",
        "howTheySolvedIt": "Bulk-loads Parquet/CSV from S3 via `COPY` into date-sorted Redshift tables for fast Tableau/Looker dashboards.",
        "diagram": "Kafka \u2500\u25ba S3 (Parquet) \u2500\u25ba Redshift COPY (RA3) \u2500\u25ba BI Dashboards"
      },
      {
        "company": "McDonald's",
        "useCase": "Global point-of-sale and mobile order analytics",
        "scale": "Billions of transactions across global markets",
        "howTheySolvedIt": "Uses Redshift Spectrum to query cold historical data directly in S3 while keeping recent hot quarters in Redshift RA3.",
        "diagram": "POS ETL \u2500\u25ba S3 Lake \u2500\u25ba Redshift Spectrum + RA3 Hot Tier \u2500\u25ba Exec BI"
      },
      {
        "company": "Yelp",
        "useCase": "Ad-click analytics, revenue reporting, and A/B test metrics",
        "scale": "Terabytes of daily event logs",
        "howTheySolvedIt": "Streams Kafka events through S3 into Redshift with `DISTKEY` on `business_id` to eliminate join shuffles.",
        "diagram": "Kafka \u2500\u25ba S3 \u2500\u25ba Redshift (DISTKEY=business_id, SORTKEY=date)"
      },
      {
        "company": "Warner Bros. Discovery",
        "useCase": "Streaming viewership and content ROI analytics",
        "scale": "Petabyte-scale multi-region viewer telemetry",
        "howTheySolvedIt": "Uses Redshift Concurrency Scaling to absorb Monday-morning BI dashboard spikes without slowing ETL loads.",
        "diagram": "Data Lake \u2500\u25ba Redshift (Concurrency Scaling) \u2500\u25ba Looker"
      },
      {
        "company": "NASCAR",
        "useCase": "Telemetry and fan engagement analytics",
        "scale": "High-volume race-day telemetry bursts",
        "howTheySolvedIt": "Uses Redshift Serverless to scale compute up on race weekends and scale down to near-zero during weekdays.",
        "diagram": "Race Telemetry \u2500\u25ba S3 \u2500\u25ba Redshift Serverless \u2500\u25ba Analytics"
      }
    ],
    "pitfalls": [
      "Row-by-Row INSERTs: Single-row OLTP inserts destroy Redshift performance. Always batch into S3 and run `COPY`.",
      "Distribution Skew: Picking a skewed `DISTKEY` puts 80% of rows on one slice, turning an MPP cluster into a single-node bottleneck.",
      "When NOT to use: User-facing sub-50ms OLTP APIs or high-concurrency (>1,000 QPS) point lookups."
    ],
    "interviewQuestions": [
      {
        "q": "How do Redshift Distribution Keys and Sort Keys optimize queries?",
        "a": "Distribution Keys (`DISTKEY`) co-locate rows with matching join keys on the same compute slice, eliminating expensive network shuffles during JOINs. Sort Keys order data on disk so 1 MB block Zone Maps (min/max) skip non-matching date/key ranges."
      }
    ],
    "alternatives": [
      {
        "name": "Snowflake / BigQuery",
        "id": "snowflake-bigquery",
        "reason": "Zero-ops decoupled cloud warehouses with instant elastic compute scaling.",
        "docUrl": "https://docs.snowflake.com/"
      },
      {
        "name": "ClickHouse",
        "id": "clickhouse",
        "reason": "Sub-second real-time OLAP dashboards with higher concurrency.",
        "docUrl": "https://clickhouse.com/docs"
      }
    ]
  },
  {
    "id": "snowflake-bigquery",
    "name": "Snowflake / Google BigQuery",
    "category": "Cloud Serverless OLAP Warehouse",
    "tagline": "Elastic, decoupled storage-and-compute cloud data warehouses for petabyte SQL analytics.",
    "loadCapacity": "Exabyte-scale storage; thousands of parallel slots/virtual warehouses with zero manual cluster sizing.",
    "scalingModel": "Complete separation of object storage (S3/GCS) and stateless compute clusters (Virtual Warehouses / Dremel Slots).",
    "replicationModel": "Cross-region object storage replication + zero-copy cloning and Time Travel snapshots.",
    "overviewProse": "Snowflake and Google BigQuery represent the modern cloud-native OLAP paradigm: complete separation of storage and compute. In legacy warehouses, if you needed more disk space you had to buy more CPU nodes, and ETL batch loads competed with executive BI dashboards for the same CPU. Snowflake solves this by storing compressed, columnar micro-partitions (50\u2013500 MB) in S3/GCS/Azure Blob and letting you spin up independent 'Virtual Warehouses' (e.g., an XL warehouse for nightly Spark/dbt ETL, and an auto-scaling Medium warehouse for BI analysts) all reading the exact same data with zero copies.\n\nGoogle BigQuery is even more serverless: built on Google's Dremel paper (columnar Capacitor format + multi-level serving trees) and Colossus distributed filesystem, you never even size a cluster\u2014you submit SQL and BigQuery dynamically assigns thousands of compute slots on the fly, billing per terabyte scanned (or reserved slot capacity).\n\nBoth platforms support Time Travel (querying data as it looked 7\u201390 days ago), Zero-Copy Cloning (creating instant dev/staging copies of a 100 TB database via metadata pointers), semi-structured JSON/VARIANT querying, and native Apache Iceberg table interoperability. The key to keeping costs low is Partitioning (by date) and Clustering (sorting micro-partitions) so queries prune 99% of data instead of doing full table scans.",
    "companies": [
      {
        "company": "DoorDash",
        "useCase": "Enterprise analytics, dbt transformations, and ML feature marts",
        "scale": "Petabytes of delivery and marketplace data",
        "howTheySolvedIt": "Uses Snowflake's isolated Virtual Warehouses so heavy ML feature backfills never slow down live executive dashboards.",
        "diagram": "Kafka/CDC \u2500\u25ba S3 \u2500\u25ba Snowflake (ETL Warehouse | BI Warehouse | ML Warehouse)"
      },
      {
        "company": "Spotify",
        "useCase": "Wrapped yearly analytics, artist insights, and ad measurement",
        "scale": "Hundreds of petabytes in Google BigQuery",
        "howTheySolvedIt": "Uses BigQuery partitioned/clustered tables and Dremel slots to run massive ad-hoc SQL over billions of daily streams.",
        "diagram": "Pub/Sub \u2500\u25ba Dataflow \u2500\u25ba BigQuery (Date Partitioned) \u2500\u25ba Wrapped / BI"
      },
      {
        "company": "Instacart",
        "useCase": "Grocery catalog, shopper ops, and partner analytics",
        "scale": "Petabyte-scale warehouse with hundreds of analysts",
        "howTheySolvedIt": "Uses Snowflake zero-copy cloning for instant dbt CI/CD testing against production-scale data.",
        "diagram": "Postgres CDC \u2500\u25ba Snowflake (Zero-Copy Clones for dbt CI) \u2500\u25ba BI"
      },
      {
        "company": "Twitter / X",
        "useCase": "Hybrid cloud analytics and ad-attribution reporting",
        "scale": "Hundreds of petabytes migrated to GCP BigQuery",
        "howTheySolvedIt": "Offloaded ad-hoc SQL workloads from on-prem Hadoop clusters to BigQuery for elastic slot concurrency.",
        "diagram": "Event Logs \u2500\u25ba GCS \u2500\u25ba BigQuery \u2500\u25ba Ad Attribution Reports"
      },
      {
        "company": "Capital One",
        "useCase": "Enterprise risk, fraud analytics, and regulatory reporting",
        "scale": "Massive regulated banking datasets",
        "howTheySolvedIt": "Uses Snowflake with fine-grained RBAC, data masking, and Time Travel for auditable financial reporting.",
        "diagram": "Core Banking \u2500\u25ba S3 \u2500\u25ba Snowflake (RBAC + Time Travel) \u2500\u25ba Risk Models"
      }
    ],
    "pitfalls": [
      "Runaway `SELECT *` Costs: BigQuery bills per TB scanned and Snowflake bills per compute-second. Always partition by date, cluster by filter columns, and avoid `SELECT *`.",
      "Micro-Partition Explosion: Running thousands of tiny 1-row `INSERT`s creates tiny files and destroys pruning. Batch load via Snowpipe / Storage Write API.",
      "When NOT to use: Sub-50ms user-facing OLTP APIs."
    ],
    "interviewQuestions": [
      {
        "q": "How does decoupling storage and compute work in Snowflake/BigQuery?",
        "a": "Immutable columnar files live in cheap object storage (S3/GCS). Stateless compute clusters cache hot columns on local NVMe and scale up, down, or suspend independently\u2014eliminating resource contention between ETL and BI."
      }
    ],
    "alternatives": [
      {
        "name": "Amazon Redshift",
        "id": "redshift",
        "reason": "Deep AWS ecosystem integration with predictable reserved node pricing.",
        "docUrl": "https://docs.aws.amazon.com/redshift/"
      },
      {
        "name": "Apache Iceberg / Trino",
        "id": "iceberg-delta",
        "reason": "Open table format on your own S3 bucket with zero vendor lock-in.",
        "docUrl": "https://iceberg.apache.org/spec/"
      }
    ]
  },
  {
    "id": "clickhouse",
    "name": "ClickHouse",
    "category": "Real-Time OLAP Columnar",
    "tagline": "Blazing-fast open-source columnar OLAP engine for sub-second real-time analytics and observability.",
    "loadCapacity": "Ingests millions of rows/sec per node; scans billions of rows in <100 ms with high compression.",
    "scalingModel": "Horizontal Sharding + Distributed Tables across clusters + S3 tiered storage.",
    "replicationModel": "ClickHouse Keeper (Raft) coordinating ReplicatedMergeTree parts across replicas.",
    "overviewProse": "ClickHouse is an open-source, C++ column-oriented OLAP database originally created at Yandex for web analytics. While Snowflake and BigQuery take 2\u201310 seconds to spin up and answer a query, ClickHouse is engineered for **sub-second real-time analytical queries** (10\u2013200 ms) directly facing end users\u2014such as live observability dashboards, real-time ad-tech reporting, and high-cardinality log analytics.\n\nIts core storage engine is `MergeTree` (an LSM-Tree adapted for columnar storage). Incoming batches are written as immutable sorted columnar 'parts' on disk and merged asynchronously in the background. ClickHouse uses a **Sparse Primary Index** (storing only 1 key per 8,192 rows\u2014a granule), so the entire index for billions of rows easily fits in RAM. During queries, it uses SIMD vectorized execution across all CPU cores to scan compressed columns at tens of gigabytes per second.\n\nClickHouse also shines with Materialized Views that act as real-time streaming triggers: as rows land in a raw table, ClickHouse incrementally computes rollups (`AggregatingMergeTree` / `SummingMergeTree`) on the fly, making dashboard queries instant. Just like Redshift, you must insert in batches (10k\u2013100k rows/sec, not 1 row at a time) to avoid 'Too many parts' errors.",
    "companies": [
      {
        "company": "Cloudflare",
        "useCase": "Real-time HTTP/DNS traffic analytics and DDoS dashboards",
        "scale": "50M+ HTTP requests/sec summarized into ClickHouse",
        "howTheySolvedIt": "Streams edge logs via Kafka into ClickHouse clusters with Materialized Views so customers see live traffic graphs in <500 ms.",
        "diagram": "Edge POPs \u2500\u25ba Kafka \u2500\u25ba ClickHouse (MergeTree + MVs) \u2500\u25ba Customer Dashboard"
      },
      {
        "company": "Uber",
        "useCase": "High-volume log analytics and observability (replacing Elasticsearch)",
        "scale": "Petabytes of logs ingested daily",
        "howTheySolvedIt": "Migrated logging from Elasticsearch to ClickHouse, cutting hardware/storage footprint by >50% via columnar Zstd compression.",
        "diagram": "Microservices \u2500\u25ba Kafka \u2500\u25ba ClickHouse (Log Tier) \u2500\u25ba Observability UI"
      },
      {
        "company": "eBay",
        "useCase": "Real-time seller analytics and clickstream metrics",
        "scale": "Billions of daily clickstream events",
        "howTheySolvedIt": "Uses ClickHouse with `ReplacingMergeTree` and sharded clusters for low-latency seller dashboards.",
        "diagram": "Clickstream \u2500\u25ba Kafka \u2500\u25ba ClickHouse Shards \u2500\u25ba Seller Portal"
      },
      {
        "company": "PostHog",
        "useCase": "Open-source product analytics, funnels, and session replay",
        "scale": "Billions of product events across thousands of tenants",
        "howTheySolvedIt": "Uses ClickHouse ordered by `(team_id, event, timestamp)` so multi-tenant funnel queries execute in milliseconds.",
        "diagram": "SDK Events \u2500\u25ba Kafka \u2500\u25ba ClickHouse (ORDER BY team_id, event, ts)"
      },
      {
        "company": "GitLab",
        "useCase": "CI/CD pipeline analytics and engineering metrics",
        "scale": "Millions of daily CI job logs and metrics",
        "howTheySolvedIt": "Offloaded heavy analytical rollups from PostgreSQL into ClickHouse to keep OLTP fast.",
        "diagram": "GitLab CI \u2500\u25ba Sync Worker \u2500\u25ba ClickHouse \u2500\u25ba Analytics Dashboards"
      }
    ],
    "pitfalls": [
      "Too Many Parts: Inserting 1 row per HTTP request creates thousands of tiny parts and stalls merges. Always batch inserts (or enable `async_insert`).",
      "Expensive Point Updates/Deletes: ClickHouse is append-only; `ALTER TABLE UPDATE/DELETE` rewrites entire parts asynchronously.",
      "When NOT to use: OLTP transactions with frequent row updates or complex multi-table relational joins."
    ],
    "interviewQuestions": [
      {
        "q": "Why is ClickHouse so much faster than PostgreSQL for analytical aggregations?",
        "a": "Columnar layout (only reads queried columns), aggressive per-column compression, sparse granule indexing (1 entry per 8,192 rows), and SIMD vectorized multi-core execution."
      }
    ],
    "alternatives": [
      {
        "name": "Apache Pinot / Druid",
        "id": "clickhouse",
        "reason": "Similar real-time OLAP engines built for ultra-high QPS user-facing dashboards.",
        "docUrl": "https://docs.pinot.apache.org/"
      },
      {
        "name": "Snowflake / BigQuery",
        "id": "snowflake-bigquery",
        "reason": "Better for petabyte ad-hoc SQL joins and zero-ops data warehousing.",
        "docUrl": "https://docs.snowflake.com/"
      }
    ]
  },
  {
    "id": "hive-hdfs",
    "name": "Apache Hive & HDFS",
    "category": "Big Data Warehouse & Distributed FS",
    "tagline": "The foundational Hadoop distributed filesystem (HDFS) and SQL-on-Hadoop warehouse (Hive + Metastore + YARN).",
    "loadCapacity": "Exabyte-scale batch storage on commodity disks; high-throughput sequential scans (minutes to hours latency).",
    "scalingModel": "HDFS scales storage horizontally via DataNodes (128 MB blocks); Hive scales compute via YARN / Tez / Spark clusters.",
    "replicationModel": "HDFS 3x block replication (rack-aware: local rack + 2nd rack) or Erasure Coding (1.5x overhead).",
    "overviewProse": "Apache HDFS (Hadoop Distributed File System) and Apache Hive formed the bedrock of petabyte-scale data engineering. HDFS is a write-once, read-many distributed filesystem inspired by the Google File System (GFS). It splits massive files into large fixed blocks (typically **128 MB or 256 MB**) and replicates each block 3 times across rack-aware DataNodes. A central **NameNode** holds the entire filesystem namespace and block-to-DataNode mapping in RAM, enabling clients to stream blocks directly from DataNodes in parallel at massive sequential throughput.\n\nApache Hive sits on top of HDFS (or S3) to provide a SQL interface (HiveQL) over raw files (ORC, Parquet, Avro). Its most enduring component is the **Hive Metastore (HMS)**\u2014a relational database storing table schemas, partition directories, and column statistics that even modern engines like Spark, Trino, and Presto still rely on. Hive compiles SQL into distributed DAGs executed on YARN via Apache Tez or Spark, using a Cost-Based Optimizer (CBO) driven by table/column statistics.\n\nHive supports Managed Transactional (ACID) tables using ORC delta files and background compaction (minor & major BAU compaction) to support `UPDATE`/`DELETE`/`MERGE`. However, Hive's directory-based partitioning model has well-known pain points at massive scale: thousands of small files exhaust NameNode RAM (every file/block costs ~150 bytes in NameNode heap), listing millions of S3/HDFS directories slows query planning to a crawl, and complex datatypes (like `array<string>`) often suffer from CBO statistics voids and `EXPLODE` cardinality blowups. Today, most teams keep the Hive Metastore / Spark ecosystem while migrating table formats from legacy Hive directories to **Apache Iceberg** or **Delta Lake**.",
    "companies": [
      {
        "company": "Meta (Facebook)",
        "useCase": "Creator of Hive; petabyte-scale batch analytics and ad reporting",
        "scale": "Hundreds of petabytes in HDFS/Warm Storage, thousands of daily Hive/Presto jobs",
        "howTheySolvedIt": "Built Hive so analysts could write SQL instead of Java MapReduce, later pairing Hive Metastore with Presto for interactive queries.",
        "diagram": "Logs \u2500\u25ba Scribe/Kafka \u2500\u25ba HDFS (ORC) \u25c4\u2500 Hive / Presto (via HMS)"
      },
      {
        "company": "Uber",
        "useCase": "Historical trip warehousing, ML training data, and city ops",
        "scale": "Hundreds of petabytes on HDFS + Hive/Spark/Presto",
        "howTheySolvedIt": "Built Apache Hudi on top of HDFS/Hive to enable incremental CDC upserts without rewriting entire daily partitions.",
        "diagram": "Kafka CDC \u2500\u25ba Hudi/Spark \u2500\u25ba HDFS (Parquet) \u25c4\u2500 Hive Metastore + Presto"
      },
      {
        "company": "PhonePe / Flipkart",
        "useCase": "Transaction analytics, reconciliation, and ML feature pipelines",
        "scale": "Petabytes of payment & e-commerce history",
        "howTheySolvedIt": "Uses Hive Managed Transactional tables (ORC) with automated BAU compaction, query tags, and YARN queue isolation.",
        "diagram": "OLTP CDC \u2500\u25ba Kafka \u2500\u25ba Spark \u2500\u25ba Hive ACID (ORC + BAU Compaction) \u2500\u25ba BI"
      },
      {
        "company": "Airbnb",
        "useCase": "Experimentation (A/B testing), pricing models, and financial batch ETL",
        "scale": "Petabytes on S3/HDFS orchestrated by Apache Airflow",
        "howTheySolvedIt": "Used Hive + Spark + Presto with strict partition pruning and Airflow DAGs before adopting Iceberg.",
        "diagram": "Airflow DAG \u2500\u25ba Spark/Hive SQL \u2500\u25ba S3/HDFS \u2500\u25ba Presto / Superset"
      },
      {
        "company": "LinkedIn",
        "useCase": "Offline People-You-May-Know (PYMK) graphs and feed ML training",
        "scale": "Exabyte-scale Hadoop/HDFS clusters",
        "howTheySolvedIt": "Uses HDFS Federation (multiple NameNodes) to bypass single-NameNode RAM limits for billions of files.",
        "diagram": "Kafka \u2500\u25ba Gobblin \u2500\u25ba Federated HDFS \u2500\u25ba Spark / Hive (YARN)"
      }
    ],
    "pitfalls": [
      "Small-File Explosion: Streaming micro-batches writing 1 MB files into HDFS exhausts NameNode RAM and causes YARN/Spark planning timeouts. Compact files to 128 MB\u20131 GB.",
      "CBO Statistics Voids & Join Skew: Missing `ANALYZE TABLE` stats or `EXPLODE` on `array<string>` causes bad broadcast joins and OOMs. Use salting, skew hints, or column promotion.",
      "Slow Atomic Renames on S3: Legacy Hive commits rename entire directories, which is O(N) and non-atomic on S3 (solved by Iceberg/Delta).",
      "When NOT to use: Sub-second interactive APIs or OLTP point updates."
    ],
    "interviewQuestions": [
      {
        "q": "Why are small files a huge problem in HDFS and Hive?",
        "a": "Every file and block in HDFS consumes ~150 bytes of RAM in the single NameNode. Millions of tiny files exhaust NameNode heap, and Hive/Spark wastes minutes opening/closing millions of mappers instead of streaming 128 MB+ blocks."
      },
      {
        "q": "How does Hive ACID compaction work?",
        "a": "Hive ACID writes updates/deletes into delta directories alongside base ORC files. Minor compaction merges multiple delta files into one; Major compaction merges base + deltas into a clean base file, reclaiming deleted space."
      },
      {
        "q": "Why are companies migrating from Hive tables to Apache Iceberg?",
        "a": "Iceberg replaces slow directory listings and non-atomic renames with an immutable metadata snapshot tree, giving true ACID commits on S3, hidden partitioning, schema evolution, and time travel."
      }
    ],
    "alternatives": [
      {
        "name": "Apache Iceberg / Delta Lake",
        "id": "iceberg-delta",
        "reason": "Modern open lakehouse table formats that fix Hive's S3 rename, small-file, and partition-evolution flaws.",
        "docUrl": "https://iceberg.apache.org/spec/"
      },
      {
        "name": "Snowflake / BigQuery",
        "id": "snowflake-bigquery",
        "reason": "Fully managed serverless cloud warehouses.",
        "docUrl": "https://docs.snowflake.com/"
      }
    ]
  },
  {
    "id": "iceberg-delta",
    "name": "Apache Iceberg / Delta Lake",
    "category": "Open Lakehouse Table Formats",
    "tagline": "ACID transactions, time travel, and hidden partitioning directly on cheap cloud object storage (S3/GCS).",
    "loadCapacity": "Exabyte-scale storage on S3/GCS; supports concurrent Spark, Trino, Flink, and Snowflake engines.",
    "scalingModel": "Decoupled infinite object storage + stateless distributed query engines (Spark, Trino, Flink).",
    "replicationModel": "Backed by 11-nines durable S3/GCS cross-AZ/region object storage with atomic catalog commits.",
    "overviewProse": "Apache Iceberg (created at Netflix) and Delta Lake (created at Databricks) are open table formats that bring full database ACID guarantees directly to Parquet/ORC files sitting in cheap object storage like Amazon S3 or GCS\u2014creating the 'Lakehouse' architecture. They solve the fundamental flaws of legacy Hive tables: slow `LIST` calls on S3, partial/corrupt reads during writes, painful schema migrations, and tight coupling to physical partition directories.\n\nInstead of tracking data by listing folders, Iceberg maintains an immutable metadata tree: `Catalog -> Metadata JSON -> Manifest List -> Manifest Files (with per-file min/max column stats) -> Parquet Data Files`. Every write creates a new immutable Snapshot and atomically swaps the current metadata pointer in the Catalog (via optimistic concurrency / CAS). Readers always see a consistent Snapshot Isolation view, and you can query historical snapshots via Time Travel.\n\nIceberg's killer features include **Hidden Partitioning** (users query `WHERE ts >= '2026-12-01'` without needing to know or filter on a separate `date_partition` string column), **Partition Evolution** (changing from daily to hourly partitions without rewriting petabytes of old data), and **Row-Level Deletes** (Copy-on-Write for fast reads vs. Merge-on-Read with delete files for fast streaming CDC upserts). In production, you schedule background maintenance jobs to compact small files, expire old snapshots, and rewrite manifests.",
    "companies": [
      {
        "company": "Netflix",
        "useCase": "Creator of Iceberg; petabyte-scale data lakehouse on S3",
        "scale": "Hundreds of petabytes, tens of thousands of daily Spark/Trino/Flink jobs",
        "howTheySolvedIt": "Replaced Hive directory tables with Iceberg to cut S3 query planning from minutes to milliseconds and enable safe concurrent writes.",
        "diagram": "Flink/Spark \u2500\u25ba Iceberg Catalog (Atomic Snapshot) \u2500\u25ba S3 Parquet \u25c4\u2500 Trino"
      },
      {
        "company": "Apple",
        "useCase": "Unified analytics & ML lakehouse across cloud and on-prem",
        "scale": "Exabyte-scale Iceberg tables",
        "howTheySolvedIt": "Uses Iceberg's hidden partitioning and file-level min/max pruning to accelerate multi-engine Spark/Trino analytics.",
        "diagram": "Ingestion \u2500\u25ba Iceberg Manifests (Min/Max Stats) \u2500\u25ba S3/Object Store"
      },
      {
        "company": "Databricks / Comcast / Shell",
        "useCase": "Medallion architecture (Bronze \u2192 Silver \u2192 Gold) on Delta Lake",
        "scale": "Petabytes of streaming + batch data unified in one lakehouse",
        "howTheySolvedIt": "Uses Delta Lake's `_delta_log` JSON commit log, Z-Ordering, and Liquid Clustering for fast ACID MERGEs and ML reproducibility.",
        "diagram": "Kafka \u2500\u25ba Bronze (Raw) \u2500\u25ba Silver (Dedup MERGE) \u2500\u25ba Gold (Aggregated) [Delta Lake]"
      },
      {
        "company": "Airbnb",
        "useCase": "Data warehouse modernization & CDC ingestion",
        "scale": "Petabytes of marketplace & experimentation data",
        "howTheySolvedIt": "Adopted Iceberg to support safe schema evolution and fast CDC upserts without rewriting full partitions.",
        "diagram": "MySQL CDC \u2500\u25ba Kafka \u2500\u25ba Spark MERGE \u2500\u25ba Iceberg on S3 \u2500\u25ba Trino"
      },
      {
        "company": "Stripe",
        "useCase": "Financial data lakehouse and ML fraud training",
        "scale": "Petabytes of payment events with strict auditability",
        "howTheySolvedIt": "Uses Iceberg/Delta Time Travel snapshots so ML models and financial audits can reproduce exact historical training sets.",
        "diagram": "Ledger Events \u2500\u25ba Iceberg (Time Travel Snapshots) \u2500\u25ba ML Training"
      }
    ],
    "pitfalls": [
      "Forgetting Compaction & Snapshot Expiration: Streaming writes every minute create thousands of tiny Parquet files and bloated manifests. Always run async compaction (`rewrite_data_files`) and `expire_snapshots`.",
      "Write Conflicts: Two concurrent batch jobs updating the same partition can cause optimistic-concurrency retries; partition writes cleanly.",
      "When NOT to use: Sub-10ms OLTP point lookups (serve hot results from Redis/Postgres/DynamoDB)."
    ],
    "interviewQuestions": [
      {
        "q": "How does Iceberg achieve ACID commits on S3 when S3 has no atomic directory rename?",
        "a": "Data files and manifests are written immutably with unique UUIDs. The commit is a single atomic compare-and-swap (CAS) pointer update in the Catalog (e.g., HMS, Glue, Nessie, or DynamoDB) pointing to the new metadata.json file."
      },
      {
        "q": "Copy-on-Write (CoW) vs. Merge-on-Read (MoR) in Iceberg/Delta?",
        "a": "CoW rewrites entire Parquet files on update/delete\u2014slower writes, fastest reads (great for batch). MoR writes tiny delete/delta files and merges them at read time\u2014fastest writes for streaming CDC, slightly slower reads until compacted."
      }
    ],
    "alternatives": [
      {
        "name": "Apache Hive & HDFS",
        "id": "hive-hdfs",
        "reason": "Legacy directory-based Hadoop tables.",
        "docUrl": "https://hive.apache.org/"
      },
      {
        "name": "Snowflake / BigQuery",
        "id": "snowflake-bigquery",
        "reason": "Managed warehouses (both now also support reading/writing Iceberg tables natively).",
        "docUrl": "https://docs.snowflake.com/"
      }
    ]
  },
  {
    "id": "elasticsearch",
    "name": "Elasticsearch / OpenSearch",
    "category": "Distributed Full-Text Search & Analytics",
    "tagline": "Apache Lucene-powered inverted index engine for full-text search, fuzzy matching, and facets.",
    "loadCapacity": "10k\u2013100k+ search QPS across sharded clusters; 10\u201350 ms typical search latency.",
    "scalingModel": "Horizontal Primary Shards + Replica Shards (each shard is a full Apache Lucene instance).",
    "replicationModel": "Primary-to-Replica shard replication; async indexing from primary DB via CDC/Kafka.",
    "overviewProse": "Elasticsearch (and its Apache-2.0 fork OpenSearch) is a distributed search engine built on **Apache Lucene**. Relational B-Trees can answer `WHERE name = 'iPhone'` or `LIKE 'iPhone%'`, but they fail completely at full-text search (`'best noise cancelling headphones'`), typo tolerance (fuzzy Levenshtein distance), stemming (`running -> run`), synonyms, and relevance ranking (BM25 / vector kNN).\n\nUnder the hood, Lucene builds an **Inverted Index**: mapping every analyzed token (word) to a sorted Postings List of document IDs containing it, stored in immutable LSM-like segment files merged in the background. When a document is indexed, it lands in an in-memory buffer and becomes searchable after a `refresh` (default 1 second\u2014making Elasticsearch 'near real-time', not strictly real-time). Durability is backed by a `translog` (WAL).\n\nAn Elasticsearch Index is split into Primary Shards (for horizontal write/storage scaling) and Replica Shards (for read scaling and HA). When a search arrives, a coordinating node scatters the query to one copy of every shard, collects the top-K hits, and gathers/merges the final ranked page. **Golden rule of System Design:** Never use Elasticsearch as your primary source of truth\u2014always write to Postgres/MySQL/DynamoDB first, and sync Elasticsearch asynchronously via Kafka/CDC so you can safely rebuild indexes whenever mappings change.",
    "companies": [
      {
        "company": "Uber",
        "useCase": "Address autocomplete, restaurant search (Uber Eats), and internal log search",
        "scale": "Tens of thousands of geo + text search QPS",
        "howTheySolvedIt": "Combines Elasticsearch geo-bounding-box filters with fuzzy text analyzers synced asynchronously from core catalogs.",
        "diagram": "Catalog DB \u2500\u25ba Kafka CDC \u2500\u25ba Elasticsearch (Geo + Fuzzy) \u25c4\u2500 Eats Search"
      },
      {
        "company": "Airbnb",
        "useCase": "Listing discovery, map bounds, and multi-facet amenity filtering",
        "scale": "10k\u201350k search QPS",
        "howTheySolvedIt": "Indexes denormalized listing documents in Elasticsearch for fast faceted search, while verifying final booking availability in MySQL.",
        "diagram": "Search Bar \u2500\u25ba Elasticsearch (Facets + Geo) \u2500\u25ba Checkout \u2500\u25ba MySQL ACID"
      },
      {
        "company": "GitHub",
        "useCase": "Code search, issue search, and repository discovery",
        "scale": "Billions of lines of code and issues",
        "howTheySolvedIt": "Sharded search clusters with custom code tokenizers synced asynchronously from Git/MySQL events.",
        "diagram": "Git Push / Issue \u2500\u25ba Kafka \u2500\u25ba Search Indexers \u2500\u25ba Elasticsearch"
      },
      {
        "company": "Swiggy / Zomato",
        "useCase": "Dish and restaurant search with Indian spelling/synonym tolerance",
        "scale": "Peak dinner search spikes across hundreds of cities",
        "howTheySolvedIt": "Uses custom synonym/phonetic analyzers ('biryani'/'biriyani') and geo-distance scoring in Elasticsearch/OpenSearch.",
        "diagram": "Menu DB \u2500\u25ba CDC \u2500\u25ba OpenSearch (Synonyms + Geo) \u25c4\u2500 Search API"
      },
      {
        "company": "Netflix",
        "useCase": "Title search, actor/genre autocomplete, and operational logs",
        "scale": "Global catalog search + petabyte log clusters",
        "howTheySolvedIt": "Uses edge-ngram analyzers for instant type-ahead autocomplete and isolates log clusters from customer-facing search.",
        "diagram": "Catalog \u2500\u25ba Elasticsearch (Edge N-Grams) \u25c4\u2500 TV/Mobile Search"
      }
    ],
    "pitfalls": [
      "Using ES as Primary DB: Split-brain, translog loss, or mapping changes require full re-indexing. Always keep a durable source of truth.",
      "Deep Pagination (`from: 10000, size: 10`): Forces every shard to sort 10,010 docs and send them to the coordinator. Use `search_after` cursors instead.",
      "Shard Oversharding: Creating thousands of tiny shards wastes JVM heap. Target 20\u201350 GB per shard."
    ],
    "interviewQuestions": [
      {
        "q": "Why is Elasticsearch called 'near real-time'?",
        "a": "Indexed documents sit in an in-memory buffer and only become searchable after a periodic `refresh` (default every 1s) creates a new Lucene segment in the OS page cache."
      },
      {
        "q": "How do you keep Elasticsearch in sync with PostgreSQL/MySQL?",
        "a": "Never dual-write from app code. Use the Transactional Outbox pattern or Debezium CDC streaming into Kafka, with an idempotent indexer consumer updating Elasticsearch."
      }
    ],
    "alternatives": [
      {
        "name": "PostgreSQL (GIN / pg_trgm)",
        "id": "postgresql",
        "reason": "Good enough for small-to-medium search without operating a separate cluster.",
        "docUrl": "https://www.postgresql.org/docs/"
      },
      {
        "name": "ClickHouse",
        "id": "clickhouse",
        "reason": "Far cheaper and faster than ES for structured log analytics (Uber's migration).",
        "docUrl": "https://clickhouse.com/docs"
      }
    ]
  },
  {
    "id": "s3",
    "name": "Amazon S3 (Object Storage)",
    "category": "Cloud Object Storage",
    "tagline": "Infinitely scalable, 11-nines durable blob storage backing CDNs, backups, and modern lakehouses.",
    "loadCapacity": "3,500 PUT/s and 5,500 GET/s per partitioned prefix; scales to millions of req/s and exabytes.",
    "scalingModel": "Automatic horizontal prefix partitioning across massive multi-AZ storage fleets.",
    "replicationModel": "Erasure-coded across >=3 Availability Zones (99.999999999% durability) + Cross-Region Replication (CRR).",
    "overviewProse": "Amazon S3 (and equivalents like GCS and Azure Blob) is the universal storage layer of the cloud. Unlike block storage (EBS) or POSIX filesystems, S3 is an immutable HTTP key-value blob store: you PUT an entire object (up to 5 TB via multipart upload) and GET it back (or byte-range GET a slice of a Parquet file). It provides 11 nines (99.999999999%) of durability by erasure-coding objects across at least 3 Availability Zones, and since late 2020 provides **Strong Read-After-Write Consistency** for all PUTs and DELETEs.\n\nIn system design interviews, S3 is the answer to three recurring problems: (1) Storing large media/blobs (images, videos, PDFs) so you NEVER bloat your OLTP database or Kafka messages\u2014use Pre-Signed URLs so clients upload/download directly to S3/CDN bypassing your app servers, (2) Acting as the cheap, infinite storage foundation for Lakehouses (Iceberg, Delta Lake, Snowflake, Redshift RA3), and (3) Lifecycle tiering (automatically moving cold data from S3 Standard to Infrequent Access or Glacier for 10x cost savings).",
    "companies": [
      {
        "company": "Netflix",
        "useCase": "Master video storage, transcoded chunks, and petabyte Iceberg lakehouse",
        "scale": "Exabytes of media and analytics data",
        "howTheySolvedIt": "Stores all master encodes and Iceberg Parquet files in S3, pushing hot video chunks out to Open Connect ISP appliances.",
        "diagram": "Transcoder \u2500\u25ba S3 (Master + ABR Chunks) \u2500\u25ba Open Connect CDN \u2500\u25ba Viewer"
      },
      {
        "company": "Dropbox (Early) / Canva",
        "useCase": "User file uploads and exported design assets",
        "scale": "Billions of user-uploaded blobs",
        "howTheySolvedIt": "Issues short-lived S3 Pre-Signed URLs from the API so clients upload/download directly to S3 without saturating API server NICs.",
        "diagram": "Client \u2500\u25ba API (Get Pre-Signed URL) \u2500\u25ba Direct Upload to S3 \u2500\u25ba CDN"
      },
      {
        "company": "Airbnb",
        "useCase": "Listing photos, backups, and data lake storage",
        "scale": "Hundreds of millions of high-res images + petabyte lake",
        "howTheySolvedIt": "Stores raw images in S3, triggers async Lambda/worker thumbnails, and serves via CloudFront/Akamai CDN.",
        "diagram": "Host Upload \u2500\u25ba S3 \u2500\u25ba Resize Worker \u2500\u25ba S3 (Thumbnails) \u2500\u25ba CDN"
      },
      {
        "company": "Databricks / Snowflake",
        "useCase": "Underlying durable storage tier for decoupled cloud warehouses",
        "scale": "Exabytes across thousands of enterprise customers",
        "howTheySolvedIt": "Uses S3 byte-range GETs to read only the required Parquet columns into ephemeral NVMe compute caches.",
        "diagram": "Compute Cluster (NVMe Cache) \u25c4\u2500(Byte-Range GET)\u2500 S3 Parquet/Iceberg"
      },
      {
        "company": "Stripe",
        "useCase": "Immutable audit logs, dispute evidence, and lakehouse exports",
        "scale": "Petabytes of regulated financial archives",
        "howTheySolvedIt": "Uses S3 Object Lock (WORM\u2014Write Once Read Many) and Glacier lifecycle policies for compliance.",
        "diagram": "Audit Pipeline \u2500\u25ba S3 (Object Lock WORM) \u2500\u25ba Glacier Deep Archive"
      }
    ],
    "pitfalls": [
      "Uploading Through API Servers: Proxying 50 MB video uploads through your Java/Node API servers wastes RAM and NIC bandwidth. Always use S3 Pre-Signed URLs.",
      "In-Place Edits: S3 objects are immutable; modifying 1 byte requires re-uploading the whole object.",
      "When NOT to use: Sub-10ms random OLTP reads/writes (S3 TTFB is ~20\u2013100 ms)."
    ],
    "interviewQuestions": [
      {
        "q": "How do Pre-Signed URLs improve scalability for file uploads?",
        "a": "The API server only authenticates the user and returns a short-lived signed S3 URL (~1 KB). The client uploads the 100 MB file directly to S3, completely offloading bandwidth and memory from your app fleet."
      }
    ],
    "alternatives": [
      {
        "name": "Apache HDFS",
        "id": "hive-hdfs",
        "reason": "On-premise Hadoop distributed filesystem.",
        "docUrl": "https://hadoop.apache.org/docs/stable/hadoop-project-dist/hadoop-hdfs/HdfsDesign.html"
      },
      {
        "name": "Google Cloud Storage (GCS)",
        "id": "s3",
        "reason": "GCP equivalent with strong global consistency.",
        "docUrl": "https://cloud.google.com/storage/docs"
      }
    ]
  },
  {
    "id": "neo4j",
    "name": "Neo4j (Graph DB)",
    "category": "Graph Database",
    "tagline": "Native property-graph database with index-free adjacency for deep multi-hop relationship traversals.",
    "loadCapacity": "Thousands to tens of thousands of multi-hop graph traversals/sec (constant-time per hop).",
    "scalingModel": "Vertical (RAM for graph page cache) + Read Replicas + Fabric horizontal graph federation.",
    "replicationModel": "Raft-based Causal Clustering (Core servers for writes + Read Replicas for read scale).",
    "overviewProse": "Neo4j is a native Property Graph database where data is stored as Nodes (entities), Relationships (directed, typed edges), and key-value properties on both. In a relational database, finding 'friends of friends of friends who bought Product X' requires expensive multi-way self-JOINs whose cost explodes exponentially with table size. Neo4j solves this with **Index-Free Adjacency**: every node physically stores direct pointers to its connected edges on disk/RAM, so traversing 1 hop is O(1) pointer chasing regardless of whether the database has 1 million or 10 billion nodes.\n\nNeo4j is queried using **Cypher**, a declarative ASCII-art pattern-matching language (`MATCH (u:User)-[:FOLLOWS*1..3]->(f) RETURN f`). It supports full ACID transactions and Raft-based Causal Clustering. It excels at fraud rings (detecting shared devices/cards/addresses across 4 hops), knowledge graphs, identity resolution, and network/supply-chain dependency mapping. Its main limitation is horizontal write sharding: partitioning an arbitrary graph across machines without causing cross-network hop storms is a famously hard CS problem.",
    "companies": [
      {
        "company": "eBay",
        "useCase": "Real-time delivery routing and conversational shopping knowledge graph",
        "scale": "Millions of nodes and multi-hop queries in milliseconds",
        "howTheySolvedIt": "Replaced slow recursive SQL joins with Neo4j Cypher traversals to match courier routes and product relationships in real time.",
        "diagram": "App \u2500\u25ba Neo4j (Cypher Multi-Hop) \u2500\u25ba Index-Free Adjacency Traversal"
      },
      {
        "company": "ICIJ (Panama Papers)",
        "useCase": "Uncovering hidden shell-company ownership networks",
        "scale": "Millions of leaked entities and cross-border relationships",
        "howTheySolvedIt": "Modeled people, addresses, and offshore entities as a property graph so journalists could run 5-hop ownership queries interactively.",
        "diagram": "Entity Search \u2500\u25ba Neo4j Graph (Person -[:OWNS*1..5]-> Shell Co)"
      },
      {
        "company": "Walmart",
        "useCase": "Real-time product recommendation & substitution graphs",
        "scale": "Millions of products and customer co-purchase edges",
        "howTheySolvedIt": "Uses Neo4j to traverse real-time co-purchase and attribute relationships during checkout.",
        "diagram": "Checkout \u2500\u25ba Neo4j (Co-Purchase Graph) \u2500\u25ba Instant Recommendations"
      },
      {
        "company": "NASA",
        "useCase": "Lessons-learned knowledge graph connecting mission engineering docs",
        "scale": "Decades of interconnected mission telemetry and reports",
        "howTheySolvedIt": "Connected missions, components, and failure reports in Neo4j so engineers spot related historical faults in seconds.",
        "diagram": "Engineer Query \u2500\u25ba Neo4j Knowledge Graph \u2500\u25ba Related Mission Reports"
      },
      {
        "company": "Adobe",
        "useCase": "Behance creative social feed and identity graphs",
        "scale": "Millions of creatives and follow/appreciation edges",
        "howTheySolvedIt": "Offloaded multi-hop social graph queries from relational DBs to Neo4j for predictable traversal latency.",
        "diagram": "Behance API \u2500\u25ba Neo4j Causal Cluster \u2500\u25ba Activity Feed"
      }
    ],
    "pitfalls": [
      "Supernodes: A celebrity node with 10 million edges slows down any traversal passing through it\u2014filter by edge type/direction or isolate supernodes.",
      "Hard to Shard Writes: Unlike KV stores, arbitrary graphs don't partition cleanly without cross-node hops.",
      "When NOT to use: Simple key-value lookups, tabular financial ledgers, or petabyte OLAP scans."
    ],
    "interviewQuestions": [
      {
        "q": "What is Index-Free Adjacency and why does it beat SQL JOINs for deep graphs?",
        "a": "Each node stores direct physical pointers to its adjacent relationships, making each hop O(1) pointer chasing instead of O(log N) B-Tree index lookups per join level."
      }
    ],
    "alternatives": [
      {
        "name": "PostgreSQL (Recursive CTE)",
        "id": "postgresql",
        "reason": "Sufficient for shallow 1\u20132 hop relationships without adding a new DB.",
        "docUrl": "https://www.postgresql.org/docs/"
      },
      {
        "name": "Amazon Neptune",
        "id": "neo4j",
        "reason": "Managed AWS graph DB supporting Gremlin, openCypher, and SPARQL.",
        "docUrl": "https://docs.aws.amazon.com/neptune/"
      }
    ]
  }
];


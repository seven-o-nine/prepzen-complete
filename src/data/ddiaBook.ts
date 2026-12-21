export interface BookConceptComparison {
  leftLabel: string;
  rightLabel: string;
  rows: [string, string, string][];
}

export interface BookConcept {
  id: string;
  title: string;
  easySummary: string;
  mentalModel: string;
  diagram: string;
  mindMapNodes: string[];
  pitfalls: string[];
  comparison: BookConceptComparison;
  interactiveQuestion: string;
  interactiveAnswer: string;
}

export interface BookChapter {
  id: string;
  number: number;
  part: string;
  title: string;
  tagline: string;
  concepts: BookConcept[];
}

export const DDIA_CHAPTERS: BookChapter[] = [
  {
    "id": "ddia-ch1",
    "number": 1,
    "part": "Part I \u00b7 Foundations of Data Systems",
    "title": "Reliable, Scalable, and Maintainable Applications",
    "tagline": "The three pillars behind every production data system.",
    "concepts": [
      {
        "id": "ddia-1-reliability",
        "title": "Reliability & Fault Tolerance",
        "easySummary": "Reliability means the system keeps working correctly even when things go wrong. A 'fault' is one component misbehaving; a 'failure' is the whole system stopping. Good systems expect hardware faults (disks dying), software bugs (cascading failures, leap seconds), and human errors (bad configs) and isolate them before they become outages.",
        "mentalModel": "Design for faults, not perfection. Chaos testing (like Netflix Chaos Monkey) exercises recovery paths before real outages hit.",
        "diagram": "Hardware / Software / Human Fault\n        \u2502\n        \u25bc\n  [Isolation & Redundancy]\n  (Sandboxes \u00b7 Rollbacks \u00b7 Telemetry)\n        \u2502\n        \u25bc\n  System stays UP (No Failure)",
        "mindMapNodes": [
          "Hardware Faults (MTTF)",
          "Software Bugs (Correlated)",
          "Human Error (Config)",
          "Fault vs Failure",
          "Chaos Engineering"
        ],
        "pitfalls": [
          "Assuming hardware redundancy (RAID) replaces multi-node software fault tolerance.",
          "Testing only happy paths\u2014most critical distributed outages come from untested error-handling code."
        ],
        "comparison": {
          "leftLabel": "Hardware Faults",
          "rightLabel": "Software & Human Faults",
          "rows": [
            [
              "Correlation",
              "Mostly independent (1 disk dies)",
              "Correlated across all nodes at once"
            ],
            [
              "Frequency at scale",
              "Daily in 10k-disk clusters",
              "Leading cause of major outages"
            ],
            [
              "Best defense",
              "Multi-node replication & failover",
              "Sandboxes, gradual rollouts, fast rollback"
            ]
          ]
        },
        "interactiveQuestion": "Your 10,000-disk cluster has a disk MTTF of 25 years. Roughly how often does a disk fail?",
        "interactiveAnswer": "About once a day (10,000 / (25 * 365) \u2248 1.1 disks/day). That's why cloud systems rely on software fault tolerance instead of single-machine perfection."
      },
      {
        "id": "ddia-1-scalability",
        "title": "Scalability, Load Parameters & Tail Latency",
        "easySummary": "Scalability isn't a yes/no label\u2014it's how you cope when specific load parameters (like fan-out, read/write ratio, or payload size) grow 10x. Averages hide pain; use percentiles (p50, p95, p99, p99.9). Tail latency amplification means if 1 user request fans out to 7 backends, a single slow backend slows the whole request.",
        "mentalModel": "Twitter home timeline: 4.6k writes/s vs 300k reads/s. Fan-out-on-write works for normal users, but celebrities (30M followers) need hybrid fan-out-on-read.",
        "diagram": "End-User Request\n  \u251c\u2500\u2500\u25ba Backend 1 (80ms)\n  \u251c\u2500\u2500\u25ba Backend 2 (95ms)\n  \u2514\u2500\u2500\u25ba Backend 3 (487ms) \u25c4\u2500\u2500 Tail outlier!\n        \u2502\n        \u25bc\n  User waits 487ms (Tail Amplification)",
        "mindMapNodes": [
          "Load Parameters",
          "Fan-out (Push vs Pull)",
          "p50 / p95 / p99 / p99.9",
          "Head-of-Line Blocking",
          "Scale Up vs Scale Out"
        ],
        "pitfalls": [
          "Reporting mean response time instead of p95/p99.",
          "Averaging percentiles across machines (mathematically meaningless\u2014merge histograms like HdrHistogram/t-digest instead)."
        ],
        "comparison": {
          "leftLabel": "Fan-out on Write (Push)",
          "rightLabel": "Fan-out on Read (Pull)",
          "rows": [
            [
              "Read speed",
              "Very fast (precomputed mailbox)",
              "Slower (merge at query time)"
            ],
            [
              "Write cost",
              "High (30M writes for celebrities)",
              "Cheap (1 insert)"
            ],
            [
              "Best approach",
              "Normal users",
              "Celebrities -> Hybrid model"
            ]
          ]
        },
        "interactiveQuestion": "Why does Amazon optimize p99.9 instead of just p50?",
        "interactiveAnswer": "The slowest 0.1% of requests often belong to the most valuable customers who have the largest carts/order histories."
      },
      {
        "id": "ddia-1-maintainability",
        "title": "Maintainability: Operability, Simplicity & Evolvability",
        "easySummary": "Most software cost is ongoing maintenance, not initial build. Good systems maximize Operability (easy monitoring, automation, predictable defaults), Simplicity (removing accidental complexity via clean abstractions), and Evolvability (making future architectural changes cheap).",
        "mentalModel": "Accidental complexity comes from implementation, not the problem itself. Good abstractions (like SQL) hide it cleanly.",
        "diagram": "Maintainability\n  \u251c\u2500\u2500 Operability (Telemetry, Automation, Docs)\n  \u251c\u2500\u2500 Simplicity (Remove Accidental Complexity)\n  \u2514\u2500\u2500 Evolvability (Easy to adapt to new requirements)",
        "mindMapNodes": [
          "Operability",
          "Accidental Complexity",
          "Abstractions",
          "Evolvability"
        ],
        "pitfalls": [
          "Building premature 'web-scale' complexity before knowing real load parameters.",
          "Confusing UI simplicity with system architecture simplicity."
        ],
        "comparison": {
          "leftLabel": "Essential Complexity",
          "rightLabel": "Accidental Complexity",
          "rows": [
            [
              "Source",
              "Inherent in the business problem",
              "Created by our implementation choices"
            ],
            [
              "Can be removed?",
              "No, only managed",
              "Yes, via clean abstractions"
            ]
          ]
        },
        "interactiveQuestion": "What is the single best tool for removing accidental complexity?",
        "interactiveAnswer": "Clean abstractions (like SQL hiding on-disk B-trees, crash recovery, and concurrency behind declarative queries)."
      }
    ]
  },
  {
    "id": "ddia-ch2",
    "number": 2,
    "part": "Part I \u00b7 Foundations of Data Systems",
    "title": "Data Models and Query Languages",
    "tagline": "Relational vs Document vs Graph, and Declarative vs Imperative queries.",
    "concepts": [
      {
        "id": "ddia-2-rel-vs-doc",
        "title": "Relational vs Document Model (Locality & Joins)",
        "easySummary": "Document databases store self-contained trees (1-to-many) together in one JSON/BSON blob, giving great storage locality and schema-on-read flexibility. Relational databases shine when data has many-to-one and many-to-many relationships that require joins and normalization (storing IDs instead of duplicating strings).",
        "mentalModel": "Document DBs are like a resume stored as one JSON tree. The moment you add 'endorsements' or 'company pages', you have many-to-many relationships and miss joins.",
        "diagram": "1-to-Many Tree (Resume) \u2500\u2500\u25ba Document Model (1 read, high locality)\nMany-to-Many (Social/Links) \u2500\u2500\u25ba Relational / Graph Model (Joins)",
        "mindMapNodes": [
          "Impedance Mismatch",
          "Schema-on-Read vs Write",
          "Storage Locality",
          "Normalization (IDs)",
          "Shredding"
        ],
        "pitfalls": [
          "Assuming 'schemaless' means no schema\u2014there is still an implicit schema in application code (schema-on-read).",
          "Updating a small field inside a huge document often rewrites the entire document."
        ],
        "comparison": {
          "leftLabel": "Relational (SQL)",
          "rightLabel": "Document (NoSQL)",
          "rows": [
            [
              "Relationships",
              "Strong joins (M:1, M:N)",
              "Great for 1:N trees, weak joins"
            ],
            [
              "Schema",
              "Schema-on-write (static)",
              "Schema-on-read (dynamic)"
            ],
            [
              "Locality",
              "Split across tables (unless interleaved)",
              "Whole document stored contiguously"
            ]
          ]
        },
        "interactiveQuestion": "When does document storage locality actually hurt performance?",
        "interactiveAnswer": "When documents are large and you only need a tiny field\u2014the DB still has to load/rewrite the entire document."
      },
      {
        "id": "ddia-2-query-graph",
        "title": "Declarative Queries & Graph Models",
        "easySummary": "Declarative languages (SQL, Cypher, SPARQL, CSS) say WHAT result you want, not HOW to fetch it\u2014letting the query optimizer pick indexes and parallelize execution. Graph models (Property Graphs / Triple-Stores) excel when anything can connect to anything via variable-length paths.",
        "mentalModel": "SQL WITH RECURSIVE takes ~29 lines to traverse variable-length location hierarchies; Cypher does it in 4 lines with `-[:WITHIN*0..]->`.",
        "diagram": "Imperative (Loops / Cursors) \u2500\u2500\u25ba Rigid, hard to parallelize\nDeclarative (SQL / Cypher)   \u2500\u2500\u25ba Optimizer picks indexes + parallelizes",
        "mindMapNodes": [
          "Declarative vs Imperative",
          "Property Graphs (Neo4j)",
          "Triple-Stores (RDF/SPARQL)",
          "Datalog Rules",
          "MapReduce Aggregation"
        ],
        "pitfalls": [
          "Writing imperative application-side joins that break when indexes or data layouts change.",
          "Using SQL recursive CTEs for deeply interconnected graph traversals."
        ],
        "comparison": {
          "leftLabel": "Property Graph (Cypher)",
          "rightLabel": "Triple-Store (SPARQL / Datalog)",
          "rows": [
            [
              "Structure",
              "Vertices + Edges with key-value props",
              "(Subject, Predicate, Object) triples"
            ],
            [
              "Best for",
              "App-level graph traversals (Neo4j)",
              "Knowledge graphs, composable rules"
            ]
          ]
        },
        "interactiveQuestion": "Why are declarative query languages better suited for multi-core/distributed execution?",
        "interactiveAnswer": "Because they don't prescribe a step-by-step execution order, freeing the engine to parallelize and reorder operations."
      }
    ]
  },
  {
    "id": "ddia-ch3",
    "number": 3,
    "part": "Part I \u00b7 Foundations of Data Systems",
    "title": "Storage and Retrieval",
    "tagline": "Hash indexes, LSM-Trees, B-Trees, OLTP vs OLAP, and Columnar Storage.",
    "concepts": [
      {
        "id": "ddia-3-lsm-btree",
        "title": "Hash Indexes, LSM-Trees vs B-Trees",
        "easySummary": "Log-structured engines (Bitcask, LSM-Trees like RocksDB/Cassandra) append writes sequentially to a WAL + in-memory memtable, flush sorted SSTables, and compact in the background. B-Trees split disk into fixed 4KB-16KB pages and update in-place with a WAL for crash recovery.",
        "mentalModel": "LSM-Trees turn random writes into sequential writes (great write throughput, compaction tail spikes). B-Trees keep every key in one place (predictable reads, easier range locks).",
        "diagram": "LSM Write: Client \u2500\u25ba WAL + MemTable \u2500\u25ba Flush SSTable \u2500\u25ba Background Compaction\nB-Tree Write: Client \u2500\u25ba WAL \u2500\u25ba Locate 4KB Page \u2500\u25ba Overwrite In-Place (Split if full)",
        "mindMapNodes": [
          "Bitcask Hash Index",
          "MemTable & SSTable",
          "Bloom Filters",
          "B-Tree Page Splits",
          "Write Amplification"
        ],
        "pitfalls": [
          "Hash indexes require all keys to fit in RAM and cannot do range queries.",
          "LSM-Trees can suffer p99 spikes when background compaction competes for disk I/O."
        ],
        "comparison": {
          "leftLabel": "LSM-Tree (RocksDB / Cassandra)",
          "rightLabel": "B-Tree (Postgres / InnoDB)",
          "rows": [
            [
              "Write pattern",
              "Sequential append + merge",
              "Random in-place page overwrite"
            ],
            [
              "Read predictability",
              "May check memtable + multiple SSTables",
              "Consistent O(log n) page hops"
            ],
            [
              "Key uniqueness",
              "Key can exist in multiple segments",
              "Key exists in exactly one place (great for locks)"
            ]
          ]
        },
        "interactiveQuestion": "How do LSM-Trees avoid slow disk reads when looking up a key that doesn't exist?",
        "interactiveAnswer": "They use in-memory Bloom filters (~9.6 bits/key at 1% FPR) to immediately tell if a key is definitely absent from an SSTable."
      },
      {
        "id": "ddia-3-olap-columnar",
        "title": "OLTP vs OLAP, Star Schemas & Column-Oriented Storage",
        "easySummary": "OLTP handles lots of small user-facing point reads/writes; OLAP scans millions of rows across a few columns for analytics. Columnar stores (Parquet, ClickHouse, Vertica) store each column separately so queries only read needed columns and compress massively via bitmap + run-length encoding.",
        "mentalModel": "If a fact table has 100 columns and your SQL query only sums 3 of them, row-oriented storage wastes 97% of disk bandwidth.",
        "diagram": "Row Store:    [r1c1, r1c2, r1c3] [r2c1, r2c2, r2c3]  (Great for OLTP)\nColumn Store: [r1c1, r2c1] [r1c2, r2c2] [r1c3, r2c3] (Great for OLAP + RLE)",
        "mindMapNodes": [
          "OLTP vs OLAP",
          "Star & Snowflake Schemas",
          "Column Compression (Bitmap/RLE)",
          "Vectorized SIMD",
          "Materialized Views / Cubes"
        ],
        "pitfalls": [
          "Running heavy ad-hoc OLAP scans directly on production OLTP databases.",
          "Sorting columns independently\u2014rows must stay aligned by index position across all column files."
        ],
        "comparison": {
          "leftLabel": "OLTP (Row-Oriented)",
          "rightLabel": "OLAP (Column-Oriented)",
          "rows": [
            [
              "Bottleneck",
              "Disk seek / IOPS / latency",
              "Disk & memory bandwidth"
            ],
            [
              "Typical query",
              "Fetch 1-10 rows by key",
              "Aggregate millions of rows, 3-5 cols"
            ],
            [
              "Writes",
              "Low-latency random updates",
              "Bulk ETL / LSM-style batch merges"
            ]
          ]
        },
        "interactiveQuestion": "Why does sorting a column store by (date_key, product_sk) boost compression?",
        "interactiveAnswer": "The primary sort key produces long runs of identical values, which run-length encoding compresses down to a few kilobytes."
      }
    ]
  },
  {
    "id": "ddia-ch4",
    "number": 4,
    "part": "Part I \u00b7 Foundations of Data Systems",
    "title": "Encoding and Evolution",
    "tagline": "Backward/forward compatibility, Protobuf/Thrift/Avro, REST, RPC & Message Passing.",
    "concepts": [
      {
        "id": "ddia-4-encoding",
        "title": "Binary Encodings & Schema Evolution (Protobuf, Thrift, Avro)",
        "easySummary": "During rolling upgrades, old and new code run simultaneously. Backward compatibility lets new code read old data; forward compatibility lets old code read new data. Protobuf/Thrift use numeric field tags; Avro uses no tags and resolves writer's schema against reader's schema by field name.",
        "mentalModel": "Never use Java Serializable or Python pickle for durable/cross-service data\u2014they break versioning, performance, and security.",
        "diagram": "Protobuf/Thrift: Field Tag # (1, 2, 3) \u2500\u2500\u25ba Never reuse deleted tag numbers!\nAvro:            Writer Schema + Reader Schema \u2500\u2500\u25ba Matched by name at read time",
        "mindMapNodes": [
          "Backward vs Forward Compat",
          "JSON/XML Pitfalls (>2^53)",
          "Protobuf & Thrift Tags",
          "Avro Reader/Writer Schema",
          "Rolling Upgrades"
        ],
        "pitfalls": [
          "Adding a new 'required' field breaks backward compatibility with old data.",
          "Old code reading, modifying, and rewriting a DB record can accidentally drop unknown fields added by newer code."
        ],
        "comparison": {
          "leftLabel": "Protobuf / Thrift",
          "rightLabel": "Apache Avro",
          "rows": [
            [
              "Field identity",
              "Numeric field tags",
              "Field names via reader/writer schema"
            ],
            [
              "Dynamic schemas",
              "Awkward (manual tag assignment)",
              "Great (auto-generate from DB tables)"
            ],
            [
              "Size (example)",
              "~33\u201334 bytes",
              "~32 bytes (no tags in payload)"
            ]
          ]
        },
        "interactiveQuestion": "Why did Twitter's JSON API include tweet IDs twice\u2014once as a number and once as a string?",
        "interactiveAnswer": "JavaScript uses IEEE 754 floats, which lose precision for integers above 2^53 (64-bit tweet IDs)."
      },
      {
        "id": "ddia-4-dataflow",
        "title": "Modes of Data Flow: DBs, REST/RPC & Message Brokers",
        "easySummary": "Data flows through databases (data outlives code), services (REST/gRPC), and async message brokers (Kafka/RabbitMQ). RPC cannot hide that network calls fail, time out ambiguously, and need idempotency. Message brokers decouple senders from receivers and buffer spikes.",
        "mentalModel": "A timeout on an RPC doesn't mean it failed\u2014it means you don't know if the request succeeded or the response was lost.",
        "diagram": "REST/RPC:       Client \u2500\u2500(sync, timeout risk)\u2500\u2500\u25ba Server\nMessage Broker: Producer \u2500\u2500\u25ba [Buffer / Topic] \u2500\u2500\u25ba Consumers (decoupled)",
        "mindMapNodes": [
          "Data Outlives Code",
          "REST vs RPC (gRPC)",
          "Location Transparency Flaw",
          "Message Brokers",
          "Distributed Actors"
        ],
        "pitfalls": [
          "Treating remote RPC calls like local function calls without timeouts, retries, and idempotency keys.",
          "Assuming all clients upgrade at the same time as servers."
        ],
        "comparison": {
          "leftLabel": "REST / HTTP",
          "rightLabel": "RPC (gRPC / Thrift)",
          "rows": [
            [
              "Best for",
              "Public APIs, cross-org, easy debugging",
              "Internal service-to-service low latency"
            ],
            [
              "Payload",
              "JSON (human-readable)",
              "Binary (compact, strongly typed)"
            ]
          ]
        },
        "interactiveQuestion": "For RPC services, why do you typically only need backward compatibility on requests and forward compatibility on responses?",
        "interactiveAnswer": "Because you can deploy all servers first before updating clients."
      }
    ]
  },
  {
    "id": "ddia-ch5",
    "number": 5,
    "part": "Part II \u00b7 Distributed Data",
    "title": "Replication",
    "tagline": "Single-leader, multi-leader, leaderless quorums, and replication lag anomalies.",
    "concepts": [
      {
        "id": "ddia-5-leader",
        "title": "Single-Leader Replication, Failover & Lag Anomalies",
        "easySummary": "Writes go to one leader and stream to followers (sync or async). Async replication is fast but risks losing unreplicated writes on failover and causes replication lag anomalies: failing to read your own writes, non-monotonic reads (time going backward), and out-of-order causal prefix reads.",
        "mentalModel": "Semi-synchronous = 1 sync follower + rest async. Never make all followers sync or one dead node halts all writes.",
        "diagram": "Client \u2500\u25ba Leader \u2500(sync)\u2500\u25ba Follower 1\n                 \u2514(async)\u2500\u25ba Follower 2 (may lag!)",
        "mindMapNodes": [
          "Sync vs Async",
          "WAL vs Row-Based Logs",
          "Split Brain (STONITH)",
          "Read-Your-Writes",
          "Monotonic & Prefix Reads"
        ],
        "pitfalls": [
          "GitHub MySQL/Redis incident: promoting a lagging follower reused auto-increment PKs and leaked private data.",
          "Setting failover timeouts too short triggers unnecessary failovers during load spikes."
        ],
        "comparison": {
          "leftLabel": "Single-Leader",
          "rightLabel": "Multi-Leader",
          "rows": [
            [
              "Write conflicts",
              "None (single writer)",
              "Must resolve conflicts (LWW, CRDTs)"
            ],
            [
              "Multi-DC latency",
              "High (route writes to 1 DC)",
              "Low (write to local DC)"
            ]
          ]
        },
        "interactiveQuestion": "How do you guarantee 'read-your-own-writes' when reading from async followers?",
        "interactiveAnswer": "Read user-editable data from the leader, or route reads to the leader for N seconds after a write, or track the client's last-write LSN/timestamp."
      },
      {
        "id": "ddia-5-leaderless",
        "title": "Leaderless Replication, Quorums & Version Vectors",
        "easySummary": "Dynamo-style stores (Cassandra, Riak, DynamoDB) send writes and reads to multiple replicas in parallel. If W + R > N, reads overlap with the latest write. Read repair and anti-entropy (Merkle trees) heal stale replicas. Concurrent writes require version vectors/CRDTs, not just LWW.",
        "mentalModel": "Sloppy quorums + hinted handoff boost write availability during partitions, but break strict W + R > N freshness.",
        "diagram": "Client \u2500\u25ba Write to W replicas \u2500\u25ba Overlap (W + R > N) \u25c4\u2500 Read from R replicas",
        "mindMapNodes": [
          "Quorum (W + R > N)",
          "Read Repair",
          "Anti-Entropy (Merkle)",
          "Sloppy Quorum & Hinted Handoff",
          "Version Vectors vs LWW"
        ],
        "pitfalls": [
          "Assuming W + R > N guarantees linearizability\u2014sloppy quorums, concurrent writes, and node restores can still return stale values.",
          "Using Last-Write-Wins (LWW) with unsynchronized wall clocks silently drops writes."
        ],
        "comparison": {
          "leftLabel": "Strict Quorum",
          "rightLabel": "Sloppy Quorum",
          "rows": [
            [
              "Writes during partition",
              "Fail if < W home nodes reachable",
              "Succeed on temporary nodes (hinted handoff)"
            ],
            [
              "Read freshness",
              "Stronger overlap",
              "Cannot guarantee seeing latest write"
            ]
          ]
        },
        "interactiveQuestion": "Why does LWW (Last Write Wins) cause silent data loss in leaderless databases?",
        "interactiveAnswer": "Concurrent writes get ordered by wall-clock timestamps, so one write is silently discarded\u2014and clock skew can even let an older write overwrite a newer one."
      }
    ]
  },
  {
    "id": "ddia-ch6",
    "number": 6,
    "part": "Part II \u00b7 Distributed Data",
    "title": "Partitioning",
    "tagline": "Sharding by key range vs hash, hot spots, secondary indexes & rebalancing.",
    "concepts": [
      {
        "id": "ddia-6-sharding",
        "title": "Key-Range vs Hash Partitioning & Hot Spots",
        "easySummary": "Partitioning splits large datasets across nodes for scalability. Key-range partitioning keeps keys sorted (fast range scans) but risks hot spots (e.g., all writes hitting today's timestamp). Hash partitioning spreads keys evenly but destroys range queries\u2014and still cannot fix a single celebrity hot key without key salting.",
        "mentalModel": "Cassandra uses a compound primary key: hash the first column (partition key) for even spread, sort by the remaining columns (clustering keys) for fast range scans.",
        "diagram": "Key-Range: [A-F] [G-M] [N-Z] \u2500\u25ba Fast ranges, skew risk\nHash:      hash(key) % range \u2500\u25ba Even spread, no range scans (unless compound key)",
        "mindMapNodes": [
          "Key-Range Sharding",
          "Hash Partitioning",
          "Hot-Key Salting",
          "Document-Based Secondary Index",
          "Term-Based Secondary Index"
        ],
        "pitfalls": [
          "Using `hash(key) mod N` for rebalancing\u2014changing N moves almost every key across the cluster.",
          "Scatter/gather across all partitions on local secondary indexes amplifies tail latency."
        ],
        "comparison": {
          "leftLabel": "Local Index (By Document)",
          "rightLabel": "Global Index (By Term)",
          "rows": [
            [
              "Writes",
              "Fast (only 1 partition updated)",
              "Slower (async updates across partitions)"
            ],
            [
              "Reads",
              "Scatter/gather across all partitions",
              "Fast (hit only specific term partition)"
            ]
          ]
        },
        "interactiveQuestion": "How do you relieve a hot key in a hash-partitioned database?",
        "interactiveAnswer": "Append a random 2-digit salt (00\u201399) to the hot key to split writes across 100 partitions, then merge those 100 keys on reads."
      },
      {
        "id": "ddia-6-rebalance",
        "title": "Rebalancing & Request Routing",
        "easySummary": "Good rebalancing moves minimal data while keeping the cluster online. Fixed number of partitions (many more partitions than nodes) or dynamic splitting (HBase/RethinkDB) beats `hash mod N`. Request routing uses either a routing tier, gossip-aware clients, or ZooKeeper/etcd coordination.",
        "mentalModel": "Fully automatic rebalancing can combine with automatic failure detection to cause cascading overload when a slow node is mistaken for dead.",
        "diagram": "Client \u2500\u25ba Routing Tier / ZooKeeper \u2500\u25ba Correct Partition Node",
        "mindMapNodes": [
          "Fixed Partitions",
          "Dynamic Splitting",
          "Manual vs Auto Rebalance",
          "Request Routing Tier",
          "ZooKeeper Coordination"
        ],
        "pitfalls": [
          "Choosing too few fixed partitions limits future cluster growth; too many adds metadata overhead."
        ],
        "comparison": {
          "leftLabel": "Fixed Partitions (Riak/ES)",
          "rightLabel": "Dynamic Partitioning (HBase)",
          "rows": [
            [
              "Mechanism",
              "Create 1000+ partitions upfront",
              "Split/merge partitions by size"
            ],
            [
              "Best for",
              "Hash-partitioned workloads",
              "Key-range workloads (with pre-splitting)"
            ]
          ]
        },
        "interactiveQuestion": "Why is having a human in the loop for rebalancing often safer than fully automatic rebalancing?",
        "interactiveAnswer": "A temporary slow node can trigger automatic rebalancing, moving massive data over the network and tipping an overloaded cluster into total outage."
      }
    ]
  },
  {
    "id": "ddia-ch7",
    "number": 7,
    "part": "Part II \u00b7 Distributed Data",
    "title": "Transactions",
    "tagline": "ACID reality, weak isolation anomalies, MVCC, 2PL, and Serializable Snapshot Isolation.",
    "concepts": [
      {
        "id": "ddia-7-isolation",
        "title": "Weak Isolation Levels & Anomalies (Read Committed to Snapshot)",
        "easySummary": "ACID is often marketing\u2014most DBs default to weak isolation. Read Committed stops dirty reads/writes. Snapshot Isolation (MVCC) gives each transaction a consistent point-in-time view, preventing non-repeatable reads, but still allows Write Skew and Phantoms when two transactions read overlapping conditions and write to different rows.",
        "mentalModel": "Write skew example: 2 on-call doctors both check 'is at least 1 other doctor on call?' -> both see 2 -> both go off-call -> 0 doctors left!",
        "diagram": "Read Committed \u2500\u25ba Stops Dirty Reads/Writes\nSnapshot (MVCC) \u2500\u25ba Stops Read Skew (still allows Write Skew!)\nSerializable    \u2500\u25ba Stops ALL race conditions",
        "mindMapNodes": [
          "Dirty Read / Write",
          "Read Skew & MVCC",
          "Lost Updates (CAS / FOR UPDATE)",
          "Write Skew & Phantoms",
          "Materializing Conflicts"
        ],
        "pitfalls": [
          "Assuming 'Repeatable Read' means the same thing in every DB (Postgres/MySQL implement it via Snapshot Isolation).",
          "Relying on Snapshot Isolation for uniqueness/inventory invariants across multiple rows."
        ],
        "comparison": {
          "leftLabel": "Snapshot Isolation (MVCC)",
          "rightLabel": "Serializable",
          "rows": [
            [
              "Readers vs Writers",
              "Never block each other",
              "Depends (2PL blocks; SSI aborts on conflict)"
            ],
            [
              "Write Skew / Phantoms",
              "Allowed!",
              "Prevented"
            ]
          ]
        },
        "interactiveQuestion": "How do you prevent Lost Updates without full Serializability?",
        "interactiveAnswer": "Use atomic updates (`SET x = x + 1`), explicit row locks (`SELECT ... FOR UPDATE`), or Compare-And-Set (`WHERE version = old_version`)."
      },
      {
        "id": "ddia-7-serializability",
        "title": "True Serializability: Actual Serial, 2PL & SSI",
        "easySummary": "Three ways to achieve true serializability: (1) Actual Serial Execution on 1 thread (Redis, VoltDB\u2014fast if data fits in RAM and stored procedures avoid network round-trips), (2) Two-Phase Locking (2PL\u2014pessimistic, writers block readers, deadlocks, unstable p99), and (3) Serializable Snapshot Isolation (SSI\u2014optimistic, detects stale reads at commit).",
        "mentalModel": "SSI gives you the non-blocking read performance of MVCC with full serializability, as long as contention is low to moderate.",
        "diagram": "1. Serial Execution: 1 thread, RAM-only, stored procs\n2. 2PL:              Pessimistic locks (shared/exclusive + predicate/index-range)\n3. SSI:              Optimistic MVCC + conflict detection at commit",
        "mindMapNodes": [
          "Actual Serial Execution",
          "Two-Phase Locking (2PL)",
          "Index-Range Locks",
          "SSI (Optimistic)",
          "Deadlocks"
        ],
        "pitfalls": [
          "Confusing 2PL (Two-Phase Locking for isolation) with 2PC (Two-Phase Commit for distributed atomic commit)."
        ],
        "comparison": {
          "leftLabel": "2PL (Pessimistic)",
          "rightLabel": "SSI (Optimistic)",
          "rows": [
            [
              "Blocking",
              "Readers & writers block each other",
              "Non-blocking; aborts on conflict"
            ],
            [
              "Tail latency",
              "Unpredictable under contention",
              "Much smoother unless abort rate spikes"
            ]
          ]
        },
        "interactiveQuestion": "What makes Actual Serial Execution viable in Redis or VoltDB?",
        "interactiveAnswer": "Keeping the active dataset in RAM and executing fast stored procedures/Lua scripts with zero network round-trips inside a transaction."
      }
    ]
  },
  {
    "id": "ddia-ch8",
    "number": 8,
    "part": "Part II \u00b7 Distributed Data",
    "title": "The Trouble with Distributed Systems",
    "tagline": "Partial failures, unreliable networks, clock skew, GC pauses & fencing tokens.",
    "concepts": [
      {
        "id": "ddia-8-faults",
        "title": "Unreliable Networks, Clocks & Process Pauses",
        "easySummary": "In distributed systems, partial failures are nondeterministic. Packets can be delayed indefinitely, time-of-day clocks jump backward via NTP (use monotonic clocks for measuring durations!), and JVM GC pauses can freeze a node for seconds\u2014making it believe it still holds a lease after it expired.",
        "mentalModel": "Truth in a distributed system is defined by a quorum majority, never by a single node's self-assessment.",
        "diagram": "Node 1 (holds lease) \u2500\u25ba [GC Pause 15s] \u2500\u25ba Lease expires!\nNode 2 gets lease (Token 34) \u2500\u25ba Writes to Storage\nNode 1 wakes up (Token 33) \u2500\u25ba Storage REJECTS stale token!",
        "mindMapNodes": [
          "Partial Failures",
          "Unbounded Network Delays",
          "Monotonic vs Wall Clocks",
          "JVM GC Pauses",
          "Fencing Tokens"
        ],
        "pitfalls": [
          "Measuring elapsed timeouts with System.currentTimeMillis() instead of System.nanoTime() (monotonic).",
          "Using distributed locks without fencing tokens\u2014a paused client can still corrupt storage after waking up."
        ],
        "comparison": {
          "leftLabel": "Time-of-Day Clock",
          "rightLabel": "Monotonic Clock",
          "rows": [
            [
              "Purpose",
              "Calendar timestamps (NTP synced)",
              "Measuring elapsed durations/timeouts"
            ],
            [
              "Can jump backward?",
              "Yes (NTP slew/step)",
              "Never"
            ]
          ]
        },
        "interactiveQuestion": "How do fencing tokens stop a GC-paused leader from corrupting data?",
        "interactiveAnswer": "Every new lock/lease grant increments a monotonic token number; the storage server rejects any write carrying a token lower than the highest token it has already seen."
      }
    ]
  },
  {
    "id": "ddia-ch9",
    "number": 9,
    "part": "Part II \u00b7 Distributed Data",
    "title": "Consistency and Consensus",
    "tagline": "Linearizability, CAP, Lamport clocks, Total Order Broadcast, 2PC & Raft/Paxos.",
    "concepts": [
      {
        "id": "ddia-9-linearizability",
        "title": "Linearizability, Causality & Total Order Broadcast",
        "easySummary": "Linearizability makes a distributed system appear as if there is only one copy of the data and every operation is atomic in real time\u2014vital for leader election and uniqueness constraints, but costly in latency/availability during partitions (CAP). Total Order Broadcast (reliable, ordered delivery) is equivalent to consensus.",
        "mentalModel": "Linearizability = recency guarantee (single object). Serializability = isolation guarantee (multi-object transactions). Strict Serializability = both.",
        "diagram": "Total Order Broadcast \u25c4\u2500\u2500(equivalent)\u2500\u2500\u25ba Consensus (Raft / Paxos / Zab)\n        \u2502\n        \u25bc\n  Leader Election \u00b7 Atomic Commit \u00b7 Linearizable Locks",
        "mindMapNodes": [
          "Linearizability vs Serializability",
          "CAP Theorem",
          "Causal Order & Lamport Clocks",
          "Total Order Broadcast",
          "ZooKeeper / etcd"
        ],
        "pitfalls": [
          "Confusing linearizability with serializability.",
          "Using Lamport timestamps alone for uniqueness constraints\u2014they only order events after the fact, not synchronously."
        ],
        "comparison": {
          "leftLabel": "2PC (Two-Phase Commit)",
          "rightLabel": "Fault-Tolerant Consensus (Raft)",
          "rows": [
            [
              "Coordinator fails",
              "Blocking! Participants stuck in-doubt",
              "Non-blocking (majority elects new leader)"
            ],
            [
              "Use case",
              "Atomic commit across shards",
              "Leader election, replicated state machines"
            ]
          ]
        },
        "interactiveQuestion": "Why is Two-Phase Commit (2PC) considered a blocking protocol?",
        "interactiveAnswer": "If the coordinator crashes after participants vote 'Yes' in Phase 1, participants cannot safely commit or abort until the coordinator recovers."
      }
    ]
  },
  {
    "id": "ddia-ch10",
    "number": 10,
    "part": "Part III \u00b7 Derived Data",
    "title": "Batch Processing",
    "tagline": "Unix philosophy, MapReduce, Reduce-side vs Map-side joins, and Dataflow engines (Spark/Flink).",
    "concepts": [
      {
        "id": "ddia-10-batch",
        "title": "MapReduce, Joins & Modern Dataflow Engines (Spark/Flink)",
        "easySummary": "Batch processing transforms immutable input files into derived outputs (like search indexes or ML features) without mutating inputs\u2014making retries and rollbacks safe. Reduce-side joins (sort-merge) handle arbitrary data but shuffle heavily; Map-side joins (broadcast/partitioned hash) avoid shuffles when one side is small or pre-partitioned. Spark/Flink improve on MapReduce by keeping intermediate state in memory/pipelined DAGs.",
        "mentalModel": "Immutable inputs + deterministic batch jobs = human fault tolerance (just fix the bug and rerun!).",
        "diagram": "MapReduce: Map \u2500\u25ba Disk \u2500\u25ba Shuffle/Sort \u2500\u25ba Disk \u2500\u25ba Reduce \u2500\u25ba HDFS\nSpark DAG: Operator 1 \u2500\u2500(in-memory pipeline)\u2500\u2500\u25ba Operator 2 \u2500\u25ba Output",
        "mindMapNodes": [
          "Unix Philosophy",
          "HDFS & MapReduce",
          "Reduce-Side vs Map-Side Joins",
          "Skew / Hot Keys",
          "Dataflow Engines (Spark)"
        ],
        "pitfalls": [
          "Writing directly to live OLTP databases from batch workers (overloads DB and leaves partial state on failure\u2014build immutable files and swap instead).",
          "Ignoring skew in reduce-side joins where one hot key stalls the entire job."
        ],
        "comparison": {
          "leftLabel": "Reduce-Side Join",
          "rightLabel": "Map-Side (Broadcast) Join",
          "rows": [
            [
              "Assumptions",
              "None about input layout",
              "Small table fits in RAM (or co-partitioned)"
            ],
            [
              "Network shuffle",
              "Heavy (shuffles both sides)",
              "Zero shuffle of large table"
            ]
          ]
        },
        "interactiveQuestion": "Why does Spark outperform Hadoop MapReduce on multi-stage pipelines?",
        "interactiveAnswer": "Spark avoids materializing every intermediate stage to HDFS and only sorts when an operator actually requires sorted input."
      }
    ]
  },
  {
    "id": "ddia-ch11",
    "number": 11,
    "part": "Part III \u00b7 Derived Data",
    "title": "Stream Processing",
    "tagline": "Partitioned logs (Kafka), CDC, Event Sourcing, Windowing, Stream Joins & Fault Tolerance.",
    "concepts": [
      {
        "id": "ddia-11-streams",
        "title": "Partitioned Logs, CDC, Event Sourcing & Stream Joins",
        "easySummary": "Log-based brokers (Kafka) keep messages durably on disk so consumers can replay history independently. Change Data Capture (CDC) turns DB writes into a stream to keep caches, search indexes, and warehouses in sync without fragile dual-writes. Stream processing handles event-time vs processing-time, tumbling/hopping/sliding/session windows, and fault tolerance via checkpointing + idempotent sinks.",
        "mentalModel": "A database is just a cached view of the latest state of a changelog stream; a stream is a database in motion.",
        "diagram": "Primary DB \u2500(CDC / Outbox)\u2500\u25ba Kafka Log \u2500\u252c\u2500\u25ba Search Index\n                                        \u251c\u2500\u25ba Cache Invalidator\n                                        \u2514\u2500\u25ba Lakehouse (Iceberg)",
        "mindMapNodes": [
          "Log-Based Brokers (Kafka)",
          "CDC vs Dual Writes",
          "Event Sourcing & CQRS",
          "Event Time & Watermarks",
          "Stream-Table Joins & Checkpoints"
        ],
        "pitfalls": [
          "Dual-writing from app code to both DB and Search/Cache causes race conditions and partial failures.",
          "Using processing time instead of event time corrupts windowed aggregations during lag/backfills."
        ],
        "comparison": {
          "leftLabel": "Traditional MQ (RabbitMQ)",
          "rightLabel": "Log-Based Broker (Kafka)",
          "rows": [
            [
              "Message retention",
              "Deleted after ack",
              "Durable append-only log (replayable)"
            ],
            [
              "Ordering",
              "Lost with multiple consumers",
              "Strictly ordered per partition"
            ]
          ]
        },
        "interactiveQuestion": "How do stream processors achieve 'effectively-once' output without slow distributed 2PC?",
        "interactiveAnswer": "By combining periodic state checkpoints (e.g., Chandy-Lamport / Flink barriers) with idempotent writes or deterministic upserts at the sink."
      }
    ]
  }
];


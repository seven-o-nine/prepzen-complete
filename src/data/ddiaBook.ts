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
        "easySummary": "Reliability means the system keeps working correctly even when things go wrong. A fault is one component misbehaving; a failure is the whole system stopping. Systems must handle hardware faults, software errors (cascading failures, leap seconds), and human errors (misconfigurations).",
        "mentalModel": "Design for faults, not perfection. Chaos engineering (like Netflix Chaos Monkey) exercises recovery paths before real outages happen.",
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
        "interactiveAnswer": "About once a day (10,000 / (25 * 365) \u2248 1.1 disks/day)."
      },
      {
        "id": "ddia-1-scalability",
        "title": "Scalability, Load Parameters & Tail Latency",
        "easySummary": "Scalability is how a system copes when specific load parameters (fan-out, read/write ratio, payload size) grow. Averages hide pain; use percentiles (p50, p95, p99, p99.9). Fan-out amplifies tail latency because a single slow backend call slows the entire user request.",
        "mentalModel": "Twitter home timeline: 4.6k writes/s vs 300k reads/s. Fan-out-on-write works for normal users, while celebrities need hybrid fan-out-on-read.",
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
          "Averaging percentiles across machines\u2014merge histograms (HdrHistogram, t-digest) instead."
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
              "High (millions of writes for celebrities)",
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
        "interactiveAnswer": "The slowest 0.1% of requests often belong to high-value customers with large histories/carts."
      },
      {
        "id": "ddia-1-maintainability",
        "title": "Maintainability: Operability, Simplicity & Evolvability",
        "easySummary": "Ongoing maintenance dominates software cost. Prioritize Operability (monitoring, automation, predictable defaults), Simplicity (removing accidental complexity via abstractions), and Evolvability (adapting to future requirements).",
        "mentalModel": "Accidental complexity comes from implementation, not the domain. Good abstractions hide it cleanly.",
        "diagram": "Maintainability\n  \u251c\u2500\u2500 Operability (Telemetry, Automation, Docs)\n  \u251c\u2500\u2500 Simplicity (Remove Accidental Complexity)\n  \u2514\u2500\u2500 Evolvability (Easy to adapt to new requirements)",
        "mindMapNodes": [
          "Operability",
          "Accidental Complexity",
          "Abstractions",
          "Evolvability"
        ],
        "pitfalls": [
          "Building premature web-scale complexity before validating real load parameters.",
          "Confusing UI simplicity with architectural simplicity."
        ],
        "comparison": {
          "leftLabel": "Essential Complexity",
          "rightLabel": "Accidental Complexity",
          "rows": [
            [
              "Source",
              "Inherent in the business problem",
              "Created by implementation choices"
            ],
            [
              "Can be removed?",
              "No, only managed",
              "Yes, via clean abstractions"
            ]
          ]
        },
        "interactiveQuestion": "What is the primary tool for removing accidental complexity?",
        "interactiveAnswer": "Clean abstractions (like SQL hiding storage layouts, recovery, and concurrency)."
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
        "easySummary": "Document databases store self-contained trees together with strong locality and schema-on-read flexibility. Relational databases excel at many-to-one and many-to-many relationships, joins, and normalization.",
        "mentalModel": "A resume fits a JSON document until endorsements and company entities introduce many-to-many links.",
        "diagram": "1-to-Many Tree \u2500\u2500\u25ba Document Model (1 read, high locality)\nMany-to-Many   \u2500\u2500\u25ba Relational / Graph Model (Joins)",
        "mindMapNodes": [
          "Impedance Mismatch",
          "Schema-on-Read vs Write",
          "Storage Locality",
          "Normalization (IDs)",
          "Shredding"
        ],
        "pitfalls": [
          "Assuming schemaless means no schema\u2014application code still enforces an implicit schema.",
          "Rewriting large documents on small updates."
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
              "Schema-on-write",
              "Schema-on-read"
            ],
            [
              "Locality",
              "Split across tables",
              "Whole document contiguous"
            ]
          ]
        },
        "interactiveQuestion": "When does document locality hurt performance?",
        "interactiveAnswer": "When large documents are loaded or rewritten just to read or update a small field."
      },
      {
        "id": "ddia-2-query-graph",
        "title": "Declarative Queries & Graph Models",
        "easySummary": "Declarative languages (SQL, Cypher, SPARQL, Datalog) specify desired results rather than execution steps, enabling optimizer rewrites and parallelism. Graph models handle variable-length traversals naturally.",
        "mentalModel": "Declarative queries let the optimizer pick indexes and parallelize across cores.",
        "diagram": "Imperative (Loops/Cursors) \u2500\u2500\u25ba Rigid, hard to parallelize\nDeclarative (SQL/Cypher)   \u2500\u2500\u25ba Optimizer picks plans",
        "mindMapNodes": [
          "Declarative vs Imperative",
          "Property Graphs",
          "Triple-Stores (RDF/SPARQL)",
          "Datalog Rules",
          "MapReduce"
        ],
        "pitfalls": [
          "Hardcoding imperative joins in application code.",
          "Using SQL recursive CTEs for deep, arbitrary graph traversals."
        ],
        "comparison": {
          "leftLabel": "Property Graph (Cypher)",
          "rightLabel": "Triple-Store (SPARQL / Datalog)",
          "rows": [
            [
              "Structure",
              "Vertices + Edges + properties",
              "(Subject, Predicate, Object) triples"
            ],
            [
              "Best for",
              "App traversals",
              "Knowledge graphs & rules"
            ]
          ]
        },
        "interactiveQuestion": "Why do declarative languages suit parallel execution?",
        "interactiveAnswer": "They omit rigid step-by-step ordering, giving the engine freedom to reorder and parallelize."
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
        "easySummary": "Log-structured engines (LSM-Trees) append to a WAL + memtable, flush SSTables, and compact in the background. B-Trees split disk into fixed pages and update in-place with a WAL.",
        "mentalModel": "LSM-Trees favor sequential writes (watch compaction spikes); B-Trees keep each key in one place (predictable reads, range locks).",
        "diagram": "LSM:    WAL + MemTable \u2500\u25ba SSTables \u2500\u25ba Compaction\nB-Tree: WAL \u2500\u25ba Fixed Page Lookup \u2500\u25ba In-Place Update / Split",
        "mindMapNodes": [
          "Hash Index",
          "MemTable & SSTable",
          "Bloom Filters",
          "B-Tree Splits",
          "Write Amplification"
        ],
        "pitfalls": [
          "Hash indexes need keys in RAM and lack efficient range queries.",
          "LSM compaction can raise tail latency during heavy writes."
        ],
        "comparison": {
          "leftLabel": "LSM-Tree",
          "rightLabel": "B-Tree",
          "rows": [
            [
              "Writes",
              "Sequential append + merge",
              "Random in-place page writes"
            ],
            [
              "Reads",
              "May check multiple segments",
              "Consistent O(log n) hops"
            ],
            [
              "Locking",
              "Multi-version segments",
              "Single key location"
            ]
          ]
        },
        "interactiveQuestion": "How do Bloom filters speed up LSM-Tree point lookups?",
        "interactiveAnswer": "They rule out SSTables that definitely do not contain a key before touching disk."
      },
      {
        "id": "ddia-3-olap-columnar",
        "title": "OLTP vs OLAP, Star Schemas & Column-Oriented Storage",
        "easySummary": "OLTP serves small key-based reads/writes; OLAP scans millions of rows across a few columns. Columnar storage compresses repetitive column values with bitmaps and run-length encoding.",
        "mentalModel": "Wide fact tables queried by 3 columns waste bandwidth on row-oriented layouts.",
        "diagram": "Row Store:    [r1c1, r1c2, r1c3] [r2c1, r2c2, r2c3]\nColumn Store: [r1c1, r2c1] [r1c2, r2c2] [r1c3, r2c3]",
        "mindMapNodes": [
          "OLTP vs OLAP",
          "Star & Snowflake Schemas",
          "Bitmap & RLE Compression",
          "Vectorized Execution",
          "Materialized Views"
        ],
        "pitfalls": [
          "Running heavy analytics directly on OLTP primaries.",
          "Misaligning row order across column files."
        ],
        "comparison": {
          "leftLabel": "OLTP (Row)",
          "rightLabel": "OLAP (Column)",
          "rows": [
            [
              "Bottleneck",
              "Disk seeks / IOPS",
              "Disk & memory bandwidth"
            ],
            [
              "Queries",
              "Point/small range lookups",
              "Aggregations over many rows"
            ],
            [
              "Writes",
              "Random updates",
              "Bulk/batched appends"
            ]
          ]
        },
        "interactiveQuestion": "Why does sorting on the primary column help RLE compression?",
        "interactiveAnswer": "It creates long contiguous runs of identical values."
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
        "easySummary": "Rolling upgrades require backward and forward compatibility. Thrift/Protobuf rely on tag numbers; Avro matches writer and reader schemas by field name.",
        "mentalModel": "Data outlives code; never reuse deleted tag numbers or add required fields without defaults.",
        "diagram": "Protobuf/Thrift: Tag # (keep unique)\nAvro:            Writer Schema + Reader Schema (by name)",
        "mindMapNodes": [
          "Backward/Forward Compat",
          "JSON Number Limits",
          "Field Tags",
          "Avro Schema Resolution",
          "Rolling Upgrades"
        ],
        "pitfalls": [
          "Adding a required field breaks compatibility with older writers.",
          "Re-encoding records in old code can drop unknown fields."
        ],
        "comparison": {
          "leftLabel": "Protobuf / Thrift",
          "rightLabel": "Avro",
          "rows": [
            [
              "Identity",
              "Numeric field tags",
              "Field names in schema"
            ],
            [
              "Dynamic schemas",
              "Manual tag care",
              "Natural for DB exports"
            ]
          ]
        },
        "interactiveQuestion": "Why do JSON APIs sometimes send 64-bit IDs as strings?",
        "interactiveAnswer": "IEEE 754 doubles lose integer precision above 2^53."
      },
      {
        "id": "ddia-4-dataflow",
        "title": "Modes of Data Flow: DBs, REST/RPC & Message Brokers",
        "easySummary": "Data flows through databases, RPC/REST services, and async brokers. Network timeouts are ambiguous, so retries need idempotency.",
        "mentalModel": "Message brokers decouple producers from consumers and absorb traffic spikes.",
        "diagram": "RPC/REST: Client \u2500(sync)\u2500\u25ba Server\nBroker:   Producer \u2500\u25ba Topic \u2500\u25ba Consumers",
        "mindMapNodes": [
          "Data Outlives Code",
          "REST vs RPC",
          "Ambiguous Timeouts",
          "Message Brokers",
          "Actors"
        ],
        "pitfalls": [
          "Assuming RPC has local-call reliability.",
          "Retrying non-idempotent mutations without dedup keys."
        ],
        "comparison": {
          "leftLabel": "REST",
          "rightLabel": "RPC (gRPC)",
          "rows": [
            [
              "Best for",
              "Public / cross-org APIs",
              "Internal low-latency calls"
            ],
            [
              "Format",
              "JSON",
              "Binary"
            ]
          ]
        },
        "interactiveQuestion": "Why is idempotency required on RPC retries?",
        "interactiveAnswer": "A timeout can mean the server already committed the write and only the response was lost."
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
        "easySummary": "Leader-based replication routes writes to one leader and streams logs to followers. Async lag causes read-your-writes, monotonic read, and consistent prefix anomalies.",
        "mentalModel": "Semi-synchronous replication balances durability with availability.",
        "diagram": "Leader \u2500(sync)\u2500\u25ba Follower 1\n       \u2514(async)\u2500\u25ba Follower 2",
        "mindMapNodes": [
          "Sync vs Async",
          "WAL/Binlog",
          "Split Brain",
          "Read-Your-Writes",
          "Monotonic Reads"
        ],
        "pitfalls": [
          "Promoting a stale follower can lose writes or reuse IDs.",
          "Overly aggressive failover timeouts cause flapping."
        ],
        "comparison": {
          "leftLabel": "Single-Leader",
          "rightLabel": "Multi-Leader",
          "rows": [
            [
              "Conflicts",
              "None",
              "Must resolve (LWW, CRDTs)"
            ],
            [
              "Writes",
              "Single DC",
              "Multi-DC low latency"
            ]
          ]
        },
        "interactiveQuestion": "How do you enforce read-your-own-writes on async replicas?",
        "interactiveAnswer": "Route recent reads for that user to the leader or track write positions."
      },
      {
        "id": "ddia-5-leaderless",
        "title": "Leaderless Replication, Quorums & Version Vectors",
        "easySummary": "Leaderless stores replicate across N nodes with W write and R read quorums, using read repair and Merkle anti-entropy.",
        "mentalModel": "Sloppy quorums improve availability during partitions at the cost of strict freshness.",
        "diagram": "Write (W) + Read (R) > N \u2500\u25ba Quorum overlap",
        "mindMapNodes": [
          "Quorums",
          "Read Repair",
          "Merkle Trees",
          "Hinted Handoff",
          "Version Vectors"
        ],
        "pitfalls": [
          "Assuming W + R > N guarantees linearizability under all failures.",
          "Relying on LWW wall clocks for concurrent writes."
        ],
        "comparison": {
          "leftLabel": "Strict Quorum",
          "rightLabel": "Sloppy Quorum",
          "rows": [
            [
              "Partition writes",
              "Fail if < W home nodes",
              "Accept on hinted nodes"
            ],
            [
              "Freshness",
              "Stronger overlap",
              "Weaker guarantees"
            ]
          ]
        },
        "interactiveQuestion": "Why can LWW lose concurrent updates?",
        "interactiveAnswer": "Clock skew or tie-breaking can discard a newer logical write."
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
        "easySummary": "Range partitioning supports ordered scans but risks hot spots; hash partitioning balances load but loses range locality unless using compound keys.",
        "mentalModel": "Salt hot keys and separate celebrity/VIP tenants.",
        "diagram": "Range: [A-M] [N-Z]\nHash:  hash(key) -> partition",
        "mindMapNodes": [
          "Range Sharding",
          "Hash Sharding",
          "Hot-Key Salting",
          "Local vs Global Indexes"
        ],
        "pitfalls": [
          "Using hash(key) % N directly during resharding.",
          "Scatter/gather across all shards for local secondary indexes."
        ],
        "comparison": {
          "leftLabel": "Document-Partitioned Index",
          "rightLabel": "Term-Partitioned Index",
          "rows": [
            [
              "Writes",
              "Local to 1 partition",
              "Cross-partition updates"
            ],
            [
              "Reads",
              "Scatter/gather",
              "Targeted lookup"
            ]
          ]
        },
        "interactiveQuestion": "How do you mitigate a hot partition key?",
        "interactiveAnswer": "Salt the key across N sub-keys on write and fan out/merge on read."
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
        "title": "Isolation Levels, Write Skew & Serializability",
        "easySummary": "Snapshot isolation (MVCC) prevents dirty and non-repeatable reads, but still allows write skew. Serializability (2PL, SSI, serial execution) prevents all race anomalies.",
        "mentalModel": "2PL blocks pessimistically; SSI detects conflicts optimistically at commit.",
        "diagram": "Read Committed \u2500\u25ba Snapshot (MVCC) \u2500\u25ba Serializable",
        "mindMapNodes": [
          "Dirty Reads",
          "Lost Updates",
          "Write Skew",
          "2PL",
          "SSI"
        ],
        "pitfalls": [
          "Confusing 2PL (locking) with 2PC (atomic commit).",
          "Assuming Repeatable Read prevents write skew."
        ],
        "comparison": {
          "leftLabel": "2PL",
          "rightLabel": "SSI",
          "rows": [
            [
              "Blocking",
              "Readers/writers block",
              "Non-blocking reads; aborts on conflict"
            ],
            [
              "Tail latency",
              "Contention spikes",
              "Smoother at low/medium contention"
            ]
          ]
        },
        "interactiveQuestion": "How do you stop lost updates on a counter?",
        "interactiveAnswer": "Atomic increments, SELECT FOR UPDATE, or CAS version checks."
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
        "title": "Networks, Clocks, Pauses & Fencing Tokens",
        "easySummary": "Distributed systems face unbounded delays, NTP clock jumps, and GC pauses. Use monotonic clocks for durations and fencing tokens for storage writes.",
        "mentalModel": "Majority quorums define truth, not a single paused node.",
        "diagram": "Lease (Token 33) \u2500\u25ba GC Pause \u2500\u25ba Token 34 wins \u2500\u25ba Stale Token 33 rejected",
        "mindMapNodes": [
          "Partial Failures",
          "Monotonic Clocks",
          "GC Pauses",
          "Fencing Tokens"
        ],
        "pitfalls": [
          "Using wall-clock time to measure timeouts.",
          "Relying on lock leases without storage-side fencing."
        ],
        "comparison": {
          "leftLabel": "Wall Clock",
          "rightLabel": "Monotonic Clock",
          "rows": [
            [
              "Use",
              "Timestamps",
              "Elapsed intervals"
            ],
            [
              "Jumps",
              "Can jump backward",
              "Never jumps backward"
            ]
          ]
        },
        "interactiveQuestion": "What do fencing tokens prevent?",
        "interactiveAnswer": "A paused or partitioned leader from overwriting newer writes after waking up."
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
        "id": "ddia-9-consensus",
        "title": "Linearizability, Total Order Broadcast & Consensus",
        "easySummary": "Linearizability provides real-time single-copy semantics; total order broadcast is equivalent to consensus (Raft, Paxos, Zab).",
        "mentalModel": "2PC can block on coordinator failure; quorum consensus elects a new leader.",
        "diagram": "Total Order Broadcast \u25c4\u2500\u2500\u25ba Consensus (Raft / Paxos / Zab)",
        "mindMapNodes": [
          "Linearizability",
          "CAP",
          "Lamport Clocks",
          "Total Order Broadcast",
          "2PC vs Raft"
        ],
        "pitfalls": [
          "Conflating linearizability with serializability.",
          "Treating 2PC as fault-tolerant non-blocking consensus."
        ],
        "comparison": {
          "leftLabel": "2PC",
          "rightLabel": "Consensus (Raft)",
          "rows": [
            [
              "Coordinator crash",
              "Can block participants",
              "Recovers via majority"
            ],
            [
              "Scope",
              "Cross-shard commit",
              "Replicated log / leader"
            ]
          ]
        },
        "interactiveQuestion": "Why does consensus require a majority quorum?",
        "interactiveAnswer": "Any two majorities overlap by at least one node, preserving agreement."
      }
    ]
  },
  {
    "id": "ddia-ch10",
    "number": 10,
    "part": "Part III \u00b7 Derived Data",
    "title": "Batch Processing",
    "tagline": "Unix philosophy, MapReduce, joins, and dataflow engines.",
    "concepts": [
      {
        "id": "ddia-10-batch",
        "title": "MapReduce, Joins & Dataflow DAGs",
        "easySummary": "Batch pipelines transform immutable inputs into derived outputs. Map-side joins avoid shuffles when one side fits in memory or is co-partitioned.",
        "mentalModel": "Deterministic batch jobs make reprocessing after bugs safe.",
        "diagram": "Map \u2500\u25ba Shuffle/Sort \u2500\u25ba Reduce \u2500\u25ba Immutable Output",
        "mindMapNodes": [
          "Unix Pipes",
          "MapReduce",
          "Broadcast Joins",
          "Skew",
          "Spark DAGs"
        ],
        "pitfalls": [
          "Mutating live OLTP tables directly from batch workers.",
          "Ignoring join skew on hot keys."
        ],
        "comparison": {
          "leftLabel": "Reduce-Side Join",
          "rightLabel": "Map-Side Join",
          "rows": [
            [
              "Shuffle",
              "Both sides",
              "Avoids large-table shuffle"
            ],
            [
              "Precondition",
              "None",
              "Small/co-partitioned side"
            ]
          ]
        },
        "interactiveQuestion": "How do you safely roll out a buggy batch computation?",
        "interactiveAnswer": "Write to a new versioned output path/snapshot and atomically swap pointers after validation."
      }
    ]
  },
  {
    "id": "ddia-ch11",
    "number": 11,
    "part": "Part III \u00b7 Derived Data",
    "title": "Stream Processing",
    "tagline": "Partitioned logs, CDC, event sourcing, windowing & fault tolerance.",
    "concepts": [
      {
        "id": "ddia-11-streams",
        "title": "Event Logs, CDC, Watermarks & Checkpointing",
        "easySummary": "Partitioned logs support replay and fan-out. CDC feeds caches, indexes, and lakes without dual writes; watermarks and checkpoints handle event time and recovery.",
        "mentalModel": "A table is a snapshot of a changelog stream.",
        "diagram": "DB (Outbox/CDC) \u2500\u25ba Kafka \u2500\u25ba Cache / Search / Lakehouse",
        "mindMapNodes": [
          "Partitioned Logs",
          "CDC",
          "Event Sourcing",
          "Watermarks",
          "Checkpoints"
        ],
        "pitfalls": [
          "Dual-writing from application code without an outbox.",
          "Using processing time for late-arriving event windows."
        ],
        "comparison": {
          "leftLabel": "Queue (ACK/Delete)",
          "rightLabel": "Log (Kafka)",
          "rows": [
            [
              "Replay",
              "Limited/none",
              "Durable retention"
            ],
            [
              "Ordering",
              "Per-consumer caveats",
              "Per-partition"
            ]
          ]
        },
        "interactiveQuestion": "How do you prevent duplicate side effects on stream replay?",
        "interactiveAnswer": "Use idempotency keys or deterministic upserts at sinks."
      }
    ]
  }
];


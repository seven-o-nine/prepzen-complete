import type { BookChapter } from './ddiaBook';

export const DB_INTERNALS_CHAPTERS: BookChapter[] = [
  {
    "id": "dbi-ch1",
    "number": 1,
    "part": "Part I \u00b7 Storage Engines",
    "title": "Introduction & DBMS Architecture",
    "tagline": "Transport, Query Processor, Execution Engine, Storage Engine, layouts & index files.",
    "concepts": [
      {
        "id": "dbi-1-arch",
        "title": "DBMS Layers, Layouts & Buffering/Immutability/Ordering",
        "easySummary": "Storage engines balance buffering, immutability, and ordering across row, column, and wide-column layouts.",
        "mentalModel": "IOTs embed rows in the primary index; heap files separate data from indexes.",
        "diagram": "Transport \u2500\u25ba Query Processor \u2500\u25ba Execution \u2500\u25ba Storage Engine",
        "mindMapNodes": [
          "DBMS Layers",
          "Row vs Column",
          "Wide-Column",
          "IOT vs Heap",
          "3 Knobs"
        ],
        "pitfalls": [
          "Confusing wide-column stores with columnar analytics stores.",
          "Overlooking primary-key indirection cost on secondary reads."
        ],
        "comparison": {
          "leftLabel": "Direct Offset",
          "rightLabel": "PK Indirection",
          "rows": [
            [
              "Reads",
              "1 hop",
              "2 hops"
            ],
            [
              "Moves",
              "Update secondary ptrs",
              "PK stays stable"
            ]
          ]
        },
        "interactiveQuestion": "Name the three variables shaping storage engines.",
        "interactiveAnswer": "Buffering, immutability, and ordering."
      }
    ]
  },
  {
    "id": "dbi-ch2",
    "number": 2,
    "part": "Part I \u00b7 Storage Engines",
    "title": "B-Tree Basics",
    "tagline": "Disk constraints, SSD/FTL mechanics, high fanout, splits & merges.",
    "concepts": [
      {
        "id": "dbi-2-btrees",
        "title": "High Fanout, SSD Blocks & Node Splits/Merges",
        "easySummary": "B+-Trees pack many keys per page to keep height low (3\u20134 levels), storing values in leaves and propagating splits/merges upward.",
        "mentalModel": "SSDs read/write pages but erase larger blocks via FTL.",
        "diagram": "Root \u2500\u25ba Internal (keys) \u2500\u25ba Leaf (keys + values + siblings)",
        "mindMapNodes": [
          "Fanout",
          "HDD vs SSD/FTL",
          "Separator Keys",
          "Splits",
          "Merges"
        ],
        "pitfalls": [
          "Treating SSD random writes as zero-cost.",
          "Forgetting root splits raise tree height."
        ],
        "comparison": {
          "leftLabel": "BST",
          "rightLabel": "B+-Tree",
          "rows": [
            [
              "Fanout",
              "2",
              "100s\u20131000s"
            ],
            [
              "Seeks",
              "O(log2 N)",
              "Shallow page hops"
            ]
          ]
        },
        "interactiveQuestion": "Why keep internal B+-Tree nodes lean?",
        "interactiveAnswer": "Higher fanout reduces tree height and disk reads."
      }
    ]
  },
  {
    "id": "dbi-ch3",
    "number": 3,
    "part": "Part I \u00b7 Storage Engines",
    "title": "File Formats & Slotted Pages",
    "tagline": "Endianness, slotted pages, freeblocks, versioning & CRCs.",
    "concepts": [
      {
        "id": "dbi-3-slotted",
        "title": "Slotted Pages, Variable Cells & Checksums",
        "easySummary": "Slotted pages store sorted offset pointers on one side and variable-length cells on the other, enabling in-page defragmentation.",
        "mentalModel": "CRCs catch burst errors; cryptographic hashes guard integrity against tampering.",
        "diagram": "[Header | Offsets \u2500\u2500\u25ba | Free Space | \u25c4\u2500\u2500 Cells]",
        "mindMapNodes": [
          "Endianness",
          "Slotted Pages",
          "Freeblocks",
          "Magic Numbers",
          "CRC"
        ],
        "pitfalls": [
          "Using XOR checksums for multi-bit corruption.",
          "Confusing CRC with cryptographic verification."
        ],
        "comparison": {
          "leftLabel": "Fixed Cells",
          "rightLabel": "Slotted Page",
          "rows": [
            [
              "Var-size records",
              "Poor",
              "Native"
            ],
            [
              "Reordering",
              "Move payloads",
              "Move offsets"
            ]
          ]
        },
        "interactiveQuestion": "What benefit does a slot directory give external callers?",
        "interactiveAnswer": "External references stay valid even after internal compaction."
      }
    ]
  },
  {
    "id": "dbi-ch4",
    "number": 4,
    "part": "Part I \u00b7 Storage Engines",
    "title": "Implementing B-Trees",
    "tagline": "High keys, sibling links, overflow pages, breadcrumbs, bulk loading & vacuum.",
    "concepts": [
      {
        "id": "dbi-4-impl",
        "title": "Breadcrumbs, Overflow Pages & Vacuum",
        "easySummary": "Implementations use breadcrumbs (stacks) for split propagation, overflow pages for large values, and vacuum to reclaim dead cells.",
        "mentalModel": "Monotonic appends can use fastpaths to skip full descents.",
        "diagram": "Descent (push Breadcrumbs) \u2500\u25ba Split \u2500\u25ba Pop & promote",
        "mindMapNodes": [
          "High Keys",
          "Sibling Links",
          "Overflow Pages",
          "Breadcrumbs",
          "Vacuum"
        ],
        "pitfalls": [
          "Inline BLOBs shrinking fanout.",
          "Ignoring page bloat from uncollected deletes."
        ],
        "comparison": {
          "leftLabel": "Parent Pointers",
          "rightLabel": "Breadcrumbs Stack",
          "rows": [
            [
              "On-disk updates",
              "Extra pointer writes",
              "None"
            ],
            [
              "Memory",
              "Cached pages",
              "Per-traversal stack"
            ]
          ]
        },
        "interactiveQuestion": "Why bulk-load sorted data bottom-up?",
        "interactiveAnswer": "It maximizes page occupancy and avoids mid-tree splits."
      }
    ]
  },
  {
    "id": "dbi-ch5",
    "number": 5,
    "part": "Part I \u00b7 Storage Engines",
    "title": "Transaction Processing & Recovery",
    "tagline": "Buffer pool, eviction, WAL, Steal/Force, ARIES, latches & Blink-Trees.",
    "concepts": [
      {
        "id": "dbi-5-aries",
        "title": "Eviction Policies, WAL & ARIES Recovery",
        "easySummary": "Buffer pools use LRU/2Q/CLOCK/TinyLFU. ARIES (Steal/No-Force) recovers via Analysis, Redo, and Undo with WAL LSNs.",
        "mentalModel": "Locks isolate transactions; latches protect physical page structure.",
        "diagram": "Crash \u2500\u25ba Analysis \u2500\u25ba Redo \u2500\u25ba Undo (CLRs)",
        "mindMapNodes": [
          "LRU / CLOCK / TinyLFU",
          "WAL & Checkpoints",
          "Steal/No-Force",
          "ARIES",
          "Blink-Trees"
        ],
        "pitfalls": [
          "Missing fsync error reporting across file descriptors.",
          "Evicting hot index roots during large scans."
        ],
        "comparison": {
          "leftLabel": "Locks",
          "rightLabel": "Latches",
          "rows": [
            [
              "Scope",
              "Logical keys/tx",
              "Physical pages/ops"
            ],
            [
              "Deadlocks",
              "Detected/aborted",
              "Ordered/crabbed"
            ]
          ]
        },
        "interactiveQuestion": "What does No-Force mean for commits?",
        "interactiveAnswer": "Dirty pages do not all need to be flushed to data files before commit."
      }
    ]
  },
  {
    "id": "dbi-ch6",
    "number": 6,
    "part": "Part I \u00b7 Storage Engines",
    "title": "B-Tree Variants",
    "tagline": "Copy-on-Write (LMDB), WiredTiger, LA-Trees, FD-Trees & Bw-Trees.",
    "concepts": [
      {
        "id": "dbi-6-variants",
        "title": "CoW, Lazy Buffering & Lock-Free Bw-Trees",
        "easySummary": "Variants trade in-place mutation for CoW snapshots (LMDB), skiplist buffers (WiredTiger), or CAS delta chains (Bw-Trees).",
        "mentalModel": "Epoch-based reclamation frees old nodes only after active readers finish.",
        "diagram": "Mapping Table \u2500(CAS)\u2500\u25ba [\u0394] \u2500\u25ba [Base Page]",
        "mindMapNodes": [
          "CoW / LMDB",
          "WiredTiger",
          "FD-Trees",
          "Bw-Trees",
          "Cache-Oblivious"
        ],
        "pitfalls": [
          "Unbounded delta chains slowing reads.",
          "Space overhead from retained snapshots."
        ],
        "comparison": {
          "leftLabel": "LMDB (CoW)",
          "rightLabel": "Bw-Tree",
          "rows": [
            [
              "Updates",
              "Copy path + root flip",
              "Append delta + CAS"
            ],
            [
              "WAL",
              "Not required",
              "Paired with log/consolidation"
            ]
          ]
        },
        "interactiveQuestion": "How does Bw-Tree handle concurrent splits without latches?",
        "interactiveAnswer": "Via multi-step cooperative SMOs and atomic CAS pointer swaps."
      }
    ]
  },
  {
    "id": "dbi-ch7",
    "number": 7,
    "part": "Part I \u00b7 Storage Engines",
    "title": "Log-Structured Storage (LSM-Trees)",
    "tagline": "Memtables, tombstones, merge-iteration, compaction & RUM conjecture.",
    "concepts": [
      {
        "id": "dbi-7-lsm",
        "title": "Compaction Strategies & Read/Write/Space Amplification",
        "easySummary": "LSM-Trees reconcile SSTables with min-heap merge iterators. Leveled vs size-tiered compaction trades write, read, and space amplification.",
        "mentalModel": "RUM Conjecture: Read, Update, and Memory/Space pull against each other.",
        "diagram": "MemTable \u2500\u25ba L0 \u2500\u25ba Compaction \u2500\u25ba L1..Ln",
        "mindMapNodes": [
          "Tombstones",
          "Merge-Sort",
          "Leveled",
          "Size-Tiered",
          "TWCS",
          "RUM"
        ],
        "pitfalls": [
          "Premature tombstone removal resurrecting data.",
          "Starvation or low disk headroom during compaction."
        ],
        "comparison": {
          "leftLabel": "Leveled",
          "rightLabel": "Size-Tiered",
          "rows": [
            [
              "Space/Read amp",
              "Lower",
              "Higher"
            ],
            [
              "Write amp",
              "Higher",
              "Lower"
            ]
          ]
        },
        "interactiveQuestion": "Why does TWCS fit time-series TTL data?",
        "interactiveAnswer": "Expired time buckets can be dropped as whole files."
      }
    ]
  },
  {
    "id": "dbi-ch8-11",
    "number": 8,
    "part": "Part II \u00b7 Distributed Systems",
    "title": "Failure Detection, Leader Election & Consistency (Ch 8\u201311)",
    "tagline": "FLP limits, Phi Accrual, SWIM, election protocols & consistency models.",
    "concepts": [
      {
        "id": "dbi-8-detectors",
        "title": "Failure Detectors & Leader Election",
        "easySummary": "Phi Accrual and SWIM reduce false-positive failovers compared to rigid timeouts; elections enforce unique leadership.",
        "mentalModel": "Combine indirect probes with quorum fencing.",
        "diagram": "Ping Fail \u2500\u25ba Indirect Probe \u2500\u25ba Suspicion Score",
        "mindMapNodes": [
          "FLP",
          "Phi Accrual",
          "SWIM",
          "Bully/Ring",
          "Quorums"
        ],
        "pitfalls": [
          "Aggressive timeouts triggering cascading failovers."
        ],
        "comparison": {
          "leftLabel": "Static Timeout",
          "rightLabel": "Phi Accrual",
          "rows": [
            [
              "Signal",
              "Boolean",
              "Continuous"
            ],
            [
              "Jitter tolerance",
              "Poor",
              "Adaptive"
            ]
          ]
        },
        "interactiveQuestion": "Why use indirect pings?",
        "interactiveAnswer": "To separate peer-to-peer packet loss from full node crashes."
      }
    ]
  },
  {
    "id": "dbi-ch12-14",
    "number": 12,
    "part": "Part II \u00b7 Distributed Systems",
    "title": "Anti-Entropy, Distributed Tx & Consensus (Ch 12\u201314)",
    "tagline": "Gossip, Merkle trees, 2PC, Percolator, Calvin, Spanner, Paxos, Raft & Zab.",
    "concepts": [
      {
        "id": "dbi-12-consensus",
        "title": "Gossip, Merkle Trees, Distributed Tx & Consensus",
        "easySummary": "Gossip spreads state; Merkle trees diff replicas efficiently; Percolator, Calvin, and Spanner scale transactions; Paxos, Raft, and Zab drive consensus.",
        "mentalModel": "Even-sized consensus clusters do not add fault tolerance over N-1.",
        "diagram": "Merkle Diff \u2500\u25ba Repair\nConsensus (Paxos/Raft/Zab) \u2500\u25ba Replicated Log",
        "mindMapNodes": [
          "Gossip",
          "Merkle Trees",
          "2PC",
          "Percolator/Calvin/Spanner",
          "Raft/Paxos/Zab"
        ],
        "pitfalls": [
          "Deploying 4 nodes instead of 3 or 5 for Raft/Paxos."
        ],
        "comparison": {
          "leftLabel": "Spanner",
          "rightLabel": "Calvin",
          "rows": [
            [
              "Coordination",
              "2PL + Paxos + TrueTime",
              "Deterministic sequencing"
            ],
            [
              "Input needs",
              "General SQL",
              "Upfront read/write sets"
            ]
          ]
        },
        "interactiveQuestion": "How many failures can a 5-node consensus group tolerate?",
        "interactiveAnswer": "2 failures (quorum is 3)."
      }
    ]
  }
];


import type { BookChapter } from './ddiaBook';

export const DB_INTERNALS_CHAPTERS: BookChapter[] = [
  {
    "id": "dbi-ch1",
    "number": 1,
    "part": "Part I \u00b7 Storage Engines",
    "title": "Introduction & DBMS Architecture",
    "tagline": "Transport, Query Processor, Execution Engine, Storage Engine, Row vs Column, and IOT vs Heap.",
    "concepts": [
      {
        "id": "dbi-1-arch",
        "title": "DBMS Layers, Data/Index Files & Buffering/Immutability/Ordering",
        "easySummary": "A DBMS has 4 layers: Transport, Query Processor (parser + optimizer), Execution Engine, and Storage Engine (transaction, lock, buffer, recovery managers + access methods). Every storage structure trades off three core knobs: Buffering, Immutability (append-only vs in-place), and Ordering (sorted for range scans vs unsorted).",
        "mentalModel": "Index-Organized Tables (IOT, like InnoDB) store rows directly inside the primary B-tree; Heap files store rows separately and secondary indexes point either to heap offsets or primary keys.",
        "diagram": "Client \u2500\u25ba Transport \u2500\u25ba Parser/Optimizer \u2500\u25ba Execution Engine \u2500\u25ba Storage Engine\n                                                               (Tx \u00b7 Lock \u00b7 Buffer \u00b7 WAL \u00b7 B-Tree/LSM)",
        "mindMapNodes": [
          "DBMS 4 Layers",
          "Row vs Column vs Wide-Column",
          "IOT vs Heap Files",
          "Clustered vs Nonclustered",
          "Buffering \u00b7 Immutability \u00b7 Ordering"
        ],
        "pitfalls": [
          "Confusing wide-column stores (Bigtable/HBase/Cassandra\u2014grouped column families stored row-wise) with true columnar stores (Parquet/ClickHouse).",
          "Ignoring the extra primary-index lookup hop when secondary indexes reference primary keys (InnoDB)."
        ],
        "comparison": {
          "leftLabel": "Direct Offset Secondary Index",
          "rightLabel": "Primary-Key Indirection (InnoDB)",
          "rows": [
            [
              "Read cost",
              "1 lookup + direct heap jump",
              "2 lookups (secondary -> primary)"
            ],
            [
              "Write/relocation cost",
              "Must update all secondary indexes",
              "Primary key stays stable on page move"
            ]
          ]
        },
        "interactiveQuestion": "What are the three fundamental design variables that differentiate almost all storage structures?",
        "interactiveAnswer": "Buffering (batching in RAM), Immutability (append-only/CoW vs in-place overwrite), and Ordering (key-sorted vs insertion order)."
      }
    ]
  },
  {
    "id": "dbi-ch2",
    "number": 2,
    "part": "Part I \u00b7 Storage Engines",
    "title": "B-Tree Basics",
    "tagline": "Why BSTs fail on disk, HDD vs SSD/FTL, high fanout, splits & merges.",
    "concepts": [
      {
        "id": "dbi-2-btrees",
        "title": "Disk Constraints, High Fanout & B+-Tree Splits/Merges",
        "easySummary": "Binary Search Trees have fanout 2, causing deep trees and one disk seek per comparison. B+-Trees pack hundreds of separator keys into a single 4KB\u201316KB disk page (high fanout = low height of 3\u20134 levels for billions of keys), store values only in leaf nodes, and grow bottom-up via page splits and shrink via merges.",
        "mentalModel": "On SSDs, the smallest writable unit is a page (4-16KB), but the smallest erasable unit is a much larger erase block\u2014handled by the Flash Translation Layer (FTL).",
        "diagram": "Root Page (N keys, N+1 pointers)\n   \u251c\u2500\u2500 Internal Pages (Separator Keys only)\n   \u2514\u2500\u2500 Leaf Pages (Keys + Values + Sibling Links)",
        "mindMapNodes": [
          "BST vs B-Tree Fanout",
          "HDD Sectors vs SSD Erase Blocks",
          "FTL Garbage Collection",
          "Separator Keys",
          "Overflow Splits & Underflow Merges"
        ],
        "pitfalls": [
          "Assuming SSD random writes are free\u2014unaligned random writes trigger FTL garbage collection and write amplification.",
          "Forgetting that B-tree height only changes when the root splits or merges."
        ],
        "comparison": {
          "leftLabel": "Binary Search Tree",
          "rightLabel": "B+-Tree",
          "rows": [
            [
              "Fanout",
              "2 (tall, poor locality)",
              "100s\u20131000s (shallow, 3\u20134 levels)"
            ],
            [
              "Disk seeks for 4B keys",
              "~32 seeks",
              "3\u20134 page reads (top levels cached)"
            ]
          ]
        },
        "interactiveQuestion": "Why do B+-Trees store values only in leaf nodes instead of internal nodes?",
        "interactiveAnswer": "Keeping internal nodes small (keys + pointers only) maximizes fanout, which minimizes tree height and disk reads."
      }
    ]
  },
  {
    "id": "dbi-ch3",
    "number": 3,
    "part": "Part I \u00b7 Storage Engines",
    "title": "File Formats & Slotted Pages",
    "tagline": "Endianness, Pascal strings, bit-packed flags, slotted pages, versioning & CRCs.",
    "concepts": [
      {
        "id": "dbi-3-slotted",
        "title": "Binary Encoding, Slotted Pages & Checksumming",
        "easySummary": "On disk there is no malloc/free. Fixed-size pages use a Slotted Page layout: a header + sorted cell-pointer array growing from the left, and variable-size cells growing from the right. Inserting/deleting only shifts tiny 2-byte pointers, not entire records. Page-level CRCs detect multi-bit disk corruption.",
        "mentalModel": "Slotted pages decouple external cell IDs from physical byte offsets inside the page, allowing in-page defragmentation without breaking external pointers.",
        "diagram": "[ Header | Sorted Offsets \u2500\u2500\u25ba |  Free Space  | \u25c4\u2500\u2500 Variable Cells ]",
        "mindMapNodes": [
          "Big vs Little Endian",
          "Pascal Strings (len+bytes)",
          "Slotted Pages",
          "Freeblocks (First/Best Fit)",
          "CRCs vs Checksums"
        ],
        "pitfalls": [
          "Using simple XOR checksums instead of CRCs\u2014XOR misses multi-bit burst errors.",
          "Confusing CRCs with cryptographic hashes (CRCs detect accidental corruption, not tampering)."
        ],
        "comparison": {
          "leftLabel": "Fixed-Size Triplets",
          "rightLabel": "Slotted Page",
          "rows": [
            [
              "Variable-size records",
              "Not supported",
              "Supported with minimal overhead"
            ],
            [
              "Sorting on insert",
              "Shift entire records",
              "Only shift tiny offset pointers"
            ]
          ]
        },
        "interactiveQuestion": "How does a slotted page keep keys binary-searchable without physically moving cells on every insert?",
        "interactiveAnswer": "Cells are appended in insertion order at the right end, while the small cell-offset pointer array on the left is kept sorted by key."
      }
    ]
  },
  {
    "id": "dbi-ch4",
    "number": 4,
    "part": "Part I \u00b7 Storage Engines",
    "title": "Implementing B-Trees",
    "tagline": "High keys, sibling links, overflow pages, breadcrumbs, rebalancing, bulk loading & vacuum.",
    "concepts": [
      {
        "id": "dbi-4-impl",
        "title": "B-Tree Internals: Breadcrumbs, Overflow Pages & Vacuum",
        "easySummary": "Real B-Trees add magic numbers for alignment checks, sibling links for fast range scans, high keys for concurrent splits, overflow pages for oversized payloads, and an in-memory breadcrumb stack (e.g., Postgres BTStack) to propagate splits/merges upward. Deletes only remove cell offsets, so background Vacuum/defragmentation reclaims dead space.",
        "mentalModel": "Right-only appends (auto-increment IDs) get a fastpath (Postgres fastpath / SQLite quickbalance) that skips full tree traversal.",
        "diagram": "Root \u2500\u25ba Internal \u2500\u25ba Leaf (collect Breadcrumbs stack)\n  If Leaf splits \u2500\u25ba Pop stack \u2500\u25ba Insert promoted key in Parent",
        "mindMapNodes": [
          "Magic Numbers & Headers",
          "Sibling Links & High Keys",
          "Overflow Pages",
          "Breadcrumbs Stack",
          "Right-Only Appends & Bulk Load",
          "Vacuum / Defrag"
        ],
        "pitfalls": [
          "Storing huge BLOBs inline ruins B-tree fanout\u2014spill to overflow pages or object storage.",
          "Skipping vacuum leaves fragmented pages with unreachable dead cells (bloat)."
        ],
        "comparison": {
          "leftLabel": "Parent Pointers on Disk",
          "rightLabel": "In-Memory Breadcrumbs Stack",
          "rows": [
            [
              "Split maintenance",
              "Must update all children's parent ptrs",
              "Zero on-disk pointer maintenance"
            ],
            [
              "Usage",
              "WiredTiger leaf traversal",
              "PostgreSQL BTStack"
            ]
          ]
        },
        "interactiveQuestion": "Why does bulk loading presorted data build a much denser B-Tree than random inserts?",
        "interactiveAnswer": "It builds leaf pages sequentially from the bottom up at ~100% occupancy with zero mid-tree splits or fragmentation."
      }
    ]
  },
  {
    "id": "dbi-ch5",
    "number": 5,
    "part": "Part I \u00b7 Storage Engines",
    "title": "Transaction Processing & Recovery",
    "tagline": "Buffer pool (LRU/CLOCK/TinyLFU), WAL, Steal/Force, ARIES, Locks vs Latches & Blink-Trees.",
    "concepts": [
      {
        "id": "dbi-5-buffer-aries",
        "title": "Page Cache Eviction, WAL, Steal/Force & ARIES Recovery",
        "easySummary": "The page cache buffers dirty pages in RAM using eviction policies like LRU, 2Q, CLOCK-sweep, or TinyLFU (Admission -> Probation -> Protected). ARIES uses a Steal/No-Force policy with WAL LSNs, fuzzy checkpoints, and 3-phase recovery (Analysis -> Redo -> Undo with CLRs).",
        "mentalModel": "Steal = dirty uncommitted pages can be flushed to disk (needs Undo). No-Force = committed pages don't have to flush before commit (needs Redo).",
        "diagram": "Crash Restart \u2500\u25ba 1. Analysis (find dirty pages & active tx)\n              \u2500\u25ba 2. Redo (repeat history from WAL)\n              \u2500\u25ba 3. Undo (roll back uncommitted tx + log CLRs)",
        "mindMapNodes": [
          "O_DIRECT & Page Cache",
          "LRU / CLOCK / TinyLFU",
          "fsync() Error Trap",
          "Steal / No-Force",
          "ARIES (Analysis-Redo-Undo)"
        ],
        "pitfalls": [
          "Linux fsync() clears dirty flags even on I/O error\u2014can cause silent data loss if checkpointer misses the error.",
          "Using naive FIFO/LRU on large sequential table scans evicts hot root/index pages (use ring buffers / 2Q / TinyLFU)."
        ],
        "comparison": {
          "leftLabel": "Locks (Logical)",
          "rightLabel": "Latches (Physical)",
          "rows": [
            [
              "Protects",
              "Keys/rows for transaction duration",
              "In-memory/on-disk B-tree pages during ops"
            ],
            [
              "Deadlocks",
              "Detected via waits-for graph / wait-die",
              "Prevented by code order (latch crabbing / Blink-tree)"
            ]
          ]
        },
        "interactiveQuestion": "How do Blink-Trees avoid holding parent latches during child splits?",
        "interactiveAnswer": "Each node stores a high key and right sibling pointer; if a reader's key exceeds the high key (half-split state), it simply follows the sibling link."
      }
    ]
  },
  {
    "id": "dbi-ch6",
    "number": 6,
    "part": "Part I \u00b7 Storage Engines",
    "title": "B-Tree Variants",
    "tagline": "Copy-on-Write (LMDB), Lazy B-Trees (WiredTiger), LA-Trees, FD-Trees & Bw-Trees.",
    "concepts": [
      {
        "id": "dbi-6-variants",
        "title": "CoW (LMDB), WiredTiger, FD-Trees & Lock-Free Bw-Trees",
        "easySummary": "Modern B-Tree variants attack write amplification, space overhead, and latch contention. Copy-on-Write (LMDB) copies modified paths so readers need zero locks. WiredTiger buffers updates in in-memory skiplists. Bw-Trees prepend immutable delta chains and swap logical page pointers lock-free using CAS + epoch-based reclamation.",
        "mentalModel": "Bw-Trees turn physical B-tree pages into logical IDs mapped to append-only delta chains, eliminating latches and in-place overwrites.",
        "diagram": "CoW (LMDB):   Copy root-to-leaf path \u2500\u25ba Atomic root pointer flip (No WAL!)\nBw-Tree:      Mapping Table \u2500(CAS)\u2500\u25ba [\u03942] \u2500\u25ba [\u03941] \u2500\u25ba [Base Page]",
        "mindMapNodes": [
          "Copy-on-Write (LMDB)",
          "WiredTiger Skiplist Buffers",
          "LA-Tree Cascaded Buffers",
          "FD-Tree & Fractional Cascading",
          "Bw-Tree (CAS + Epochs)",
          "Cache-Oblivious (vEB)"
        ],
        "pitfalls": [
          "Long Bw-Tree delta chains degrade read performance\u2014must consolidate into fresh base pages periodically."
        ],
        "comparison": {
          "leftLabel": "Copy-on-Write (LMDB)",
          "rightLabel": "Bw-Tree",
          "rows": [
            [
              "Concurrency",
              "Lock-free readers, single writer",
              "Latch-free CAS updates on mapping table"
            ],
            [
              "Space/Write amp",
              "Rewrites full root-to-leaf path",
              "Appends tiny delta records, consolidates later"
            ]
          ]
        },
        "interactiveQuestion": "Why doesn't LMDB need a Write-Ahead Log (WAL)?",
        "interactiveAnswer": "Because it never overwrites live pages in-place; the new root pointer is flipped atomically only after all copied pages are written."
      }
    ]
  },
  {
    "id": "dbi-ch7",
    "number": 7,
    "part": "Part I \u00b7 Storage Engines",
    "title": "Log-Structured Storage (LSM-Trees)",
    "tagline": "Memtables, tombstones, merge-iteration, leveled vs size-tiered compaction & RUM conjecture.",
    "concepts": [
      {
        "id": "dbi-7-lsm",
        "title": "LSM Mechanics, Compaction Strategies & Read/Write/Space Amp",
        "easySummary": "LSM-Trees buffer writes in a sorted memtable + WAL, flush immutable SSTables, and reconcile duplicates/tombstones via k-way merge-sort (min-heap). Leveled compaction (RocksDB) keeps non-overlapping ranges per level (lower space/read amp, higher write amp). Size-tiered compaction (Cassandra) merges similar-sized tables (lower write amp, higher space amp). RUM Conjecture: you can optimize at most 2 of Read, Update, and Memory/Space.",
        "mentalModel": "Accountants don't use erasers\u2014deletes are written as tombstones (or range tombstones) and only dropped once compaction reaches the bottommost level / GC grace period.",
        "diagram": "Write \u2500\u25ba WAL + MemTable \u2500\u25ba Flush L0 (overlapping)\n                             \u2502\n                  Leveled / Size-Tiered Compaction\n                             \u25bc\n                     L1 \u2500\u25ba L2 \u2500\u25ba L3 (non-overlapping)",
        "mindMapNodes": [
          "MemTable Switch & Flush",
          "Point & Range Tombstones",
          "k-Way Merge-Sort (Min-Heap)",
          "Leveled vs Size-Tiered vs TWCS",
          "Read / Write / Space Amp",
          "RUM Conjecture"
        ],
        "pitfalls": [
          "Dropping tombstones too early resurrects deleted data from older SSTables or lagging replicas.",
          "Size-tiered compaction can suffer from table starvation and requires 50% free disk headroom."
        ],
        "comparison": {
          "leftLabel": "Leveled Compaction (RocksDB)",
          "rightLabel": "Size-Tiered Compaction (Cassandra)",
          "rows": [
            [
              "Read & Space Amp",
              "Lower (non-overlapping L1+)",
              "Higher (multiple overlapping tables)"
            ],
            [
              "Write Amp",
              "Higher (frequent merges)",
              "Lower (better for heavy ingest)"
            ]
          ]
        },
        "interactiveQuestion": "When is Time-Window Compaction Strategy (TWCS) a game changer?",
        "interactiveAnswer": "For time-series data with fixed TTLs\u2014entire expired SSTable files can be dropped at once without compaction rewrites."
      }
    ]
  },
  {
    "id": "dbi-ch8-11",
    "number": 8,
    "part": "Part II \u00b7 Distributed Systems",
    "title": "Failure Detection, Leader Election & Consistency (Ch 8\u201311)",
    "tagline": "FLP impossibility, Phi Accrual detectors, Bully/Invitation election, Linearizability & Causal models.",
    "concepts": [
      {
        "id": "dbi-8-failure-election",
        "title": "Failure Detectors (Phi Accrual / SWIM) & Leader Election",
        "easySummary": "In asynchronous networks, you cannot tell a crashed node from a slow one (FLP). Instead of binary timeouts, Phi Accrual Failure Detectors (Cassandra/Akka) output a continuous suspicion score based on heartbeat history, and SWIM uses indirect pings to avoid false positives. Leader election (Bully, Ring, Raft) ensures a single coordinator.",
        "mentalModel": "Split-brain happens when two partitions both elect a leader\u2014always require a strict majority quorum (N/2 + 1) to hold leadership.",
        "diagram": "Node A \u2500\u2500(ping fails)\u2500\u2500\u25ba Node B\nNode A \u2500\u2500(indirect ping via Node C)\u2500\u2500\u25ba Node B (SWIM avoids false positives)",
        "mindMapNodes": [
          "FLP Impossibility",
          "Heartbeats & Phi Accrual",
          "SWIM Indirect Probes",
          "Bully Algorithm",
          "Quorum Leader Election"
        ],
        "pitfalls": [
          "Hardcoding fixed timeouts across noisy cloud networks causes flapping leadership."
        ],
        "comparison": {
          "leftLabel": "Fixed Timeout Detector",
          "rightLabel": "Phi Accrual Detector",
          "rows": [
            [
              "Output",
              "Binary (Alive / Dead)",
              "Continuous suspicion level (Phi)"
            ],
            [
              "Adaptation",
              "Manual tuning",
              "Adapts to network latency distribution"
            ]
          ]
        },
        "interactiveQuestion": "Why does SWIM ask random peer nodes to ping a suspected node before marking it dead?",
        "interactiveAnswer": "To distinguish a localized network glitch between two nodes from an actual node crash."
      }
    ]
  },
  {
    "id": "dbi-ch12-14",
    "number": 12,
    "part": "Part II \u00b7 Distributed Systems",
    "title": "Anti-Entropy, Distributed Tx & Consensus (Ch 12\u201314)",
    "tagline": "Gossip, Merkle Trees, 2PC, Percolator, Calvin, Spanner, Paxos, Raft & Zab.",
    "concepts": [
      {
        "id": "dbi-12-anti-entropy",
        "title": "Gossip Dissemination & Merkle Tree Anti-Entropy",
        "easySummary": "Eventually consistent clusters spread membership/state via epidemic Gossip (O(log N) rounds) and repair diverged replicas using Anti-Entropy with Merkle Trees\u2014hash trees where comparing root hashes immediately reveals if two replicas match, and only differing subtrees are synced.",
        "mentalModel": "Merkle trees turn a gigabyte-scale replica diff into a few kilobytes of hash comparisons.",
        "diagram": "Root Hash Match? \u2500\u25ba Yes: In sync!\n                 \u2500\u25ba No:  Walk mismatched child hashes \u2500\u25ba Sync only differing leaves",
        "mindMapNodes": [
          "Push / Pull / Push-Pull Gossip",
          "Merkle Trees",
          "Read Repair",
          "Hinted Handoff"
        ],
        "pitfalls": [
          "Building Merkle trees over massive ranges is CPU/disk intensive; keep tree depth balanced."
        ],
        "comparison": {
          "leftLabel": "Read Repair",
          "rightLabel": "Merkle Anti-Entropy",
          "rows": [
            [
              "Trigger",
              "On-demand during client reads",
              "Background scheduled repair"
            ],
            [
              "Cold data",
              "Never repaired if unread",
              "Repaired even if never read"
            ]
          ]
        },
        "interactiveQuestion": "Why is Push-Pull Gossip faster than Push-only Gossip?",
        "interactiveAnswer": "Push-only slows down at the tail when few nodes remain uninformed; pulling lets uninformed nodes actively fetch missing updates."
      },
      {
        "id": "dbi-13-14-consensus",
        "title": "Distributed Transactions (2PC, Percolator, Calvin) & Consensus (Paxos, Raft, Zab)",
        "easySummary": "Distributed transactions coordinate atomic commits across partitions: 2PC blocks if the coordinator dies; Percolator uses a timestamp oracle + primary lock for distributed snapshot isolation; Calvin orders transactions deterministically before execution to avoid 2PC locks; Spanner uses Paxos + TrueTime. Consensus algorithms (Paxos, Multi-Paxos, Raft, Zab) guarantee safety (agreement + validity) across crashes using quorums.",
        "mentalModel": "Paxos = 2 phases (Prepare/Promise, Propose/Accept). Raft = Strong Leader + Terms + Log Matching. Zab = Atomic Broadcast for ZooKeeper.",
        "diagram": "Paxos: Phase 1 (Prepare/Promise) \u2500\u25ba Phase 2 (Accept/Accepted)\nRaft:  Leader Election (Term) \u2500\u25ba AppendEntries (Quorum) \u2500\u25ba Commit",
        "mindMapNodes": [
          "2PC Blocking",
          "Percolator (Timestamp Oracle)",
          "Calvin (Deterministic)",
          "Spanner (TrueTime)",
          "Paxos & Multi-Paxos",
          "Raft & Zab"
        ],
        "pitfalls": [
          "Running an even number of consensus nodes (e.g., 4) gives the same fault tolerance as 3 (1 failure) while requiring a larger quorum (3 vs 2)."
        ],
        "comparison": {
          "leftLabel": "Spanner (2PC + Paxos + TrueTime)",
          "rightLabel": "Calvin (Deterministic Sequencing)",
          "rows": [
            [
              "Locking",
              "2PL + 2PC across Paxos groups",
              "Global sequencer orders tx before execution"
            ],
            [
              "Trade-off",
              "Needs atomic clocks / commit-wait",
              "Requires read/write sets known upfront"
            ]
          ]
        },
        "interactiveQuestion": "How many node failures can a 5-node Raft/Paxos cluster tolerate?",
        "interactiveAnswer": "2 failures (quorum is 3 out of 5, so 2 nodes can be down while the remaining 3 still form a majority)."
      }
    ]
  }
];


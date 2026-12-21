export interface PaperShelfItem {
  id: string;
  title: string;
  year: number;
  org: string;
  domain: 'Storage & Consensus' | 'Streaming & Logs' | 'Distributed Systems' | 'Data & Query Engines';
  url: string;
  beforeState: string;
  problemSolved: string;
  keyNumbers: string[];
  tradeoffs: string;
  interactivePrompt: string;
}

export const PAPERS_SHELF_SOURCE_URL = 'https://arpitbhayani.me/papershelf/';


export const INTERACTIVE_SYSTEM_GEMINI_PROMPT = `You are a Staff Systems Engineer and interactive UI builder inside Gemini.
Given the topic below, build BOTH:
1. **Interactive Flow Graph & Diagram (Mermaid / SVG)**: Show every component, data path, failure/retry edge, and quorum/consistency boundary.
2. **Interactive System Simulator (Single-file React / HTML Canvas)**: Include controls for Traffic QPS, Read/Write ratio, Cache Hit Rate, Replication Lag, and Node/AZ Failure toggles.
3. **Live Telemetry & Pitfall Readout**: Highlight p50/p99 latency impact, hot-key skew, compaction/lock bottlenecks, and exact recovery steps.
4. **Guided Interview Drill**: Ask me one L5/E5 trade-off question at a time and grade my answer.`;

export const MASTER_PAPER_GEMINI_PROMPT = `You are a Principal Distributed Systems & Data Engineering mentor. Analyze the research paper below and give me a complete, interactive breakdown:

Paper: <PAPER_TITLE> (<YEAR>, <ORG>)
Link: <PAPER_URL>

Respond in these exact sections:
1. **What Was Before (Status Quo)**: Limitations, bottlenecks, and failure modes of prior systems.
2. **Core Problem Solved**: The exact thesis and why prior work fell short.
3. **Architecture & Key Mechanisms**: Data structures, protocols, consistency model, and failure handling.
4. **Numbers & Benchmarks to Memorise**: Latency, throughput, replication factor, segment/block sizes, and scale metrics (with units).
5. **Trade-offs & Failure Modes**: What gets harder, operational gotchas, and when NOT to use this design.
6. **Interactive Deep-Dive Questions (Ask Me One by One)**: Give 5 progressive L5/Staff-level questions (starting from design intuition, moving to back-of-the-envelope math, partition skew, split-brain/recovery, and modern equivalents like Kafka/Iceberg/Spanner). Wait for my answer after each question and grade it.`;

export const PAPERS_SHELF_ITEMS: PaperShelfItem[] = [
  {
    id: 'dynamo',
    title: 'Dynamo: Amazon’s Highly Available Key-value Store',
    year: 2007,
    org: 'Amazon',
    domain: 'Storage & Consensus',
    url: 'https://www.allthingsdistributed.com/files/amazon-dynamo-sosp2007.pdf',
    beforeState: 'Relational databases struggled with high-write availability during network partitions and AZ failures.',
    problemSolved: 'Always-writable key-value store with tunable consistency and decentralized membership.',
    keyNumbers: ['Sloppy quorum (N, R, W)', 'Merkle trees for anti-entropy', 'Vector clocks for causality'],
    tradeoffs: 'Exposes sibling conflicts to clients; weaker read-after-write guarantees without read repair.',
    interactivePrompt: MASTER_PAPER_GEMINI_PROMPT.replace(
      '<PAPER_TITLE> (<YEAR>, <ORG>)',
      'Dynamo: Amazon’s Highly Available Key-value Store (2007, Amazon)'
    ).replace('<PAPER_URL>', 'https://www.allthingsdistributed.com/files/amazon-dynamo-sosp2007.pdf'),
  },
  {
    id: 'bigtable',
    title: 'Bigtable: A Distributed Storage System for Structured Data',
    year: 2006,
    org: 'Google',
    domain: 'Storage & Consensus',
    url: 'https://static.googleusercontent.com/media/research.google.com/en//archive/bigtable-osdi06.pdf',
    beforeState: 'RDBMS could not scale petabytes of sparse semi-structured data; raw GFS lacked row-key indexing.',
    problemSolved: 'Sparse, distributed, persistent multi-dimensional sorted map built on SSTables, WAL, and tablets.',
    keyNumbers: ['(row, column, timestamp) key', 'Bloom filters per SSTable', 'Minor & major compaction'],
    tradeoffs: 'No multi-row ACID transactions originally; compaction impacts tail read/write latency.',
    interactivePrompt: MASTER_PAPER_GEMINI_PROMPT.replace(
      '<PAPER_TITLE> (<YEAR>, <ORG>)',
      'Bigtable: A Distributed Storage System for Structured Data (2006, Google)'
    ).replace('<PAPER_URL>', 'https://static.googleusercontent.com/media/research.google.com/en//archive/bigtable-osdi06.pdf'),
  },
  {
    id: 'kafka',
    title: 'Kafka: a Distributed Messaging System for Log Processing',
    year: 2011,
    org: 'LinkedIn',
    domain: 'Streaming & Logs',
    url: 'https://dl.acm.org/doi/10.1145/3357236',
    beforeState: 'Traditional brokers held messages in memory, deleted on ack, and struggled with replay and fan-out throughput.',
    problemSolved: 'Partitioned, append-only commit log with zero-copy transfers and pull-based consumer offsets.',
    keyNumbers: ['O(1) disk reads via page cache', 'sendfile() zero-copy', 'Consumer-managed offsets'],
    tradeoffs: 'Strict ordering is per-partition only; rebalance storms and skew need careful key design.',
    interactivePrompt: MASTER_PAPER_GEMINI_PROMPT.replace(
      '<PAPER_TITLE> (<YEAR>, <ORG>)',
      'Kafka: a Distributed Messaging System for Log Processing (2011, LinkedIn)'
    ).replace('<PAPER_URL>', 'https://dl.acm.org/doi/10.1145/3357236'),
  },
  {
    id: 'raft',
    title: 'In Search of an Understandable Consensus Algorithm (Raft)',
    year: 2014,
    org: 'Stanford',
    domain: 'Storage & Consensus',
    url: 'https://raft.github.io/raft.pdf',
    beforeState: 'Paxos variants were notoriously hard to implement, verify, and debug in production clusters.',
    problemSolved: 'Decomposed consensus into leader election, log replication, and safety with strong leader invariants.',
    keyNumbers: ['Quorum = floor(N/2) + 1', 'Randomized election timeouts', 'Monotonic term numbers'],
    tradeoffs: 'Single-leader write bottleneck; cross-region RTT still governs commit latency.',
    interactivePrompt: MASTER_PAPER_GEMINI_PROMPT.replace(
      '<PAPER_TITLE> (<YEAR>, <ORG>)',
      'Raft Consensus Algorithm (2014, Stanford)'
    ).replace('<PAPER_URL>', 'https://raft.github.io/raft.pdf'),
  },
  {
    id: 'spanner',
    title: 'Spanner: Google’s Globally Distributed Database',
    year: 2012,
    org: 'Google',
    domain: 'Distributed Systems',
    url: 'https://research.google/pubs/pub39966/',
    beforeState: 'Sharded SQL gave up cross-shard ACID transactions; NoSQL gave up relational schemas and external consistency.',
    problemSolved: 'Globally distributed SQL with external consistency using Paxos groups + TrueTime API.',
    keyNumbers: ['TrueTime uncertainty epsilon', 'Commit wait ~2*epsilon', 'MVCC snapshot reads'],
    tradeoffs: 'Hardware GPS/atomic clock dependency; higher write latency than single-region stores.',
    interactivePrompt: MASTER_PAPER_GEMINI_PROMPT.replace(
      '<PAPER_TITLE> (<YEAR>, <ORG>)',
      'Spanner: Google’s Globally Distributed Database (2012, Google)'
    ).replace('<PAPER_URL>', 'https://research.google/pubs/pub39966/'),
  },
  {
    id: 'dremel',
    title: 'Dremel: Interactive Analysis of Web-Scale Datasets',
    year: 2010,
    org: 'Google',
    domain: 'Data & Query Engines',
    url: 'https://research.google/pubs/pub36632/',
    beforeState: 'MapReduce batch jobs took minutes to hours for ad-hoc aggregations over nested records.',
    problemSolved: 'Columnar storage for nested schemas + multi-level serving trees for interactive SQL scans.',
    keyNumbers: ['Repetition & definition levels', 'Sub-second to few-second scans', 'Tree fan-out aggregation'],
    tradeoffs: 'Not built for low-latency OLTP updates or high-frequency point mutations.',
    interactivePrompt: MASTER_PAPER_GEMINI_PROMPT.replace(
      '<PAPER_TITLE> (<YEAR>, <ORG>)',
      'Dremel: Interactive Analysis of Web-Scale Datasets (2010, Google)'
    ).replace('<PAPER_URL>', 'https://research.google/pubs/pub36632/'),
  },
  {
    id: 'iceberg',
    title: 'Apache Iceberg Table Spec & Lakehouse Evolution',
    year: 2018,
    org: 'Netflix / Apache',
    domain: 'Data & Query Engines',
    url: 'https://iceberg.apache.org/spec/',
    beforeState: 'Hive directory-based tables suffered from slow atomic renames, listing overhead, and partition coupling.',
    problemSolved: 'File-level manifest/snapshot metadata tree enabling ACID commits, hidden partitioning, and time travel.',
    keyNumbers: ['Catalog -> Metadata -> Manifest List -> Data', 'Hidden partition transforms', 'Snapshot isolation'],
    tradeoffs: 'Requires periodic compaction and manifest expiration to avoid metadata bloat.',
    interactivePrompt: MASTER_PAPER_GEMINI_PROMPT.replace(
      '<PAPER_TITLE> (<YEAR>, <ORG>)',
      'Apache Iceberg Table Spec (2018, Netflix / Apache)'
    ).replace('<PAPER_URL>', 'https://iceberg.apache.org/spec/'),
  },
  {
    id: 'ddia-log',
    title: 'Designing Data-Intensive Applications: Replication & Stream Processing',
    year: 2017,
    org: 'Martin Kleppmann',
    domain: 'Streaming & Logs',
    url: 'https://dataintensive.net/',
    beforeState: 'Teams conflated dual-writes, distributed 2PC, and ad-hoc ETL cron jobs across microservices.',
    problemSolved: 'Unified mental model around CDC, event logs, idempotency, watermarking, and derived views.',
    keyNumbers: ['Event time vs processing time', 'Outbox + CDC ordering', 'Exactly-once via idempotent sinks'],
    tradeoffs: 'Operational complexity of state backends, checkpoints, and late-data handling.',
    interactivePrompt: MASTER_PAPER_GEMINI_PROMPT.replace(
      '<PAPER_TITLE> (<YEAR>, <ORG>)',
      'DDIA: Replication & Stream Processing (2017, Kleppmann)'
    ).replace('<PAPER_URL>', 'https://dataintensive.net/'),
  },
];

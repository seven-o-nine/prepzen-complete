export interface QuestionEnrichment {
  description?: string;
  leetcode_url?: string;
  solution_summary?: string;
  key_pillars?: string[];
  mermaid_diagram?: string;
}

const LC_SLUGS: Record<string, string> = {
  'two sum': 'two-sum',
  'contains duplicate': 'contains-duplicate',
  'valid anagram': 'valid-anagram',
  'group anagrams': 'group-anagrams',
  'top k frequent elements': 'top-k-frequent-elements',
  'product of array except self': 'product-of-array-except-self',
  'valid sudoku': 'valid-sudoku',
  'encode and decode strings': 'encode-and-decode-strings',
  'longest consecutive sequence': 'longest-consecutive-sequence',
  'valid palindrome': 'valid-palindrome',
  'two sum ii input array is sorted': 'two-sum-ii-input-array-is-sorted',
  '3sum': '3sum',
  'container with most water': 'container-with-most-water',
  'trapping rain water': 'trapping-rain-water',
  'best time to buy and sell stock': 'best-time-to-buy-and-sell-stock',
  'longest substring without repeating characters': 'longest-substring-without-repeating-characters',
  'longest repeating character replacement': 'longest-repeating-character-replacement',
  'permutation in string': 'permutation-in-string',
  'minimum window substring': 'minimum-window-substring',
  'sliding window maximum': 'sliding-window-maximum',
  'valid parentheses': 'valid-parentheses',
  'min stack': 'min-stack',
  'evaluate reverse polish notation': 'evaluate-reverse-polish-notation',
  'generate parentheses': 'generate-parentheses',
  'daily temperatures': 'daily-temperatures',
  'car fleet': 'car-fleet',
  'largest rectangle in histogram': 'largest-rectangle-in-histogram',
  'binary search': 'binary-search',
  'search a 2d matrix': 'search-a-2d-matrix',
  'koko eating bananas': 'koko-eating-bananas',
  'find minimum in rotated sorted array': 'find-minimum-in-rotated-sorted-array',
  'search in rotated sorted array': 'search-in-rotated-sorted-array',
  'time based key-value store': 'time-based-key-value-store',
  'median of two sorted arrays': 'median-of-two-sorted-arrays',
  'reverse linked list': 'reverse-linked-list',
  'merge two sorted lists': 'merge-two-sorted-lists',
  'reorder list': 'reorder-list',
  'remove nth node from end of list': 'remove-nth-node-from-end-of-list',
  'copy list with random pointer': 'copy-list-with-random-pointer',
  'add two numbers': 'add-two-numbers',
  'linked list cycle': 'linked-list-cycle',
  'linked list cycle ii (find start)': 'linked-list-cycle-ii',
  'find the duplicate number': 'find-the-duplicate-number',
  'lru cache': 'lru-cache',
  'merge k sorted lists': 'merge-k-sorted-lists',
  'reverse nodes in k-group': 'reverse-nodes-in-k-group',
  'invert binary tree': 'invert-binary-tree',
  'maximum depth of binary tree': 'maximum-depth-of-binary-tree',
  'diameter of binary tree': 'diameter-of-binary-tree',
  'balanced binary tree': 'balanced-binary-tree',
  'same tree': 'same-tree',
  'subtree of another tree': 'subtree-of-another-tree',
  'lowest common ancestor of a binary search tree': 'lowest-common-ancestor-of-a-binary-search-tree',
  'lowest common ancestor of a binary tree': 'lowest-common-ancestor-of-a-binary-tree',
  'binary tree level order traversal': 'binary-tree-level-order-traversal',
  'binary tree right side view': 'binary-tree-right-side-view',
  'count good nodes in binary tree': 'count-good-nodes-in-binary-tree',
  'validate binary search tree': 'validate-binary-search-tree',
  'kth smallest element in a bst': 'kth-smallest-element-in-a-bst',
  'construct binary tree from preorder and inorder traversal': 'construct-binary-tree-from-preorder-and-inorder-traversal',
  'binary tree maximum path sum': 'binary-tree-maximum-path-sum',
  'serialize and deserialize binary tree': 'serialize-and-deserialize-binary-tree',
  'kth largest element in an array': 'kth-largest-element-in-an-array',
  'number of islands': 'number-of-islands',
  'course schedule (topological sort)': 'course-schedule',
  'course schedule': 'course-schedule',
  'network delay time (dijkstra)': 'network-delay-time',
  'network delay time': 'network-delay-time',
  'coin change': 'coin-change',
  'longest increasing subsequence': 'longest-increasing-subsequence',
  "maximum subarray (kadane's)": 'maximum-subarray',
  'maximum subarray': 'maximum-subarray',
  'merge intervals': 'merge-intervals',
  'insert interval': 'insert-interval',
};

const DESIGN_DETAILS: Record<string, QuestionEnrichment> = {
  'de-hld-clickstream': {
    description: 'Ingest 500k+ events/sec, deduplicate with bounded state, handle late arrivals, and serve sub-second fraud alerts + BI.',
    key_pillars: ['Idempotent producers + partition keys', 'Watermarking & RocksDB state TTL', 'OLAP serving + Iceberg replay sink'],
    solution_summary: 'Partition Kafka by entity/user key with idempotent producers; run stateful streaming with event-time watermarks for fraud alerts; sink raw/deduped events to Iceberg for replay and OLAP for dashboards.',
    mermaid_diagram: 'flowchart LR\n  Client[Web/Mobile Events] --> GW[Ingestion API]\n  GW --> K[(Kafka Topic)]\n  K --> SP[Spark/Flink Streaming]\n  SP -->|Alerts <1s| Redis[(Redis / Fraud Engine)]\n  SP -->|Dashboards| OLAP[(ClickHouse / Pinot)]\n  SP -->|Replay & ML| Lake[(Iceberg Lakehouse)]',
  },
  'de-hld-medallion': {
    description: 'Design a governed 10+ TB/day lakehouse with schema evolution, ACID merges, GDPR deletes, and BI marts.',
    key_pillars: ['Append Bronze + schema registry', 'CDC MERGE into Silver + SCD Type 2', 'Compaction & partition pruning'],
    solution_summary: 'Land immutable events in Bronze, apply deterministic CDC MERGE/SCD2 into Silver with data quality gates, and publish pre-aggregated Gold marts with scheduled compaction.',
    mermaid_diagram: 'flowchart LR\n  Src[OLTP / Kafka] --> B[(Bronze Append)]\n  B --> DQ[Quality & Schema Gate]\n  DQ --> S[(Silver MERGE / SCD2)]\n  S --> G[(Gold Star Schema / Marts)]\n  G --> BI[BI & ML Feature Store]',
  },
  'de-hld-cdc': {
    description: 'Stream row-level OLTP changes without adding load to primary databases and handle DDL evolution safely.',
    key_pillars: ['WAL/binlog CDC & outbox pattern', 'Snapshot + incremental catch-up', 'Schema compatibility & DLQ routing'],
    solution_summary: 'Capture WAL/binlog via Debezium into Kafka with Schema Registry enforcement; route malformed/breaking records to DLQ and apply idempotent upserts downstream.',
    mermaid_diagram: 'flowchart LR\n  DB[(OLTP Postgres/MySQL)] -->|WAL/Binlog| CDC[Debezium Connect]\n  CDC --> SR[Schema Registry]\n  CDC --> K[(CDC Kafka Topics)]\n  K --> Sink[Upsert Loader / Lake]\n  CDC -->|Bad Events| DLQ[(Dead Letter Queue)]',
  },
  'de-hld-feature-store': {
    description: 'Prevent training-serving skew with point-in-time offline joins and <10ms online feature lookups.',
    key_pillars: ['Point-in-time event joins', 'Shared feature transforms', 'TTL & fallback defaults'],
    solution_summary: 'Define feature transforms once; materialize historical point-in-time training sets on Parquet/Iceberg and stream latest entity vectors into Redis/DynamoDB for online inference.',
    mermaid_diagram: 'flowchart LR\n  Ev[(Events & CDC)] --> TF[Shared Feature Transforms]\n  TF -->|Point-in-Time| Off[(Offline Parquet/Iceberg)]\n  TF -->|Latest Vector| On[(Online Redis/KV)]\n  Off --> Train[Model Training]\n  On --> Infer[Online Inference <10ms]',
  },
  'hld-url-shortener': {
    description: 'Serve 10:1 read-heavy redirects under 20ms with collision-free short codes and async click analytics.',
    key_pillars: ['Base62 / KGS ID generation', '301 vs 302 caching trade-offs', 'Async click stream'],
    solution_summary: 'Use a Key Generation Service (Base62) for writes, cache hot slug->URL mappings in Redis/CDN, and publish redirect telemetry asynchronously to Kafka/OLAP.',
    mermaid_diagram: 'flowchart LR\n  U[Client] --> CDN[CDN / Edge Cache]\n  CDN -->|Hit| U\n  CDN -->|Miss| API[Redirect Service]\n  API --> R[(Redis Cache)]\n  API --> KV[(Sharded KV Store)]\n  API -.->|Async| K[(Kafka Clicks)] --> OLAP[(Analytics DB)]',
  },
  'hld-rate-limiter': {
    description: 'Enforce per-user/tenant quotas across nodes with <2ms overhead and safe failure modes.',
    key_pillars: ['Token bucket / sliding window', 'Atomic Redis Lua scripts', 'Fail-open vs fail-closed'],
    solution_summary: 'Evaluate quotas at the API gateway using atomic Redis Lua scripts (token bucket/sliding window) with local burst fallback and explicit fail-open/closed policy.',
    mermaid_diagram: 'flowchart LR\n  C[Client] --> GW[API Gateway]\n  GW -->|Eval Quota| Lua[Redis Cluster + Lua]\n  Lua -->|Allow| Svc[Upstream Services]\n  Lua -->|Deny 429| C\n  GW -.->|Redis Down| Policy[Fail-Open / Fail-Closed]',
  },
  'hld-notification-system': {
    description: 'Deliver OTP, email, push, and webhooks with deduplication, quiet hours, and provider failover.',
    key_pillars: ['Idempotency keys & quotas', 'Priority queues', 'Circuit breakers & DLQ'],
    solution_summary: 'Deduplicate requests via idempotency keys, split OTP and bulk traffic into separate queues, and route workers through provider adapters with circuit breakers and DLQs.',
    mermaid_diagram: 'flowchart LR\n  App[Services] --> Ing[Notification API + Dedup]\n  Ing --> Q1[(High-Priority OTP Queue)]\n  Ing --> Q2[(Bulk/Digest Queue)]\n  Q1 --> W[Workers + Quiet Hours]\n  Q2 --> W\n  W --> CB[Provider Router / Circuit Breaker]\n  CB --> Ext[FCM / SES / SMS / Webhooks]\n  W -->|Exhausted| DLQ[(DLQ)]',
  },
  'de-spark-skew': {
    description: 'A Spark join/aggregation fails with ExecutorLostFailure/OOM and spills 200GB to disk. Diagnose via Spark UI and fix safely.',
    key_pillars: ['AQE skew join & broadcast thresholds', 'Salting hot keys + fan-out multiplier', 'Partition sizing (128-256MB) & Kryo'],
    solution_summary: 'Filter/handle null keys first, enable AQE skew join, salt extreme hot keys on large-to-large joins, and tune executor memory overhead + shuffle partitions.',
    mermaid_diagram: 'flowchart LR\n  Raw[Skewed Partitioned Data] --> Nulls[Separate/Handle Null Keys]\n  Nulls --> Salt[Salt Hot Keys 1..K]\n  Salt --> Join[Broadcast or Salted Join]\n  Join --> Unsalt[Remove Salt & Aggregate]\n  Unsalt --> Out[(Compacted Output)]',
  },
};

export function getQuestionEnrichment(q: {
  id: string;
  track: string;
  title: string;
  topic: string;
  est_minutes?: number;
  external_url?: string;
}): QuestionEnrichment {
  const cleanTitle = q.title.replace(/^\d+\.\s*/, '').trim().toLowerCase();
  const direct = DESIGN_DETAILS[q.id];

  let leetcode_url = '';
  if (q.track === 'DSA') {
    const slug = LC_SLUGS[cleanTitle];
    if (slug) {
      leetcode_url = `https://leetcode.com/problems/${slug}/description/?envType=problem-list-v2&envId=plakya4j`;
    } else if (q.external_url) {
      leetcode_url = q.external_url;
    } else {
      const fallbackSlug = cleanTitle.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      leetcode_url = `https://leetcode.com/problems/${fallbackSlug}/description/?envType=problem-list-v2&envId=plakya4j`;
    }
  }

  const isDesign = ['HLD', 'DE_HLD', 'DATA_ENG', 'LLD'].includes(q.track);
  const defaultDiagram = isDesign
    ? `flowchart LR\n  Client[Client / Producer] --> GW[API Gateway / Ingestion]\n  GW --> Svc[${q.topic.replace(/[\[\]()]/g, '')}]\n  Svc --> Cache[(Redis / Queue)]\n  Svc --> Store[(Primary DB / Lakehouse)]`
    : '';

  return {
    description:
      direct?.description ??
      `Practice ${q.title} (${q.topic}, ~${q.est_minutes ?? 30} min). Clarify requirements, constraints, edge cases, and optimal trade-offs before diving in.`,
    leetcode_url,
    solution_summary:
      direct?.solution_summary ??
      `Walk through clarifying questions -> baseline -> bottleneck -> optimal architecture/algorithm for ${q.title}.`,
    key_pillars: direct?.key_pillars,
    mermaid_diagram: direct?.mermaid_diagram ?? defaultDiagram,
  };
}

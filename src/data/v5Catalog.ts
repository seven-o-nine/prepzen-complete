export type TrackKey = 'DSA' | 'HLD' | 'DE' | 'LLD';

export interface DsaStep {
  line: number;
  left?: number;
  right?: number;
  highlight?: number[];
  note: string;
  state: string;
}

export interface DsaApproach {
  name: string;
  complexity: string;
  drawback: string;
  whatIfDifferent: string;
  code: string[];
  arraySample: string[];
  steps: DsaStep[];
}

export interface SystemDbOption {
  id: string;
  label: string;
  maxQps: number;
  baseLatencyMs: number;
  strength: string;
  weakness: string;
}

export interface SystemToggle {
  id: string;
  label: string;
  effect: string;
  qpsMultiplier: number;
  latencyDeltaMs: number;
}

export interface SystemNode {
  id: string;
  label: string;
  sublabel: string;
  x: number;
  y: number;
  type: 'client' | 'edge' | 'compute' | 'cache' | 'queue' | 'db' | 'analytics';
  requiresToggle?: string;
}

export interface SystemEdge {
  from: string;
  to: string;
  label?: string;
  requiresToggle?: string;
  hideWhenToggle?: string;
  color?: string;
}

export interface SystemBlueprint {
  dbOptions: SystemDbOption[];
  toggles: SystemToggle[];
  nodes: SystemNode[];
  edges: SystemEdge[];
}

export interface V5Question {
  id: string;
  track: TrackKey;
  tier: 'Tier 1 · Primitive' | 'Tier 2 · Composed' | 'Tier 3 · Flagship';
  difficulty: 'Easy' | 'Medium' | 'Hard';
  title: string;
  topic: string;
  estMinutes: number;
  companies: string[];
  summary: string;
  leetcodeUrl?: string;
  approachSteps: string[];
  tricks: string[];
  drawbacks: string[];
  dsaApproaches?: DsaApproach[];
  flowDescription?: string;
  conceptsUsed?: string[];
  systemBlueprint?: SystemBlueprint;
}

// Reusable archetype builders so 100% of HLD/DE/LLD questions have interactive boards
function readHeavyBlueprint(serviceName: string, dbName: string): SystemBlueprint {
  return {
    dbOptions: [
      { id: 'pg', label: 'Single Postgres', maxQps: 18, baseLatencyMs: 26, strength: 'Strong ACID & unique constraints', weakness: 'CPU saturates above ~18k QPS on viral reads' },
      { id: 'dynamo', label: 'Sharded KV (DynamoDB)', maxQps: 120, baseLatencyMs: 11, strength: 'Horizontal O(1) lookups at scale', weakness: 'Hot-partition throttling without caching' },
      { id: 'cass', label: 'Cassandra Cluster', maxQps: 100, baseLatencyMs: 17, strength: 'Multi-region high availability', weakness: 'Eventual consistency & ops complexity' },
    ],
    toggles: [
      { id: 'cdn', label: 'CDN / Edge Cache', effect: 'Serves 70% of hot reads at edge (<5ms)', qpsMultiplier: 3.0, latencyDeltaMs: -10 },
      { id: 'redis', label: 'Redis Read Cache', effect: 'Absorbs 90% of DB reads in ~1ms', qpsMultiplier: 3.8, latencyDeltaMs: -12 },
      { id: 'kafka', label: 'Async Kafka Telemetry', effect: 'Decouples analytics writes from read path', qpsMultiplier: 1.4, latencyDeltaMs: -6 },
    ],
    nodes: [
      { id: 'client', label: 'Clients', sublabel: 'Read Heavy', x: 70, y: 140, type: 'client' },
      { id: 'cdn', label: 'CDN Edge', sublabel: 'Edge Cache', x: 220, y: 65, type: 'edge', requiresToggle: 'cdn' },
      { id: 'api', label: serviceName, sublabel: 'Stateless API', x: 365, y: 140, type: 'compute' },
      { id: 'redis', label: 'Redis Cache', sublabel: 'LRU Hot Keys', x: 525, y: 65, type: 'cache', requiresToggle: 'redis' },
      { id: 'db', label: dbName, sublabel: 'Primary Store', x: 660, y: 140, type: 'db' },
      { id: 'kafka', label: 'Kafka + OLAP', sublabel: 'Async Events', x: 525, y: 225, type: 'queue', requiresToggle: 'kafka' },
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
  };
}

function streamingDeBlueprint(streamLabel: string, sinkLabel: string): SystemBlueprint {
  return {
    dbOptions: [
      { id: 'olap-lake', label: 'ClickHouse + Iceberg', maxQps: 180, baseLatencyMs: 14, strength: 'Sub-second BI + petabyte replay', weakness: 'Dual-sink monitoring required' },
      { id: 'pg-only', label: 'OLTP Postgres Only', maxQps: 12, baseLatencyMs: 65, strength: 'Familiar SQL', weakness: 'Collapses under high-throughput event ingestion' },
      { id: 'hive-batch', label: 'Hourly Batch Hive', maxQps: 100, baseLatencyMs: 850, strength: 'Cheap batch throughput', weakness: 'Misses sub-second SLA completely' },
    ],
    toggles: [
      { id: 'kafka-part', label: 'Kafka Key Partitioning', effect: 'Orders events per entity & buffers spikes', qpsMultiplier: 2.4, latencyDeltaMs: -8 },
      { id: 'watermark', label: 'Watermarks + RocksDB TTL', effect: 'Bounds dedup state to prevent OOM', qpsMultiplier: 1.9, latencyDeltaMs: -5 },
      { id: 'dlq', label: 'Schema Registry + DLQ', effect: 'Isolates poison pills without stalling lag', qpsMultiplier: 1.2, latencyDeltaMs: 0 },
    ],
    nodes: [
      { id: 'app', label: 'Producers', sublabel: 'Events / CDC', x: 65, y: 140, type: 'client' },
      { id: 'kafka', label: 'Kafka', sublabel: 'Partitioned', x: 225, y: 140, type: 'queue' },
      { id: 'flink', label: streamLabel, sublabel: 'Stateful', x: 405, y: 140, type: 'compute' },
      { id: 'redis', label: 'Hot Serving', sublabel: '<1s Alerts', x: 625, y: 55, type: 'cache' },
      { id: 'db', label: sinkLabel, sublabel: 'OLAP / Lake', x: 625, y: 175, type: 'db' },
      { id: 'dlq', label: 'DLQ', sublabel: 'Bad Events', x: 405, y: 240, type: 'analytics', requiresToggle: 'dlq' },
    ],
    edges: [
      { from: 'app', to: 'kafka', color: '#2563eb' },
      { from: 'kafka', to: 'flink', color: '#7c3aed' },
      { from: 'flink', to: 'redis', label: '<1s', color: '#dc2626' },
      { from: 'flink', to: 'db', label: 'sink', color: '#059669' },
      { from: 'flink', to: 'dlq', label: 'invalid', requiresToggle: 'dlq', color: '#d97706' },
    ],
  };
}

function lldConcurrencyBlueprint(engineName: string, storeName: string): SystemBlueprint {
  return {
    dbOptions: [
      { id: 'opt-lock', label: 'Optimistic Lock (Version)', maxQps: 110, baseLatencyMs: 9, strength: 'High throughput under low/medium contention', weakness: 'Retries spike under extreme hot-row contention' },
      { id: 'pess-lock', label: 'Pessimistic Row Lock', maxQps: 35, baseLatencyMs: 28, strength: 'Zero wasted retries on hot rows', weakness: 'Threads queue up; deadlock risk' },
      { id: 'redis-lock', label: 'Redis TTL Lock + Queue', maxQps: 160, baseLatencyMs: 4, strength: 'Fast atomic SET NX EX with auto-expiry', weakness: 'Needs fencing token for GC pauses' },
    ],
    toggles: [
      { id: 'striped', label: 'Striped / Per-Key Locks', effect: 'Eliminates global synchronized bottleneck', qpsMultiplier: 2.8, latencyDeltaMs: -10 },
      { id: 'idemp', label: 'Idempotency Guard', effect: 'Prevents duplicate state transitions on retry', qpsMultiplier: 1.3, latencyDeltaMs: 1 },
      { id: 'async', label: 'Async Event Observer', effect: 'Offloads notifications/audits from critical path', qpsMultiplier: 1.5, latencyDeltaMs: -5 },
    ],
    nodes: [
      { id: 'client', label: 'Concurrent Threads', sublabel: 'API Requests', x: 75, y: 140, type: 'client' },
      { id: 'ctrl', label: engineName, sublabel: 'Strategy / State', x: 265, y: 140, type: 'compute' },
      { id: 'db', label: storeName, sublabel: 'Lock / State', x: 470, y: 140, type: 'db' },
      { id: 'obs', label: 'Async Observers', sublabel: 'Notify / Audit', x: 655, y: 140, type: 'queue', requiresToggle: 'async' },
    ],
    edges: [
      { from: 'client', to: 'ctrl', color: '#2563eb' },
      { from: 'ctrl', to: 'db', label: 'atomic', color: '#059669' },
      { from: 'db', to: 'obs', label: 'event', requiresToggle: 'async', color: '#7c3aed' },
    ],
  };
}

export const V5_QUESTIONS: V5Question[] = [
  // ===========================================================================
  // DSA QUESTIONS (with synced Java code + interactive visual trace + drawbacks)
  // ===========================================================================
  {
    id: 'dsa-min-window',
    track: 'DSA',
    tier: 'Tier 2 · Composed',
    difficulty: 'Hard',
    title: 'Minimum Window Substring (LC 76)',
    topic: 'Sliding Window',
    estMinutes: 40,
    companies: ['Google', 'Meta', 'Databricks', 'Amazon'],
    summary: 'Given strings s and t, return the minimum window substring of s such that every character in t (including duplicates) is included.',
    leetcodeUrl: 'https://leetcode.com/problems/minimum-window-substring/description/?envType=problem-list-v2&envId=plakya4j',
    approachSteps: [
      'Count required frequencies of t in an int[128] array and track how many unique chars are needed (required).',
      'Expand Right pointer (r++) and increment winFreq[c]. When winFreq[c] == tFreq[c], increment formed.',
      'While formed == required, update minLen and shrink Left pointer (l++) until the window breaks validity.',
      'Return the smallest recorded slice s.substring(minL, minL + minLen).'
    ],
    tricks: [
      'Use int[128] instead of HashMap<Character, Integer> in Java to eliminate autoboxing overhead.',
      'Track a single "formed" integer so checking window validity is O(1) instead of scanning all 26/128 buckets.'
    ],
    drawbacks: [
      'Brute force checks all O(N^2) substrings -> O(N^2 * K) TLE.',
      'Standard Sliding Window only works because adding chars monotonically moves toward validity.'
    ],
    dsaApproaches: [
      {
        name: 'Optimal Sliding Window O(N)',
        complexity: 'Time: O(N + M) · Space: O(1) [int[128]]',
        drawback: 'Assumes ASCII charset (switch to HashMap if full Unicode is required).',
        whatIfDifferent: 'If the interviewer asks for a stream of characters, maintain a doubly-linked list of active indices.',
        code: [
          'int[] tFreq = new int[128], win = new int[128];',
          'for (char c : t.toCharArray()) tFreq[c]++;',
          'int req = countNonZero(tFreq), formed = 0, l = 0, minLen = MAX;',
          'for (int r = 0; r < s.length(); r++) {',
          '  char c = s.charAt(r); win[c]++;',
          '  if (tFreq[c] > 0 && win[c] == tFreq[c]) formed++;',
          '  while (formed == req) {',
          '    minLen = Math.min(minLen, r - l + 1); // update best',
          '    char d = s.charAt(l++); win[d]--;',
          '    if (tFreq[d] > 0 && win[d] < tFreq[d]) formed--;',
          '  }',
          '}'
        ],
        arraySample: ['A', 'D', 'O', 'B', 'E', 'C', 'O', 'D', 'E', 'B', 'A', 'N', 'C'],
        steps: [
          { line: 3, left: 0, right: 0, note: 'Start at L=0, R=0. Target T="ABC" (req=3).', state: 'formed=1/3 (A found) · best=∞' },
          { line: 5, left: 0, right: 3, note: 'Expand R=3 ("B"). Window="ADOB".', state: 'formed=2/3 (A, B found) · best=∞' },
          { line: 6, left: 0, right: 5, note: 'Expand R=5 ("C"). Window="ADOBEC" is VALID!', state: 'formed=3/3 · best="ADOBEC" (len 6)' },
          { line: 8, left: 1, right: 5, note: 'Shrink L -> 1 (dropped "A"). Window invalid, resume expanding R.', state: 'formed=2/3 · best="ADOBEC" (len 6)' },
          { line: 6, left: 1, right: 10, note: 'Expand R=10 ("A"). Window valid again! Shrink L to 5.', state: 'formed=3/3 · best="CODEBA" (len 6)' },
          { line: 8, left: 9, right: 12, note: 'Expand R=12 ("C"), shrink L to 9 -> "BANC" (len 4)!', state: 'formed=3/3 · FINAL BEST="BANC" (len 4)' },
        ],
      },
      {
        name: 'Brute Force O(N^2)',
        complexity: 'Time: O(N^2) · Space: O(1)',
        drawback: 'Re-scans overlapping windows repeatedly; times out for N = 10^5.',
        whatIfDifferent: 'Only useful for sanity-checking tiny N <= 500 inputs.',
        code: [
          'for (int i = 0; i < s.length(); i++) {',
          '  int[] win = new int[128];',
          '  for (int j = i; j < s.length(); j++) {',
          '    win[s.charAt(j)]++;',
          '    if (covers(win, tFreq)) { updateBest(i, j); break; }',
          '  }',
          '}'
        ],
        arraySample: ['A', 'D', 'O', 'B', 'E', 'C', 'O', 'D', 'E', 'B', 'A', 'N', 'C'],
        steps: [
          { line: 1, left: 0, right: 5, note: 'i=0: scans forward until j=5 ("ADOBEC").', state: 'best=6 (slow inner scan)' },
          { line: 3, left: 1, right: 10, note: 'i=1: throws away previous counts and restarts from scratch.', state: 'Wasted O(N) work per i' },
          { line: 5, left: 9, right: 12, note: 'i=9: finally finds "BANC" after redundant scans.', state: 'Total ops ~ N^2/2 -> TLE' },
        ],
      },
    ],
  },
  {
    id: 'dsa-two-sum',
    track: 'DSA',
    tier: 'Tier 1 · Primitive',
    difficulty: 'Easy',
    title: 'Two Sum (LC 1)',
    topic: 'Arrays & Hashing',
    estMinutes: 15,
    companies: ['Google', 'Amazon', 'Meta', 'Stripe'],
    summary: 'Return indices of the two numbers in nums that add up to target.',
    leetcodeUrl: 'https://leetcode.com/problems/two-sum/description/?envType=problem-list-v2&envId=plakya4j',
    approachSteps: [
      'Clarify: Can the array be unsorted? Are duplicates allowed? Is there always exactly 1 solution?',
      'Store value -> index in a HashMap as you iterate.',
      'For each nums[i], check if (target - nums[i]) already exists in the map before inserting nums[i].'
    ],
    tricks: [
      'Checking before inserting avoids using the same element twice (e.g., target=6, nums[i]=3).',
      'If the array is ALREADY sorted, skip the HashMap and use Two Pointers for O(1) space (LC 167).'
    ],
    drawbacks: [
      'HashMap uses O(N) extra space. If RAM is tight and indices can be lost, sort + Two Pointers uses O(1) space in O(N log N).'
    ],
    dsaApproaches: [
      {
        name: 'Optimal One-Pass HashMap O(N)',
        complexity: 'Time: O(N) · Space: O(N)',
        drawback: 'Uses O(N) heap memory for the HashMap.',
        whatIfDifferent: 'If input is sorted -> Two Pointers O(1) space. If asked for ALL unique pairs -> Sort + skip duplicates.',
        code: [
          'Map<Integer, Integer> seen = new HashMap<>();',
          'for (int i = 0; i < nums.length; i++) {',
          '  int need = target - nums[i];',
          '  if (seen.containsKey(need)) return new int[]{seen.get(need), i};',
          '  seen.put(nums[i], i);',
          '}'
        ],
        arraySample: ['2', '7', '11', '15'],
        steps: [
          { line: 2, left: 0, right: 0, note: 'i=0, val=2, target=9 -> need=7. Not in map. Put (2->0).', state: 'map={2:0}' },
          { line: 4, left: 0, right: 1, note: 'i=1, val=7, need=2. FOUND 2 at index 0! Return [0, 1].', state: 'Match found in O(1) lookup!' },
        ],
      },
      {
        name: 'Brute Force Nested Loop O(N^2)',
        complexity: 'Time: O(N^2) · Space: O(1)',
        drawback: 'Too slow for N = 10^5.',
        whatIfDifferent: 'Only acceptable when O(1) extra space is strictly mandated on an unsorted read-only array.',
        code: [
          'for (int i = 0; i < n; i++)',
          '  for (int j = i + 1; j < n; j++)',
          '    if (nums[i] + nums[j] == target) return new int[]{i, j};'
        ],
        arraySample: ['2', '7', '11', '15'],
        steps: [
          { line: 1, left: 0, right: 1, note: 'Check pair (0,1): 2 + 7 == 9 -> match.', state: 'Worst case checks N*(N-1)/2 pairs' },
        ],
      },
    ],
  },
  {
    id: 'dsa-best-time-stock',
    track: 'DSA',
    tier: 'Tier 1 · Primitive',
    difficulty: 'Easy',
    title: 'Best Time to Buy and Sell Stock (LC 121)',
    topic: 'Sliding Window / Greedy',
    estMinutes: 15,
    companies: ['Amazon', 'Meta', 'Google', 'Uber'],
    summary: 'Choose a single day to buy one stock and a future day to sell it to maximize profit.',
    leetcodeUrl: 'https://leetcode.com/problems/best-time-to-buy-and-sell-stock/description/?envType=problem-list-v2&envId=plakya4j',
    approachSteps: [
      'Track minPrice seen so far as you scan left to right.',
      'At each day, candidate profit = price - minPrice. Update maxProfit.',
      'If price < minPrice, update minPrice (move buy pointer here).'
    ],
    tricks: [
      'This is Kadane / Sliding Window in disguise: whenever a cheaper buy day appears, no earlier buy day can ever beat it for future sells.'
    ],
    drawbacks: [
      'Only handles 1 transaction. For unlimited transactions (LC 122), sum every positive daily delta; for K transactions (LC 188), use DP.'
    ],
    dsaApproaches: [
      {
        name: 'Optimal One-Pass Greedy O(N)',
        complexity: 'Time: O(N) · Space: O(1)',
        drawback: 'Does not generalize directly to cooldown or K-transaction limits without DP states.',
        whatIfDifferent: 'For K transactions -> maintain buy[k] and sell[k] DP arrays.',
        code: [
          'int minPrice = Integer.MAX_VALUE, maxProfit = 0;',
          'for (int p : prices) {',
          '  if (p < minPrice) minPrice = p;',
          '  else maxProfit = Math.max(maxProfit, p - minPrice);',
          '}',
          'return maxProfit;'
        ],
        arraySample: ['7', '1', '5', '3', '6', '4'],
        steps: [
          { line: 3, left: 0, right: 0, note: 'Day 0 (7): minPrice = 7, maxProfit = 0.', state: 'min=7 · best=0' },
          { line: 3, left: 1, right: 1, note: 'Day 1 (1): New cheaper buy! minPrice = 1.', state: 'min=1 · best=0' },
          { line: 4, left: 1, right: 2, note: 'Day 2 (5): Sell profit = 5 - 1 = 4.', state: 'min=1 · best=4' },
          { line: 4, left: 1, right: 4, note: 'Day 4 (6): Sell profit = 6 - 1 = 5 (NEW BEST).', state: 'min=1 · best=5' },
        ],
      },
    ],
  },
  {
    id: 'dsa-lru-cache',
    track: 'DSA',
    tier: 'Tier 2 · Composed',
    difficulty: 'Medium',
    title: 'LRU Cache (LC 146)',
    topic: 'Linked List & Hashing',
    estMinutes: 30,
    companies: ['Google', 'Meta', 'Databricks', 'Amazon'],
    summary: 'Design a data structure that follows Least Recently Used (LRU) eviction with O(1) get and put.',
    leetcodeUrl: 'https://leetcode.com/problems/lru-cache/description/?envType=problem-list-v2&envId=plakya4j',
    approachSteps: [
      'Combine HashMap<Integer, Node> for O(1) key lookup with a Doubly Linked List (DLL) for O(1) recency reordering.',
      'Use dummy head and tail sentinel nodes so remove() and addFirst() never need null checks.',
      'On get(k): move node to head. On put(k,v): update/insert at head; if size > cap, evict tail.prev.'
    ],
    tricks: [
      'Always store BOTH key and value inside the DLL Node so when you evict tail.prev, you know which key to delete from the HashMap.'
    ],
    drawbacks: [
      'Single-threaded only. In multi-threaded Java LLD, even get() mutates the DLL, so a single lock becomes a bottleneck -> use segmented/striped locks.'
    ],
    dsaApproaches: [
      {
        name: 'Optimal HashMap + DLL O(1)',
        complexity: 'Time: O(1) get/put · Space: O(Capacity)',
        drawback: 'Sequential scan pollution can evict hot items (use LFU or W-TinyLFU in production caches like Caffeine).',
        whatIfDifferent: 'In Java interviews, mention LinkedHashMap(cap, 0.75f, true) exists, but write the DLL manually to show mastery.',
        code: [
          'public int get(int key) {',
          '  Node n = map.get(key);',
          '  if (n == null) return -1;',
          '  remove(n); insertAfterHead(n);',
          '  return n.val;',
          '}',
          'public void put(int key, int val) {',
          '  if (map.containsKey(key)) remove(map.get(key));',
          '  if (map.size() == cap) remove(tail.prev);',
          '  insertAfterHead(new Node(key, val));',
          '}'
        ],
        arraySample: ['HEAD', 'K3:30', 'K1:10', 'K2:20', 'TAIL'],
        steps: [
          { line: 2, left: 1, right: 3, note: 'Cache capacity=3. Order MRU->LRU: [K3, K1, K2].', state: 'K2 is Least Recently Used' },
          { line: 4, left: 1, right: 2, note: 'get(K1): unlink K1 and move right after HEAD -> [K1, K3, K2].', state: 'K1 promoted to MRU' },
          { line: 9, left: 1, right: 3, note: 'put(K4, 40): full! Evict tail.prev (K2) and insert K4 at HEAD.', state: 'DLL=[K4, K1, K3]' },
        ],
      },
    ],
  },

  // ===========================================================================
  // HLD QUESTIONS (100% Interactive Plug & Play Boards)
  // ===========================================================================
  {
    id: 'hld-url-shortener',
    track: 'HLD',
    tier: 'Tier 1 · Primitive',
    difficulty: 'Easy',
    title: 'URL Shortener & Analytics (TinyURL)',
    topic: 'Base62, Caching & Async Clicks',
    estMinutes: 35,
    companies: ['Google', 'Meta', 'Amazon', 'Bitly'],
    summary: '100:1 read-heavy redirect service under 20ms p99 with collision-free short codes and async click analytics.',
    approachSteps: [
      'Generate 64-bit unique IDs (Snowflake or Key Generation Service) and Base62-encode to 7 chars (~3.5T URLs).',
      'Serve reads from CDN / Redis cache before hitting sharded KV storage.',
      'Choose HTTP 302 for exact click analytics vs HTTP 301 for browser caching.',
      'Emit click events asynchronously to Kafka -> ClickHouse so redirects stay fast.'
    ],
    tricks: [
      '62^7 ≈ 3.5 trillion -> 7 characters is enough for 100+ years at 1,000 writes/sec.',
      'Prevent cache stampedes on viral links with single-flight request coalescing + TTL jitter.'
    ],
    drawbacks: [
      'Without CDN/Redis, a single viral link melts a primary SQL DB.',
      'Synchronous analytics writes double redirect latency.'
    ],
    systemBlueprint: readHeavyBlueprint('Redirect API', 'Slug KV / SQL'),
  },
  {
    id: 'hld-rate-limiter',
    track: 'HLD',
    tier: 'Tier 1 · Primitive',
    difficulty: 'Medium',
    title: 'Distributed API Rate Limiter',
    topic: 'Redis Lua, Token Bucket & Gateway',
    estMinutes: 45,
    companies: ['Stripe', 'Cloudflare', 'Google', 'Uber'],
    summary: 'Enforce per-user/tenant quotas across distributed API gateways with <2ms overhead and safe failure modes.',
    approachSteps: [
      'Run rate limiting at the API Gateway before requests reach upstream microservices.',
      'Execute an atomic Redis Lua script (Token Bucket or Sliding Window Counter) to avoid race conditions.',
      'Return HTTP 429 with Retry-After and X-RateLimit-Remaining headers.',
      'Define Fail-Open (reads/availability) vs Fail-Closed (billing/auth) when Redis is unreachable.'
    ],
    tricks: [
      'Never do GET then SET from app code—race conditions leak quota; always use atomic Lua.',
      'Use Redis TIME inside Lua instead of app server clocks to avoid NTP skew.'
    ],
    drawbacks: [
      'Postgres row locks collapse under high QPS.',
      'Local-only counters allow N× quota overruns across N gateway nodes.'
    ],
    systemBlueprint: {
      dbOptions: [
        { id: 'redis-lua', label: 'Redis Cluster + Lua', maxQps: 150, baseLatencyMs: 2, strength: 'Atomic Token Bucket in 1 RTT (~2ms)', weakness: 'Single hot tenant key can saturate 1 shard' },
        { id: 'pg-lock', label: 'Postgres Row Lock', maxQps: 10, baseLatencyMs: 35, strength: 'Durable ACID', weakness: 'Lock contention collapses under traffic spikes' },
        { id: 'local', label: 'Local In-Memory', maxQps: 240, baseLatencyMs: 1, strength: 'Zero network hop', weakness: 'Inaccurate across N gateway nodes' },
      ],
      toggles: [
        { id: 'gateway', label: 'Edge API Gateway', effect: 'Drops 429s before hitting app servers', qpsMultiplier: 1.5, latencyDeltaMs: -4 },
        { id: 'sync', label: 'Local Burst Batching', effect: 'Syncs Redis every 200ms to cut Redis QPS', qpsMultiplier: 2.5, latencyDeltaMs: -1 },
        { id: 'cb', label: 'Fail-Open Circuit Breaker', effect: 'Protects availability if Redis stalls', qpsMultiplier: 1.2, latencyDeltaMs: 0 },
      ],
      nodes: [
        { id: 'client', label: 'Clients', sublabel: 'API Burst', x: 70, y: 140, type: 'client' },
        { id: 'gw', label: 'API Gateway', sublabel: 'Token Bucket', x: 250, y: 140, type: 'edge' },
        { id: 'db', label: 'Quota Store', sublabel: 'Atomic Lua', x: 440, y: 65, type: 'cache' },
        { id: 'svc', label: 'Upstream APIs', sublabel: 'Protected', x: 645, y: 140, type: 'compute' },
        { id: 'm', label: '429 Telemetry', sublabel: 'Retry-After', x: 440, y: 225, type: 'analytics', requiresToggle: 'gateway' },
      ],
      edges: [
        { from: 'client', to: 'gw', color: '#2563eb' },
        { from: 'gw', to: 'db', label: 'eval', color: '#059669' },
        { from: 'gw', to: 'svc', label: 'allow', color: '#16a34a' },
        { from: 'gw', to: 'm', label: '429', requiresToggle: 'gateway', color: '#dc2626' },
      ],
    },
  },
  {
    id: 'hld-payment-ledger',
    track: 'HLD',
    tier: 'Tier 3 · Flagship',
    difficulty: 'Hard',
    title: 'Payment System & Double-Entry Ledger (Stripe / UPI)',
    topic: 'Idempotency, ACID & Outbox',
    estMinutes: 60,
    companies: ['Stripe', 'Razorpay', 'Google Pay', 'Amazon'],
    summary: 'Zero double-charges under retries with immutable double-entry accounting and T+1 bank reconciliation.',
    approachSteps: [
      'Enforce Idempotency-Key with a UNIQUE constraint in Postgres before creating a PaymentIntent.',
      'Commit PaymentIntent + Transactional Outbox row in one ACID transaction.',
      'Async worker calls external PSP (Bank/NPCI) with the same idempotency key.',
      'Append immutable double-entry ledger rows (Debit + Credit = 0) and run nightly T+1 reconciliation.'
    ],
    tricks: [
      'Always store money as integer minor units (paise/cents), never float/double.',
      'PSP timeout = UNKNOWN state (poll/wait for webhook), never auto-refund blindly.'
    ],
    drawbacks: [
      'Eventual NoSQL risks double-spends on concurrent withdrawals.',
      'Calling PSP synchronously inside an open DB transaction holds locks and causes ghost charges.'
    ],
    systemBlueprint: {
      dbOptions: [
        { id: 'pg-acid', label: 'ACID Postgres / Spanner', maxQps: 65, baseLatencyMs: 22, strength: 'Strict serializable ACID for double-entry ledger', weakness: 'Hot merchant rows need sub-account sharding' },
        { id: 'nosql', label: 'Eventual NoSQL', maxQps: 140, baseLatencyMs: 10, strength: 'High raw write speed', weakness: 'DANGER: Eventual consistency risks double-spend!' },
      ],
      toggles: [
        { id: 'idemp', label: 'Idempotency-Key Guard', effect: 'Blocks duplicate charges on retries', qpsMultiplier: 1.2, latencyDeltaMs: 2 },
        { id: 'outbox', label: 'Transactional Outbox + CDC', effect: 'Decouples PSP calls from DB commit', qpsMultiplier: 1.7, latencyDeltaMs: -6 },
        { id: 'recon', label: 'Nightly T+1 Reconciliation', effect: 'Catches silent bank mismatches', qpsMultiplier: 1.1, latencyDeltaMs: 0 },
      ],
      nodes: [
        { id: 'client', label: 'Checkout App', sublabel: 'Idemp-Key', x: 70, y: 140, type: 'client' },
        { id: 'api', label: 'Payment API', sublabel: 'Dedup + Auth', x: 240, y: 140, type: 'compute' },
        { id: 'db', label: 'Ledger DB', sublabel: 'Debit+Credit=0', x: 430, y: 140, type: 'db' },
        { id: 'outbox', label: 'Outbox / Kafka', sublabel: 'Async Worker', x: 590, y: 65, type: 'queue', requiresToggle: 'outbox' },
        { id: 'psp', label: 'Bank / NPCI', sublabel: 'External PSP', x: 665, y: 185, type: 'edge' },
      ],
      edges: [
        { from: 'client', to: 'api', color: '#2563eb' },
        { from: 'api', to: 'db', label: 'ACID tx', color: '#059669' },
        { from: 'db', to: 'outbox', requiresToggle: 'outbox', color: '#7c3aed' },
        { from: 'outbox', to: 'psp', requiresToggle: 'outbox', color: '#d97706' },
        { from: 'api', to: 'psp', label: 'sync risk', hideWhenToggle: 'outbox', color: '#dc2626' },
      ],
    },
  },
  {
    id: 'hld-news-feed',
    track: 'HLD',
    tier: 'Tier 3 · Flagship',
    difficulty: 'Medium',
    title: 'News Feed / Timeline Service (Meta / X)',
    topic: 'Hybrid Fan-Out & Celebrity Problem',
    estMinutes: 45,
    companies: ['Meta', 'Twitter/X', 'LinkedIn', 'Instagram'],
    summary: 'Hybrid Fan-Out: push to Redis timelines for normal users, merge celebrity posts on the fly at read time.',
    approachSteps: [
      'Write path: Post Service assigns Snowflake ID, persists post, emits to Kafka.',
      'Fan-out Workers push post_id to active followers Redis Lists if follower count < 10k.',
      'Read path: fetch pre-computed Redis timeline + pull recent posts from followed celebrities -> hydrate -> rank.'
    ],
    tricks: [
      'Only pre-compute Redis timelines for active users (logged in within 30 days) to cut RAM cost by 70%.'
    ],
    drawbacks: [
      'Pure Fan-out on Write explodes when a 50M-follower celebrity posts.',
      'Pure Fan-out on Read makes feed load slow for users following 5,000 accounts.'
    ],
    systemBlueprint: readHeavyBlueprint('Feed Aggregator', 'Post DB + Redis'),
  },

  // ===========================================================================
  // DATA ENGINEERING QUESTIONS (100% Interactive Plug & Play Boards)
  // ===========================================================================
  {
    id: 'de-clickstream-fraud',
    track: 'DE',
    tier: 'Tier 3 · Flagship',
    difficulty: 'Hard',
    title: 'Real-Time Clickstream & Fraud Analytics Pipeline',
    topic: 'Kafka, Flink/Spark, Watermarks & OLAP',
    estMinutes: 50,
    companies: ['Databricks', 'Stripe', 'Google', 'Uber'],
    summary: 'Ingest 500k+ events/sec, deduplicate with bounded state, trigger <1s fraud alerts, and store raw events in Iceberg.',
    approachSteps: [
      'Produce to Kafka partitioned by user_id with acks=all and enable.idempotence=true.',
      'Process in Flink/Spark Structured Streaming with event-time watermarks and RocksDB state TTL.',
      'Fan out: <1s fraud alerts -> Redis; live BI -> ClickHouse/Pinot; replay & ML -> Apache Iceberg.',
      'Route malformed/ultra-late events to a Dead Letter Queue (DLQ).'
    ],
    tricks: [
      'Kappa architecture (single stream + Iceberg replay) avoids Lambda dual-codebase drift.',
      'Always mention RocksDB state TTL—unbounded dedup state is the #1 streaming OOM cause.'
    ],
    drawbacks: [
      'Tight watermarks reduce latency but drop late mobile events (use side-output).',
      'Hot bot user_ids skew a single Kafka partition.'
    ],
    systemBlueprint: streamingDeBlueprint('Flink / Spark', 'ClickHouse + Iceberg'),
  },
  {
    id: 'de-spark-skew',
    track: 'DE',
    tier: 'Tier 2 · Composed',
    difficulty: 'Hard',
    title: 'Spark: Debugging Data Skew, OOM & 200GB Shuffle Spills',
    topic: 'AQE, Salting & Broadcast Joins',
    estMinutes: 35,
    companies: ['Databricks', 'Amazon', 'Meta', 'Swiggy'],
    summary: '199/200 Spark tasks finish while 1 straggler spills 200GB to disk and OOMs. Diagnose via Spark UI and fix.',
    approachSteps: [
      'Check Spark UI -> Stages -> Summary Metrics: compare 99th percentile task duration & Shuffle Spill (Disk) vs median.',
      'Isolate NULL or default sentinel keys (e.g., user_id = -1) before joining.',
      'Enable AQE (spark.sql.adaptive.enabled + skewJoin.enabled) and broadcast dimension tables <100MB.',
      'For extreme large-to-large skew: salt hot keys 0..K-1 on left, explode 0..K-1 on right, join, then unsalt.'
    ],
    tricks: [
      'Target Parquet file size: 128 MB – 256 MB to avoid Small Files NameNode/S3 listing pressure.',
      'Exit code 137 = container killed by YARN/K8s OOM -> bump spark.executor.memoryOverhead.'
    ],
    drawbacks: [
      'Salting multiplies the non-skewed side of the join by K.',
      'Forcing broadcast() on a 2GB table crashes the Spark Driver.'
    ],
    systemBlueprint: streamingDeBlueprint('AQE / Salted Join', 'Compacted Iceberg'),
  },
  {
    id: 'de-medallion-lakehouse',
    track: 'DE',
    tier: 'Tier 2 · Composed',
    difficulty: 'Hard',
    title: 'Multi-TB Medallion Lakehouse (Iceberg / Delta)',
    topic: 'Bronze/Silver/Gold, ACID MERGE & Compaction',
    estMinutes: 45,
    companies: ['Databricks', 'Snowflake', 'Uber', 'Netflix'],
    summary: 'Design a governed 10+ TB/day lakehouse supporting schema evolution, SCD Type 2, GDPR deletes, and BI marts.',
    approachSteps: [
      'Bronze: append raw immutable events partitioned by ingestion_date with schema evolution.',
      'Data Quality Gate: validate nulls, schema contracts, and row-count anomalies.',
      'Silver: deterministic ACID MERGE (upsert/SCD2) keyed by business PK + event_ts; supports GDPR DELETE.',
      'Gold: pre-aggregated star schemas + scheduled compaction (128-256MB files) and Z-order clustering.'
    ],
    tricks: [
      'Copy-on-Write (CoW) gives fastest reads; Merge-on-Read (MoR) gives faster heavy upserts.'
    ],
    drawbacks: [
      'Small files destroy S3 listing and query planning speed without scheduled compaction.'
    ],
    systemBlueprint: streamingDeBlueprint('Silver MERGE / DQ', 'Gold Iceberg Marts'),
  },

  // ===========================================================================
  // LLD QUESTIONS (100% Interactive Concurrency & Lock Boards)
  // ===========================================================================
  {
    id: 'lld-bookmyshow',
    track: 'LLD',
    tier: 'Tier 3 · Flagship',
    difficulty: 'Hard',
    title: 'BookMyShow / Ticketmaster (Seat Locking & Concurrency)',
    topic: 'Optimistic Locking, Redis TTL & State Machine',
    estMinutes: 50,
    companies: ['BookMyShow', 'Amazon', 'Google', 'Uber'],
    summary: 'Guarantee zero double-booked seats under 50k concurrent flash-sale clicks with a 10-minute checkout hold.',
    approachSteps: [
      'Entities: Show, ShowSeat (AVAILABLE | LOCKED | BOOKED), Booking, Payment.',
      'Acquire temporary Redis TTL lock (SET key user_id NX EX 600) or DB optimistic version update.',
      'On payment webhook before TTL, commit ShowSeat = BOOKED in one transaction.',
      'On timeout/failure, lock expires and seat returns to AVAILABLE.'
    ],
    tricks: [
      'Add a 30-second grace buffer before releasing expired seats in case a payment webhook arrives late.'
    ],
    drawbacks: [
      'Pessimistic SELECT FOR UPDATE causes thread pile-ups during IPL/Coldplay flash sales.'
    ],
    systemBlueprint: lldConcurrencyBlueprint('Booking Service', 'ShowSeat Locks'),
  },
  {
    id: 'lld-rate-limiter-java',
    track: 'LLD',
    tier: 'Tier 2 · Composed',
    difficulty: 'Medium',
    title: 'Thread-Safe Rate Limiter (Java Concurrency)',
    topic: 'Strategy Pattern, ConcurrentHashMap & AtomicRef',
    estMinutes: 45,
    companies: ['Stripe', 'Google', 'Amazon', 'Uber'],
    summary: 'Design an extensible, thread-safe in-memory rate limiter supporting Token Bucket and Sliding Window strategies.',
    approachSteps: [
      'Define RateLimiterStrategy interface with allowRequest(String userId).',
      'Store per-user buckets in ConcurrentHashMap<String, TokenBucket>.',
      'Synchronize only on the individual user bucket (striped locking), never on the whole map.',
      'Refill tokens lazily on each request using System.nanoTime() (monotonic clock).'
    ],
    tricks: [
      'Always use System.nanoTime() instead of System.currentTimeMillis() so NTP clock jumps never break token refill math.'
    ],
    drawbacks: [
      'Synchronizing the whole allowRequest() method serializes all users into a single-threaded bottleneck.'
    ],
    systemBlueprint: lldConcurrencyBlueprint('RateLimiterStrategy', 'Per-User Buckets'),
  },
];

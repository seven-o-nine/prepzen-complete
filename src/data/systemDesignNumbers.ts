export interface NumberCard {
  id: string;
  category: 'Latencies' | 'Scalability & QPS' | 'Data Eng' | 'Big-O & Math';
  prompt: string;
  answer: string;
  options: string[];
  ruleOfThumb: string;
}

export const LATENCY_LADDER = [
  { rung: '1–10 ns', label: 'L1 / L2 CPU Cache' },
  { rung: '100 ns', label: 'Main Memory (RAM)' },
  { rung: '100 µs', label: 'SSD Read / Same-AZ Hop' },
  { rung: '1 ms', label: 'Redis GET (RTT) / SSD Write' },
  { rung: '5–10 ms', label: 'HDD Seek / Cross-AZ Hop' },
  { rung: '100–300 ms', label: 'Cross-Continent / TLS' }
];

export const SYSTEM_DESIGN_NUMBERS: NumberCard[] = [
  { id: 'n1', category: 'Latencies', prompt: 'Main memory (RAM) reference', answer: '~100 ns', options: ['~1 ns', '~100 ns', '~10 ms'], ruleOfThumb: '200x slower than L1 cache, 1,000x faster than SSD.' },
  { id: 'n2', category: 'Latencies', prompt: 'SSD random read (4KB-8KB page)', answer: '~100 µs', options: ['~100 ns', '~100 µs', '~10 ms'], ruleOfThumb: 'Fast random I/O; SSD write is ~10x slower (~1 ms).' },
  { id: 'n3', category: 'Latencies', prompt: 'Redis / Memcached GET (including network RTT)', answer: '~1 ms', options: ['~10 µs', '~1 ms', '~50 ms'], ruleOfThumb: 'Sub-millisecond compute + same-datacenter network.' },
  { id: 'n4', category: 'Latencies', prompt: 'Cross-continent WAN round trip (US ↔ EU)', answer: '~150 ms', options: ['~5 ms', '~150 ms', '~2 s'], ruleOfThumb: 'Speed of light limit; only ~6-7 round trips per second.' },
  { id: 'n5', category: 'Scalability & QPS', prompt: '1 Million requests / day in average QPS', answer: '~12 QPS', options: ['~12 QPS', '~120 QPS', '~1,200 QPS'], ruleOfThumb: 'Divide by 86,400 seconds (~100k for quick mental math).' },
  { id: 'n6', category: 'Scalability & QPS', prompt: '1 Billion requests / day in average QPS', answer: '~12,000 QPS', options: ['~1,200 QPS', '~12,000 QPS', '~120,000 QPS'], ruleOfThumb: 'Peak traffic is typically 2x-3x average QPS.' },
  { id: 'n7', category: 'Scalability & QPS', prompt: 'Single Redis node throughput', answer: '100,000+ ops/sec', options: ['1,000 ops/sec', '10,000 ops/sec', '100,000+ ops/sec'], ruleOfThumb: 'In-memory, single-threaded event loop.' },
  { id: 'n8', category: 'Data Eng', prompt: 'Target HDFS / Spark partition file size', answer: '128 MB – 256 MB', options: ['1 MB – 5 MB', '128 MB – 256 MB', '10 GB'], ruleOfThumb: 'Avoids the Small Files problem and NameNode pressure.' },
  { id: 'n9', category: 'Data Eng', prompt: '1 Billion events/day × 1 KB each = ? raw storage/day', answer: '~1 TB / day', options: ['~10 GB / day', '~100 GB / day', '~1 TB / day'], ruleOfThumb: 'At 4x–10x compression, 1 TB becomes roughly 100–250 GB; actual ratios depend on the data.' },
  { id: 'n10', category: 'Data Eng', prompt: 'Spark default broadcast join threshold', answer: '10 MB', options: ['10 MB', '500 MB', '5 GB'], ruleOfThumb: 'Tunable up to ~100 MB depending on driver/executor RAM.' },
  { id: 'n11', category: 'Big-O & Math', prompt: 'Seconds in 1 day', answer: '86,400 (~100k)', options: ['3,600', '86,400 (~100k)', '864,000'], ruleOfThumb: 'Use 10^5 for fast napkin math in interviews.' },
  { id: 'n12', category: 'Big-O & Math', prompt: 'Java HashMap get() vs PriorityQueue poll()', answer: 'O(1) vs O(log N)', options: ['O(1) vs O(log N)', 'O(log N) vs O(N)', 'O(1) vs O(N)'], ruleOfThumb: 'Heaps maintain partial order in O(log N).' }
];

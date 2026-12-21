export interface SystemScaleBenchmark {
  name: string;
  tier: 'Global Hyperscale' | 'High-Scale Consumer' | 'Regional / Spike-Driven';
  typicalQps: string;
  keyBottleneck: string;
  designTakeaway: string;
}

export interface KeywordRule {
  keyword: string;
  whatToAssume: string;
  mathShortcut: string;
}

export const SYSTEM_SCALE_BENCHMARKS: SystemScaleBenchmark[] = [
  {
    name: 'Google Search / Core',
    tier: 'Global Hyperscale',
    typicalQps: '100k+ QPS peak (billions/day)',
    keyBottleneck: 'Tail latency across fan-out shards & index freshness',
    designTakeaway: 'Hedged requests, aggressive caching, tiered serving indexes.',
  },
  {
    name: 'Facebook / Meta Feed',
    tier: 'Global Hyperscale',
    typicalQps: 'Millions of reads/s (TAO graph)',
    keyBottleneck: 'Celebrity fan-out & cross-region graph replication',
    designTakeaway: 'Hybrid push/pull timeline fan-out + regional read caches.',
  },
  {
    name: 'WhatsApp Messaging',
    tier: 'Global Hyperscale',
    typicalQps: '100B+ msgs/day (~1.1M+ msg/s bursts)',
    keyBottleneck: 'Connection fan-out, offline queueing, E2E ack ordering',
    designTakeaway: 'Persistent sockets, per-user inbox queues, store-and-forward.',
  },
  {
    name: 'Airbnb Listings & Search',
    tier: 'High-Scale Consumer',
    typicalQps: '10k–50k QPS search; lower booking writes',
    keyBottleneck: 'Geo-filtering, availability double-booking races',
    designTakeaway: 'Search index for discovery + ACID DB locks/conditional writes for checkout.',
  },
  {
    name: 'MakeMyTrip (MMT)',
    tier: 'Regional / Spike-Driven',
    typicalQps: 'Festive/sale spikes (5x–10x baseline)',
    keyBottleneck: 'Fare cache staleness & third-party airline/hotel timeouts',
    designTakeaway: 'Short-TTL fare caches, re-price at checkout, saga/idempotency keys.',
  },
  {
    name: 'BookMyShow',
    tier: 'Regional / Spike-Driven',
    typicalQps: 'Massive flash-sale bursts on ticket drops',
    keyBottleneck: 'Seat contention & overselling during checkout',
    designTakeaway: 'Virtual waiting room/queue + short TTL Redis seat holds + DB constraint.',
  },
];

export const ESTIMATION_KEYWORDS: KeywordRule[] = [
  {
    keyword: '"Global / Billions of users"',
    whatToAssume: 'Multi-region active/passive or geo-sharded routing; 150–250 ms cross-ocean RTT.',
    mathShortcut: '86,400 s/day ≈ 10^5 s → 8.64B/day ≈ 100k avg QPS.',
  },
  {
    keyword: '"Feed / Timeline / Followers"',
    whatToAssume: 'Read-heavy fan-out skew (80/20 or 99/1 power law).',
    mathShortcut: 'Write QPS × avg followers = fan-out write load; isolate VIPs.',
  },
  {
    keyword: '"Flash sale / Ticket drop / Festival"',
    whatToAssume: 'Spiky traffic where peak is 5x–20x daily average, not 3x.',
    mathShortcut: 'Size queues, token buckets, and DB pools for burst + retry storm.',
  },
  {
    keyword: '"Payments / Ledger / Booking"',
    whatToAssume: 'Strict idempotency, ACID/serializable isolation, audit trail.',
    mathShortcut: 'Never drop writes on async lag; use outbox + dedup keys.',
  },
  {
    keyword: '"Analytics / Logs / Clickstream"',
    whatToAssume: 'Append-heavy, columnar compression (3x–10x), partition pruning.',
    mathShortcut: 'Daily GB × 365 ÷ 1024 = raw TB/year before replication.',
  },
];

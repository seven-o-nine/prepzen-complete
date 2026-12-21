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

export interface ScaleWalkthrough {
  id: string;
  system: string;
  inputs: string;
  mathSteps: string[];
  tricksUsed: string[];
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
    name: 'UPI / PhonePe Payments',
    tier: 'Regional / Spike-Driven',
    typicalQps: '10k–20k+ TPS peak (festive/cricket spikes)',
    keyBottleneck: 'Double-spend races, bank switch timeouts, reconciliation',
    designTakeaway: 'Idempotency keys, append-only ledger, async settlement & sagas.',
  },
  {
    name: 'Swiggy / Zomato Order Feed',
    tier: 'Regional / Spike-Driven',
    typicalQps: 'Peak dinner/rain bursts + live GPS ticks',
    keyBottleneck: 'Geo-sharded rider location writes & restaurant throttling',
    designTakeaway: 'In-memory geo-indexes (H3/Geohash), Kafka partitioning by order_id.',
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

export const SCALE_WALKTHROUGHS: ScaleWalkthrough[] = [
  {
    id: 'kafka-ingest',
    system: 'Kafka Event Backbone (500k msgs/sec peak)',
    inputs: '500k msg/s × 1 KB avg payload, RF=3, 7-day retention',
    mathSteps: [
      'Raw ingress: 500k × 1 KB ≈ 500 MB/s (~4 Gbps before compression).',
      'With RF=3 replication: ~1.5 GB/s cluster disk write bandwidth.',
      '7-day volume: 500 MB/s × 86,400 × 7 ≈ 302 TB raw (LZ4/Snappy shrinks ~3–4x).',
    ],
    tricksUsed: [
      'Producer batching (linger.ms + batch.size) + LZ4/Snappy compression.',
      'Zero-copy sendfile() from OS page cache to consumers.',
      'Salt hot partition keys or route VIP tenants to dedicated topics.',
    ],
  },
  {
    id: 'youtube-views',
    system: 'Video Watch Telemetry & Counter (100M DAU)',
    inputs: '100M DAU, 20 heartbeats/session, 200 B/event',
    mathSteps: [
      'Events/day: 100M × 20 = 2B/day ≈ 23k avg QPS (~100k+ peak).',
      'Daily raw: 2B × 200 B ≈ 400 GB/day.',
      'Never update a single SQL row per view—row lock contention melts the DB.',
    ],
    tricksUsed: [
      'Ingest into Kafka → micro-batch / Flink tumbling windows.',
      'Sharded Redis/Cassandra counters flushed asynchronously.',
      'Lakehouse (Iceberg/Parquet) compaction for historical audit.',
    ],
  },
  {
    id: 'uber-gps',
    system: 'Ride-Hailing Driver Location Updates (1M active drivers)',
    inputs: '1 update every 4s per driver, ~150 B payload',
    mathSteps: [
      'Write QPS: 1,000,000 ÷ 4 = 250k writes/sec.',
      'Disk-backed ACID writes for transient GPS coordinates are wasteful.',
    ],
    tricksUsed: [
      'Geo-sharded in-memory grids (H3 / Geohash) + TTL expiry.',
      'Stateful stream processors for ETA & surge zones.',
      'Sampled snapshots to object storage for ML/replay.',
    ],
  },
];

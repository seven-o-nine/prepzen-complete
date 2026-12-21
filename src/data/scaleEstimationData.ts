export interface SystemScaleBenchmark {
  name: string;
  domain: string;
  tier: 'Global Hyperscale' | 'High-Scale Consumer' | 'Regional / Spike-Driven';
  typicalQps: string;
  keyBottleneck: string;
  designTakeaway: string;
  fullDescription: string;
}

export interface KeywordRule {
  keyword: string;
  whatToAssume: string;
  mathShortcut: string;
  fullDescription: string;
}

export interface ScaleWalkthrough {
  id: string;
  system: string;
  inputs: string;
  mathSteps: string[];
  tricksUsed: string[];
  fullDescription: string;
}

export const SYSTEM_SCALE_BENCHMARKS: SystemScaleBenchmark[] = [
  {
    "name": "Google Search / Core",
    "domain": "Search & Indexing",
    "tier": "Global Hyperscale",
    "typicalQps": "100k+ QPS peak (billions/day)",
    "keyBottleneck": "Tail latency across fan-out shards & index freshness",
    "designTakeaway": "Hedged requests, aggressive caching, tiered serving indexes.",
    "fullDescription": "Google Search receives billions of queries daily, which translates to well over 100,000 queries per second at peak. Because a single search query must fan out across hundreds or thousands of inverted-index leaf servers simultaneously, the biggest enemy is tail latency amplification: even if 99% of leaf servers respond in 20 ms, fanning out to 100 servers means almost every user request will hit at least one slow outlier.\n\nTo stay under a ~200 ms budget, Google uses hedged requests (sending a backup request to a replica if the first one hasn't responded within p95), tiered indexes (keeping the most popular 1% of the web in ultra-fast RAM/NVMe tiers), and aggressive edge caching for trending queries. In an interview, whenever you design a scatter-gather search system, cite tail latency amplification and hedged reads as your primary defense."
  },
  {
    "name": "Facebook / Meta Feed",
    "domain": "Social Graph & Feeds",
    "tier": "Global Hyperscale",
    "typicalQps": "Millions of reads/s (TAO graph)",
    "keyBottleneck": "Celebrity fan-out & cross-region graph replication",
    "designTakeaway": "Hybrid push/pull timeline fan-out + regional read caches.",
    "fullDescription": "Meta's News Feed is heavily read-dominated: users scroll feeds orders of magnitude more often than they post. If you compute a user's feed on the fly by joining all their friends' posts every time they open the app, the database collapses. Conversely, if you pre-push every post into every follower's mailbox (fan-out on write), a celebrity with 50 million followers triggers 50 million writes from a single post, causing massive queue lag.\n\nThe production solution is a hybrid model: normal users fan out on write into cached timelines (fast reads), while celebrities are excluded from write fan-out and merged at read time. Under the hood, Meta's TAO (a write-through distributed graph cache) serves millions of reads per second from regional memory clusters, routing writes back to the primary region's MySQL shards."
  },
  {
    "name": "WhatsApp Messaging",
    "domain": "Real-Time Chat",
    "tier": "Global Hyperscale",
    "typicalQps": "100B+ msgs/day (~1.1M+ msg/s bursts)",
    "keyBottleneck": "Connection fan-out, offline queueing, E2E ack ordering",
    "designTakeaway": "Persistent sockets, per-user inbox queues, store-and-forward.",
    "fullDescription": "WhatsApp moves over 100 billion messages per day\u2014averaging over 1.1 million messages per second, with massive spikes on New Year's Eve or major events. Unlike HTTP request/response apps, chat requires maintaining tens of millions of long-lived persistent TCP/WebSocket connections simultaneously.\n\nEach connected user is mapped to a gateway node. When User A messages User B, the server checks if User B is online; if yes, it pushes immediately over their socket and waits for a delivery ACK. If offline, the message sits in a temporary store-and-forward inbox queue and is deleted from servers once delivered. The key interview insight is separating connection management (stateful edge gateways) from routing and offline storage."
  },
  {
    "name": "UPI / PhonePe Payments",
    "domain": "Fintech & Ledgers",
    "tier": "Regional / Spike-Driven",
    "typicalQps": "10k\u201320k+ TPS peak (festive/cricket spikes)",
    "keyBottleneck": "Double-spend races, bank switch timeouts, reconciliation",
    "designTakeaway": "Idempotency keys, append-only ledger, async settlement & sagas.",
    "fullDescription": "UPI platforms like PhonePe process tens of thousands of financial transactions per second at peak, where losing a write or double-charging a user is unacceptable. Unlike social media where eventual consistency is fine, payments require strict idempotency and an immutable double-entry ledger.\n\nBecause every UPI transfer crosses multiple external hops (PSP app -> NPCI switch -> Remitter Bank -> Beneficiary Bank), timeouts are common and ambiguous: a timeout does not mean the debit failed. Systems solve this by generating a unique idempotency key per payment attempt, recording state transitions in an ACID state machine, and running asynchronous reconciliation/polling jobs to resolve PENDING transactions cleanly without blocking user threads."
  },
  {
    "name": "Swiggy / Zomato Order Feed",
    "domain": "Hyperlocal Delivery",
    "tier": "Regional / Spike-Driven",
    "typicalQps": "Peak dinner/rain bursts + live GPS ticks",
    "keyBottleneck": "Geo-sharded rider location writes & restaurant throttling",
    "designTakeaway": "In-memory geo-indexes (H3/Geohash), Kafka partitioning by order_id.",
    "fullDescription": "Food delivery platforms face two distinct workloads: spiky transactional order placement (dinner rush, IPL matches, sudden rain) and continuous high-frequency GPS location updates from hundreds of thousands of delivery partners every few seconds.\n\nWriting transient GPS pings to a disk-backed relational database would destroy IOPS. Instead, rider locations are stored in memory-first geo-indexes (using H3 hex grids or Geohash in Redis/in-memory services) with short TTLs. Meanwhile, order lifecycle events (Placed -> Accepted -> Picked Up -> Delivered) flow through Kafka partitioned by order_id so every downstream service sees events in strict order."
  },
  {
    "name": "Airbnb Listings & Search",
    "domain": "Marketplace & Booking",
    "tier": "High-Scale Consumer",
    "typicalQps": "10k\u201350k QPS search; lower booking writes",
    "keyBottleneck": "Geo-filtering, availability double-booking races",
    "designTakeaway": "Search index for discovery + ACID DB locks/conditional writes for checkout.",
    "fullDescription": "Airbnb is a classic asymmetric workload: thousands of users browse, pan maps, and filter by dates/amenities for every single completed booking. Discovery queries are served by a denormalized search cluster (Elasticsearch/OpenSearch) updated asynchronously via CDC.\n\nHowever, the search index can be a few seconds stale\u2014so you can NEVER trust it to prevent double-booking. When a user clicks Reserve, the checkout service hits the primary relational database using a conditional update or row-level lock on the (listing_id, date) availability rows inside an ACID transaction, guaranteeing that two concurrent guests can never book the same night."
  },
  {
    "name": "MakeMyTrip (MMT)",
    "domain": "Travel Aggregator",
    "tier": "Regional / Spike-Driven",
    "typicalQps": "Festive/sale spikes (5x\u201310x baseline)",
    "keyBottleneck": "Fare cache staleness & third-party airline/hotel timeouts",
    "designTakeaway": "Short-TTL fare caches, re-price at checkout, saga/idempotency keys.",
    "fullDescription": "Travel aggregators like MakeMyTrip sit on top of slow, rate-limited third-party airline GDS and hotel inventory APIs. Calling external airline APIs on every user search would be both too slow (2\u20135 seconds) and prohibitively expensive.\n\nMMT solves this with aggressive short-TTL fare caching (serving cached prices in milliseconds during browsing) and a mandatory live re-price & lock step right before payment. Because booking a flight + hotel + payment spans external vendors that don't support distributed 2PC, the checkout flow is modeled as an idempotent Saga with automated compensating refunds if the airline seat sells out after payment capture."
  },
  {
    "name": "BookMyShow",
    "domain": "Ticketing & Flash Sales",
    "tier": "Regional / Spike-Driven",
    "typicalQps": "Massive flash-sale bursts on ticket drops",
    "keyBottleneck": "Seat contention & overselling during checkout",
    "designTakeaway": "Virtual waiting room/queue + short TTL Redis seat holds + DB constraint.",
    "fullDescription": "Concert and blockbuster movie drops create extreme flash-sale spikes\u2014traffic can jump 20x\u201350x in a single second, all targeting the exact same 500 seats in a venue. Letting all users hit the database simultaneously causes instant lock contention and outages.\n\nThe proven pattern is a virtual waiting room (queueing/throttling users at the edge), followed by short-lived seat holds (5\u201310 minutes) using atomic Redis SET NX EX locks or conditional DB updates. If the user completes payment before the TTL expires, the hold converts to a permanent booked row protected by a unique (show_id, seat_id) database constraint."
  },
  {
    "name": "Netflix / Hotstar Video Streaming",
    "domain": "Media & Live Streaming",
    "tier": "Global Hyperscale",
    "typicalQps": "20M\u201350M+ concurrent live viewers (IPL/World Cup)",
    "keyBottleneck": "Egress bandwidth (Tbps) & thundering herd on live start",
    "designTakeaway": "ISP-embedded CDNs (Open Connect), ABR chunks, jittered polling.",
    "fullDescription": "Video streaming is dominated by egress bandwidth, not database writes. Serving 30 million concurrent IPL viewers on Hotstar or global Netflix traffic requires tens of terabits per second\u2014impossible from a central cloud region.\n\nVideo files are transcoded offline into adaptive bitrate (ABR) HLS/DASH chunks and pushed to edge CDNs (Netflix embeds Open Connect appliances directly inside ISPs). For live events like cricket, when a wicket falls or a match starts, millions of clients reconnect at once; platforms survive this by pre-warming caches, adding random jitter to client heartbeats/scoreboard polls, and degrading non-essential features (like live chat) first."
  },
  {
    "name": "Discord Real-Time Chat",
    "domain": "Community & Voice/Text",
    "tier": "High-Scale Consumer",
    "typicalQps": "Millions of concurrent WebSockets & billions of stored msgs",
    "keyBottleneck": "Hot channels (celebrity servers) & LSM tombstone/GC pauses",
    "designTakeaway": "ScyllaDB (C++ LSM) + Rust data services + request coalescing.",
    "fullDescription": "Discord stores trillions of chat messages organized by (channel_id, bucket) and serves massive servers where hundreds of thousands of users read the same channel simultaneously. Originally on MongoDB, then Cassandra, Discord migrated to ScyllaDB (a C++ rewrite of Cassandra) because JVM garbage-collection pauses on Cassandra caused unpredictable tail latency spikes during hot-channel reads.\n\nTo prevent a hot channel from hammering the database when 50,000 users open it at the same second, Discord placed a Rust-based data service layer in front of ScyllaDB that performs request coalescing (singleflight): if 500 requests ask for the same channel's latest messages simultaneously, only 1 query hits ScyllaDB and all 500 callers share the response."
  },
  {
    "name": "Stripe Payments API",
    "domain": "Developer Fintech Infra",
    "tier": "High-Scale Consumer",
    "typicalQps": "10k\u2013100k+ API req/s (Black Friday peaks)",
    "keyBottleneck": "Safe retries, zero double-charges, strict API backward compatibility",
    "designTakeaway": "Idempotency-Key headers, versioned API dates, atomic state machines.",
    "fullDescription": "Stripe's core challenge is reliability under network uncertainty: merchants retry timed-out payment requests constantly, and Stripe must guarantee that a customer's card is charged at most once while returning the exact same response to retries.\n\nStripe enforces client-supplied Idempotency-Key headers stored atomically alongside the request hash and recovery point in the database. Every mutating step transitions through an explicit state machine. For evolvability, Stripe pins each merchant account to a dated API version and runs transformation gates at the edge so old clients never break during rolling upgrades."
  },
  {
    "name": "Zerodha / Stock Exchange",
    "domain": "Low-Latency Trading",
    "tier": "Regional / Spike-Driven",
    "typicalQps": "100k+ order/tick msgs/s at 9:15 AM market open",
    "keyBottleneck": "Sub-millisecond matching, market-open burst, strict FIFO ordering",
    "designTakeaway": "In-memory single-threaded matching engine, ring buffers, async persistence.",
    "fullDescription": "Brokerage and exchange systems experience extreme, predictable bursts\u2014especially at 9:15 AM IST market open and during budget/election volatility. Traditional multi-threaded databases with row locks are too slow for order-book matching.\n\nMatching engines use a single-threaded in-memory event loop (similar to LMAX Disruptor ring buffers) so there is zero lock contention and deterministic FIFO ordering. Every order is appended to an in-memory/sequential WAL before matching, while non-critical tasks (portfolio analytics, tax P&L, notifications) are decoupled asynchronously via message queues."
  },
  {
    "name": "Uber / Ola Ride Dispatch",
    "domain": "Geospatial Real-Time",
    "tier": "High-Scale Consumer",
    "typicalQps": "250k\u20131M+ GPS writes/s; low-latency match queries",
    "keyBottleneck": "High-frequency location updates & supply-demand matching",
    "designTakeaway": "H3 hexagonal spatial indexing, sharded in-memory state, ringpop/gossip.",
    "fullDescription": "Ride-hailing platforms ingest location pings from millions of active drivers every 3\u20134 seconds (250k+ writes/sec). Because a driver's location from 30 seconds ago is already obsolete, storing every ping in an ACID relational database is an anti-pattern.\n\nUber divides the earth into hexagonal cells (H3) so nearby drivers can be looked up in O(1) memory without expensive 2D SQL range scans. Dispatch services shard by city/geo-cell, keeping active supply/demand in RAM and persisting trip state transitions (Requested -> Matched -> Completed) to durable storage."
  },
  {
    "name": "LinkedIn Feed & Kafka",
    "domain": "Enterprise Social & Streaming",
    "tier": "Global Hyperscale",
    "typicalQps": "Trillions of Kafka events/day across clusters",
    "keyBottleneck": "Decoupling 100+ derived views (search, feed, analytics, ML)",
    "designTakeaway": "Partitioned commit log (Kafka) + CDC (Espresso/Brooklin) + Avro schemas.",
    "fullDescription": "LinkedIn invented Apache Kafka specifically to solve the N*M integration spaghetti of keeping databases, search indexes, feeds, and Hadoop/lakehouse warehouses in sync. Instead of application code dual-writing to five systems, changes are published once to a partitioned, append-only commit log.\n\nKafka achieves massive throughput by relying on sequential disk I/O, OS page cache, and zero-copy sendfile() transfers. Consumers track their own offsets, meaning a slow analytics job or a new ML feature pipeline can replay days of history without affecting live user-facing services."
  }
];

export const ESTIMATION_KEYWORDS: KeywordRule[] = [
  {
    keyword: '"Global / Billions of users"',
    whatToAssume: 'Multi-region active/passive or geo-sharded routing; 150–250 ms cross-ocean RTT.',
    mathShortcut: '86,400 s/day ≈ 10^5 s → 8.64B/day ≈ 100k avg QPS.',
    fullDescription:
      'Whenever an interviewer says "global users" or "billions of requests per day", you immediately know two things: first, a single region cannot give low latency to users on the other side of the planet because light in fiber takes ~150–250 ms round trip; second, you must convert daily numbers to per-second QPS by dividing by 86,400 (roughly 100,000 for quick mental math). Always state your peak multiplier (3x–5x for normal diurnal curves) explicitly.',
  },
  {
    keyword: '"Feed / Timeline / Followers"',
    whatToAssume: 'Read-heavy fan-out skew (80/20 or 99/1 power law).',
    mathShortcut: 'Write QPS × avg followers = fan-out write load; isolate VIPs.',
    fullDescription:
      'Social and content feeds are almost never uniform. A handful of celebrity accounts have millions of followers while average users have ~100. If you push every post into every follower mailbox at write time, celebrities cause massive queue lag. The standard L5 answer is hybrid fan-out: push for normal accounts, pull-and-merge at read time for celebrities above a follower threshold.',
  },
  {
    keyword: '"Flash sale / Ticket drop / Festival"',
    whatToAssume: 'Spiky traffic where peak is 5x–20x daily average, not 3x.',
    mathShortcut: 'Size queues, token buckets, and DB pools for burst + retry storm.',
    fullDescription:
      'Diurnal 3x peak math fails completely on flash sales (Flipkart Big Billion Days, BookMyShow concert drops, IPL starts). Millions of users click the exact same button in the same second, and if requests slow down, clients retry and multiply traffic further. You must introduce edge admission control (virtual waiting rooms / token buckets), short-TTL Redis holds, and strict DB uniqueness constraints.',
  },
  {
    keyword: '"Payments / Ledger / Booking"',
    whatToAssume: 'Strict idempotency, ACID/serializable isolation, audit trail.',
    mathShortcut: 'Never drop writes on async lag; use outbox + dedup keys.',
    fullDescription:
      'In financial or inventory systems, correctness beats raw throughput. Network timeouts are ambiguous—you do not know if the downstream bank or database committed the write. Always require a client-generated idempotency key, record transitions in an append-only ledger, and use the Transactional Outbox pattern instead of dual-writing to a DB and Kafka.',
  },
  {
    keyword: '"Analytics / Logs / Clickstream"',
    whatToAssume: 'Append-heavy, columnar compression (3x–10x), partition pruning.',
    mathShortcut: 'Daily GB × 365 ÷ 1024 = raw TB/year before replication.',
    fullDescription:
      'Analytical workloads ingest huge volumes sequentially and scan millions of rows across just 3–5 columns. Row-oriented OLTP databases waste bandwidth here. Route events through Kafka into columnar lakehouse formats (Parquet/Iceberg/Delta), compact small files asynchronously to 128 MB–1 GB, and partition by event date so queries prune 99% of irrelevant data.',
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
    fullDescription:
      'To size a Kafka cluster in an interview, start with raw ingress bandwidth (messages/sec × payload size). Multiply by the replication factor (typically 3) to get total broker write bandwidth, then multiply daily bytes by retention days for disk sizing. Notice that 500 MB/s raw is ~4 Gbps—so a single 1 Gbps NIC cannot handle it; you need multiple brokers with 10 Gbps NICs, producer batching, and fast LZ4/Snappy compression to cut wire and disk load by 3–4x.',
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
    fullDescription:
      'Counting video views or likes at 100k+ peak QPS is a classic hot-row trap. If a viral video gets 50,000 views per second and you run UPDATE videos SET views = views + 1, every transaction contends on the same row lock. Instead, buffer raw view events in Kafka, aggregate them in 5–10 second tumbling windows in Flink/Spark Streaming (or sharded Redis counters), and flush one batched increment per video to the database.',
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
    fullDescription:
      'Location tracking generates massive write QPS (250k+ writes/sec) with very short data value—where a driver was 2 minutes ago does not matter for live dispatch. Keeping active driver cells in memory-first geo-sharded grids (like H3 hexagons) lets matching queries find nearby drivers in single-digit milliseconds without disk seeks, while sampled trajectories are archived asynchronously to a lakehouse for ETA model training.',
  },
];


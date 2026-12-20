export interface ResourceItem {
  id: string;
  type: 'Website' | 'YouTube';
  title: string;
  url: string;
  summary: string;
}

export const LEARNING_RESOURCES: ResourceItem[] = [
  { id: 'r1', type: 'Website', title: 'Designed to Scale (40 Animated Lessons)', url: 'https://designed-to-scale.vercel.app/#/design-news-feed/9', summary: '9 modules: Request lifecycle, Napkin Math, Sharding, Consistent Hashing, Batch & Stream, News Feed, Chat.' },
  { id: 'r2', type: 'Website', title: 'Protocol Explorer (39 Visual Protocols)', url: 'https://protocol-explorer-alpha.vercel.app/', summary: 'Packet-by-packet HTTP, HTTPS, WebSocket, QUIC, TCP, UDP, DNS, TLS, Reverse Proxy.' },
  { id: 'r3', type: 'Website', title: 'Byte Sized Algorithms (86 Visual Lessons)', url: 'https://bytesizedalgorithms.com/', summary: 'Isometric step-by-step DSA animations across 14 chapters.' },
  { id: 'r4', type: 'Website', title: 'Backend from First Principles (27 Chapters)', url: 'https://backend-from-first-principle.vercel.app/', summary: 'Deep engineering field manual: Databases, Caching, Queues, Scaling, Concurrency, Kafka.' },
  { id: 'r5', type: 'YouTube', title: 'Latency Numbers Programmer Should Know (ByteByteGo)', url: 'https://www.youtube.com/watch?v=FqR5vESuKe0', summary: '2020s order-of-magnitude latency ladder from CPU registers to cloud WAN.' },
  { id: 'r6', type: 'YouTube', title: 'Data Engineering System Design Complete Guide', url: 'https://www.youtube.com/watch?v=r58Cf_kc_bY', summary: '6-step DE framework, Lambda/Kappa, Medallion, Parquet/Avro, Iceberg/Delta, Uber walkthrough.' },
  { id: 'r7', type: 'YouTube', title: 'Scenario-Based Data Engineering Interview Questions', url: 'https://www.youtube.com/watch?v=hHUyPWKQi3A', summary: 'Real ETL failures, late-arriving data, PySpark optimization, partitioning.' },
  { id: 'r8', type: 'YouTube', title: 'Distributed Logging & Metrics (Jordan has no life)', url: 'https://www.youtube.com/watch?v=p_q-n09B8KA', summary: 'Senior/Staff distributed systems whiteboard walkthrough.' },
  { id: 'r9', type: 'Website', title: 'System Design Primer', url: 'https://github.com/donnemartin/system-design-primer', summary: 'A practical reference for designing scalable systems.' },
  { id: 'r10', type: 'Website', title: 'Hello Interview — System Design in a Hurry', url: 'https://www.hellointerview.com/learn/system-design/in-a-hurry/introduction', summary: 'A structured interview framework and concise design concepts.' },
  { id: 'r11', type: 'Website', title: 'Google SRE Book', url: 'https://sre.google/sre-book/table-of-contents/', summary: 'Reliability, service objectives, incident response and production engineering.' },
  { id: 'r12', type: 'YouTube', title: 'URL Shortener — Jordan has no life', url: 'https://www.youtube.com/watch?v=xFeWVugaouk', summary: 'Walk through a URL shortener architecture.' },
  { id: 'r13', type: 'YouTube', title: 'Notification Service — Jordan has no life', url: 'https://www.youtube.com/watch?v=J-5JozlYIqI', summary: 'Explore reliable notification delivery and scale.' },
  { id: 'r14', type: 'YouTube', title: 'Kafka in 10 Minutes — Darshil Parmar', url: 'https://www.youtube.com/watch?v=Ydts27Qa8H0', summary: 'A concise Kafka introduction.' },
  { id: 'r15', type: 'YouTube', title: 'Airflow in 10 Minutes — Darshil Parmar', url: 'https://www.youtube.com/watch?v=5peQThvQmQk', summary: 'DAGs, scheduling and orchestration fundamentals.' },
];

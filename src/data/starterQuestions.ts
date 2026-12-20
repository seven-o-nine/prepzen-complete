export interface PrepQuestion {
  id: string;
  track: 'DSA' | 'LLD' | 'HLD' | 'SD_TRICKS' | 'BEHAVIORAL' | 'FUN_GAMING' | 'DATA_ENG' | 'DE_HLD';
  title: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  topic: string;
  est_minutes: number;
  external_url?: string;
  source_sheet?: string;
  prompts: {
    conversation: string;
    walkthrough_and_solution: string;
    interviewer_questions: string;
  };
  cue_card: {
    open: string;
    tradeoff: string;
    bottleneck: string;
    close: string;
  };
}

const defaultCue = {
  open: "Before jumping in, let me clarify scale, latency SLA, and edge cases...",
  tradeoff: "Option A gives lower latency, while Option B is simpler to backfill/maintain. Given our SLA, I'll start with...",
  bottleneck: "If traffic spikes 10x or a hot key hits one partition, the first thing that breaks is...",
  close: "To make this production-ready, I'd add observability, dead-letter queues, and idempotent retries."
};

export const STARTER_QUESTIONS: PrepQuestion[] = [
  {
    id: 'dsa-two-sum',
    track: 'DSA',
    title: 'Two Sum',
    difficulty: 'Easy',
    topic: 'Arrays & Hashing',
    est_minutes: 15,
    prompts: {
      conversation: "Act as a Senior Google/Databricks interviewer. Give me 'Two Sum' in Java with constraints only. Wait for my clarifying questions and Master Pattern + Brute -> Optimal before coding.",
      walkthrough_and_solution: "Show step-by-step how the interview conversation should go for 'Two Sum' in Java, followed by the clean O(N) solution and 1 L5 follow-up twist.",
      interviewer_questions: "Give me 3 sharp clarifying questions to ask before coding 'Two Sum', plus 2 smart questions to ask the interviewer at the end."
    },
    cue_card: defaultCue
  },
  {
    id: 'de-spark-skew',
    track: 'DATA_ENG',
    title: 'Spark: Debugging Data Skew, OOM Executors & 200GB Shuffle Spills',
    difficulty: 'Hard',
    topic: 'Apache Spark Tuning',
    est_minutes: 30,
    prompts: {
      conversation: "Act as a Staff Data Engineer interviewing a 6 YoE Data Engineer. Give me a realistic production incident where a Spark job fails with OOM and 200GB shuffle spill. Probe my debugging steps one question at a time.",
      walkthrough_and_solution: "Walk through how a 6 YoE Data Engineer should narrate debugging Spark skew/OOM (Spark UI -> Salting / AQE / Broadcast Join thresholds) and give the complete solution.",
      interviewer_questions: "Give me 3 smart clarifying questions about the cluster/data before diagnosing Spark skew, plus 2 questions to ask about their Spark/Databricks platform."
    },
    cue_card: defaultCue
  },
  {
    id: 'de-hld-clickstream',
    track: 'DE_HLD',
    title: 'Design a Real-Time Clickstream & Fraud Analytics Pipeline',
    difficulty: 'Hard',
    topic: 'Kafka + Spark Streaming + OLAP',
    est_minutes: 45,
    prompts: {
      conversation: "Act as a Staff Data Engineer running a 45-min DE System Design round: 'Design a Real-Time Clickstream & Fraud Analytics Pipeline'. Let me drive requirements, napkin math, ingestion, watermarking, and OLAP serving.",
      walkthrough_and_solution: "Show the ideal 45-min conversation flow (0-5m math, 5-15m Kafka/Spark Streaming, 15-40m late events, watermarking, RocksDB state, OLAP) and the complete architecture.",
      interviewer_questions: "Give me 4 scoping questions for the first 3 minutes of this DE HLD round and 2 Staff-level questions for the interviewer at the end."
    },
    cue_card: defaultCue
  },
  {
    id: 'lld-rate-limiter',
    track: 'LLD',
    title: 'Design a Thread-Safe Rate Limiter (Java)',
    difficulty: 'Medium',
    topic: 'Concurrency & Strategy Pattern',
    est_minutes: 45,
    prompts: {
      conversation: "Act as a Staff Engineer running a 45-min Java LLD interview for 'Design a Thread-Safe Rate Limiter'. Start with a 1-sentence prompt and probe requirements, interfaces, and locks.",
      walkthrough_and_solution: "Show the step-by-step LLD conversation flow and complete thread-safe Java implementation (Token Bucket / Sliding Window).",
      interviewer_questions: "Give me 4 upfront clarifying questions for Rate Limiter LLD and 2 questions to ask about their Java code review culture."
    },
    cue_card: defaultCue
  },
  {
    id: 'beh-hardest-outage',
    track: 'BEHAVIORAL',
    title: 'Tell me about the hardest production incident you resolved',
    difficulty: 'Medium',
    topic: 'Ownership & Debugging',
    est_minutes: 20,
    prompts: {
      conversation: "Act as a Bar-Raiser EM. Ask me about my hardest production incident, enforce a 2-minute STAR answer, cut 'we' fluff, and ask 2 skeptical follow-ups.",
      walkthrough_and_solution: "Show the ideal L5 STAR structure for a production outage story with a crisp 2-minute template.",
      interviewer_questions: "Give me 3 sharp questions to ask a Hiring Manager to evaluate on-call health and engineering culture."
    },
    cue_card: defaultCue
  },
  {
    id: 'fun-leaderboard',
    track: 'FUN_GAMING',
    title: 'Design a Real-Time Gaming Leaderboard (Redis Sorted Sets)',
    difficulty: 'Medium',
    topic: 'Gaming Scale & Redis ZSET',
    est_minutes: 25,
    prompts: {
      conversation: "Let's do a fun design jam on a Real-Time Gaming Leaderboard for 10M players. Pitch the rules and guide me with 1 fun twist at a time.",
      walkthrough_and_solution: "Show how to talk through a Gaming Leaderboard creatively and give the clean Redis ZSET + sharding solution.",
      interviewer_questions: "Give me 3 fun clarifying questions to make a Gaming Leaderboard round feel like a collaborative design jam."
    },
    cue_card: defaultCue
  }
];

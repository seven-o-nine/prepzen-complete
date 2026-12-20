import archive from './archiveQuestions.json';
import { STARTER_QUESTIONS, type PrepQuestion } from './starterQuestions';
import { normalizeQuestion } from '../lib/questions';
import { mergeQuestions } from '../lib/study';
const de = [
 ['de-spark-skew','Spark: Debugging Data Skew, OOM Executors & 200GB Shuffle Spills','Apache Spark Tuning'],
 ['de-stream-state','Spark Streaming: Watermarks, RocksDB State & Backpressure','Streaming State'],
 ['de-kafka-skew','Kafka: Partition Skew, Rebalancing & Log Compaction','Kafka Operations'],
 ['de-airflow-backfill','Airflow: Backfill Storms, XCom & Idempotent DAGs','Airflow Reliability'],
 ['de-hive-files','Hive & HDFS: Small Files and CBO Failures','Hive / Hadoop'],
 ['de-formats','Choosing Parquet vs ORC vs Avro','Storage Formats'],
 ['de-lakehouse-acid','Delta, Iceberg & Hudi: ACID and Compaction','Lakehouse Tables'],
 ['de-sql-scd2','Senior SQL: Window Functions & SCD Type 2','SQL Modeling'],
 ['de-nosql-hot','NoSQL: Partition Keys and Hot Partitions','NoSQL Design'],
 ['de-contracts','Data Quality, Contracts & Schema Evolution','Data Reliability'],
 ['de-spark-cost','Cut Spark Cost Without Breaking the SLA','Cost Optimization'],
 ['de-revenue-incident','Yesterday’s Gold Table Is Missing 15% Revenue','Incident Debugging']
];
const hld = [
 ['de-hld-clickstream','Design a Real-Time Clickstream & Fraud Analytics Pipeline','Kafka → Spark Streaming → OLAP'],
 ['de-hld-medallion','Design a Multi-TB Medallion Lakehouse','Airflow + Spark + Iceberg / Hive'],
 ['de-hld-cdc','Design a CDC Ingestion Platform for 50 Microservices','CDC → Warehouse'],
 ['de-hld-attribution','Design Real-Time Ad Attribution & Deduplication','Event-Time Processing'],
 ['de-hld-feature-store','Design an ML Feature Store','Offline Parquet + Online Redis / DynamoDB'],
 ['de-hld-logging','Design a Petabyte Logging & Observability Pipeline','Logging at Scale'],
 ['de-hld-lineage','Design a Data Quality & Lineage Platform','Quality and Lineage'],
 ['de-hld-payments','Design High-Throughput Payment Reconciliation','Financial Data Reliability']
];
const scenarios = [...de.map(([id,title,topic]) => normalizeQuestion({id,title,topic,track:'DATA_ENG',difficulty:'Hard',est_minutes:30})), ...hld.map(([id,title,topic])=>normalizeQuestion({id,title,topic,track:'DE_HLD',difficulty:'Hard',est_minutes:45}))].filter(Boolean) as PrepQuestion[];
const base = archive.map(normalizeQuestion).filter(Boolean) as PrepQuestion[];
export const CATALOG = mergeQuestions(mergeQuestions(base, STARTER_QUESTIONS).questions, scenarios).questions;

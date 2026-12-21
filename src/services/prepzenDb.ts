import { getApps, getApp } from 'firebase/app';
import {
  getFirestore,
  doc,
  getDoc,
  getDocs,
  setDoc,
  deleteDoc,
  collection,
  writeBatch,
  query,
  orderBy,
  limit,
  onSnapshot,
  type Firestore,
} from 'firebase/firestore';
import {
  LATENCY_NUMBERS,
  WHAT_TO_USE_PLAYBOOK,
  COMMON_DESIGN_MISTAKES,
  DB_PITFALLS,
  PRODUCTION_INCIDENTS,
  LIMITS_AND_SIZES,
  DB_CHOOSER_MATRIX,
  type LatencyEntry,
  type PlaybookRule,
  type MistakeItem,
  type DbPitfall,
  type ProductionIncident,
  type LimitSizeRow,
  type DbChooserRow,
} from '../data/sdHandbook';
import {
  SYSTEM_SCALE_BENCHMARKS,
  ESTIMATION_KEYWORDS,
  SCALE_WALKTHROUGHS,
  type SystemScaleBenchmark,
  type KeywordRule,
  type ScaleWalkthrough,
} from '../data/scaleEstimationData';
import { DB_CATALOG, SLOT_ALTERNATIVES, type ComponentSlot, type DbEngineSpec } from '../data/dbCatalog';
import {
  PAPERS_SHELF_SOURCE_URL,
  MASTER_PAPER_GEMINI_PROMPT,
  INTERACTIVE_SYSTEM_GEMINI_PROMPT,
  PAPERS_SHELF_ITEMS,
  type PaperShelfItem,
} from '../data/papersShelf';
import { STORAGE_ENCYCLOPEDIA, type StorageSystemEntry } from '../data/storageEncyclopedia';
import { DDIA_CHAPTERS, type BookChapter } from '../data/ddiaBook';
import { DB_INTERNALS_CHAPTERS } from '../data/dbInternalsBook';

export interface BehaviouralQuestion {
  id: string;
  competency: string;
  question: string;
  starPrompt: string;
  keySignals: string[];
  fullDescription?: string;
}

export const SEED_BEHAVIOURAL_QUESTIONS: BehaviouralQuestion[] = [
  {
    id: 'bq-1',
    competency: 'Ownership & Incident Response',
    question: 'Tell me about a production incident or data pipeline failure you owned. How did you diagnose and prevent a repeat?',
    starPrompt:
      'Situation: p99 spike or broken ETL/Kafka lag. Task: restore SLA. Action: root-cause isolation, backfill/idempotency fix, alerting. Result: MTTR & recurrence drop.',
    keySignals: ['Blameless RCA', 'Idempotent replay/backfill', 'Guardrails & runbooks'],
    fullDescription:
      'At an L5/E5 bar, interviewers do not want a hero story where you simply restarted a pod. Walk them through how you narrowed the blast radius using telemetry (metrics, logs, query tags, partition lag), how you stabilized service quickly before hunting the root cause, how you ran a safe idempotent replay/backfill without corrupting downstream tables, and what durable guardrail (alert threshold, circuit breaker, runbook, or automated test) ensured that class of outage could not happen again.',
  },
  {
    id: 'bq-2',
    competency: 'Technical Trade-offs',
    question: 'Describe a time you chose a simpler or pragmatic architecture over a technically "fresher" one.',
    starPrompt:
      'Frame the scale/latency constraints, cost/operational burden, why you rejected over-engineering, and how you left an upgrade path.',
    keySignals: ['Quantified constraints', 'Operational toil awareness', 'Reversible decisions'],
    fullDescription:
      'Senior engineers are evaluated on judgment, not buzzword density. Anchor your story in concrete numbers (QPS, p99 SLA, team size, delivery timeline). Explain what shiny architecture you rejected (for example, adding a new distributed store or event mesh when PostgreSQL/Redis handled 10x projected load), quantify the operational toil saved, and describe the clean abstraction boundary that lets you swap components later if growth warrants it.',
  },
  {
    id: 'bq-3',
    competency: 'Disagreement & Alignment',
    question: 'Tell me about a disagreement with a teammate or tech lead on API design, schema, or architecture.',
    starPrompt:
      'Show data-backed prototyping or RFC comparison, listening to constraints, and either converging or escalating cleanly with documented trade-offs.',
    keySignals: ['Steel-manning other view', 'Disagree & commit', 'Zero ego'],
    fullDescription:
      'Keep the tone respectful and objective. Articulate why the other engineer held their view (steel-man their constraint, such as latency, deadline, or backward compatibility). Show how you resolved it with evidence—a short RFC, benchmark, or prototype—rather than opinion. If the decision went against your preference, explain how you committed fully to execution while documenting the trade-off and monitoring trigger.',
  },
];

export interface SdHandbookDoc {
  latencyNumbers: LatencyEntry[];
  playbookRules: PlaybookRule[];
  designMistakes: MistakeItem[];
  dbPitfalls: DbPitfall[];
  prodIncidents: ProductionIncident[];
  limitsAndSizes: LimitSizeRow[];
  dbChooserMatrix: DbChooserRow[];
  updatedAt?: number;
}

export interface ScaleEstimationDoc {
  benchmarks: SystemScaleBenchmark[];
  keywords: KeywordRule[];
  walkthroughs: ScaleWalkthrough[];
  updatedAt?: number;
}

export interface DbCatalogDoc {
  engines: DbEngineSpec[];
  slotAlternatives: Record<ComponentSlot, { label: string; options: string[] }>;
  updatedAt?: number;
}

export interface PapersShelfDoc {
  sourceUrl: string;
  masterPrompt: string;
  interactivePrompt: string;
  items: PaperShelfItem[];
  updatedAt?: number;
}

export interface BehaviouralDoc {
  questions: BehaviouralQuestion[];
  updatedAt?: number;
}

export interface UserLearningProgress {
  practicedBehaviouralIds: string[];
  masteredCardIds: string[];
  quizScore: number;
  quizAnswered: number;
  quizStreak: number;
  updatedAt: number;
}

export interface PomodoroProjectRecord {
  id: string;
  name: string;
  targetMinutes: number;
  completedMinutes: number;
  sessionsCompleted: number;
  notes: string;
  updatedAt?: number;
}

export interface PomodoroSessionRecord {
  id: string;
  projectId: string;
  projectName: string;
  minutes: number;
  phase: 'FOCUS';
  completedAt: number;
}

export interface TimerSettingsRecord {
  focusMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
  longBreakInterval: number;
  autoStartBreak: boolean;
  autoStartFocus: boolean;
  fullScreenOnStart: boolean;
  soundEnabled: boolean;
  soundType: 'chime' | 'bell' | 'beep';
  updatedAt?: number;
}

export interface PrepZenCompleteData {
  sdHandbook: SdHandbookDoc;
  scaleEstimation: ScaleEstimationDoc;
  dbCatalog: DbCatalogDoc;
  papersShelf: PapersShelfDoc;
  behavioural: BehaviouralDoc;
  storageSystems: StorageSystemEntry[];
  ddiaChapters: BookChapter[];
  dbInternalsChapters: BookChapter[];
}

export interface DbCountsSummary {
  catalogDocs: number;
  storageSystems: number;
  ddiaChapters: number;
  dbInternalsChapters: number;
  userBookmarks: number;
  userProjects: number;
  userSessions: number;
  hasUserProgress: boolean;
  hasUserTimerSettings: boolean;
  lastSeededAt: number | null;
  seededBy: string | null;
}

export const DEFAULT_COMPLETE_DATA: PrepZenCompleteData = {
  sdHandbook: {
    latencyNumbers: LATENCY_NUMBERS,
    playbookRules: WHAT_TO_USE_PLAYBOOK,
    designMistakes: COMMON_DESIGN_MISTAKES,
    dbPitfalls: DB_PITFALLS,
    prodIncidents: PRODUCTION_INCIDENTS,
    limitsAndSizes: LIMITS_AND_SIZES,
    dbChooserMatrix: DB_CHOOSER_MATRIX,
  },
  scaleEstimation: {
    benchmarks: SYSTEM_SCALE_BENCHMARKS,
    keywords: ESTIMATION_KEYWORDS,
    walkthroughs: SCALE_WALKTHROUGHS,
  },
  dbCatalog: {
    engines: DB_CATALOG,
    slotAlternatives: SLOT_ALTERNATIVES,
  },
  papersShelf: {
    sourceUrl: PAPERS_SHELF_SOURCE_URL,
    masterPrompt: MASTER_PAPER_GEMINI_PROMPT,
    interactivePrompt: INTERACTIVE_SYSTEM_GEMINI_PROMPT,
    items: PAPERS_SHELF_ITEMS,
  },
  behavioural: {
    questions: SEED_BEHAVIOURAL_QUESTIONS,
  },
  storageSystems: STORAGE_ENCYCLOPEDIA,
  ddiaChapters: DDIA_CHAPTERS,
  dbInternalsChapters: DB_INTERNALS_CHAPTERS,
};

export const DEFAULT_LEARNING_PROGRESS: UserLearningProgress = {
  practicedBehaviouralIds: [],
  masteredCardIds: [],
  quizScore: 0,
  quizAnswered: 0,
  quizStreak: 0,
  updatedAt: 0,
};

export const DEFAULT_TIMER_SETTINGS: TimerSettingsRecord = {
  focusMinutes: 25,
  shortBreakMinutes: 5,
  longBreakMinutes: 15,
  longBreakInterval: 4,
  autoStartBreak: false,
  autoStartFocus: false,
  fullScreenOnStart: true,
  soundEnabled: true,
  soundType: 'chime',
};

export const DEFAULT_POMO_PROJECTS: PomodoroProjectRecord[] = [
  {
    id: 'proj-dsa',
    name: 'DSA Master Patterns (Java)',
    targetMinutes: 600,
    completedMinutes: 0,
    sessionsCompleted: 0,
    notes: 'Striver 180 sheet & concurrency drills',
    updatedAt: 0,
  },
  {
    id: 'proj-hld',
    name: 'System Design & DDIA',
    targetMinutes: 450,
    completedMinutes: 0,
    sessionsCompleted: 0,
    notes: 'HLD mocks, storage engines, and scale math',
    updatedAt: 0,
  },
];

export function getDb(): Firestore | null {
  if (getApps().length === 0) return null;
  return getFirestore(getApp());
}

/**
 * Strip `undefined` recursively because Firestore rejects `undefined` property values.
 */
function stripUndefined<T>(val: T): T {
  return JSON.parse(JSON.stringify(val)) as T;
}

export async function fetchCompleteCatalogFromDb(): Promise<{
  data: PrepZenCompleteData;
  isFromFirestore: boolean;
  lastSeededAt: number | null;
  error?: string;
}> {
  const db = getDb();
  if (!db) {
    return {
      data: DEFAULT_COMPLETE_DATA,
      isFromFirestore: false,
      lastSeededAt: null,
      error: 'Firebase app not initialized.',
    };
  }

  try {
    const [
      metaSnap,
      sdSnap,
      scaleSnap,
      dbCatSnap,
      papersSnap,
      behSnap,
      storageSnap,
      ddiaSnap,
      dbiSnap,
    ] = await Promise.all([
      getDoc(doc(db, 'catalog', 'meta')),
      getDoc(doc(db, 'catalog', 'sdHandbook')),
      getDoc(doc(db, 'catalog', 'scaleEstimation')),
      getDoc(doc(db, 'catalog', 'dbCatalog')),
      getDoc(doc(db, 'catalog', 'papersShelf')),
      getDoc(doc(db, 'catalog', 'behavioural')),
      getDocs(collection(db, 'storageSystems')),
      getDocs(collection(db, 'books', 'ddia', 'chapters')),
      getDocs(collection(db, 'books', 'db-internals', 'chapters')),
    ]);

    const anyRemote =
      metaSnap.exists() ||
      sdSnap.exists() ||
      scaleSnap.exists() ||
      dbCatSnap.exists() ||
      papersSnap.exists() ||
      behSnap.exists() ||
      !storageSnap.empty ||
      !ddiaSnap.empty ||
      !dbiSnap.empty;

    const storageList: StorageSystemEntry[] = [];
    storageSnap.forEach((d) => storageList.push(d.data() as StorageSystemEntry));
    storageList.sort((a, b) => a.name.localeCompare(b.name));

    const ddiaList: BookChapter[] = [];
    ddiaSnap.forEach((d) => ddiaList.push(d.data() as BookChapter));
    ddiaList.sort((a, b) => a.number - b.number);

    const dbiList: BookChapter[] = [];
    dbiSnap.forEach((d) => dbiList.push(d.data() as BookChapter));
    dbiList.sort((a, b) => a.number - b.number);

    const merged: PrepZenCompleteData = {
      sdHandbook: sdSnap.exists()
        ? (sdSnap.data() as SdHandbookDoc)
        : DEFAULT_COMPLETE_DATA.sdHandbook,
      scaleEstimation: scaleSnap.exists()
        ? (scaleSnap.data() as ScaleEstimationDoc)
        : DEFAULT_COMPLETE_DATA.scaleEstimation,
      dbCatalog: dbCatSnap.exists()
        ? (dbCatSnap.data() as DbCatalogDoc)
        : DEFAULT_COMPLETE_DATA.dbCatalog,
      papersShelf: papersSnap.exists()
        ? (papersSnap.data() as PapersShelfDoc)
        : DEFAULT_COMPLETE_DATA.papersShelf,
      behavioural: behSnap.exists()
        ? (behSnap.data() as BehaviouralDoc)
        : DEFAULT_COMPLETE_DATA.behavioural,
      storageSystems: storageList.length > 0 ? storageList : DEFAULT_COMPLETE_DATA.storageSystems,
      ddiaChapters: ddiaList.length > 0 ? ddiaList : DEFAULT_COMPLETE_DATA.ddiaChapters,
      dbInternalsChapters: dbiList.length > 0 ? dbiList : DEFAULT_COMPLETE_DATA.dbInternalsChapters,
    };

    const meta = metaSnap.exists() ? (metaSnap.data() as { lastSeededAt?: number }) : null;
    return {
      data: merged,
      isFromFirestore: anyRemote,
      lastSeededAt: typeof meta?.lastSeededAt === 'number' ? meta.lastSeededAt : null,
    };
  } catch (err: unknown) {
    return {
      data: DEFAULT_COMPLETE_DATA,
      isFromFirestore: false,
      lastSeededAt: null,
      error: err instanceof Error ? err.message : 'Failed to load catalog from Firestore.',
    };
  }
}

/**
 * Seeds the ENTIRE PrepZen curriculum, encyclopedias, books, papers, and handbooks to Firestore.
 * Admin-only (enforced by firestore.rules).
 */
export async function seedCompleteDatabase(seededByEmail: string): Promise<{ docsWritten: number }> {
  const db = getDb();
  if (!db) throw new Error('Firebase app is not initialized.');

  const now = Date.now();
  const operations: Array<{ path: string[]; data: Record<string, unknown> }> = [];

  // 1. Core catalog documents
  operations.push({
    path: ['catalog', 'sdHandbook'],
    data: stripUndefined({ ...DEFAULT_COMPLETE_DATA.sdHandbook, updatedAt: now }),
  });
  operations.push({
    path: ['catalog', 'scaleEstimation'],
    data: stripUndefined({ ...DEFAULT_COMPLETE_DATA.scaleEstimation, updatedAt: now }),
  });
  operations.push({
    path: ['catalog', 'dbCatalog'],
    data: stripUndefined({ ...DEFAULT_COMPLETE_DATA.dbCatalog, updatedAt: now }),
  });
  operations.push({
    path: ['catalog', 'papersShelf'],
    data: stripUndefined({ ...DEFAULT_COMPLETE_DATA.papersShelf, updatedAt: now }),
  });
  operations.push({
    path: ['catalog', 'behavioural'],
    data: stripUndefined({ ...DEFAULT_COMPLETE_DATA.behavioural, updatedAt: now }),
  });

  // 2. Storage Encyclopedia (1 document per storage/cache/queue/lakehouse system)
  for (const sys of STORAGE_ENCYCLOPEDIA) {
    operations.push({
      path: ['storageSystems', sys.id],
      data: stripUndefined({ ...sys, updatedAt: now }),
    });
  }

  // 3. Books & Chapters
  operations.push({
    path: ['books', 'ddia'],
    data: {
      id: 'ddia',
      title: 'Designing Data-Intensive Applications',
      author: 'Martin Kleppmann',
      chapterCount: DDIA_CHAPTERS.length,
      updatedAt: now,
    },
  });
  for (const ch of DDIA_CHAPTERS) {
    operations.push({
      path: ['books', 'ddia', 'chapters', ch.id],
      data: stripUndefined({ ...ch, updatedAt: now }),
    });
  }

  operations.push({
    path: ['books', 'db-internals'],
    data: {
      id: 'db-internals',
      title: 'Database Internals',
      author: 'Alex Petrov',
      chapterCount: DB_INTERNALS_CHAPTERS.length,
      updatedAt: now,
    },
  });
  for (const ch of DB_INTERNALS_CHAPTERS) {
    operations.push({
      path: ['books', 'db-internals', 'chapters', ch.id],
      data: stripUndefined({ ...ch, updatedAt: now }),
    });
  }

  // 4. Meta document
  operations.push({
    path: ['catalog', 'meta'],
    data: {
      schemaVersion: 2,
      lastSeededAt: now,
      seededBy: seededByEmail,
      counts: {
        storageSystems: STORAGE_ENCYCLOPEDIA.length,
        ddiaChapters: DDIA_CHAPTERS.length,
        dbInternalsChapters: DB_INTERNALS_CHAPTERS.length,
        latencyNumbers: LATENCY_NUMBERS.length,
        benchmarks: SYSTEM_SCALE_BENCHMARKS.length,
        papers: PAPERS_SHELF_ITEMS.length,
        incidents: PRODUCTION_INCIDENTS.length,
        behavioural: SEED_BEHAVIOURAL_QUESTIONS.length,
      },
    },
  });

  // Commit in chunks of <= 400 (Firestore hard limit is 500 writes/batch)
  const chunkSize = 400;
  for (let i = 0; i < operations.length; i += chunkSize) {
    const chunk = operations.slice(i, i + chunkSize);
    const batch = writeBatch(db);
    for (const op of chunk) {
      const ref = doc(db, op.path[0], ...op.path.slice(1));
      batch.set(ref, op.data);
    }
    await batch.commit();
  }

  return { docsWritten: operations.length };
}

export async function saveCatalogDoc(
  docId: 'sdHandbook' | 'scaleEstimation' | 'dbCatalog' | 'papersShelf' | 'behavioural',
  payload: Record<string, unknown>
): Promise<void> {
  const db = getDb();
  if (!db) throw new Error('Firebase app is not initialized.');
  await setDoc(doc(db, 'catalog', docId), stripUndefined({ ...payload, updatedAt: Date.now() }));
}

export async function saveStorageSystemDoc(entry: StorageSystemEntry): Promise<void> {
  const db = getDb();
  if (!db) throw new Error('Firebase app is not initialized.');
  await setDoc(doc(db, 'storageSystems', entry.id), stripUndefined({ ...entry, updatedAt: Date.now() }));
}

export async function deleteStorageSystemDoc(id: string): Promise<void> {
  const db = getDb();
  if (!db) throw new Error('Firebase app is not initialized.');
  await deleteDoc(doc(db, 'storageSystems', id));
}

export async function fetchDbCounts(uid: string | null): Promise<DbCountsSummary> {
  const db = getDb();
  if (!db) {
    return {
      catalogDocs: 0,
      storageSystems: 0,
      ddiaChapters: 0,
      dbInternalsChapters: 0,
      userBookmarks: 0,
      userProjects: 0,
      userSessions: 0,
      hasUserProgress: false,
      hasUserTimerSettings: false,
      lastSeededAt: null,
      seededBy: null,
    };
  }

  const [catSnap, stSnap, ddiaSnap, dbiSnap, metaSnap] = await Promise.all([
    getDocs(collection(db, 'catalog')),
    getDocs(collection(db, 'storageSystems')),
    getDocs(collection(db, 'books', 'ddia', 'chapters')),
    getDocs(collection(db, 'books', 'db-internals', 'chapters')),
    getDoc(doc(db, 'catalog', 'meta')),
  ]);

  let userBookmarks = 0;
  let userProjects = 0;
  let userSessions = 0;
  let hasUserProgress = false;
  let hasUserTimerSettings = false;

  if (uid) {
    const [bmSnap, projSnap, sessSnap, progSnap, timerSnap] = await Promise.all([
      getDocs(collection(db, 'users', uid, 'bookmarks')),
      getDocs(collection(db, 'users', uid, 'pomodoroProjects')),
      getDocs(collection(db, 'users', uid, 'pomodoroSessions')),
      getDoc(doc(db, 'users', uid, 'progress', 'learning')),
      getDoc(doc(db, 'users', uid, 'settings', 'timer')),
    ]);
    userBookmarks = bmSnap.size;
    userProjects = projSnap.size;
    userSessions = sessSnap.size;
    hasUserProgress = progSnap.exists();
    hasUserTimerSettings = timerSnap.exists();
  }

  const meta = metaSnap.exists() ? (metaSnap.data() as { lastSeededAt?: number; seededBy?: string }) : null;
  return {
    catalogDocs: catSnap.size,
    storageSystems: stSnap.size,
    ddiaChapters: ddiaSnap.size,
    dbInternalsChapters: dbiSnap.size,
    userBookmarks,
    userProjects,
    userSessions,
    hasUserProgress,
    hasUserTimerSettings,
    lastSeededAt: typeof meta?.lastSeededAt === 'number' ? meta.lastSeededAt : null,
    seededBy: meta?.seededBy || null,
  };
}

// ---------- Per-User Learning Progress ----------
export function subscribeUserProgress(
  uid: string,
  onData: (progress: UserLearningProgress) => void,
  onError: (msg: string) => void
): () => void {
  const db = getDb();
  if (!db) return () => {};
  return onSnapshot(
    doc(db, 'users', uid, 'progress', 'learning'),
    (snap) => {
      if (snap.exists()) {
        const d = snap.data() as Partial<UserLearningProgress>;
        onData({
          practicedBehaviouralIds: Array.isArray(d.practicedBehaviouralIds) ? d.practicedBehaviouralIds : [],
          masteredCardIds: Array.isArray(d.masteredCardIds) ? d.masteredCardIds : [],
          quizScore: typeof d.quizScore === 'number' ? d.quizScore : 0,
          quizAnswered: typeof d.quizAnswered === 'number' ? d.quizAnswered : 0,
          quizStreak: typeof d.quizStreak === 'number' ? d.quizStreak : 0,
          updatedAt: typeof d.updatedAt === 'number' ? d.updatedAt : Date.now(),
        });
      }
    },
    (err) => onError(err.message)
  );
}

export async function saveUserProgress(uid: string, progress: UserLearningProgress): Promise<void> {
  const db = getDb();
  if (!db) return;
  await setDoc(doc(db, 'users', uid, 'progress', 'learning'), stripUndefined({ ...progress, updatedAt: Date.now() }));
}

// ---------- Per-User Pomodoro Projects, Sessions & Timer Settings ----------
export function subscribePomodoroProjects(
  uid: string,
  onData: (projects: PomodoroProjectRecord[]) => void,
  onError: (msg: string) => void
): () => void {
  const db = getDb();
  if (!db) return () => {};
  return onSnapshot(
    collection(db, 'users', uid, 'pomodoroProjects'),
    (snap) => {
      const items: PomodoroProjectRecord[] = [];
      snap.forEach((d) => items.push(d.data() as PomodoroProjectRecord));
      items.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
      onData(items);
    },
    (err) => onError(err.message)
  );
}

export async function savePomodoroProject(uid: string, project: PomodoroProjectRecord): Promise<void> {
  const db = getDb();
  if (!db) return;
  await setDoc(
    doc(db, 'users', uid, 'pomodoroProjects', project.id),
    stripUndefined({ ...project, updatedAt: Date.now() })
  );
}

export async function deletePomodoroProject(uid: string, projectId: string): Promise<void> {
  const db = getDb();
  if (!db) return;
  await deleteDoc(doc(db, 'users', uid, 'pomodoroProjects', projectId));
}

export function subscribePomodoroSessions(
  uid: string,
  onData: (sessions: PomodoroSessionRecord[]) => void,
  onError: (msg: string) => void
): () => void {
  const db = getDb();
  if (!db) return () => {};
  const q = query(collection(db, 'users', uid, 'pomodoroSessions'), orderBy('completedAt', 'desc'), limit(50));
  return onSnapshot(
    q,
    (snap) => {
      const list: PomodoroSessionRecord[] = [];
      snap.forEach((d) => list.push(d.data() as PomodoroSessionRecord));
      onData(list);
    },
    (err) => onError(err.message)
  );
}

export async function logPomodoroSession(uid: string, session: PomodoroSessionRecord): Promise<void> {
  const db = getDb();
  if (!db) return;
  await setDoc(doc(db, 'users', uid, 'pomodoroSessions', session.id), stripUndefined(session));
}

export function subscribeTimerSettings(
  uid: string,
  onData: (settings: TimerSettingsRecord) => void,
  onError: (msg: string) => void
): () => void {
  const db = getDb();
  if (!db) return () => {};
  return onSnapshot(
    doc(db, 'users', uid, 'settings', 'timer'),
    (snap) => {
      if (snap.exists()) {
        onData({ ...DEFAULT_TIMER_SETTINGS, ...(snap.data() as Partial<TimerSettingsRecord>) });
      }
    },
    (err) => onError(err.message)
  );
}

export async function saveTimerSettings(uid: string, settings: TimerSettingsRecord): Promise<void> {
  const db = getDb();
  if (!db) return;
  await setDoc(
    doc(db, 'users', uid, 'settings', 'timer'),
    stripUndefined({ ...settings, updatedAt: Date.now() })
  );
}

/**
 * One-click migration of ALL localStorage user data into Firestore under users/{uid}/...
 */
export async function migrateAllLocalUserDataToFirestore(uid: string): Promise<{
  bookmarks: number;
  projects: number;
  progressMerged: boolean;
  timerSettingsSaved: boolean;
}> {
  const db = getDb();
  if (!db) throw new Error('Firebase app is not initialized.');

  let bookmarksCount = 0;
  let projectsCount = 0;
  let progressMerged = false;
  let timerSettingsSaved = false;

  // 1. Collect bookmarks from both user-scoped and legacy keys
  const bmKeys = [`prepzen_bookmarks_user_${uid}`, 'prepzen_bookmarks_v1'];
  const seenUrls = new Set<string>();
  const batch = writeBatch(db);

  for (const key of bmKeys) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) continue;
      const items = JSON.parse(raw) as Array<{
        id?: string;
        title?: string;
        url?: string;
        track?: string;
        note?: string;
        createdAt?: number;
      }>;
      if (!Array.isArray(items)) continue;
      for (const b of items) {
        if (!b?.url || seenUrls.has(b.url)) continue;
        seenUrls.add(b.url);
        const id = b.id || `bm-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
        batch.set(
          doc(db, 'users', uid, 'bookmarks', id),
          stripUndefined({
            id,
            title: b.title || b.url,
            url: b.url,
            track: b.track || 'DE',
            note: b.note || undefined,
            createdAt: typeof b.createdAt === 'number' ? b.createdAt : Date.now(),
            updatedAt: Date.now(),
          }),
          { merge: true }
        );
        bookmarksCount += 1;
      }
    } catch {
      // ignore invalid JSON
    }
  }

  // 2. Collect Pomodoro projects from user-scoped or guest key
  const projKeys = [`prepzen_pomo_projects_${uid}`, 'prepzen_pomo_projects_guest', 'prepzen_pomo_projects_admin-local'];
  const seenProj = new Set<string>();
  for (const key of projKeys) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) continue;
      const items = JSON.parse(raw) as PomodoroProjectRecord[];
      if (!Array.isArray(items)) continue;
      for (const p of items) {
        if (!p?.id || !p?.name || seenProj.has(p.id)) continue;
        seenProj.add(p.id);
        batch.set(
          doc(db, 'users', uid, 'pomodoroProjects', p.id),
          stripUndefined({ ...p, updatedAt: Date.now() }),
          { merge: true }
        );
        projectsCount += 1;
      }
    } catch {
      // ignore invalid JSON
    }
  }

  // 3. Collect Pomodoro timer settings
  const settingsKeys = [`prepzen_pomo_settings_${uid}`, 'prepzen_pomo_settings_guest'];
  for (const key of settingsKeys) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) continue;
      const parsed = JSON.parse(raw) as Partial<TimerSettingsRecord>;
      batch.set(
        doc(db, 'users', uid, 'settings', 'timer'),
        stripUndefined({ ...DEFAULT_TIMER_SETTINGS, ...parsed, updatedAt: Date.now() }),
        { merge: true }
      );
      timerSettingsSaved = true;
      break;
    } catch {
      // ignore
    }
  }

  // 4. Collect practiced behavioural IDs & mastered flashcards
  try {
    const behRaw = localStorage.getItem('prepzen_behavioural_practiced_v1');
    const cardRaw = localStorage.getItem('prepzen_sd_cards_mastered_v1');
    const behIds = behRaw ? (JSON.parse(behRaw) as string[]) : [];
    const cardIds = cardRaw ? (JSON.parse(cardRaw) as string[]) : [];
    if (behIds.length > 0 || cardIds.length > 0) {
      batch.set(
        doc(db, 'users', uid, 'progress', 'learning'),
        stripUndefined({
          practicedBehaviouralIds: Array.isArray(behIds) ? behIds : [],
          masteredCardIds: Array.isArray(cardIds) ? cardIds : [],
          quizScore: 0,
          quizAnswered: 0,
          quizStreak: 0,
          updatedAt: Date.now(),
        }),
        { merge: true }
      );
      progressMerged = true;
    }
  } catch {
    // ignore
  }

  await batch.commit();
  return { bookmarks: bookmarksCount, projects: projectsCount, progressMerged, timerSettingsSaved };
}


import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext';
import {
  DEFAULT_COMPLETE_DATA,
  DEFAULT_LEARNING_PROGRESS,
  fetchCompleteCatalogFromDb,
  subscribeUserProgress,
  saveUserProgress,
  type PrepZenCompleteData,
  type UserLearningProgress,
} from '../services/prepzenDb';

const LOCAL_BEH_KEY = 'prepzen_behavioural_practiced_v1';
const LOCAL_CARDS_KEY = 'prepzen_sd_cards_mastered_v1';
const LOCAL_QUIZ_KEY = 'prepzen_sd_quiz_stats_v1';

interface PrepZenDataContextValue {
  data: PrepZenCompleteData;
  isFromFirestore: boolean;
  loadingCatalog: boolean;
  lastSeededAt: number | null;
  catalogError: string;
  refreshCatalog: () => Promise<void>;
  progress: UserLearningProgress;
  progressSyncState: 'CLOUD' | 'LOCAL' | 'ERROR';
  toggleBehaviouralPracticed: (id: string) => void;
  toggleMasteredCard: (cardId: string) => void;
  recordQuizAnswer: (isCorrect: boolean) => void;
}

const PrepZenDataContext = createContext<PrepZenDataContextValue | null>(null);

function loadLocalProgress(): UserLearningProgress {
  try {
    const behRaw = localStorage.getItem(LOCAL_BEH_KEY);
    const cardRaw = localStorage.getItem(LOCAL_CARDS_KEY);
    const quizRaw = localStorage.getItem(LOCAL_QUIZ_KEY);
    const quiz = quizRaw ? (JSON.parse(quizRaw) as { score?: number; answered?: number; streak?: number }) : {};
    return {
      practicedBehaviouralIds: behRaw ? (JSON.parse(behRaw) as string[]) : [],
      masteredCardIds: cardRaw ? (JSON.parse(cardRaw) as string[]) : [],
      quizScore: typeof quiz.score === 'number' ? quiz.score : 0,
      quizAnswered: typeof quiz.answered === 'number' ? quiz.answered : 0,
      quizStreak: typeof quiz.streak === 'number' ? quiz.streak : 0,
      updatedAt: 0,
    };
  } catch {
    return DEFAULT_LEARNING_PROGRESS;
  }
}

export const PrepZenDataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const auth = useAuth();
  const [data, setData] = useState<PrepZenCompleteData>(DEFAULT_COMPLETE_DATA);
  const [isFromFirestore, setIsFromFirestore] = useState<boolean>(false);
  const [loadingCatalog, setLoadingCatalog] = useState<boolean>(true);
  const [lastSeededAt, setLastSeededAt] = useState<number | null>(null);
  const [catalogError, setCatalogError] = useState<string>('');

  const [progress, setProgress] = useState<UserLearningProgress>(() => loadLocalProgress());
  const [progressSyncState, setProgressSyncState] = useState<'CLOUD' | 'LOCAL' | 'ERROR'>('LOCAL');

  const refreshCatalog = useCallback(async () => {
    setLoadingCatalog(true);
    setCatalogError('');
    const result = await fetchCompleteCatalogFromDb();
    setData(result.data);
    setIsFromFirestore(result.isFromFirestore);
    setLastSeededAt(result.lastSeededAt);
    if (result.error) setCatalogError(result.error);
    setLoadingCatalog(false);
  }, []);

  useEffect(() => {
    void refreshCatalog();
  }, [refreshCatalog, auth.uid]);

  useEffect(() => {
    if (!auth.uid) {
      setProgress(loadLocalProgress());
      setProgressSyncState('LOCAL');
      return;
    }
    setProgressSyncState('CLOUD');
    const unsub = subscribeUserProgress(
      auth.uid,
      (remote) => {
        setProgress(remote);
        setProgressSyncState('CLOUD');
      },
      () => {
        setProgressSyncState('ERROR');
      }
    );
    return () => unsub();
  }, [auth.uid]);

  const persistProgress = useCallback(
    (next: UserLearningProgress) => {
      setProgress(next);
      try {
        localStorage.setItem(LOCAL_BEH_KEY, JSON.stringify(next.practicedBehaviouralIds));
        localStorage.setItem(LOCAL_CARDS_KEY, JSON.stringify(next.masteredCardIds));
        localStorage.setItem(
          LOCAL_QUIZ_KEY,
          JSON.stringify({ score: next.quizScore, answered: next.quizAnswered, streak: next.quizStreak })
        );
      } catch {
        // ignore quota errors
      }
      if (auth.uid) {
        void saveUserProgress(auth.uid, next).catch(() => setProgressSyncState('ERROR'));
      }
    },
    [auth.uid]
  );

  const toggleBehaviouralPracticed = useCallback(
    (id: string) => {
      const exists = progress.practicedBehaviouralIds.includes(id);
      const nextList = exists
        ? progress.practicedBehaviouralIds.filter((x) => x !== id)
        : [...progress.practicedBehaviouralIds, id];
      persistProgress({ ...progress, practicedBehaviouralIds: nextList, updatedAt: Date.now() });
    },
    [progress, persistProgress]
  );

  const toggleMasteredCard = useCallback(
    (cardId: string) => {
      const exists = progress.masteredCardIds.includes(cardId);
      const nextList = exists
        ? progress.masteredCardIds.filter((x) => x !== cardId)
        : [...progress.masteredCardIds, cardId];
      persistProgress({ ...progress, masteredCardIds: nextList, updatedAt: Date.now() });
    },
    [progress, persistProgress]
  );

  const recordQuizAnswer = useCallback(
    (isCorrect: boolean) => {
      persistProgress({
        ...progress,
        quizScore: progress.quizScore + (isCorrect ? 1 : 0),
        quizAnswered: progress.quizAnswered + 1,
        quizStreak: isCorrect ? progress.quizStreak + 1 : 0,
        updatedAt: Date.now(),
      });
    },
    [progress, persistProgress]
  );

  return (
    <PrepZenDataContext.Provider
      value={{
        data,
        isFromFirestore,
        loadingCatalog,
        lastSeededAt,
        catalogError,
        refreshCatalog,
        progress,
        progressSyncState,
        toggleBehaviouralPracticed,
        toggleMasteredCard,
        recordQuizAnswer,
      }}
    >
      {children}
    </PrepZenDataContext.Provider>
  );
};

export function usePrepZenData(): PrepZenDataContextValue {
  const ctx = useContext(PrepZenDataContext);
  if (!ctx) throw new Error('usePrepZenData must be used inside PrepZenDataProvider');
  return ctx;
}


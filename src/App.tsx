import { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import {
  Activity,
  BookMarked,
  BrainCircuit,
  CalendarCheck2,
  Check,
  Copy,
  Cpu,
  ExternalLink,
  Globe2,
  Grid2x2,
  Layers,
  LogIn,
  LogOut,
  Moon,
  Pause,
  ShieldAlert,
  Sun,
} from 'lucide-react';
import {
  auth,
  db,
  getStandaloneUrl,
  handleFirestoreError,
  normalizeLocalhostGuard,
  OperationType,
  signInWithGoogle,
  signOutUser,
} from './firebase';
import {
  buildDynamicWeeks,
  createInitialLanguageSchedules,
  createInitialProfile,
  createInitialQuadrants,
  createInitialTokenLogs,
  formatTimerSeconds,
  QUIZ_TRACKS,
  type AnkiLogDoc,
  type AreaId,
  type LanguageCode,
  type LanguageScheduleDoc,
  type QuadId,
  type QuadrantItemDoc,
  type ResolvedWeekTask,
  type StudyProfileDoc,
  type TokenLogDoc,
  type TokenProvider,
} from './data/studyData';
import {
  computeNextCardState,
  createInitialStudyCards,
  todayDateKey,
  type CardRating,
  type CardTopic,
  type StudyCardDoc,
} from './data/studyCards';
import { MatrixRain } from './components/MatrixRain';
import { WorldClockTicker } from './components/WorldClockTicker';
import { WeeklyPlanTab } from './components/WeeklyPlanTab';
import { DailyQuizTab } from './components/DailyQuizTab';
import { FlashcardsTab, type CardDraft } from './components/FlashcardsTab';
import { QuadrantsTab } from './components/QuadrantsTab';
import { UdemyCareerTab } from './components/UdemyCareerTab';
import { LanguagesTab } from './components/LanguagesTab';
import { TelemetryTab } from './components/TelemetryTab';
import { planQuadrantSync } from './utils/quadrantSync';

type TabId = 'weekly' | 'quiz' | 'cards' | 'quadrants' | 'career' | 'languages' | 'telemetry';

const PREVIEW_OWNER = 'preview';
const ALLOWED_EMAIL = (import.meta.env.VITE_ALLOWED_EMAIL || '').trim().toLowerCase();

function isAllowedUser(u: User | null): boolean {
  return Boolean(
    u && u.emailVerified && ALLOWED_EMAIL.length > 0 && u.email?.toLowerCase() === ALLOWED_EMAIL
  );
}

function normalizeProfile(raw: Partial<StudyProfileDoc>, uid: string): StudyProfileDoc {
  const base = createInitialProfile(uid);
  return {
    ...base,
    ...raw,
    ownerId: uid,
    completedTasks: raw.completedTasks ?? base.completedTasks,
    taskWeekOverrides: raw.taskWeekOverrides ?? {},
    lastSundayRollover: raw.lastSundayRollover ?? '',
    taskTimers: raw.taskTimers ?? {},
    activeTimerId: raw.activeTimerId ?? '',
    activeTimerStartedAt: raw.activeTimerStartedAt ?? '',
    quizLevels: raw.quizLevels ?? base.quizLevels,
    quizReviews: raw.quizReviews ?? base.quizReviews,
    quizMastered: raw.quizMastered ?? base.quizMastered,
    quizWeekKey: raw.quizWeekKey ?? base.quizWeekKey,
    quizWeekDone: typeof raw.quizWeekDone === 'number' ? raw.quizWeekDone : 0,
    selfAssessmentScores: raw.selfAssessmentScores ?? base.selfAssessmentScores,
    selfAssessmentNotes: raw.selfAssessmentNotes ?? base.selfAssessmentNotes,
  };
}

export function App() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [activeTab, setActiveTab] = useState<TabId>('weekly');
  const [dark, setDark] = useState(true);
  const [syncLabel, setSyncLabel] = useState('AWAITING_LINK');
  const [needsExternalBrowser, setNeedsExternalBrowser] = useState(false);
  const [authError, setAuthError] = useState('');
  const [copiedChat, setCopiedChat] = useState(false);
  const [tickMs, setTickMs] = useState(() => Date.now());

  const [profile, setProfile] = useState<StudyProfileDoc>(() =>
    createInitialProfile(PREVIEW_OWNER)
  );
  const [quadrants, setQuadrants] = useState<QuadrantItemDoc[]>([]);
  const [languageSchedules, setLanguageSchedules] = useState<LanguageScheduleDoc[]>([]);
  const [ankiLogs, setAnkiLogs] = useState<AnkiLogDoc[]>([]);
  const [tokenLogs, setTokenLogs] = useState<TokenLogDoc[]>([]);
  const [studyCards, setStudyCards] = useState<StudyCardDoc[]>([]);
  const [cardDraftSeed, setCardDraftSeed] = useState<CardDraft | null>(null);

  useEffect(() => {
    normalizeLocalhostGuard();
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
  }, [dark]);

  // Live 1s tick only while an activity timer is running
  useEffect(() => {
    if (!profile.activeTimerId || !profile.activeTimerStartedAt) return;
    setTickMs(Date.now());
    const id = window.setInterval(() => setTickMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [profile.activeTimerId, profile.activeTimerStartedAt]);

  const liveElapsedMap = useMemo(() => {
    const out: Record<string, number> = { ...(profile.taskTimers || {}) };
    if (profile.activeTimerId && profile.activeTimerStartedAt) {
      const started = Date.parse(profile.activeTimerStartedAt);
      if (!Number.isNaN(started)) {
        const delta = Math.max(0, Math.floor((tickMs - started) / 1000));
        out[profile.activeTimerId] = (out[profile.activeTimerId] || 0) + delta;
      }
    }
    return out;
  }, [profile.taskTimers, profile.activeTimerId, profile.activeTimerStartedAt, tickMs]);

  const seedIfEmpty = useCallback(
    async (
      uid: string,
      needProfile: boolean,
      needQuads: boolean,
      needLangs: boolean,
      needTokens: boolean,
      needCards = false
    ) => {
      if (!needProfile && !needQuads && !needLangs && !needTokens && !needCards) return;
      try {
        const batch = writeBatch(db);
        if (needProfile) {
          batch.set(doc(db, 'studyProfiles', uid), createInitialProfile(uid));
        }
        if (needQuads) {
          for (const item of createInitialQuadrants(uid)) {
            batch.set(doc(collection(db, 'quadrantItems')), item);
          }
        }
        if (needLangs) {
          for (const entry of createInitialLanguageSchedules(uid)) {
            batch.set(doc(collection(db, 'languageSchedules')), entry);
          }
        }
        if (needTokens) {
          for (const log of createInitialTokenLogs(uid)) {
            batch.set(doc(collection(db, 'tokenLogs')), log);
          }
        }
        if (needCards) {
          for (const card of createInitialStudyCards(uid)) {
            batch.set(doc(collection(db, 'studyCards')), card);
          }
        }
        await batch.commit();
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, 'initialSeed');
      }
    },
    []
  );

  useEffect(() => {
    let unsubs: Unsubscribe[] = [];

    const clearListeners = () => {
      unsubs.forEach((u) => u());
      unsubs = [];
    };

    const unsubAuth = onAuthStateChanged(auth, (u) => {
      clearListeners();
      setUser(u);
      setAuthReady(true);

      if (!u || !isAllowedUser(u)) {
        setSyncLabel(u ? 'ACCESS_DENIED' : 'LOCKED_NODE');
        setProfile(createInitialProfile(PREVIEW_OWNER));
        setQuadrants([]);
        setLanguageSchedules([]);
        setAnkiLogs([]);
        setTokenLogs([]);
        setStudyCards([]);
        return;
      }

      setSyncLabel('SYNCING_LINK...');
      let seededProfile = false;
      let seededQuads = false;
      let seededLangs = false;
      let seededTokens = false;
      let seededCards = false;

      const profileRef = doc(db, 'studyProfiles', u.uid);
      unsubs.push(
        onSnapshot(
          profileRef,
          (snap) => {
            if (snap.exists()) {
              setProfile(normalizeProfile(snap.data() as Partial<StudyProfileDoc>, u.uid));
              setSyncLabel('LINK.ONLINE');
            } else if (!seededProfile) {
              seededProfile = true;
              seedIfEmpty(u.uid, true, false, false, false).catch(() => {});
            }
          },
          (err) => handleFirestoreError(err, OperationType.GET, `studyProfiles/${u.uid}`)
        )
      );

      const qQuads = query(
        collection(db, 'quadrantItems'),
        where('ownerId', '==', u.uid)
      );
      unsubs.push(
        onSnapshot(
          qQuads,
          (snap) => {
            if (snap.empty && !seededQuads) {
              seededQuads = true;
              seedIfEmpty(u.uid, false, true, false, false).catch(() => {});
              return;
            }
            const docs: QuadrantItemDoc[] = snap.docs.map((d) => ({
              ...(d.data() as Omit<QuadrantItemDoc, 'id'>),
              id: d.id,
            }));
            docs.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
            setQuadrants(docs);
          },
          (err) => handleFirestoreError(err, OperationType.LIST, 'quadrantItems')
        )
      );

      const qLangs = query(
        collection(db, 'languageSchedules'),
        where('ownerId', '==', u.uid)
      );
      unsubs.push(
        onSnapshot(
          qLangs,
          (snap) => {
            if (snap.empty && !seededLangs) {
              seededLangs = true;
              seedIfEmpty(u.uid, false, false, true, false).catch(() => {});
              return;
            }
            const docs: LanguageScheduleDoc[] = snap.docs.map((d) => ({
              ...(d.data() as Omit<LanguageScheduleDoc, 'id'>),
              id: d.id,
            }));
            docs.sort(
              (a, b) =>
                a.language.localeCompare(b.language) ||
                a.stage.localeCompare(b.stage) ||
                a.title.localeCompare(b.title)
            );
            setLanguageSchedules(docs);
          },
          (err) => handleFirestoreError(err, OperationType.LIST, 'languageSchedules')
        )
      );

      const qAnki = query(
        collection(db, 'ankiLogs'),
        where('ownerId', '==', u.uid)
      );
      unsubs.push(
        onSnapshot(
          qAnki,
          (snap) => {
            const docs: AnkiLogDoc[] = snap.docs.map((d) => ({
              ...(d.data() as Omit<AnkiLogDoc, 'id'>),
              id: d.id,
            }));
            setAnkiLogs(docs);
          },
          (err) => handleFirestoreError(err, OperationType.LIST, 'ankiLogs')
        )
      );

      const qTokens = query(
        collection(db, 'tokenLogs'),
        where('ownerId', '==', u.uid)
      );
      unsubs.push(
        onSnapshot(
          qTokens,
          (snap) => {
            if (snap.empty && !seededTokens) {
              seededTokens = true;
              seedIfEmpty(u.uid, false, false, false, true).catch(() => {});
              return;
            }
            const docs: TokenLogDoc[] = snap.docs.map((d) => ({
              ...(d.data() as Omit<TokenLogDoc, 'id'>),
              id: d.id,
            }));
            docs.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
            setTokenLogs(docs);
          },
          (err) => handleFirestoreError(err, OperationType.LIST, 'tokenLogs')
        )
      );

      const qCards = query(
        collection(db, 'studyCards'),
        where('ownerId', '==', u.uid)
      );
      unsubs.push(
        onSnapshot(
          qCards,
          (snap) => {
            if (snap.empty && !seededCards) {
              seededCards = true;
              seedIfEmpty(u.uid, false, false, false, false, true).catch(() => {});
              return;
            }
            const docs: StudyCardDoc[] = snap.docs.map((d) => ({
              ...(d.data() as Omit<StudyCardDoc, 'id'>),
              id: d.id,
            }));
            docs.sort((a, b) => a.topic.localeCompare(b.topic) || a.cardKey.localeCompare(b.cardKey));
            setStudyCards(docs);
          },
          (err) => handleFirestoreError(err, OperationType.LIST, 'studyCards')
        )
      );
    });

    return () => {
      clearListeners();
      unsubAuth();
    };
  }, [seedIfEmpty]);

  const ensureAuthenticated = useCallback(async (): Promise<User | null> => {
    if (isAllowedUser(auth.currentUser)) return auth.currentUser;
    if (auth.currentUser && !isAllowedUser(auth.currentUser)) return null;
    setAuthError('');
    const res = await signInWithGoogle();
    if (res.needsExternalBrowser) {
      setNeedsExternalBrowser(true);
    }
    if (res.errorMessage && !res.user) {
      setAuthError(res.errorMessage);
    }
    return isAllowedUser(res.user) ? res.user : null;
  }, []);

  const handleUpdateProfile = useCallback(
    async (patch: Partial<StudyProfileDoc>) => {
      const activeUser = await ensureAuthenticated();
      if (!activeUser) return;
      const next: StudyProfileDoc = {
        ...normalizeProfile(profile, activeUser.uid),
        ...patch,
        ownerId: activeUser.uid,
        updatedAt: new Date().toISOString(),
      };
      setSyncLabel('WRITING...');
      try {
        await setDoc(doc(db, 'studyProfiles', activeUser.uid), next);
        setSyncLabel('LINK.ONLINE');
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `studyProfiles/${activeUser.uid}`);
      }
    },
    [ensureAuthenticated, profile]
  );

  const handleToggleTimer = useCallback(
    async (activityId: string) => {
      const nowIso = new Date().toISOString();
      const nowMs = Date.now();
      const nextTimers: Record<string, number> = { ...(profile.taskTimers || {}) };

      // Flush currently running timer if any
      if (profile.activeTimerId && profile.activeTimerStartedAt) {
        const started = Date.parse(profile.activeTimerStartedAt);
        const delta = Number.isNaN(started) ? 0 : Math.max(0, Math.floor((nowMs - started) / 1000));
        nextTimers[profile.activeTimerId] = (nextTimers[profile.activeTimerId] || 0) + delta;
      }

      if (profile.activeTimerId === activityId) {
        // Pause active timer
        await handleUpdateProfile({
          taskTimers: nextTimers,
          activeTimerId: '',
          activeTimerStartedAt: '',
        });
      } else {
        // Switch / start new timer
        await handleUpdateProfile({
          taskTimers: nextTimers,
          activeTimerId: activityId.slice(0, 128),
          activeTimerStartedAt: nowIso,
        });
      }
    },
    [handleUpdateProfile, profile.activeTimerId, profile.activeTimerStartedAt, profile.taskTimers]
  );

  const handleAddQuadrant = useCallback(
    async (title: string, area: AreaId, quad: QuadId) => {
      const activeUser = await ensureAuthenticated();
      if (!activeUser) return;
      const now = new Date().toISOString();
      try {
        await addDoc(collection(db, 'quadrantItems'), {
          ownerId: activeUser.uid,
          title,
          area,
          quad,
          createdAt: now,
          updatedAt: now,
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, 'quadrantItems');
      }
    },
    [ensureAuthenticated]
  );

  const handleMoveQuadrant = useCallback(
    async (id: string, targetQuad: QuadId) => {
      const activeUser = await ensureAuthenticated();
      if (!activeUser) return;
      try {
        await updateDoc(doc(db, 'quadrantItems', id), {
          quad: targetQuad,
          updatedAt: new Date().toISOString(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `quadrantItems/${id}`);
      }
    },
    [ensureAuthenticated]
  );

  const handleDeleteQuadrant = useCallback(
    async (id: string) => {
      const activeUser = await ensureAuthenticated();
      if (!activeUser) return;
      try {
        await deleteDoc(doc(db, 'quadrantItems', id));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `quadrantItems/${id}`);
      }
    },
    [ensureAuthenticated]
  );

  const handleApplyExportMdToQuadrants = useCallback(
    async (md: string): Promise<{ moved: number; created: number }> => {
      const activeUser = await ensureAuthenticated();
      if (!activeUser) return { moved: 0, created: 0 };
      const actions = planQuadrantSync(md, quadrants).filter((a) => a.kind !== 'noop');
      if (actions.length === 0) return { moved: 0, created: 0 };

      const nowIso = new Date().toISOString();
      const batch = writeBatch(db);
      let moved = 0;
      let created = 0;

      for (const act of actions) {
        if (act.kind === 'move' && act.existingId) {
          batch.update(doc(db, 'quadrantItems', act.existingId), {
            quad: act.targetQuad,
            updatedAt: nowIso,
          });
          moved += 1;
        } else if (act.kind === 'create') {
          batch.set(doc(collection(db, 'quadrantItems')), {
            ownerId: activeUser.uid,
            title: act.title.slice(0, 200),
            area: act.area,
            quad: act.targetQuad,
            createdAt: nowIso,
            updatedAt: nowIso,
          });
          created += 1;
        }
      }

      try {
        await batch.commit();
        return { moved, created };
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, 'quadrantItems');
        return { moved: 0, created: 0 };
      }
    },
    [ensureAuthenticated, quadrants]
  );

  const handleToggleAnki = useCallback(
    async (weekIndex: number, dayIndex: number) => {
      const activeUser = await ensureAuthenticated();
      if (!activeUser) return;
      const logId = `${activeUser.uid}_w${weekIndex}_${dayIndex}`;
      const existing = ankiLogs.find(
        (l) => l.weekIndex === weekIndex && l.dayIndex === dayIndex
      );
      const wasDone = Boolean(
        existing && (existing.enDone || existing.itDone || existing.minutes > 0)
      );
      const nextDone = !wasDone;
      try {
        await setDoc(doc(db, 'ankiLogs', logId), {
          ownerId: activeUser.uid,
          weekIndex,
          dayIndex,
          enDone: nextDone,
          itDone: nextDone,
          minutes: nextDone ? 10 : 0,
          updatedAt: new Date().toISOString(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `ankiLogs/${logId}`);
      }
    },
    [ankiLogs, ensureAuthenticated]
  );

  const handleAddLanguageSchedule = useCallback(
    async (entry: {
      language: LanguageCode;
      languageLabel: string;
      title: string;
      stage: string;
      ankiCards: string;
      notes: string;
    }) => {
      const activeUser = await ensureAuthenticated();
      if (!activeUser) return;
      try {
        await addDoc(collection(db, 'languageSchedules'), {
          ownerId: activeUser.uid,
          ...entry,
          status: 'planned',
          updatedAt: new Date().toISOString(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, 'languageSchedules');
      }
    },
    [ensureAuthenticated]
  );

  const handleCycleLanguageStatus = useCallback(
    async (entry: LanguageScheduleDoc) => {
      const activeUser = await ensureAuthenticated();
      if (!activeUser) return;
      const next =
        entry.status === 'planned'
          ? 'in_progress'
          : entry.status === 'in_progress'
          ? 'done'
          : 'planned';
      try {
        await updateDoc(doc(db, 'languageSchedules', entry.id), {
          status: next,
          updatedAt: new Date().toISOString(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `languageSchedules/${entry.id}`);
      }
    },
    [ensureAuthenticated]
  );

  const handleDeleteLanguageSchedule = useCallback(
    async (id: string) => {
      const activeUser = await ensureAuthenticated();
      if (!activeUser) return;
      try {
        await deleteDoc(doc(db, 'languageSchedules', id));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `languageSchedules/${id}`);
      }
    },
    [ensureAuthenticated]
  );

  const handleAddTokenLog = useCallback(
    async (entry: {
      date: string;
      provider: TokenProvider;
      topic: string;
      inputTokens: number;
      outputTokens: number;
      notes: string;
    }) => {
      const activeUser = await ensureAuthenticated();
      if (!activeUser) return;
      try {
        await addDoc(collection(db, 'tokenLogs'), {
          ownerId: activeUser.uid,
          ...entry,
          createdAt: new Date().toISOString(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, 'tokenLogs');
      }
    },
    [ensureAuthenticated]
  );

  const handleDeleteTokenLog = useCallback(
    async (id: string) => {
      const activeUser = await ensureAuthenticated();
      if (!activeUser) return;
      try {
        await deleteDoc(doc(db, 'tokenLogs', id));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `tokenLogs/${id}`);
      }
    },
    [ensureAuthenticated]
  );

  const handleReviewCard = useCallback(
    async (card: StudyCardDoc, rating: CardRating) => {
      const activeUser = await ensureAuthenticated();
      if (!activeUser) return;
      const next = computeNextCardState(card, rating);
      try {
        await updateDoc(doc(db, 'studyCards', card.id), {
          dueAt: next.dueAt,
          intervalDays: next.intervalDays,
          ease: next.ease,
          reps: next.reps,
          lapses: next.lapses,
          updatedAt: new Date().toISOString(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `studyCards/${card.id}`);
      }
    },
    [ensureAuthenticated]
  );

  const handleAddCard = useCallback(
    async (draft: CardDraft & { cardKey: string }) => {
      const activeUser = await ensureAuthenticated();
      if (!activeUser) return;
      const nowIso = new Date().toISOString();
      try {
        await addDoc(collection(db, 'studyCards'), {
          ownerId: activeUser.uid,
          cardKey: draft.cardKey.slice(0, 64),
          topic: draft.topic,
          source: draft.source.slice(0, 80),
          front: draft.front.slice(0, 600),
          back: draft.back.slice(0, 1200),
          tags: draft.tags.slice(0, 200),
          dueAt: todayDateKey(),
          intervalDays: 0,
          ease: 2.5,
          reps: 0,
          lapses: 0,
          createdAt: nowIso,
          updatedAt: nowIso,
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, 'studyCards');
      }
    },
    [ensureAuthenticated]
  );

  const handleResetCard = useCallback(
    async (card: StudyCardDoc) => {
      const activeUser = await ensureAuthenticated();
      if (!activeUser) return;
      try {
        await updateDoc(doc(db, 'studyCards', card.id), {
          dueAt: todayDateKey(),
          intervalDays: 0,
          ease: 2.5,
          reps: 0,
          lapses: 0,
          updatedAt: new Date().toISOString(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `studyCards/${card.id}`);
      }
    },
    [ensureAuthenticated]
  );

  const handleDeleteCard = useCallback(
    async (id: string) => {
      const activeUser = await ensureAuthenticated();
      if (!activeUser) return;
      try {
        await deleteDoc(doc(db, 'studyCards', id));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `studyCards/${id}`);
      }
    },
    [ensureAuthenticated]
  );

  const handleCreateCardFromTask = useCallback((task: ResolvedWeekTask) => {
    const topic: CardTopic =
      task.cat === 'sql'
        ? 'SQL Server'
        : task.cat === 'dev'
        ? 'C# / .NET'
        : 'Arq. & Eng. Soft.';
    setCardDraftSeed({
      topic,
      source: `Sem ${task.baseWeek + 1} · Concluída`,
      front: `O que foi consolidado em: ${task.title.slice(0, 400)}?`,
      back: `${task.dod.slice(0, 900)}`,
      tags: `${task.cat} sem_${task.baseWeek + 1} concluida`,
    });
    setActiveTab('cards');
  }, []);

  const dynamicWeeks = useMemo(
    () => buildDynamicWeeks(profile.taskWeekOverrides),
    [profile.taskWeekOverrides]
  );

  const handleCopyGlobalSummary = async () => {
    const w = dynamicWeeks[profile.activeWeek] || dynamicWeeks[0];
    const doneCount = w.tasks.filter((t) => profile.completedTasks[t.id]).length;
    const levelsText = QUIZ_TRACKS.map(
      (t) => `${t.label}: N${profile.quizLevels[t.id] ?? 0}`
    ).join(' | ');
    const langDone = languageSchedules.filter((s) => s.status === 'done').length;
    const totalTracked = Object.values(liveElapsedMap).reduce((a, b) => a + b, 0);
    const dueCardsCount = studyCards.filter((c) => c.dueAt <= todayDateKey()).length;
    const rolloverTag = profile.lastSundayRollover
      ? ` | último fechamento dom: ${profile.lastSundayRollover}`
      : '';
    const summary = [
      `Resumo NABUCODONOSOR — ${new Date().toLocaleDateString('pt-BR')}`,
      `- Semana ativa: ${w.shortLabel} (${doneCount}/${w.tasks.length} tarefas técnicas, modo ${profile.regime}, tempo cronometrado: ${formatTimerSeconds(totalTracked)}${rolloverTag})`,
      `- Quiz Diário: ${levelsText} | Pendências: ${profile.quizReviews.length}`,
      `- Cartões Anki: ${studyCards.length} no deck (${dueCardsCount} para revisar hoje)`,
      `- 4 Quadrantes: ${quadrants.filter((q) => q.quad === 'q3').length} em "Sei que sei", ${quadrants.filter((q) => q.quad === 'q2').length} em foco`,
      `- Idiomas (7 ilhas): ${langDone}/${languageSchedules.length} aulas concluídas`,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(summary);
      setCopiedChat(true);
      setTimeout(() => setCopiedChat(false), 2000);
    } catch {
      // ignore clipboard denial
    }
  };

  // Menu order: Cartões after Quiz Diário; Idiomas kept right AFTER Udemy, followed by Telemetria & Quota
  const tabs: { id: TabId; code: string; label: string; icon: typeof CalendarCheck2 }[] = [
    { id: 'weekly', code: '01', label: 'Plano Semanal', icon: CalendarCheck2 },
    { id: 'quiz', code: '02', label: 'Quiz Diário', icon: BrainCircuit },
    { id: 'cards', code: '03', label: 'Cartões (Anki)', icon: Layers },
    { id: 'quadrants', code: '04', label: 'Matriz 4Q', icon: Grid2x2 },
    { id: 'career', code: '05', label: 'Udemy & Carreira', icon: BookMarked },
    { id: 'languages', code: '06', label: 'Idiomas (Lazer)', icon: Globe2 },
    { id: 'telemetry', code: '07', label: 'Telemetria & Quota', icon: Activity },
  ];

  const isAuthorized = isAllowedUser(user);

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[var(--bg)] text-[var(--text)] flex items-center justify-center p-4 cyber-scanlines">
        <div className="font-mono text-xs text-[var(--accent)] tracking-widest uppercase">
          [ BOOTING NABUCODONOSOR_OS ... ]
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[var(--bg)] text-[var(--text)] flex flex-col relative overflow-hidden cyber-scanlines">
        <div className="relative z-20">
          <WorldClockTicker />
        </div>
        <MatrixRain dark={dark} />
        <div className="relative z-10 flex-1 flex items-center justify-center p-4">
          <div className="max-w-md w-full cyber-card border-t-2 border-t-[var(--accent)] p-6 sm:p-7 space-y-5">
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-[var(--accent)]">
                <span className="w-2 h-2 rounded-full bg-[var(--success)] led-pulse" />
                <span>DECK // NEBUCHADNEZZAR_01</span>
              </div>
              <button
                type="button"
                onClick={() => setDark((d) => !d)}
                aria-label="Alternar tema"
                className="p-2 rounded border border-[var(--border)] bg-[var(--surface-alt)] text-[var(--muted)] hover:text-[var(--accent)] transition cursor-pointer"
              >
                {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2.5">
                <img
                  src="/favicon.svg?v=99"
                  alt="Matrix 1999 CRT Icon"
                  className="w-10 h-10 rounded-[2px] border border-emerald-500/35 shrink-0"
                />
                <div>
                  <h1 className="text-xl font-bold uppercase tracking-wider cyber-glow-text">
                    NABUCODONOSOR
                  </h1>
                  <p className="font-mono text-[11px] text-[var(--muted)]">
                    ACCESS_GATE // RESTRICTED_NEURAL_LINK
                  </p>
                </div>
              </div>

              <p className="text-xs sm:text-sm text-[var(--muted)] leading-relaxed pt-1">
                Console pessoal de engenharia backend (.NET / SQL Server), matriz epistêmica,
                7 ilhas de idiomas e telemetria de estudos. Conecte sua identidade autorizada.
              </p>
            </div>

            <div className="p-3 rounded border border-[var(--border)] bg-[var(--bg)]/80 font-mono text-[11px] text-[var(--muted)] space-y-1">
              <div>
                <span className="text-[var(--success)]">&gt;</span> NODE:{' '}
                <span className="text-[var(--text)]">NABUCODONOSOR.DECK</span>
              </div>
              <div>
                <span className="text-[var(--success)]">&gt;</span> AUTH_POLICY:{' '}
                <span className="text-[var(--cyber-yellow)]">SINGLE_OPERATOR_LOCK</span>
              </div>
              <div>
                <span className="text-[var(--success)]">&gt;</span> STACK:{' '}
                <span className="text-[var(--accent)]">C# · .NET · SQL_SERVER · 7_LANGUAGES</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => ensureAuthenticated()}
              className="w-full cyber-btn-primary py-3 px-4 text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <LogIn className="w-4 h-4" />
              <span>Jack In // Entrar com Google</span>
            </button>

            {(needsExternalBrowser || authError) && (
              <div className="rounded border border-[var(--warning)]/50 bg-amber-500/10 p-3 space-y-2 text-xs">
                <p className="text-[var(--text)]">
                  {authError ||
                    'O login Google precisa ser aberto diretamente em uma aba externa do navegador.'}
                </p>
                <a
                  href={getStandaloneUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 cyber-btn-cyan text-xs"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Abrir no Navegador</span>
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (!isAuthorized) {
    return (
      <div className="min-h-screen bg-[var(--bg)] text-[var(--text)] flex flex-col relative overflow-hidden cyber-scanlines">
        <div className="relative z-20">
          <WorldClockTicker />
        </div>
        <MatrixRain dark={dark} />
        <div className="relative z-10 flex-1 flex items-center justify-center p-4">
          <div className="max-w-sm w-full cyber-card border-t-2 border-t-[var(--danger)] p-6 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded border border-[var(--danger)]/50 bg-rose-500/10 text-[var(--danger)] flex items-center justify-center">
                <ShieldAlert className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-lg font-bold uppercase tracking-wider text-[var(--danger)]">
                  ICE // ACESSO NEGADO
                </h1>
                <p className="font-mono text-[11px] text-[var(--muted)]">UNAUTHORIZED_OPERATOR</p>
              </div>
            </div>
            <p className="text-xs text-[var(--muted)] leading-relaxed">
              A identidade{' '}
              <strong className="text-[var(--text)] font-mono">
                {user.email || 'desconhecida'}
              </strong>{' '}
              não possui credencial de operador para este deck privado.
            </p>
            <button
              type="button"
              onClick={() => signOutUser()}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded border border-[var(--border)] bg-[var(--surface-alt)] text-[var(--text)] text-xs font-mono uppercase hover:border-[var(--accent)] transition cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Desconectar e trocar conta</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)] cyber-scanlines">
      {/* Cabeçalho HUD com Ticker Mundial Deslizante no topo */}
      <header className="sticky top-0 z-20 border-b border-[var(--border)] bg-[var(--surface)]/92 backdrop-blur-md">
        <WorldClockTicker />
        <div className="h-0.5 w-full bg-gradient-to-r from-[var(--accent)] via-[var(--cyber-yellow)] to-[var(--leisure)] opacity-85" />
        <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-0.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <img
                src="/favicon.svg?v=99"
                alt="Matrix 1999 CRT Icon"
                className="w-7 h-7 rounded-[2px] border border-emerald-500/35 shrink-0"
              />
              <h1 className="text-base sm:text-lg font-bold uppercase tracking-wider cyber-glow-text">
                NABUCODONOSOR <span className="text-[var(--cyber-yellow)]">//</span> HUB
              </h1>
              <span className="hidden sm:inline-flex items-center gap-1.5 px-2 py-0.5 rounded border border-[var(--border)] bg-[var(--surface-alt)] font-mono text-[11px] text-[var(--muted)]">
                <span className="w-2 h-2 rounded-full bg-[var(--success)] led-pulse" />
                <span>{syncLabel}</span>
              </span>
              {profile.activeTimerId && (
                <button
                  type="button"
                  onClick={() => handleToggleTimer(profile.activeTimerId)}
                  className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded border border-[var(--cyber-yellow)] bg-[var(--cyber-yellow)]/15 font-mono text-[11px] text-[var(--cyber-yellow)] font-semibold cursor-pointer"
                  title="Clique para pausar cronômetro ativo"
                >
                  <Pause className="w-3 h-3" />
                  <span className="tabular-nums">
                    {formatTimerSeconds(liveElapsedMap[profile.activeTimerId] || 0)}
                  </span>
                </button>
              )}
            </div>
            <p className="font-mono text-[11px] text-[var(--muted)] flex items-center gap-1.5">
              <Cpu className="w-3 h-3 text-[var(--accent)]" />
              <span>BACKEND C#/.NET · SQL SERVER · UNIUBE 2027 · 7 ILHAS DE IDIOMAS</span>
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <button
              type="button"
              onClick={handleCopyGlobalSummary}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded border border-[var(--border)] bg-[var(--surface-alt)] text-[var(--text)] hover:border-[var(--accent)] font-mono transition cursor-pointer"
              title="Copiar resumo para o chat"
            >
              {copiedChat ? (
                <Check className="w-3.5 h-3.5 text-[var(--success)]" />
              ) : (
                <Copy className="w-3.5 h-3.5 text-[var(--accent)]" />
              )}
              <span className="hidden sm:inline">
                {copiedChat ? 'DUMP_COPIED' : 'DUMP P/ CHAT'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setDark((d) => !d)}
              aria-label="Alternar tema"
              title={dark ? 'Modo Claro' : 'Modo Cyber Dark'}
              className="p-2 rounded border border-[var(--border)] bg-[var(--surface-alt)] text-[var(--muted)] hover:text-[var(--cyber-yellow)] hover:border-[var(--cyber-yellow)]/60 transition cursor-pointer"
            >
              {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <div className="flex items-center gap-2 pl-1">
              <span className="hidden md:inline font-mono text-[11px] text-[var(--accent)] max-w-[175px] truncate">
                {user.email}
              </span>
              <button
                type="button"
                onClick={() => signOutUser()}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded border border-[var(--border)] bg-[var(--surface-alt)] text-[var(--text)] hover:border-[var(--danger)] hover:text-[var(--danger)] font-mono transition cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>JACK_OUT</span>
              </button>
            </div>
          </div>
        </div>

        {/* Navegação das 6 abas (Idiomas posicionada após Udemy) */}
        <nav className="max-w-6xl mx-auto px-4 flex gap-1 overflow-x-auto pb-0">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            const isLeisure = tab.id === 'languages';
            const isTelemetry = tab.id === 'telemetry';
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-display font-semibold uppercase tracking-wide whitespace-nowrap border-b-2 transition cursor-pointer ${
                  active
                    ? isLeisure
                      ? 'border-[var(--leisure)] text-[var(--leisure)] bg-[var(--leisure)]/5'
                      : isTelemetry
                      ? 'border-[var(--cyber-yellow)] text-[var(--cyber-yellow)] bg-amber-500/5'
                      : 'border-[var(--accent)] text-[var(--accent)] bg-[var(--accent)]/5'
                    : 'border-transparent text-[var(--muted)] hover:text-[var(--text)]'
                }`}
              >
                <span className="font-mono text-[10px] opacity-70">{tab.code}</span>
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </header>

      {/* Conteúdo principal */}
      <main className="max-w-6xl mx-auto px-4 py-6">
        {activeTab === 'weekly' && (
          <WeeklyPlanTab
            profile={profile}
            liveElapsedMap={liveElapsedMap}
            onUpdateProfile={handleUpdateProfile}
            onToggleTimer={handleToggleTimer}
            onGoToLanguages={() => setActiveTab('languages')}
            onCreateCardForTask={handleCreateCardFromTask}
            onSyncQuadrantsFromMd={handleApplyExportMdToQuadrants}
          />
        )}
        {activeTab === 'quiz' && (
          <DailyQuizTab profile={profile} onUpdateProfile={handleUpdateProfile} />
        )}
        {activeTab === 'cards' && (
          <FlashcardsTab
            cards={studyCards}
            draftSeed={cardDraftSeed}
            onClearDraftSeed={() => setCardDraftSeed(null)}
            onReviewCard={handleReviewCard}
            onAddCard={handleAddCard}
            onResetCard={handleResetCard}
            onDeleteCard={handleDeleteCard}
          />
        )}
        {activeTab === 'quadrants' && (
          <QuadrantsTab
            items={quadrants}
            onAddItem={handleAddQuadrant}
            onMoveItem={handleMoveQuadrant}
            onDeleteItem={handleDeleteQuadrant}
            onApplyExportMd={handleApplyExportMdToQuadrants}
          />
        )}
        {activeTab === 'career' && (
          <UdemyCareerTab profile={profile} onUpdateProfile={handleUpdateProfile} />
        )}
        {activeTab === 'languages' && (
          <LanguagesTab
            activeWeek={profile.activeWeek}
            weeks={dynamicWeeks}
            activeTimerId={profile.activeTimerId}
            liveElapsedMap={liveElapsedMap}
            schedules={languageSchedules}
            ankiLogs={ankiLogs}
            onToggleAnki={handleToggleAnki}
            onToggleTimer={handleToggleTimer}
            onAddSchedule={handleAddLanguageSchedule}
            onCycleStatus={handleCycleLanguageStatus}
            onDeleteSchedule={handleDeleteLanguageSchedule}
          />
        )}
        {activeTab === 'telemetry' && (
          <TelemetryTab
            profile={profile}
            quadrants={quadrants}
            languageSchedules={languageSchedules}
            ankiLogs={ankiLogs}
            tokenLogs={tokenLogs}
            studyCards={studyCards}
            liveElapsedMap={liveElapsedMap}
            onAddTokenLog={handleAddTokenLog}
            onDeleteTokenLog={handleDeleteTokenLog}
          />
        )}
      </main>
    </div>
  );
}

export default App;

import { useCallback, useEffect, useState } from 'react';
import { Award, CalendarCheck2, CheckCircle2, Copy, HelpCircle, RotateCcw, XCircle } from 'lucide-react';
import {
  getCurrentQuizWeekKey,
  QUIZ_BANK,
  QUIZ_TRACKS,
  type QuizQuestion,
  type StudyProfileDoc,
} from '../data/studyData';

interface DailyQuizTabProps {
  profile: StudyProfileDoc;
  onUpdateProfile: (patch: Partial<StudyProfileDoc>) => Promise<void>;
}

interface SessionQuestion extends QuizQuestion {
  isReview: boolean;
}

const QUIZ_WEEK_SLOTS = ['SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB'] as const;

function normCmd(s: string): string {
  return s.trim().replace(/\s+/g, ' ').toLowerCase();
}

function generateSession(profile: StudyProfileDoc, sizeOverride?: number): SessionQuestion[] {
  const size = sizeOverride ?? profile.quizSize ?? 6;
  const picked: SessionQuestion[] = [];
  const used = new Set<string>();

  const maxRev = Math.min(profile.quizReviews.length, Math.max(2, Math.floor(size / 2)));
  for (let i = 0; i < profile.quizReviews.length && picked.length < maxRev; i++) {
    const q = QUIZ_BANK.find((x) => x.id === profile.quizReviews[i]);
    if (q && !used.has(q.id)) {
      picked.push({ ...q, isReview: true });
      used.add(q.id);
    }
  }

  const eligible = QUIZ_BANK.filter(
    (q) => !used.has(q.id) && q.level <= (profile.quizLevels[q.track] ?? 0)
  );
  eligible.sort((a, b) => {
    const ma = profile.quizMastered[a.id] ? 1 : 0;
    const mb = profile.quizMastered[b.id] ? 1 : 0;
    if (ma !== mb) return ma - mb;
    const la = (profile.quizLevels[a.track] ?? 0) === a.level ? 1 : 0;
    const lb = (profile.quizLevels[b.track] ?? 0) === b.level ? 1 : 0;
    if (la !== lb) return lb - la;
    const wa = QUIZ_TRACKS.find((t) => t.id === a.track)?.weight ?? 1;
    const wb = QUIZ_TRACKS.find((t) => t.id === b.track)?.weight ?? 1;
    return wb - wa;
  });

  for (const q of eligible) {
    if (picked.length >= size) break;
    picked.push({ ...q, isReview: false });
    used.add(q.id);
  }

  return picked;
}

export function DailyQuizTab({ profile, onUpdateProfile }: DailyQuizTabProps) {
  const [session, setSession] = useState<SessionQuestion[]>(() => generateSession(profile));
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [dontKnowCount, setDontKnowCount] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [lastOk, setLastOk] = useState(false);
  const [lastDontKnow, setLastDontKnow] = useState(false);
  const [selectedOpt, setSelectedOpt] = useState(-1);
  const [typedVal, setTypedVal] = useState('');
  const [leveledUp, setLeveledUp] = useState<string[]>([]);
  const [copyMsg, setCopyMsg] = useState('');

  // Weekly 6-slot quota (Mon–Sat), resets cleanly every Monday with ZERO debt
  const currentWeekKey = getCurrentQuizWeekKey();
  const weekDone = profile.quizWeekKey === currentWeekKey ? Math.min(6, profile.quizWeekDone || 0) : 0;
  const remainingSlots = Math.max(0, 6 - weekDone);

  const startNewSession = useCallback(
    (sizeOverride?: number) => {
      setSession(generateSession(profile, sizeOverride));
      setIdx(0);
      setScore(0);
      setDontKnowCount(0);
      setAnswered(false);
      setLastOk(false);
      setLastDontKnow(false);
      setSelectedOpt(-1);
      setTypedVal('');
      setLeveledUp([]);
      setCopyMsg('');
    },
    [profile]
  );

  useEffect(() => {
    if (idx === 0 && !answered && score === 0 && dontKnowCount === 0) {
      setSession(generateSession(profile));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile.ownerId, profile.quizSize]);

  const handleSizeChange = async (newSize: number) => {
    await onUpdateProfile({ quizSize: newSize });
    startNewSession(newSize);
  };

  const recordAnswer = async (q: SessionQuestion, ok: boolean, isDontKnow: boolean) => {
    setLastOk(ok);
    setLastDontKnow(isDontKnow);
    setAnswered(true);

    const nextMastered = { ...profile.quizMastered, [q.id]: ok };
    let nextReviews = [...profile.quizReviews];
    if (ok) {
      setScore((s) => s + 1);
      nextReviews = nextReviews.filter((id) => id !== q.id);
    } else {
      if (isDontKnow) setDontKnowCount((d) => d + 1);
      if (!nextReviews.includes(q.id)) nextReviews.push(q.id);
    }

    const nextLevels = { ...profile.quizLevels };
    const newlyLeveled: string[] = [];

    for (const track of QUIZ_TRACKS) {
      const lvl = nextLevels[track.id] ?? 0;
      const qs = QUIZ_BANK.filter((item) => item.track === track.id && item.level === lvl);
      if (!qs.length) continue;
      const hasPending = qs.some((item) => nextReviews.includes(item.id));
      const masteredCount = qs.filter((item) => nextMastered[item.id]).length;
      const nextExists = QUIZ_BANK.some(
        (item) => item.track === track.id && item.level === lvl + 1
      );
      if (!hasPending && masteredCount / qs.length >= 0.8 && nextExists) {
        nextLevels[track.id] = lvl + 1;
        newlyLeveled.push(`${track.label} → N${lvl + 1}`);
      }
    }

    if (newlyLeveled.length) {
      setLeveledUp((prev) => Array.from(new Set([...prev, ...newlyLeveled])));
    }

    const isLastQuestion = idx + 1 >= session.length;
    const wkKey = getCurrentQuizWeekKey();
    const baseWeekDone = profile.quizWeekKey === wkKey ? profile.quizWeekDone || 0 : 0;

    await onUpdateProfile({
      quizMastered: nextMastered,
      quizReviews: nextReviews,
      quizLevels: nextLevels,
      quizSessionsCount: isLastQuestion
        ? (profile.quizSessionsCount || 0) + 1
        : profile.quizSessionsCount || 0,
      quizWeekKey: wkKey,
      quizWeekDone: isLastQuestion ? Math.min(6, baseWeekDone + 1) : baseWeekDone,
    });
  };

  const handleCopySummary = async () => {
    const pct = Math.round((score / Math.max(session.length, 1)) * 100);
    const dkTxt = dontKnowCount > 0 ? ` (${dontKnowCount} "não sei")` : '';
    const txt = `Sessão Questionário Diário (N0→N2): ${score}/${session.length} (${pct}%)${dkTxt} | Semana: ${weekDone}/6 (Seg–Sáb). Revisões pendentes: ${
      profile.quizReviews.join(', ') || 'nenhuma'
    }. Subiu de nível: ${leveledUp.join(', ') || 'nenhuma ainda'}.`;
    try {
      await navigator.clipboard.writeText(txt);
      setCopyMsg('COPIED');
      setTimeout(() => setCopyMsg(''), 2000);
    } catch {
      setCopyMsg('ERROR');
    }
  };

  const currentQ = session[idx];
  const isFinished = idx >= session.length;

  return (
    <div className="space-y-4">
      {/* Barra superior HUD */}
      <div className="cyber-card border-t-2 border-t-[var(--accent)] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-base font-bold uppercase tracking-wide">
              Simulador Neural // Quiz Diário (N0 → N2)
            </h2>
            <span className="font-mono text-xs px-2 py-0.5 rounded border border-[var(--accent)]/40 bg-[var(--accent)]/10 text-[var(--accent)]">
              {isFinished ? `FIM · ${score}/${session.length}` : `${idx + 1} / ${session.length}`}
            </span>
            <span className="font-mono text-xs text-[var(--muted)]">
              {profile.quizReviews.length > 0
                ? `${profile.quizReviews.length} EM_REVISÃO`
                : '0_PENDÊNCIAS'}
            </span>
          </div>

          <div className="flex items-center gap-1 font-mono text-xs">
            {[6, 8, 10].map((sz) => (
              <button
                key={sz}
                type="button"
                onClick={() => handleSizeChange(sz)}
                className={`px-2.5 py-1 rounded border transition cursor-pointer ${
                  profile.quizSize === sz
                    ? 'border-[var(--cyber-yellow)] bg-[var(--cyber-yellow)] text-[var(--cyber-yellow-fg)] font-semibold'
                    : 'border-[var(--border)] bg-[var(--surface-alt)] text-[var(--muted)] hover:text-[var(--text)]'
                }`}
              >
                {sz}q
              </button>
            ))}
          </div>
        </div>

        {/* Cadência semanal: 6 questionários (Seg–Sáb) · sem débito */}
        <div className="p-3 rounded border border-[var(--border)] bg-[var(--bg)]/85 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
            <div className="flex items-center gap-1.5 font-semibold text-[var(--text)]">
              <CalendarCheck2 className="w-4 h-4 text-[var(--success)]" />
              <span>CADÊNCIA SEMANAL (SEG → SÁB): {weekDone}/6</span>
            </div>
            <span className="text-[11px] text-[var(--muted)]">
              {remainingSlots === 0
                ? 'META 6/6 FECHADA · DOMINGO LIVRE'
                : `${remainingSlots} restante(s) · não respondido rola p/ próx. semana sem débito`}
            </span>
          </div>

          <div className="grid grid-cols-6 gap-1.5 font-mono text-[11px]">
            {QUIZ_WEEK_SLOTS.map((dayLabel, i) => {
              const done = i < weekDone;
              return (
                <div
                  key={dayLabel}
                  className={`py-1.5 px-1 rounded border text-center font-semibold transition ${
                    done
                      ? 'border-[var(--success)] bg-[var(--success)]/15 text-[var(--success)]'
                      : 'border-[var(--border)] bg-[var(--surface)] text-[var(--muted)]'
                  }`}
                >
                  <div>{dayLabel}</div>
                  <div className="text-[10px] opacity-85">{done ? 'OK' : `Q${i + 1}`}</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Badges das 8 trilhas */}
        <div className="flex flex-wrap gap-1.5 pt-2 border-t border-[var(--border)] font-mono text-xs">
          {QUIZ_TRACKS.map((t) => {
            const lvl = profile.quizLevels[t.id] ?? 0;
            const revCount = QUIZ_BANK.filter(
              (q) => q.track === t.id && profile.quizReviews.includes(q.id)
            ).length;
            const dotStyle =
              revCount > 0
                ? 'var(--warning)'
                : lvl > 0
                ? 'var(--success)'
                : 'var(--accent)';
            return (
              <span
                key={t.id}
                className="inline-flex items-center gap-1.5 px-2 py-1 rounded border border-[var(--border)] bg-[var(--bg)]"
              >
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: dotStyle }}
                />
                <span className="font-medium text-[var(--text)]">{t.label}</span>
                <span className="text-[var(--accent)]">N{lvl}</span>
                {revCount > 0 && (
                  <span className="text-[11px] text-[var(--warning)]">({revCount})</span>
                )}
              </span>
            );
          })}
        </div>
      </div>

      {/* Palco da questão ou resultado */}
      {isFinished ? (
        <div className="cyber-card border-t-2 border-t-[var(--success)] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-lg font-bold uppercase tracking-wide text-[var(--success)]">
              SIMULAÇÃO CONCLUÍDA: {score}/{session.length} (
              {Math.round((score / Math.max(session.length, 1)) * 100)}%)
            </h3>
            <span className="font-mono text-xs px-2.5 py-1 rounded border border-[var(--border)] bg-[var(--surface-alt)]">
              SEMANA: {weekDone}/6 · TOTAL: {profile.quizSessionsCount}
            </span>
          </div>

          {weekDone >= 6 && (
            <div className="p-3 rounded border border-[var(--success)]/50 bg-[var(--success)]/10 text-xs sm:text-sm font-mono text-[var(--success)]">
              META SEMANAL 6/6 (SEG–SÁB) CONCLUÍDA! Domingo é descanso oficial — faça nova sessão apenas se quiser um extra opcional.
            </div>
          )}

          {leveledUp.length > 0 && (
            <div className="p-3 rounded border border-[var(--success)]/50 bg-[var(--success)]/10 text-sm flex items-center gap-2">
              <Award className="w-5 h-5 text-[var(--success)] shrink-0" />
              <div>
                <strong className="font-mono uppercase">LEVEL_UP:</strong> {leveledUp.join(', ')}!
              </div>
            </div>
          )}

          <p className="text-sm text-[var(--muted)]">
            {profile.quizReviews.length > 0
              ? 'Itens marcados como erro ou "Não sei" voltam automaticamente com prioridade na próxima execução.'
              : 'Zero pendências no buffer de revisão! Base consolidando com firmeza.'}
          </p>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => startNewSession()}
              className="cyber-btn-primary inline-flex items-center gap-1.5 px-4 py-2 text-xs cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{weekDone >= 6 ? 'Treino Extra Opcional' : 'Próximo Questionário'}</span>
            </button>
            <button
              type="button"
              onClick={handleCopySummary}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded border border-[var(--border)] bg-[var(--surface-alt)] text-[var(--text)] font-mono text-xs cursor-pointer hover:border-[var(--accent)] transition"
            >
              <Copy className="w-3.5 h-3.5 text-[var(--accent)]" />
              <span>{copyMsg || 'COPIAR RESUMO P/ CHAT'}</span>
            </button>
          </div>
        </div>
      ) : (
        currentQ && (
          <div className="cyber-card p-5 space-y-4">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
                <span className="px-2 py-0.5 rounded border border-[var(--accent)]/40 bg-[var(--accent)]/10 text-[var(--accent)] font-semibold">
                  {QUIZ_TRACKS.find((t) => t.id === currentQ.track)?.label} // N{currentQ.level}
                </span>
                {currentQ.isReview && (
                  <span className="px-2 py-0.5 rounded border border-[var(--warning)]/60 text-[var(--warning)] font-semibold">
                    REVISÃO_PRIORITÁRIA
                  </span>
                )}
                {currentQ.lang === 'EN' && (
                  <span className="px-2 py-0.5 rounded border border-[var(--border)] text-[var(--muted)]">
                    EN_TECH
                  </span>
                )}
              </div>
              <p className="text-sm sm:text-base font-medium leading-relaxed">{currentQ.prompt}</p>
            </div>

            {currentQ.type === 'mcq' && currentQ.options ? (
              <div className="space-y-2">
                {currentQ.options.map((opt, i) => {
                  let cls =
                    'w-full text-left px-3.5 py-2.5 rounded border text-xs sm:text-sm transition ';
                  if (!answered) {
                    cls +=
                      'border-[var(--border)] bg-[var(--bg)] hover:border-[var(--accent)] hover:bg-[var(--accent)]/5 cursor-pointer';
                  } else if (i === currentQ.correct) {
                    cls +=
                      'border-[var(--success)] bg-[var(--success)]/10 font-medium text-[var(--text)]';
                  } else if (i === selectedOpt) {
                    cls += 'border-[var(--danger)] bg-rose-500/10 line-through text-[var(--muted)]';
                  } else {
                    cls += 'border-[var(--border)] bg-[var(--bg)] opacity-45';
                  }
                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={answered}
                      onClick={() => {
                        setSelectedOpt(i);
                        recordAnswer(currentQ, i === currentQ.correct, false);
                      }}
                      className={cls}
                    >
                      <span className="font-mono text-[11px] text-[var(--accent)] mr-2">
                        [{String.fromCharCode(65 + i)}]
                      </span>
                      {opt}
                    </button>
                  );
                })}

                {!answered && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedOpt(-1);
                      recordAnswer(currentQ, false, true);
                    }}
                    className="w-full text-left px-3.5 py-2 rounded border border-dashed border-[var(--border)] text-xs text-[var(--muted)] hover:text-[var(--warning)] hover:border-[var(--warning)] transition cursor-pointer inline-flex items-center gap-2"
                  >
                    <HelpCircle className="w-4 h-4 shrink-0 text-[var(--warning)]" />
                    <span>Não sei — exibir diagnóstico técnico e agendar revisão</span>
                  </button>
                )}
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!typedVal.trim() || answered) return;
                  const norm = normCmd(typedVal);
                  const ok = (currentQ.answers || []).some((a) => normCmd(a) === norm);
                  recordAnswer(currentQ, ok, false);
                }}
                className="flex flex-wrap sm:flex-nowrap gap-2"
              >
                <input
                  type="text"
                  value={typedVal}
                  disabled={answered}
                  onChange={(e) => setTypedVal(e.target.value)}
                  placeholder={currentQ.placeholder || '$ digite o comando...'}
                  className="flex-1 min-w-0 font-mono text-xs sm:text-sm px-3 py-2.5 rounded border border-[var(--border)] bg-[var(--bg)] text-[var(--success)] focus:outline-none focus:border-[var(--accent)]"
                />
                {!answered && (
                  <>
                    <button
                      type="submit"
                      className="cyber-btn-primary px-4 py-2 text-xs cursor-pointer shrink-0"
                    >
                      Executar
                    </button>
                    <button
                      type="button"
                      onClick={() => recordAnswer(currentQ, false, true)}
                      className="px-3 py-2 rounded border border-dashed border-[var(--border)] text-xs font-mono text-[var(--muted)] hover:text-[var(--warning)] hover:border-[var(--warning)] cursor-pointer shrink-0"
                    >
                      Não sei
                    </button>
                  </>
                )}
              </form>
            )}

            {answered && (
              <div
                className={`p-3.5 rounded border flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs sm:text-sm ${
                  lastOk
                    ? 'border-[var(--success)]/60 bg-[var(--success)]/10'
                    : lastDontKnow
                    ? 'border-[var(--warning)]/60 bg-amber-500/10'
                    : 'border-[var(--danger)]/60 bg-rose-500/10'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  {lastOk ? (
                    <CheckCircle2 className="w-4 h-4 text-[var(--success)] shrink-0 mt-0.5" />
                  ) : lastDontKnow ? (
                    <HelpCircle className="w-4 h-4 text-[var(--warning)] shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="w-4 h-4 text-[var(--danger)] shrink-0 mt-0.5" />
                  )}
                  <div className="space-y-0.5">
                    <div className="font-mono font-semibold text-[var(--text)]">
                      {lastOk
                        ? 'ACK // CORRETO'
                        : lastDontKnow
                        ? `QUEUED_REVIEW${
                            currentQ.type === 'input' && currentQ.answers
                              ? ` (${currentQ.answers[0]})`
                              : ''
                          }`
                        : `EXPECTED: ${
                            currentQ.type === 'input' && currentQ.answers
                              ? currentQ.answers[0]
                              : 'opção destacada em verde'
                          }`}
                    </div>
                    <p className="text-[var(--muted)]">{currentQ.why}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setIdx((n) => n + 1);
                    setAnswered(false);
                    setLastDontKnow(false);
                    setSelectedOpt(-1);
                    setTypedVal('');
                  }}
                  className="cyber-btn-cyan px-4 py-2 text-xs shrink-0 cursor-pointer"
                >
                  {idx + 1 < session.length ? 'PRÓXIMA →' : 'RESULTADO'}
                </button>
              </div>
            )}
          </div>
        )
      )}
    </div>
  );
}

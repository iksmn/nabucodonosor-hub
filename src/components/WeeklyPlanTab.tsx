import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  CalendarClock,
  CheckCircle2,
  Circle,
  Clock,
  Copy,
  Layers,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import {
  AREA_LABELS,
  buildDynamicWeeks,
  CAT_META,
  computeSundayRollover,
  formatTimerSeconds,
  getLocalDateKey,
  type QuadrantItemDoc,
  type RegimeMode,
  type ResolvedWeekTask,
  type StudyProfileDoc,
  type TaskCategory,
} from '../data/studyData';

interface WeeklyPlanTabProps {
  profile: StudyProfileDoc;
  quadrants: QuadrantItemDoc[];
  liveElapsedMap: Record<string, number>;
  onUpdateProfile: (patch: Partial<StudyProfileDoc>) => Promise<void>;
  onToggleTimer: (activityId: string) => Promise<void>;
  onCreateCardForTask?: (task: ResolvedWeekTask) => void;
  onSyncQuadrantsFromMd?: (md: string) => Promise<{ moved: number; created: number }>;
  onTaskCompletedSync?: (
    task: ResolvedWeekTask
  ) => Promise<{ moved: number; created: number; titles: string[] }>;
  onGoToQuadrants?: () => void;
}

function fmtMins(m: number): string {
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60);
  const r = m % 60;
  return r === 0 ? `${h}h` : `${h}h${String(r).padStart(2, '0')}`;
}

export function WeeklyPlanTab({
  profile,
  quadrants,
  liveElapsedMap,
  onUpdateProfile,
  onToggleTimer,
  onCreateCardForTask,
  onSyncQuadrantsFromMd,
  onTaskCompletedSync,
  onGoToQuadrants,
}: WeeklyPlanTabProps) {
  const [catFilter, setCatFilter] = useState<'all' | TaskCategory>('all');
  const [copiedMsg, setCopiedMsg] = useState('');
  const [quadToast, setQuadToast] = useState('');
  const [showRolloverModal, setShowRolloverModal] = useState(false);
  const [rollingOver, setRollingOver] = useState(false);
  const [expandMastered, setExpandMastered] = useState(false);

  const dynamicWeeks = useMemo(
    () => buildDynamicWeeks(profile.taskWeekOverrides),
    [profile.taskWeekOverrides]
  );

  const weekIdx = Math.min(Math.max(profile.activeWeek, 0), dynamicWeeks.length - 1);
  const week = dynamicWeeks[weekIdx];
  const regime: RegimeMode = profile.regime;

  const isSundayToday = new Date().getDay() === 0;
  const hasOverrides = Object.keys(profile.taskWeekOverrides || {}).length > 0;

  const q3Items = useMemo(
    () => quadrants.filter((q) => q.quad === 'q3'),
    [quadrants]
  );
  const q2Count = useMemo(
    () => quadrants.filter((q) => q.quad === 'q2').length,
    [quadrants]
  );
  const q4Count = useMemo(
    () => quadrants.filter((q) => q.quad === 'q4').length,
    [quadrants]
  );

  const rolloverPreview = useMemo(
    () =>
      computeSundayRollover(
        weekIdx,
        profile.completedTasks,
        profile.taskWeekOverrides || {},
        regime
      ),
    [weekIdx, profile.completedTasks, profile.taskWeekOverrides, regime]
  );

  const scopedTasks =
    regime === 'dificil' ? week.tasks.filter((t) => t.core) : week.tasks;
  const doneScoped = scopedTasks.filter((t) => profile.completedTasks[t.id]);
  const remainingMins = scopedTasks
    .filter((t) => !profile.completedTasks[t.id])
    .reduce((acc, t) => acc + t.mins, 0);
  const pct = scopedTasks.length
    ? Math.round((doneScoped.length / scopedTasks.length) * 100)
    : 0;

  const weekTrackedSeconds = week.tasks.reduce(
    (acc, t) => acc + (liveElapsedMap[t.id] || 0),
    0
  );

  const toggleTask = async (task: ResolvedWeekTask) => {
    const wasDone = !!profile.completedTasks[task.id];
    const nextDone = !wasDone;
    const nextCompleted = {
      ...profile.completedTasks,
      [task.id]: nextDone,
    };
    if (nextDone && profile.activeTimerId === task.id) {
      await onToggleTimer(task.id);
    }
    await onUpdateProfile({ completedTasks: nextCompleted });

    if (nextDone && onTaskCompletedSync) {
      const res = await onTaskCompletedSync(task);
      if (res.moved > 0 || res.created > 0) {
        const label = res.titles[0] || task.title;
        setQuadToast(`SEI QUE SEI (+${res.moved + res.created}): ${label}`);
        setTimeout(() => setQuadToast(''), 5000);
      }
    }
  };

  const handleConfirmSundayRollover = async () => {
    setRollingOver(true);
    try {
      if (profile.activeTimerId) {
        await onToggleTimer(profile.activeTimerId);
      }
      await onUpdateProfile({
        taskWeekOverrides: rolloverPreview.nextOverrides,
        activeWeek: rolloverPreview.toWeek,
        lastSundayRollover: getLocalDateKey(),
      });
      setShowRolloverModal(false);
    } finally {
      setRollingOver(false);
    }
  };

  const handleResetSchedule = async () => {
    setRollingOver(true);
    try {
      await onUpdateProfile({
        taskWeekOverrides: {},
        activeWeek: Math.min(profile.activeWeek, 5),
        lastSundayRollover: '',
      });
      setShowRolloverModal(false);
    } finally {
      setRollingOver(false);
    }
  };

  const handleCopyMarkdown = async () => {
    const tasks =
      regime === 'dificil'
        ? week.tasks.filter((t) => t.core || t.cat === 'paper')
        : week.tasks;
    const lines = [
      `## ${week.title} (${regime === 'dificil' ? 'Modo Difícil' : 'Modo Normal'})`,
      week.goal,
      '',
    ];
    (['sql', 'dev', 'paper'] as TaskCategory[]).forEach((ck) => {
      const group = tasks.filter((t) => t.cat === ck);
      if (!group.length) return;
      lines.push(`### ${CAT_META[ck].label}`);
      group.forEach((t) => {
        const spent = liveElapsedMap[t.id] || 0;
        const spentTag = spent > 0 ? ` · gasto: ${formatTimerSeconds(spent)}` : '';
        const deferredTag = t.deferredCount > 0 ? ` · adiada de Sem ${t.baseWeek + 1}` : '';
        lines.push(
          `- [${profile.completedTasks[t.id] ? 'x' : ' '}] (${t.mins} min${spentTag}${deferredTag}) ${t.title} — *${t.dod}*`
        );
      });
      lines.push('');
    });
    const md = lines.join('\n');
    try {
      await navigator.clipboard.writeText(md);
      let syncNote = '';
      if (onSyncQuadrantsFromMd) {
        const res = await onSyncQuadrantsFromMd(md);
        if (res.moved > 0 || res.created > 0) {
          syncNote = ` · 4Q +${res.moved}→Q3/+${res.created}`;
        }
      }
      setCopiedMsg(`COPIED_MD${syncNote}`);
      setTimeout(() => setCopiedMsg(''), 3000);
    } catch {
      setCopiedMsg('COPY_ERR');
    }
  };

  const catsToShow: TaskCategory[] =
    catFilter === 'all' ? ['sql', 'dev', 'paper'] : [catFilter];

  const visibleQ3 = expandMastered ? q3Items : q3Items.slice(0, 6);

  return (
    <div className="space-y-5">
      {/* Destaque Motivacional: O que você já domina ("Sei que sei" — Q3) */}
      <section className="cyber-card border-t-2 border-t-[var(--success)] p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="space-y-0.5">
            <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded border border-[var(--success)]/50 bg-[var(--success)]/12 text-[var(--success)] font-bold">
                <Award className="w-3.5 h-3.5" />
                <span>SEI QUE SEI // DOMÍNIO CONSOLIDADO ({q3Items.length})</span>
              </span>
              <span className="text-[var(--muted)]">
                EM FOCO (Q2): {q2Count} · NATURAL (Q4): {q4Count}
              </span>
            </div>
            <p className="text-xs text-[var(--muted)]">
              Prova real do seu progresso — atualizado automaticamente sempre que você conclui uma atividade abaixo.
            </p>
          </div>

          <div className="flex items-center gap-2 font-mono text-xs shrink-0">
            {q3Items.length > 6 && (
              <button
                type="button"
                onClick={() => setExpandMastered((v) => !v)}
                className="px-2.5 py-1 rounded border border-[var(--border)] bg-[var(--surface-alt)] text-[var(--muted)] hover:text-[var(--text)] cursor-pointer"
              >
                {expandMastered ? 'RECOLHER' : `VER TODOS (${q3Items.length})`}
              </button>
            )}
            {onGoToQuadrants && (
              <button
                type="button"
                onClick={onGoToQuadrants}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-[var(--success)]/50 bg-[var(--success)]/10 text-[var(--success)] hover:bg-[var(--success)]/20 font-semibold cursor-pointer transition"
              >
                <span>MATRIZ 4Q</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {quadToast && (
          <div className="rounded border border-[var(--success)] bg-[var(--success)]/12 px-3 py-2 font-mono text-xs text-[var(--success)] flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span className="truncate">{quadToast}</span>
          </div>
        )}

        {q3Items.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {visibleQ3.map((item) => (
              <div
                key={item.id}
                className="flex items-start gap-2 rounded border border-[var(--success)]/35 bg-[var(--bg)]/85 px-3 py-2 text-xs"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-[var(--success)] shrink-0 mt-0.5" />
                <div className="min-w-0 space-y-1">
                  <div className="font-medium text-[var(--text)] leading-snug">
                    {item.title}
                  </div>
                  <span className="inline-block font-mono text-[10px] px-1.5 py-0.5 rounded border border-[var(--border)] bg-[var(--surface-alt)] text-[var(--accent)] uppercase">
                    {AREA_LABELS[item.area] || item.area}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded border border-dashed border-[var(--border)] p-3 font-mono text-xs text-[var(--muted)]">
            Conclua sua primeira atividade para promover conquistas automaticamente para &quot;Sei que sei&quot;.
          </div>
        )}
      </section>

      {/* Painel HUD da Semana */}
      <div className="cyber-card border-t-2 border-t-[var(--accent)] p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-[var(--muted)]">
              <span className="px-2 py-0.5 rounded border border-[var(--accent)]/40 bg-[var(--accent)]/10 text-[var(--accent)] font-semibold">
                OP // CRONOGRAMA DESLIZANTE · DOMINGO
              </span>
              <span>FILA SEQUENCIAL · ZERO DÍVIDA</span>
              {profile.lastSundayRollover && (
                <span className="px-2 py-0.5 rounded border border-[var(--success)]/40 bg-[var(--success)]/10 text-[var(--success)]">
                  ÚLTIMO_FECHAMENTO: {profile.lastSundayRollover}
                </span>
              )}
            </div>
            <h2 className="text-base sm:text-lg font-bold tracking-wide">{week.title}</h2>
            <p className="text-xs sm:text-sm text-[var(--muted)]">{week.goal}</p>
          </div>

          <div className="flex items-center gap-1.5 shrink-0 font-mono text-xs">
            <button
              type="button"
              onClick={() => onUpdateProfile({ regime: 'normal' })}
              className={`px-3 py-1.5 rounded border font-semibold transition cursor-pointer ${
                regime === 'normal'
                  ? 'border-[var(--cyber-yellow)] bg-[var(--cyber-yellow)] text-[var(--cyber-yellow-fg)]'
                  : 'border-[var(--border)] bg-[var(--surface-alt)] text-[var(--muted)] hover:text-[var(--text)]'
              }`}
            >
              NORMAL (~3h30)
            </button>
            <button
              type="button"
              onClick={() => onUpdateProfile({ regime: 'dificil' })}
              className={`px-3 py-1.5 rounded border font-semibold transition cursor-pointer ${
                regime === 'dificil'
                  ? 'border-[var(--cyber-yellow)] bg-[var(--cyber-yellow)] text-[var(--cyber-yellow-fg)]'
                  : 'border-[var(--border)] bg-[var(--surface-alt)] text-[var(--muted)] hover:text-[var(--text)]'
              }`}
            >
              DIFÍCIL (~1h15)
            </button>
          </div>
        </div>

        {/* Seletor das semanas (base + estendidas automaticamente) */}
        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {dynamicWeeks.map((w, i) => {
            const active = i === weekIdx;
            const wScoped = regime === 'dificil' ? w.tasks.filter((t) => t.core) : w.tasks;
            const wDone = wScoped.filter((t) => profile.completedTasks[t.id]).length;
            return (
              <button
                key={w.shortLabel}
                type="button"
                onClick={() => {
                  setShowRolloverModal(false);
                  onUpdateProfile({ activeWeek: i });
                }}
                className={`px-3 py-2 rounded text-xs font-mono whitespace-nowrap border transition cursor-pointer flex items-center gap-2 ${
                  active
                    ? 'border-[var(--accent)] bg-[var(--accent)]/12 text-[var(--accent)] font-semibold'
                    : w.isExtended
                    ? 'border-dashed border-[var(--leisure)]/50 bg-[var(--surface-alt)] text-[var(--leisure)] hover:border-[var(--leisure)]'
                    : 'border-[var(--border)] bg-[var(--surface-alt)] text-[var(--muted)] hover:text-[var(--text)]'
                }`}
              >
                <span>{w.shortLabel}</span>
                <span className="text-[11px] opacity-80">
                  [{wDone}/{wScoped.length}]
                </span>
              </button>
            );
          })}
        </div>

        {/* Barra de progresso Matrix */}
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
            <span className="font-semibold text-[var(--success)]">
              EXEC_PROGRESS: {doneScoped.length}/{scopedTasks.length} ({pct}%)
            </span>
            <div className="flex flex-wrap items-center gap-3 text-[var(--muted)]">
              <span className="inline-flex items-center gap-1 text-[var(--accent)] tabular-nums">
                <Clock className="w-3.5 h-3.5" />
                CONTABILIZADO: {formatTimerSeconds(weekTrackedSeconds)}
              </span>
              <span>RESTANTE: {fmtMins(remainingMins)}</span>
            </div>
          </div>
          <div className="w-full h-2.5 rounded-sm bg-[var(--surface-alt)] border border-[var(--border)] overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[var(--accent)] to-[var(--success)] transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>

        {/* Filtros + ações (inclui Fechamento de Domingo) */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
          <div className="flex flex-wrap gap-1.5 font-mono">
            {(
              [
                ['all', 'ALL'],
                ['sql', 'SQL_CORE'],
                ['dev', 'C#_LAB'],
                ['paper', 'PAPEL_1X'],
              ] as const
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                onClick={() => setCatFilter(k)}
                className={`px-2.5 py-1 rounded border transition cursor-pointer ${
                  catFilter === k
                    ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)] font-semibold'
                    : 'border-[var(--border)] bg-[var(--surface-alt)] text-[var(--muted)] hover:text-[var(--text)]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5 font-mono">
            <button
              type="button"
              onClick={() => setShowRolloverModal((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded border font-semibold transition cursor-pointer ${
                showRolloverModal || isSundayToday
                  ? 'border-[var(--cyber-yellow)] bg-[var(--cyber-yellow)] text-[var(--cyber-yellow-fg)]'
                  : 'border-[var(--cyber-yellow)]/60 bg-[var(--cyber-yellow)]/10 text-[var(--cyber-yellow)] hover:bg-[var(--cyber-yellow)]/20'
              }`}
            >
              <CalendarClock className="w-3.5 h-3.5" />
              <span>
                {isSundayToday ? 'HOJE É DOMINGO · FECHAR SEMANA' : 'FECHAR SEMANA (DOMINGO)'}
              </span>
            </button>

            {hasOverrides && (
              <button
                type="button"
                disabled={rollingOver}
                onClick={handleResetSchedule}
                title="Restaurar datas originais (mantém tarefas concluídas)"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-[var(--border)] bg-[var(--surface-alt)] text-[var(--muted)] hover:text-[var(--text)] hover:border-[var(--accent)] transition cursor-pointer disabled:opacity-50"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>BASE</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleCopyMarkdown}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded border border-[var(--border)] bg-[var(--surface-alt)] text-[var(--text)] hover:border-[var(--accent)] transition cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5 text-[var(--accent)]" />
              <span>{copiedMsg || 'EXPORT_MD'}</span>
            </button>
          </div>
        </div>

        {/* Painel Preview do Fechamento de Domingo (Zero Débito) */}
        {showRolloverModal && (
          <div className="rounded border border-[var(--cyber-yellow)]/60 bg-[var(--bg)]/95 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] pb-2">
              <div className="flex items-center gap-2 font-mono text-xs font-bold text-[var(--cyber-yellow)] uppercase">
                <CalendarClock className="w-4 h-4" />
                <span>
                  RITO DE DOMINGO // FECHAMENTO DA {week.shortLabel.toUpperCase()} (SEM DÉBITO)
                </span>
              </div>
              <span className="font-mono text-[11px] text-[var(--muted)]">
                Teto rebalanceado: ~{fmtMins(rolloverPreview.budgetMins)}/sem · 1 Papel/sem
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 font-mono text-xs">
              <div className="rounded border border-[var(--success)]/40 bg-[var(--success)]/8 p-2.5">
                <div className="text-[11px] text-[var(--muted)]">CONCLUÍDAS (ARQUIVADAS AQUI)</div>
                <div className="text-base font-bold text-[var(--success)]">
                  {rolloverPreview.completedInWeek.length} tarefas
                </div>
              </div>
              <div className="rounded border border-[var(--cyber-yellow)]/40 bg-[var(--cyber-yellow)]/8 p-2.5">
                <div className="text-[11px] text-[var(--muted)]">
                  ADIADAS → SEM {rolloverPreview.toWeek + 1}
                </div>
                <div className="text-base font-bold text-[var(--cyber-yellow)]">
                  {rolloverPreview.deferredFromWeek.length} tarefas
                </div>
              </div>
              <div className="rounded border border-[var(--accent)]/40 bg-[var(--accent)]/8 p-2.5">
                <div className="text-[11px] text-[var(--muted)]">
                  CARGA DA SEM {rolloverPreview.toWeek + 1} APÓS AJUSTE
                </div>
                <div className="text-base font-bold text-[var(--accent)]">
                  ~{fmtMins(rolloverPreview.nextWeekTotalMins)} ({rolloverPreview.totalWeeksAfter} sem. na fila)
                </div>
              </div>
            </div>

            {rolloverPreview.deferredFromWeek.length > 0 ? (
              <div className="space-y-1.5 text-xs">
                <div className="font-mono text-[11px] text-[var(--muted)] uppercase">
                  Pendentes que deslizam para frente mantendo a ordem (as futuras empurram sem dobrar carga):
                </div>
                <ul className="space-y-1 pl-1">
                  {rolloverPreview.deferredFromWeek.map((t) => (
                    <li key={t.id} className="flex items-center gap-2 text-[var(--text)]">
                      <ArrowRight className="w-3.5 h-3.5 text-[var(--cyber-yellow)] shrink-0" />
                      <span className="truncate">{t.title}</span>
                      <span className="font-mono text-[11px] text-[var(--muted)] shrink-0">
                        (~{t.mins}m)
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <p className="text-xs text-[var(--success)] font-mono">
                100% das atividades desta semana foram concluídas! Confirmar apenas avança para a Semana {rolloverPreview.toWeek + 1}.
              </p>
            )}

            <div className="flex flex-wrap items-center justify-end gap-2 pt-1 font-mono text-xs">
              <button
                type="button"
                onClick={() => setShowRolloverModal(false)}
                className="px-3 py-1.5 rounded border border-[var(--border)] bg-[var(--surface-alt)] text-[var(--muted)] hover:text-[var(--text)] cursor-pointer"
              >
                CANCELAR
              </button>
              <button
                type="button"
                disabled={rollingOver}
                onClick={handleConfirmSundayRollover}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded border border-[var(--success)] bg-[var(--success)] text-[var(--accent-fg)] font-bold cursor-pointer hover:opacity-90 disabled:opacity-50"
              >
                <span>
                  {rollingOver
                    ? 'APLICANDO...'
                    : `CONFIRMAR & AVANÇAR → SEM ${rolloverPreview.toWeek + 1}`}
                </span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Nota operacional */}
      <div className="rounded border border-dashed border-[var(--border)] bg-[var(--surface)]/80 px-4 py-3 text-xs text-[var(--muted)]">
        <strong className="font-mono text-[var(--cyber-yellow)]">SYS.NOTE //</strong> Foco exclusivo em{' '}
        <strong className="text-[var(--text)]">Ciência &amp; Engenharia da Computação, Física e Matemática</strong>. Todo{' '}
        <strong className="text-[var(--text)]">domingo</strong> clique em{' '}
        <strong className="text-[var(--text)]">FECHAR SEMANA</strong>: o que não foi concluído desliza para a semana seguinte e a fila futura se rebalanceia automaticamente — <strong className="text-[var(--text)]">zero débito</strong>.
      </div>

      {/* Grupos de missões */}
      <div className="space-y-4">
        {catsToShow.map((catKey) => {
          const tasks = week.tasks.filter((t) => t.cat === catKey);
          if (!tasks.length) return null;
          const meta = CAT_META[catKey];
          const catMins = tasks
            .filter((t) => regime !== 'dificil' || t.core)
            .reduce((acc, t) => acc + t.mins, 0);

          return (
            <section key={catKey} className="cyber-card p-4 space-y-3">
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-[var(--border)]">
                <div className="flex items-center gap-2 font-display font-bold text-sm uppercase tracking-wide">
                  <span className={`w-2.5 h-2.5 rounded-xs shrink-0 ${meta.colorClass}`} />
                  <span>{meta.label}</span>
                </div>
                <span className="font-mono text-xs text-[var(--accent)]">
                  {fmtMins(catMins)}
                </span>
              </div>

              <div className="space-y-2">
                {tasks.map((t) => {
                  const isDone = !!profile.completedTasks[t.id];
                  const muted = regime === 'dificil' && !t.core && t.cat !== 'paper';
                  const isRunning = profile.activeTimerId === t.id;
                  const elapsedSec = liveElapsedMap[t.id] || 0;

                  return (
                    <div
                      key={t.id}
                      className={`w-full flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded border transition ${
                        isRunning
                          ? 'border-[var(--cyber-yellow)] bg-amber-500/8'
                          : isDone
                          ? 'border-[var(--success)]/45 bg-[var(--success)]/5'
                          : 'border-[var(--border)] bg-[var(--bg)]/85 hover:border-[var(--accent)]'
                      } ${muted ? 'opacity-50' : ''}`}
                    >
                      <button
                        type="button"
                        onClick={() => toggleTask(t)}
                        className="text-left flex items-start gap-2.5 min-w-0 flex-1 cursor-pointer"
                      >
                        {isDone ? (
                          <CheckCircle2 className="w-4 h-4 text-[var(--success)] shrink-0 mt-0.5" />
                        ) : (
                          <Circle className="w-4 h-4 text-[var(--muted)] shrink-0 mt-0.5" />
                        )}
                        <div className="space-y-0.5 min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span
                              className={`text-xs sm:text-sm ${
                                isDone
                                  ? 'line-through text-[var(--muted)]'
                                  : 'font-medium text-[var(--text)]'
                              }`}
                            >
                              {t.title}
                            </span>
                            {t.deferredCount > 0 && (
                              <span className="font-mono text-[10px] px-1.5 py-0.5 rounded border border-[var(--cyber-yellow)]/50 bg-[var(--cyber-yellow)]/10 text-[var(--cyber-yellow)]">
                                ADIADA · ORIG. SEM {t.baseWeek + 1}
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-[var(--muted)]">
                            <span className="font-mono text-[11px] text-[var(--accent)]">DOD:</span>{' '}
                            {t.dod}
                          </div>
                        </div>
                      </button>

                      <div className="flex items-center justify-end gap-2 shrink-0 font-mono text-xs pl-6 sm:pl-0">
                        <span
                          className={`tabular-nums px-2 py-1 rounded border ${
                            isRunning
                              ? 'border-[var(--cyber-yellow)] text-[var(--cyber-yellow)] font-semibold'
                              : elapsedSec > 0
                              ? 'border-[var(--success)]/40 text-[var(--success)]'
                              : 'border-[var(--border)] text-[var(--muted)]'
                          }`}
                          title="Tempo contabilizado"
                        >
                          {formatTimerSeconds(elapsedSec)}
                        </span>

                        <button
                          type="button"
                          onClick={() => onToggleTimer(t.id)}
                          aria-label={isRunning ? 'Pausar cronômetro' : 'Iniciar cronômetro'}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded border font-semibold cursor-pointer transition ${
                            isRunning
                              ? 'border-[var(--cyber-yellow)] bg-[var(--cyber-yellow)] text-[var(--cyber-yellow-fg)]'
                              : 'border-[var(--accent)]/50 bg-[var(--accent)]/10 text-[var(--accent)] hover:bg-[var(--accent)]/20'
                          }`}
                        >
                          {isRunning ? (
                            <>
                              <Pause className="w-3.5 h-3.5" />
                              <span>PAUSE</span>
                            </>
                          ) : (
                            <>
                              <Play className="w-3.5 h-3.5" />
                              <span>PLAY</span>
                            </>
                          )}
                        </button>

                        {isDone && onCreateCardForTask && (
                          <button
                            type="button"
                            onClick={() => onCreateCardForTask(t)}
                            title="Criar cartão Anki desta atividade concluída"
                            className="inline-flex items-center gap-1 px-2 py-1 rounded border border-[var(--success)]/50 bg-[var(--success)]/10 text-[var(--success)] hover:bg-[var(--success)]/20 font-semibold cursor-pointer transition"
                          >
                            <Layers className="w-3.5 h-3.5" />
                            <span>+CARD</span>
                          </button>
                        )}

                        <span className="px-2 py-1 rounded border border-[var(--border)] bg-[var(--surface-alt)] text-[var(--muted)]">
                          ~{t.mins}m
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}

        {week.tasks.length === 0 && (
          <div className="cyber-card p-6 text-center font-mono text-xs text-[var(--muted)]">
            Nenhuma atividade pendente nesta semana. Todas as pendências já foram adiadas ou concluídas.
          </div>
        )}
      </div>
    </div>
  );
}


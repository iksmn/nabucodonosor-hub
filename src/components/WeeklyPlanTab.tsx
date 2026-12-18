import { useState } from 'react';
import { CheckCircle2, Circle, Clock, Copy, Pause, Play, Sparkles } from 'lucide-react';
import {
  CAT_META,
  formatTimerSeconds,
  WEEKS,
  type RegimeMode,
  type StudyProfileDoc,
  type TaskCategory,
} from '../data/studyData';

interface WeeklyPlanTabProps {
  profile: StudyProfileDoc;
  liveElapsedMap: Record<string, number>;
  onUpdateProfile: (patch: Partial<StudyProfileDoc>) => Promise<void>;
  onToggleTimer: (activityId: string) => Promise<void>;
  onGoToLanguages: () => void;
}

function fmtMins(m: number): string {
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60);
  const r = m % 60;
  return r === 0 ? `${h}h` : `${h}h${String(r).padStart(2, '0')}`;
}

export function WeeklyPlanTab({
  profile,
  liveElapsedMap,
  onUpdateProfile,
  onToggleTimer,
  onGoToLanguages,
}: WeeklyPlanTabProps) {
  const [catFilter, setCatFilter] = useState<'all' | TaskCategory>('all');
  const [copiedMsg, setCopiedMsg] = useState('');

  const weekIdx = Math.min(Math.max(profile.activeWeek, 0), WEEKS.length - 1);
  const week = WEEKS[weekIdx];
  const regime: RegimeMode = profile.regime;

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

  const toggleTask = async (taskId: string) => {
    const nextCompleted = {
      ...profile.completedTasks,
      [taskId]: !profile.completedTasks[taskId],
    };
    if (!profile.completedTasks[taskId] && profile.activeTimerId === taskId) {
      await onToggleTimer(taskId);
    }
    await onUpdateProfile({ completedTasks: nextCompleted });
  };

  const handleCopyMarkdown = async () => {
    const tasks = regime === 'dificil' ? week.tasks.filter((t) => t.core) : week.tasks;
    const lines = [
      `## ${week.title} (${regime === 'dificil' ? 'Modo Difícil' : 'Modo Normal'})`,
      week.goal,
      '',
    ];
    (['sql', 'dev', 'micro', 'paper'] as TaskCategory[]).forEach((ck) => {
      const group = tasks.filter((t) => t.cat === ck);
      if (!group.length) return;
      lines.push(`### ${CAT_META[ck].label}`);
      group.forEach((t) => {
        const spent = liveElapsedMap[t.id] || 0;
        const spentTag = spent > 0 ? ` · gasto: ${formatTimerSeconds(spent)}` : '';
        lines.push(
          `- [${profile.completedTasks[t.id] ? 'x' : ' '}] (${t.mins} min${spentTag}) ${t.title} — *${t.dod}*`
        );
      });
      lines.push('');
    });
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopiedMsg('COPIED_MD');
      setTimeout(() => setCopiedMsg(''), 2000);
    } catch {
      setCopiedMsg('COPY_ERR');
    }
  };

  const catsToShow: TaskCategory[] =
    catFilter === 'all' ? ['sql', 'dev', 'micro', 'paper'] : [catFilter];

  return (
    <div className="space-y-5">
      {/* Painel HUD da Semana */}
      <div className="cyber-card border-t-2 border-t-[var(--accent)] p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-[var(--muted)]">
              <span className="px-2 py-0.5 rounded border border-[var(--accent)]/40 bg-[var(--accent)]/10 text-[var(--accent)] font-semibold">
                OP // PRÉ-TEMPORADA · 16/12 → 31/01
              </span>
              <span>FILA SEQUENCIAL · ZERO DÍVIDA</span>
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

        {/* Seletor das 6 semanas */}
        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {WEEKS.map((w, i) => {
            const active = i === weekIdx;
            const wScoped = regime === 'dificil' ? w.tasks.filter((t) => t.core) : w.tasks;
            const wDone = wScoped.filter((t) => profile.completedTasks[t.id]).length;
            return (
              <button
                key={w.shortLabel}
                type="button"
                onClick={() => onUpdateProfile({ activeWeek: i })}
                className={`px-3 py-2 rounded text-xs font-mono whitespace-nowrap border transition cursor-pointer flex items-center gap-2 ${
                  active
                    ? 'border-[var(--accent)] bg-[var(--accent)]/12 text-[var(--accent)] font-semibold'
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

        {/* Filtros + ações */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
          <div className="flex flex-wrap gap-1.5 font-mono">
            {(
              [
                ['all', 'ALL'],
                ['sql', 'SQL_CORE'],
                ['dev', 'C#_LAB'],
                ['micro', 'QUIZ_OPS'],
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

          <button
            type="button"
            onClick={handleCopyMarkdown}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded border border-[var(--border)] bg-[var(--surface-alt)] text-[var(--text)] hover:border-[var(--accent)] font-mono transition cursor-pointer"
          >
            <Copy className="w-3.5 h-3.5 text-[var(--accent)]" />
            <span>{copiedMsg || 'EXPORT_MD'}</span>
          </button>
        </div>
      </div>

      {/* Nota sobre Uniube e atalho para Idiomas */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded border border-dashed border-[var(--border)] bg-[var(--surface)]/80 px-4 py-3 text-xs text-[var(--muted)]">
        <div>
          <strong className="font-mono text-[var(--cyber-yellow)]">SYS.NOTE //</strong> Apenas
          missões técnicas entram na barra acima. Use o botão <strong className="text-[var(--text)]">Play/Pause</strong> para contabilizar o tempo real gasto em cada atividade.
        </div>
        <button
          type="button"
          onClick={onGoToLanguages}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-[var(--leisure)]/50 bg-[var(--leisure)]/10 text-[var(--leisure)] font-mono font-semibold whitespace-nowrap cursor-pointer hover:bg-[var(--leisure)]/20 transition self-start sm:self-auto"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>05 // IDIOMAS (7 ILHAS)</span>
        </button>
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
                  const muted = regime === 'dificil' && !t.core;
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
                        onClick={() => toggleTask(t.id)}
                        className="text-left flex items-start gap-2.5 min-w-0 flex-1 cursor-pointer"
                      >
                        {isDone ? (
                          <CheckCircle2 className="w-4 h-4 text-[var(--success)] shrink-0 mt-0.5" />
                        ) : (
                          <Circle className="w-4 h-4 text-[var(--muted)] shrink-0 mt-0.5" />
                        )}
                        <div className="space-y-0.5 min-w-0">
                          <div
                            className={`text-xs sm:text-sm ${
                              isDone
                                ? 'line-through text-[var(--muted)]'
                                : 'font-medium text-[var(--text)]'
                            }`}
                          >
                            {t.title}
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
      </div>
    </div>
  );
}

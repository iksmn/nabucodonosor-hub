import { useEffect, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Circle,
  Clock,
  Globe2,
  Pause,
  Play,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  DAYS_PT,
  formatTimerSeconds,
  LANGUAGE_META,
  type AnkiLogDoc,
  type LanguageCode,
  type LanguageScheduleDoc,
  type LessonStatus,
  type ResolvedWeekPlan,
} from '../data/studyData';

interface LanguagesTabProps {
  activeWeek: number;
  weeks: ResolvedWeekPlan[];
  activeTimerId: string;
  liveElapsedMap: Record<string, number>;
  schedules: LanguageScheduleDoc[];
  ankiLogs: AnkiLogDoc[];
  onToggleAnki: (weekIndex: number, dayIndex: number) => Promise<void>;
  onToggleTimer: (activityId: string) => Promise<void>;
  onAddSchedule: (entry: {
    language: LanguageCode;
    languageLabel: string;
    title: string;
    stage: string;
    ankiCards: string;
    notes: string;
  }) => Promise<void>;
  onCycleStatus: (entry: LanguageScheduleDoc) => Promise<void>;
  onDeleteSchedule: (id: string) => Promise<void>;
}

const STATUS_META: Record<
  LessonStatus,
  { label: string; next: LessonStatus; pillClass: string }
> = {
  planned: {
    label: 'PLANEJADA',
    next: 'in_progress',
    pillClass: 'border-[var(--border)] bg-[var(--surface-alt)] text-[var(--muted)]',
  },
  in_progress: {
    label: 'EM_CURSO',
    next: 'done',
    pillClass: 'border-[var(--warning)]/50 bg-amber-500/15 text-[var(--warning)]',
  },
  done: {
    label: 'CONCLUÍDA',
    next: 'planned',
    pillClass: 'border-[var(--success)]/50 bg-[var(--success)]/12 text-[var(--success)]',
  },
};

export function LanguagesTab({
  activeWeek,
  weeks,
  activeTimerId,
  liveElapsedMap,
  schedules,
  ankiLogs,
  onToggleAnki,
  onToggleTimer,
  onAddSchedule,
  onCycleStatus,
  onDeleteSchedule,
}: LanguagesTabProps) {
  const [selectedWeek, setSelectedWeek] = useState(activeWeek);
  const [langFilter, setLangFilter] = useState<'all' | LanguageCode>('all');
  const [language, setLanguage] = useState<LanguageCode>('en');
  const [languageLabel, setLanguageLabel] = useState('The English Odyssey (en-GB)');
  const [title, setTitle] = useState('');
  const [stage, setStage] = useState('');
  const [ankiCards, setAnkiCards] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setSelectedWeek(Math.min(Math.max(activeWeek, 0), Math.max(0, weeks.length - 1)));
  }, [activeWeek, weeks.length]);

  const handleLangSelect = (code: LanguageCode) => {
    setLanguage(code);
    const defaultLabels: Record<LanguageCode, string> = {
      en: 'The English Odyssey (en-GB)',
      it: "L'Odissea italiana (it-IT)",
      fr: "L'Archipel francophone (fr)",
      de: 'Die deutsche Sprachodyssee (de-DE)',
      es: 'La Odisea hispanohablante (es)',
      zh: '汉语之旅 · Mandarim (zh-CN)',
      ru: 'Русская одиссея · Russo (ru-RU)',
      other: 'Novo Idioma (Lazer)',
    };
    setLanguageLabel(defaultLabels[code]);
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = title.trim().slice(0, 200);
    if (!cleanTitle) return;
    setSaving(true);
    try {
      await onAddSchedule({
        language,
        languageLabel: (languageLabel.trim() || LANGUAGE_META[language].label).slice(0, 60),
        title: cleanTitle,
        stage: stage.trim().slice(0, 100),
        ankiCards: ankiCards.trim().slice(0, 60),
        notes: notes.trim().slice(0, 500),
      });
      setTitle('');
      setStage('');
      setAnkiCards('');
      setNotes('');
    } finally {
      setSaving(false);
    }
  };

  const weekAnki = DAYS_PT.map((_, dayIdx) => {
    const found = ankiLogs.find(
      (l) => l.weekIndex === selectedWeek && l.dayIndex === dayIdx
    );
    return {
      dayIdx,
      enDone: found?.enDone ?? false,
      itDone: found?.itDone ?? false,
      minutes: found?.minutes ?? 0,
    };
  });

  const totalAnkiMinsWeek = weekAnki.reduce((acc, d) => acc + d.minutes, 0);
  const filteredSchedules = schedules.filter(
    (s) => langFilter === 'all' || s.language === langFilter
  );

  const langCounts: Record<string, number> = {};
  for (const s of schedules) {
    langCounts[s.language] = (langCounts[s.language] || 0) + 1;
  }

  return (
    <div className="space-y-5">
      {/* Banner Neuromancer Magenta — Módulo de Lazer com todas as 7 Ilhas */}
      <div className="cyber-card-magenta border-t-2 border-t-[var(--leisure)] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase text-[var(--leisure)]">
            <Sparkles className="w-4 h-4" />
            <span>MÓDULO_CHIBA // 7 ILHAS DE IDIOMAS (LAZER · ZERO DÍVIDA)</span>
          </div>
          <p className="text-xs sm:text-sm text-[var(--muted)]">
            Sincronizado com <strong>Idiomas - Ilhas de conteúdo</strong> (EN, IT, FR, DE, ES, ZH, RU).
            Independente da meta técnica — avance e cronometre por prazer.
          </p>
        </div>
        <span className="font-mono text-xs px-3 py-1.5 rounded border border-[var(--leisure)]/40 bg-[var(--leisure)]/10 text-[var(--leisure)] shrink-0">
          {schedules.length} AULAS · ANKI {totalAnkiMinsWeek}m
        </span>
      </div>

      {/* Tracker diário do Anki */}
      <section className="cyber-card p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[var(--border)]">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-[var(--leisure)]" />
            <div>
              <h2 className="text-sm font-bold uppercase tracking-wide">
                Anki Diário (10 min/dia)
              </h2>
              <p className="text-xs text-[var(--muted)]">
                Confirme se realizou a revisão diária de Anki no dia.
              </p>
            </div>
          </div>

          <select
            value={selectedWeek}
            onChange={(e) => setSelectedWeek(Number(e.target.value))}
            className="font-mono text-xs px-2.5 py-1.5 rounded border border-[var(--border)] bg-[var(--bg)] text-[var(--text)]"
          >
            {weeks.map((w, i) => (
              <option key={w.shortLabel} value={i}>
                {w.shortLabel}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-7 gap-2">
          {DAYS_PT.map((dayLabel, di) => {
            const log = weekAnki[di];
            const isDone = log.enDone || log.itDone || log.minutes > 0;
            return (
              <button
                key={dayLabel}
                type="button"
                onClick={() => onToggleAnki(selectedWeek, di)}
                className={`rounded border p-2.5 space-y-2 text-center transition cursor-pointer ${
                  isDone
                    ? 'border-[var(--success)] bg-[var(--success)]/12 text-[var(--text)]'
                    : 'border-[var(--border)] bg-[var(--bg)]/85 text-[var(--muted)] hover:border-[var(--accent)] hover:text-[var(--text)]'
                }`}
              >
                <div className="flex items-center justify-between font-mono text-xs font-semibold">
                  <span>{dayLabel}</span>
                  <span className={isDone ? 'text-[var(--success)]' : 'text-[var(--muted)]'}>
                    {isDone ? '10m' : '0m'}
                  </span>
                </div>
                <div
                  className={`inline-flex items-center justify-center gap-1 w-full py-1 rounded font-mono text-[11px] font-semibold border ${
                    isDone
                      ? 'border-[var(--success)] bg-[var(--success)] text-[var(--accent-fg)]'
                      : 'border-[var(--border)] bg-[var(--surface)] text-[var(--muted)]'
                  }`}
                >
                  {isDone ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>FEITO</span>
                    </>
                  ) : (
                    <>
                      <Circle className="w-3.5 h-3.5" />
                      <span>NÃO FEITO</span>
                    </>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Cronograma de Aulas de Todos os 7 Idiomas */}
      <section className="cyber-card p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[var(--border)]">
          <div className="flex items-center gap-2">
            <Globe2 className="w-4 h-4 text-[var(--leisure)]" />
            <div>
              <h2 className="text-sm font-bold uppercase tracking-wide">
                Cronograma das 7 Ilhas de Idiomas
              </h2>
              <p className="text-xs text-[var(--muted)]">
                Filtre por idioma, clique no status para avançar ou use Play/Pause para cronometrar a sessão.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-1 font-mono text-xs">
            {(
              [
                ['all', `ALL (${schedules.length})`],
                ['en', `EN (${langCounts.en || 0})`],
                ['it', `IT (${langCounts.it || 0})`],
                ['fr', `FR (${langCounts.fr || 0})`],
                ['de', `DE (${langCounts.de || 0})`],
                ['es', `ES (${langCounts.es || 0})`],
                ['zh', `ZH (${langCounts.zh || 0})`],
                ['ru', `RU (${langCounts.ru || 0})`],
              ] as const
            ).map(([code, label]) => (
              <button
                key={code}
                type="button"
                onClick={() => setLangFilter(code)}
                className={`px-2 py-1 rounded border transition cursor-pointer ${
                  langFilter === code
                    ? 'border-[var(--leisure)] bg-[var(--leisure)] text-white font-semibold'
                    : 'border-[var(--border)] bg-[var(--surface-alt)] text-[var(--muted)] hover:text-[var(--text)]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Formulário para adicionar novas aulas/idiomas */}
        <form
          onSubmit={handleAdd}
          className="rounded border border-[var(--border)] bg-[var(--bg)]/85 p-3 space-y-2.5 text-xs"
        >
          <div className="font-mono font-semibold text-[var(--leisure)] flex items-center gap-1.5 uppercase">
            <BookOpen className="w-3.5 h-3.5" />
            <span>+ Adicionar aula ou novo idioma</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
            <select
              value={language}
              onChange={(e) => handleLangSelect(e.target.value as LanguageCode)}
              className="px-2.5 py-2 rounded border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] font-mono"
            >
              <option value="en">Inglês (en-GB)</option>
              <option value="it">Italiano (it-IT)</option>
              <option value="fr">Francês (fr)</option>
              <option value="de">Alemão (de-DE)</option>
              <option value="es">Espanhol (es-ES)</option>
              <option value="zh">Mandarim (zh-CN)</option>
              <option value="ru">Russo (ru-RU)</option>
              <option value="other">Outro idioma</option>
            </select>
            <input
              type="text"
              value={languageLabel}
              maxLength={60}
              onChange={(e) => setLanguageLabel(e.target.value)}
              placeholder="Nome do curso/trilha"
              className="px-2.5 py-2 rounded border border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
            />
            <input
              type="text"
              value={stage}
              maxLength={100}
              onChange={(e) => setStage(e.target.value)}
              placeholder="Módulo/Ilha (ex.: Island 01 · Day 004)"
              className="px-2.5 py-2 rounded border border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
            />
            <input
              type="text"
              value={ankiCards}
              maxLength={60}
              onChange={(e) => setAnkiCards(e.target.value)}
              placeholder="Cards Anki (ex.: EN-025 a EN-032)"
              className="px-2.5 py-2 rounded border border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
            />
          </div>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={title}
              maxLength={200}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Título da aula / tema (obrigatório)"
              className="flex-1 px-2.5 py-2 rounded border border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
            />
            <input
              type="text"
              value={notes}
              maxLength={500}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Nota curta (opcional)"
              className="flex-1 px-2.5 py-2 rounded border border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
            />
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded bg-[var(--leisure)] text-white font-display font-bold uppercase tracking-wide cursor-pointer hover:opacity-90 transition shrink-0 disabled:opacity-50"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Adicionar</span>
            </button>
          </div>
        </form>

        {/* Lista de aulas */}
        <div className="space-y-2">
          {filteredSchedules.length === 0 ? (
            <div className="p-4 rounded border border-dashed border-[var(--border)] text-center font-mono text-xs text-[var(--muted)]">
              [ NENHUMA AULA NESTE FILTRO ]
            </div>
          ) : (
            filteredSchedules.map((entry) => {
              const langMeta = LANGUAGE_META[entry.language] || LANGUAGE_META.other;
              const stMeta = STATUS_META[entry.status];
              const timerKey = `lang_${entry.id}`;
              const isRunning = activeTimerId === timerKey;
              const elapsedSec = liveElapsedMap[timerKey] || 0;

              return (
                <div
                  key={entry.id}
                  className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded border transition ${
                    isRunning
                      ? 'border-[var(--cyber-yellow)] bg-amber-500/8'
                      : 'border-[var(--border)] bg-[var(--bg)]/85 hover:border-[var(--leisure)]/60'
                  }`}
                >
                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11px]">
                      <span className={`px-2 py-0.5 rounded font-semibold ${langMeta.pillClass}`}>
                        {entry.languageLabel}
                      </span>
                      {entry.stage && (
                        <span className="px-2 py-0.5 rounded border border-[var(--border)] bg-[var(--surface-alt)] text-[var(--muted)]">
                          {entry.stage}
                        </span>
                      )}
                      {entry.ankiCards && (
                        <span className="px-2 py-0.5 rounded border border-[var(--border)] text-[var(--accent)]">
                          ANKI: {entry.ankiCards}
                        </span>
                      )}
                    </div>
                    <div
                      className={`text-sm font-medium ${
                        entry.status === 'done'
                          ? 'line-through text-[var(--muted)]'
                          : 'text-[var(--text)]'
                      }`}
                    >
                      {entry.title}
                    </div>
                    {entry.notes && (
                      <p className="text-xs text-[var(--muted)]">{entry.notes}</p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 shrink-0 font-mono text-xs">
                    <span
                      className={`tabular-nums px-2 py-1 rounded border ${
                        isRunning
                          ? 'border-[var(--cyber-yellow)] text-[var(--cyber-yellow)] font-semibold'
                          : elapsedSec > 0
                          ? 'border-[var(--success)]/40 text-[var(--success)]'
                          : 'border-[var(--border)] text-[var(--muted)]'
                      }`}
                    >
                      {formatTimerSeconds(elapsedSec)}
                    </span>

                    <button
                      type="button"
                      onClick={() => onToggleTimer(timerKey)}
                      aria-label={isRunning ? 'Pausar aula' : 'Iniciar cronômetro da aula'}
                      className={`inline-flex items-center gap-1 px-2 py-1 rounded border text-[11px] font-semibold cursor-pointer transition ${
                        isRunning
                          ? 'border-[var(--cyber-yellow)] bg-[var(--cyber-yellow)] text-[var(--cyber-yellow-fg)]'
                          : 'border-[var(--accent)]/50 bg-[var(--accent)]/10 text-[var(--accent)] hover:bg-[var(--accent)]/20'
                      }`}
                    >
                      {isRunning ? (
                        <Pause className="w-3 h-3" />
                      ) : (
                        <Play className="w-3 h-3" />
                      )}
                      <span>{isRunning ? 'PAUSE' : 'PLAY'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onCycleStatus(entry)}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded border text-[11px] font-semibold cursor-pointer transition ${stMeta.pillClass}`}
                    >
                      {entry.status === 'done' ? (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      ) : (
                        <Circle className="w-3.5 h-3.5" />
                      )}
                      <span>{stMeta.label}</span>
                    </button>

                    <button
                      type="button"
                      aria-label="Remover aula"
                      onClick={() => onDeleteSchedule(entry.id)}
                      className="p-1 rounded text-[var(--muted)] hover:text-[var(--danger)] cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>
    </div>
  );
}

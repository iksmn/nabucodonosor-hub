import { useState } from 'react';
import { Briefcase, GraduationCap, Wrench } from 'lucide-react';
import {
  COMPETENCIES,
  UDEMY_BLOCKS,
  WORK_INCIDENTS,
  type StudyProfileDoc,
} from '../data/studyData';

interface UdemyCareerTabProps {
  profile: StudyProfileDoc;
  onUpdateProfile: (patch: Partial<StudyProfileDoc>) => Promise<void>;
}

export function UdemyCareerTab({ profile, onUpdateProfile }: UdemyCareerTabProps) {
  const [activeUdemy, setActiveUdemy] = useState(UDEMY_BLOCKS[0].id);
  const [activeIncident, setActiveIncident] = useState(0);
  const [notesDraft, setNotesDraft] = useState(profile.selfAssessmentNotes);

  const curUdemy = UDEMY_BLOCKS.find((b) => b.id === activeUdemy) || UDEMY_BLOCKS[0];
  const curIncident = WORK_INCIDENTS[activeIncident] || WORK_INCIDENTS[0];

  const scores = COMPETENCIES.map((c) => profile.selfAssessmentScores[c.id] ?? c.init);
  const avg = (scores.reduce((a, b) => a + b, 0) / COMPETENCIES.length).toFixed(1);

  const handleScore = async (compId: string, val: number) => {
    await onUpdateProfile({
      selfAssessmentScores: {
        ...profile.selfAssessmentScores,
        [compId]: val,
      },
    });
  };

  return (
    <div className="space-y-5">
      {/* Mapa Cirúrgico Udemy */}
      <section className="cyber-card border-t-2 border-t-[var(--accent)] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[var(--border)]">
          <div className="flex items-center gap-2">
            <GraduationCap className="w-4 h-4 text-[var(--accent)]" />
            <h2 className="text-sm font-bold uppercase tracking-wide">
              Mapa Cirúrgico Udemy // 309 Aulas → Foco Real
            </h2>
          </div>
          <span className="font-mono text-xs text-[var(--success)]">SAVED: ~25h</span>
        </div>

        <div className="space-y-1.5 text-xs">
          <div className="w-full h-2.5 rounded-sm overflow-hidden flex bg-[var(--surface-alt)] border border-[var(--border)]">
            <div className="bg-[var(--accent)]" style={{ width: '36%' }} title="Assistido (praticar)" />
            <div className="bg-[var(--success)]" style={{ width: '16%' }} title="Essencial (~7h)" />
            <div className="bg-slate-500/45" style={{ width: '48%' }} title="Pular/Estacionar (~25h)" />
          </div>
          <div className="flex flex-wrap gap-3 font-mono text-[11px] text-[var(--muted)]">
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-xs bg-[var(--accent)]" />
              ASSISTIDO (PRATICAR)
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-xs bg-[var(--success)]" />
              ESSENCIAL (~7h)
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-xs bg-slate-500/50" />
              ESTACIONADO (~25h)
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
          {UDEMY_BLOCKS.map((g) => {
            const isSel = g.id === activeUdemy;
            return (
              <button
                key={g.id}
                type="button"
                onClick={() => setActiveUdemy(g.id)}
                className={`text-left p-2.5 rounded border transition cursor-pointer ${
                  isSel
                    ? 'border-[var(--accent)] bg-[var(--accent)]/12'
                    : 'border-[var(--border)] bg-[var(--bg)]/85 hover:border-[var(--accent)]/60'
                }`}
              >
                <div className="flex items-center gap-1.5 font-display font-semibold text-[var(--text)]">
                  <span className={`w-2 h-2 rounded-xs shrink-0 ${g.colorClass}`} />
                  <span className="truncate">{g.label}</span>
                </div>
                <div className="font-mono text-[11px] text-[var(--muted)] truncate mt-0.5">
                  {g.sub}
                </div>
              </button>
            );
          })}
        </div>

        <div className="p-3.5 rounded border border-[var(--border)] bg-[var(--bg)]/85 space-y-1.5 text-xs">
          <div className="font-display font-bold text-[var(--text)]">
            {curUdemy.label}{' '}
            <span className="font-mono font-normal text-[var(--accent)]">({curUdemy.sub})</span>
          </div>
          <p className="text-[var(--muted)]">{curUdemy.summary}</p>
          <ul className="list-disc pl-4 space-y-1 text-[var(--text)]">
            {curUdemy.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </section>

      {/* Autoavaliação Trimestral */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 cyber-card p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[var(--border)]">
            <div className="flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-[var(--cyber-yellow)]" />
              <div>
                <h2 className="text-sm font-bold uppercase tracking-wide">
                  Telemetria de Competências (Trimestral)
                </h2>
                <p className="text-xs text-[var(--muted)]">
                  Escala 1–5 baseada exclusivamente em capacidade demonstrada na prática.
                </p>
              </div>
            </div>
            <select
              value={profile.selfAssessmentQuarter}
              onChange={(e) => onUpdateProfile({ selfAssessmentQuarter: e.target.value })}
              className="font-mono text-xs px-2.5 py-1.5 rounded border border-[var(--border)] bg-[var(--bg)] text-[var(--text)]"
            >
              <option value="2026-Q4">Dez/2026 (Base · 6m)</option>
              <option value="2027-Q1">Mar/2027 (9m)</option>
              <option value="2027-Q2">Jun/2027 (1 ano)</option>
              <option value="2027-Q3">Set/2027 (1a 3m)</option>
              <option value="2027-Q4">Dez/2027 (1a 6m)</option>
            </select>
          </div>

          <div className="space-y-2 text-xs">
            {COMPETENCIES.map((c) => {
              const val = profile.selfAssessmentScores[c.id] ?? c.init;
              return (
                <div
                  key={c.id}
                  className="flex flex-wrap items-center justify-between gap-2 p-2 rounded border border-[var(--border)] bg-[var(--bg)]/85"
                >
                  <span className="font-medium text-[var(--text)]">{c.label}</span>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => handleScore(c.id, n)}
                        className={`w-7 h-7 rounded font-mono font-semibold border transition cursor-pointer ${
                          val === n
                            ? 'border-[var(--cyber-yellow)] bg-[var(--cyber-yellow)] text-[var(--cyber-yellow-fg)]'
                            : 'border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] hover:text-[var(--text)]'
                        }`}
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="cyber-card p-4 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-baseline justify-between">
              <span className="font-mono text-xs text-[var(--muted)] uppercase">AVG_RATING</span>
              <span className="font-mono text-2xl font-bold text-[var(--accent)]">
                {avg} <span className="text-sm font-normal text-[var(--muted)]">/ 5.0</span>
              </span>
            </div>

            <div className="space-y-1.5">
              {COMPETENCIES.map((c) => {
                const v = profile.selfAssessmentScores[c.id] ?? c.init;
                return (
                  <div key={c.id} className="flex items-center gap-2 font-mono text-xs">
                    <span className="w-24 truncate text-[var(--muted)]">{c.short}</span>
                    <div className="flex-1 h-2 rounded-xs bg-[var(--surface-alt)] overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-[var(--accent)] to-[var(--cyber-yellow)]"
                        style={{ width: `${(v / 5) * 100}%` }}
                      />
                    </div>
                    <span className="w-4 text-right text-[var(--text)]">{v}</span>
                  </div>
                );
              })}
            </div>

            <div className="pt-2 border-t border-[var(--border)] space-y-1.5 text-xs">
              <label htmlFor="deliverables" className="block font-mono font-semibold text-[var(--accent)] uppercase">
                Entregas reais do trimestre
              </label>
              <textarea
                id="deliverables"
                rows={4}
                maxLength={2000}
                value={notesDraft}
                onChange={(e) => setNotesDraft(e.target.value)}
                onBlur={() => {
                  if (notesDraft !== profile.selfAssessmentNotes) {
                    onUpdateProfile({ selfAssessmentNotes: notesDraft.slice(0, 2000) });
                  }
                }}
                className="w-full p-2 rounded border border-[var(--border)] bg-[var(--bg)] text-[var(--text)] font-mono text-xs resize-y focus:outline-none focus:border-[var(--accent)]"
              />
              <button
                type="button"
                onClick={() =>
                  onUpdateProfile({ selfAssessmentNotes: notesDraft.slice(0, 2000) })
                }
                className="w-full cyber-btn-primary py-2 text-xs cursor-pointer"
              >
                Gravar Log Trimestral
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Ciclo do Expediente */}
      <section className="cyber-card p-4 space-y-3">
        <div className="flex items-center gap-2 pb-2 border-b border-[var(--border)]">
          <Wrench className="w-4 h-4 text-[var(--accent)]" />
          <div>
            <h2 className="text-sm font-bold uppercase tracking-wide">
              Protocolo do Expediente // Incidente Real → Micro-estudo (40m)
            </h2>
            <p className="text-xs text-[var(--muted)]">
              Use problemas reais do trabalho (sempre anonimizados) para guiar o aprofundamento.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5 font-mono text-xs">
          {WORK_INCIDENTS.map((inc, i) => (
            <button
              key={inc.problem}
              type="button"
              onClick={() => setActiveIncident(i)}
              className={`px-2.5 py-1.5 rounded border transition cursor-pointer ${
                activeIncident === i
                  ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)] font-semibold'
                  : 'border-[var(--border)] bg-[var(--bg)] text-[var(--muted)] hover:text-[var(--text)]'
              }`}
            >
              {inc.problem}
            </button>
          ))}
        </div>

        <div className="p-3.5 rounded border border-[var(--border)] bg-[var(--bg)]/85 space-y-1.5 text-xs">
          <div className="font-mono font-semibold text-[var(--accent)]">
            TARGET // {curIncident.topic}
          </div>
          <p className="text-[var(--muted)]">{curIncident.action}</p>
          <div className="font-mono font-medium text-[var(--cyber-yellow)]">{curIncident.cap}</div>
        </div>
      </section>
    </div>
  );
}

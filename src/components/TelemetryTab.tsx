import { useState } from 'react';
import { Activity, CalendarRange, Clock, Cpu, Database, HardDrive, Plus, Trash2 } from 'lucide-react';
import {
  formatTimerSeconds,
  PROVIDER_META,
  WEEKS,
  type AnkiLogDoc,
  type LanguageScheduleDoc,
  type QuadrantItemDoc,
  type StudyProfileDoc,
  type TokenLogDoc,
  type TokenProvider,
} from '../data/studyData';
import type { StudyCardDoc } from '../data/studyCards';

interface TelemetryTabProps {
  profile: StudyProfileDoc;
  quadrants: QuadrantItemDoc[];
  languageSchedules: LanguageScheduleDoc[];
  ankiLogs: AnkiLogDoc[];
  tokenLogs: TokenLogDoc[];
  studyCards: StudyCardDoc[];
  liveElapsedMap: Record<string, number>;
  onAddTokenLog: (entry: {
    date: string;
    provider: TokenProvider;
    topic: string;
    inputTokens: number;
    outputTokens: number;
    notes: string;
  }) => Promise<void>;
  onDeleteTokenLog: (id: string) => Promise<void>;
}

function estimateBytes(obj: unknown): number {
  try {
    return new TextEncoder().encode(JSON.stringify(obj)).length;
  } catch {
    return 0;
  }
}

function fmtBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(2)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function fmtNum(n: number): string {
  return new Intl.NumberFormat('pt-BR').format(n);
}

interface WeekBucket {
  weekKey: string;
  label: string;
  sessions: number;
  input: number;
  output: number;
  total: number;
}

function getWeekBounds(dateStr: string): { weekKey: string; label: string } {
  const parts = dateStr.split('-').map(Number);
  const baseDate =
    parts.length === 3 && !parts.some(Number.isNaN)
      ? new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]))
      : new Date();

  const day = baseDate.getUTCDay(); // 0=Sun..6=Sat
  const diffToMon = day === 0 ? -6 : 1 - day;
  const mon = new Date(baseDate.getTime() + diffToMon * 86400000);
  const sun = new Date(mon.getTime() + 6 * 86400000);

  const fmtDDMM = (d: Date) =>
    `${String(d.getUTCDate()).padStart(2, '0')}/${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
  const weekKey = mon.toISOString().slice(0, 10);
  const label = `${fmtDDMM(mon)} – ${fmtDDMM(sun)}/${sun.getUTCFullYear()}`;
  return { weekKey, label };
}

const FREE_TIER_BYTES = 1024 * 1024 * 1024; // 1 GiB Firestore Starter Tier

export function TelemetryTab({
  profile,
  quadrants,
  languageSchedules,
  ankiLogs,
  tokenLogs,
  studyCards,
  liveElapsedMap,
  onAddTokenLog,
  onDeleteTokenLog,
}: TelemetryTabProps) {
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [provider, setProvider] = useState<TokenProvider>('gemini');
  const [topic, setTopic] = useState('');
  const [inputTokens, setInputTokens] = useState('');
  const [outputTokens, setOutputTokens] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  // Real storage calculation across all 6 synced Firestore collections
  const collections = [
    { name: 'studyProfiles', count: 1, bytes: estimateBytes(profile) + 64 },
    {
      name: 'quadrantItems',
      count: quadrants.length,
      bytes: quadrants.reduce((acc, d) => acc + estimateBytes(d) + 48, 0),
    },
    {
      name: 'languageSchedules',
      count: languageSchedules.length,
      bytes: languageSchedules.reduce((acc, d) => acc + estimateBytes(d) + 48, 0),
    },
    {
      name: 'ankiLogs',
      count: ankiLogs.length,
      bytes: ankiLogs.reduce((acc, d) => acc + estimateBytes(d) + 48, 0),
    },
    {
      name: 'tokenLogs',
      count: tokenLogs.length,
      bytes: tokenLogs.reduce((acc, d) => acc + estimateBytes(d) + 48, 0),
    },
    {
      name: 'studyCards',
      count: studyCards.length,
      bytes: studyCards.reduce((acc, d) => acc + estimateBytes(d) + 48, 0),
    },
  ];

  const totalDocs = collections.reduce((a, c) => a + c.count, 0);
  const totalBytes = collections.reduce((a, c) => a + c.bytes, 0);
  const storagePct = Math.max(0.01, (totalBytes / FREE_TIER_BYTES) * 100);

  // Time tracked summary
  const allTimers = Object.entries(liveElapsedMap).filter(([, sec]) => sec > 0);
  const totalTrackedSeconds = allTimers.reduce((acc, [, sec]) => acc + sec, 0);

  const labelById = (id: string): string => {
    for (const w of WEEKS) {
      const t = w.tasks.find((item) => item.id === id);
      if (t) return t.title;
    }
    const lang = languageSchedules.find((s) => `lang_${s.id}` === id);
    if (lang) return `${lang.languageLabel} — ${lang.title}`;
    return id;
  };

  // Token usage summary (total + weekly aggregation)
  const totalInput = tokenLogs.reduce((acc, l) => acc + l.inputTokens, 0);
  const totalOutput = tokenLogs.reduce((acc, l) => acc + l.outputTokens, 0);
  const totalTokens = totalInput + totalOutput;

  const weekMap = new Map<string, WeekBucket>();
  for (const log of tokenLogs) {
    const { weekKey, label } = getWeekBounds(log.date);
    const existing = weekMap.get(weekKey) ?? {
      weekKey,
      label,
      sessions: 0,
      input: 0,
      output: 0,
      total: 0,
    };
    existing.sessions += 1;
    existing.input += log.inputTokens;
    existing.output += log.outputTokens;
    existing.total += log.inputTokens + log.outputTokens;
    weekMap.set(weekKey, existing);
  }
  const weeklyBuckets = Array.from(weekMap.values()).sort((a, b) =>
    b.weekKey.localeCompare(a.weekKey)
  );
  const maxWeekTokens = Math.max(1, ...weeklyBuckets.map((w) => w.total));

  const currentWeekBounds = getWeekBounds(new Date().toISOString().slice(0, 10));
  const currentWeekBucket = weekMap.get(currentWeekBounds.weekKey);

  const byProvider = (Object.keys(PROVIDER_META) as TokenProvider[])
    .map((p) => {
      const sum = tokenLogs
        .filter((l) => l.provider === p)
        .reduce((acc, l) => acc + l.inputTokens + l.outputTokens, 0);
      return { provider: p, sum };
    })
    .filter((x) => x.sum > 0);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTopic = topic.trim().slice(0, 160);
    if (!cleanTopic) return;
    const inp = Math.max(0, Math.min(100000000, Math.floor(Number(inputTokens) || 0)));
    const out = Math.max(0, Math.min(100000000, Math.floor(Number(outputTokens) || 0)));
    setSaving(true);
    try {
      await onAddTokenLog({
        date: date || new Date().toISOString().slice(0, 10),
        provider,
        topic: cleanTopic,
        inputTokens: inp,
        outputTokens: out,
        notes: notes.trim().slice(0, 300),
      });
      setTopic('');
      setInputTokens('');
      setOutputTokens('');
      setNotes('');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="cyber-card border-t-2 border-t-[var(--accent)] p-4 space-y-1.5">
          <div className="flex items-center justify-between font-mono text-[11px] text-[var(--muted)] uppercase">
            <span>Armazenamento Cloud</span>
            <HardDrive className="w-4 h-4 text-[var(--accent)]" />
          </div>
          <div className="font-mono text-2xl font-bold text-[var(--accent)]">
            {fmtBytes(totalBytes)}
          </div>
          <div className="font-mono text-[11px] text-[var(--muted)]">
            {totalDocs} docs · {storagePct.toFixed(4)}% de 1 GiB
          </div>
        </div>

        <div className="cyber-card border-t-2 border-t-[var(--cyber-yellow)] p-4 space-y-1.5">
          <div className="flex items-center justify-between font-mono text-[11px] text-[var(--muted)] uppercase">
            <span>Tokens · Semana Atual</span>
            <CalendarRange className="w-4 h-4 text-[var(--cyber-yellow)]" />
          </div>
          <div className="font-mono text-2xl font-bold text-[var(--cyber-yellow)]">
            {fmtNum(currentWeekBucket?.total ?? 0)}
          </div>
          <div className="font-mono text-[11px] text-[var(--muted)]">
            {currentWeekBounds.label} ({currentWeekBucket?.sessions ?? 0} reg.)
          </div>
        </div>

        <div className="cyber-card border-t-2 border-t-[var(--leisure)] p-4 space-y-1.5">
          <div className="flex items-center justify-between font-mono text-[11px] text-[var(--muted)] uppercase">
            <span>Somatória Total Tokens</span>
            <Cpu className="w-4 h-4 text-[var(--leisure)]" />
          </div>
          <div className="font-mono text-2xl font-bold text-[var(--leisure)]">
            {fmtNum(totalTokens)}
          </div>
          <div className="font-mono text-[11px] text-[var(--muted)]">
            IN {fmtNum(totalInput)} · OUT {fmtNum(totalOutput)}
          </div>
        </div>

        <div className="cyber-card border-t-2 border-t-[var(--success)] p-4 space-y-1.5">
          <div className="flex items-center justify-between font-mono text-[11px] text-[var(--muted)] uppercase">
            <span>Tempo Cronometrado</span>
            <Clock className="w-4 h-4 text-[var(--success)]" />
          </div>
          <div className="font-mono text-2xl font-bold text-[var(--success)] tabular-nums">
            {formatTimerSeconds(totalTrackedSeconds)}
          </div>
          <div className="font-mono text-[11px] text-[var(--muted)]">
            {allTimers.length} atividade(s) ·{' '}
            {profile.activeTimerId ? '1 RODANDO' : 'PAUSADO'}
          </div>
        </div>
      </div>

      {/* Google Cloud Storage & Time Tracked */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="cyber-card p-4 space-y-3">
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-[var(--border)]">
            <div className="flex items-center gap-2">
              <Database className="w-4 h-4 text-[var(--accent)]" />
              <h2 className="text-sm font-bold uppercase tracking-wide">
                Armazenamento na Google Cloud (hub-estudos-db)
              </h2>
            </div>
            <span className="font-mono text-[11px] text-[var(--success)]">us-east1 · FREE</span>
          </div>

          <div className="space-y-1.5 text-xs">
            <div className="flex justify-between font-mono text-[11px] text-[var(--muted)]">
              <span>Uso estimado do banco</span>
              <span>{fmtBytes(totalBytes)} / 1.00 GiB</span>
            </div>
            <div className="w-full h-2.5 rounded-sm bg-[var(--surface-alt)] border border-[var(--border)] overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[var(--accent)] to-[var(--success)]"
                style={{ width: `${Math.max(1, Math.min(100, storagePct))}%` }}
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs font-mono text-left border-collapse">
              <thead>
                <tr className="border-b border-[var(--border)] text-[var(--muted)]">
                  <th className="py-1.5 pr-2">Coleção</th>
                  <th className="py-1.5 px-2 text-right">Docs</th>
                  <th className="py-1.5 pl-2 text-right">Tamanho aprox.</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]/60">
                {collections.map((c) => (
                  <tr key={c.name}>
                    <td className="py-1.5 pr-2 text-[var(--text)]">{c.name}</td>
                    <td className="py-1.5 px-2 text-right text-[var(--accent)]">{c.count}</td>
                    <td className="py-1.5 pl-2 text-right text-[var(--muted)]">
                      {fmtBytes(c.bytes)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="p-3 rounded border border-[var(--border)] bg-[var(--bg)]/80 font-mono text-[11px] text-[var(--muted)] space-y-1">
            <div className="text-[var(--text)] font-semibold">
              Cotas Starter Tier (Projeto Google Cloud ativo):
            </div>
            <div>• Firestore: 1 GiB armazenamento · 50k leituras/dia · 20k escritas/dia · 20k deletes/dia</div>
            <div>• Cloud Run: até 10 serviços gratuitos (1 ativo: hub-estudos-icaro) · max 1 instância</div>
          </div>
        </div>

        {/* Tempo por Atividade */}
        <div className="cyber-card p-4 space-y-3">
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-[var(--border)]">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-[var(--success)]" />
              <h2 className="text-sm font-bold uppercase tracking-wide">
                Tempo Contabilizado por Atividade
              </h2>
            </div>
            <span className="font-mono text-xs text-[var(--success)] tabular-nums">
              {formatTimerSeconds(totalTrackedSeconds)}
            </span>
          </div>

          {allTimers.length === 0 ? (
            <div className="p-4 rounded border border-dashed border-[var(--border)] text-xs text-[var(--muted)] font-mono">
              Nenhum tempo registrado ainda. Clique no botão Play em qualquer tarefa do Plano Semanal ou aula de Idiomas para iniciar a contagem.
            </div>
          ) : (
            <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
              {allTimers
                .sort((a, b) => b[1] - a[1])
                .map(([id, sec]) => {
                  const isRunning = profile.activeTimerId === id;
                  return (
                    <div
                      key={id}
                      className={`flex items-center justify-between gap-2 p-2.5 rounded border text-xs ${
                        isRunning
                          ? 'border-[var(--success)] bg-[var(--success)]/10'
                          : 'border-[var(--border)] bg-[var(--bg)]/85'
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="truncate font-medium text-[var(--text)]">
                          {labelById(id)}
                        </div>
                        <div className="font-mono text-[10px] text-[var(--muted)]">
                          ID: {id} {isRunning ? '· RODANDO AGORA' : ''}
                        </div>
                      </div>
                      <span className="font-mono font-semibold tabular-nums text-[var(--success)] shrink-0">
                        {formatTimerSeconds(sec)}
                      </span>
                    </div>
                  );
                })}
            </div>
          )}
        </div>
      </section>

      {/* Consumo de Tokens (Somatória Semanal + Total Acumulado) */}
      <section className="cyber-card border-t-2 border-t-[var(--cyber-yellow)] p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[var(--border)]">
          <div className="flex items-center gap-2">
            <Cpu className="w-4 h-4 text-[var(--cyber-yellow)]" />
            <div>
              <h2 className="text-sm font-bold uppercase tracking-wide">
                Consumo de Tokens // Somatória Semanal e Total Geral
              </h2>
              <p className="text-xs text-[var(--muted)]">
                Consolidação automática por semana (Seg–Dom) + somatória total acumulada. Peça no chat a cada semana ou registre sessões extras aqui.
              </p>
            </div>
          </div>
          <span className="font-mono text-xs text-[var(--cyber-yellow)] font-semibold">
            TOTAL GERAL: {fmtNum(totalTokens)} tok
          </span>
        </div>

        {/* Tabela de Somatória Semanal */}
        <div className="space-y-2">
          <div className="font-mono text-xs font-semibold text-[var(--accent)] uppercase">
            Consolidado por Semana (Seg → Dom)
          </div>
          {weeklyBuckets.length === 0 ? (
            <div className="p-3 rounded border border-dashed border-[var(--border)] font-mono text-xs text-[var(--muted)]">
              [ SEM REGISTROS SEMANAIS ]
            </div>
          ) : (
            <div className="space-y-2">
              {weeklyBuckets.map((wb) => {
                const isCurrent = wb.weekKey === currentWeekBounds.weekKey;
                const widthPct = Math.max(4, Math.round((wb.total / maxWeekTokens) * 100));
                return (
                  <div
                    key={wb.weekKey}
                    className={`p-3 rounded border space-y-1.5 text-xs ${
                      isCurrent
                        ? 'border-[var(--cyber-yellow)]/60 bg-amber-500/5'
                        : 'border-[var(--border)] bg-[var(--bg)]/85'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 font-mono">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-[var(--text)]">{wb.label}</span>
                        {isCurrent && (
                          <span className="px-1.5 py-0.5 rounded bg-[var(--cyber-yellow)] text-[var(--cyber-yellow-fg)] text-[10px] font-bold">
                            SEMANA ATUAL
                          </span>
                        )}
                        <span className="text-[var(--muted)]">({wb.sessions} reg.)</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-[var(--muted)]">
                          IN {fmtNum(wb.input)} · OUT {fmtNum(wb.output)}
                        </span>
                        <span className="font-bold text-[var(--cyber-yellow)]">
                          {fmtNum(wb.total)} tok
                        </span>
                      </div>
                    </div>
                    <div className="w-full h-2 rounded-xs bg-[var(--surface-alt)] overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-[var(--accent)] to-[var(--cyber-yellow)]"
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </div>
                );
              })}

              {/* Linha de Somatória Total */}
              <div className="p-3 rounded border border-[var(--leisure)]/50 bg-[var(--leisure)]/10 flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
                <span className="font-bold uppercase text-[var(--text)]">
                  SOMATÓRIA TOTAL ({weeklyBuckets.length} semana{weeklyBuckets.length > 1 ? 's' : ''} · {tokenLogs.length} registros)
                </span>
                <div className="flex items-center gap-3">
                  <span className="text-[var(--muted)]">
                    IN {fmtNum(totalInput)} · OUT {fmtNum(totalOutput)}
                  </span>
                  <span className="font-bold text-sm text-[var(--leisure)]">
                    {fmtNum(totalTokens)} tok
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Distribuição por provedor */}
        {byProvider.length > 0 && (
          <div className="flex flex-wrap gap-2 font-mono text-xs pt-1">
            {byProvider.map(({ provider: p, sum }) => (
              <span
                key={p}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded border border-[var(--border)] bg-[var(--bg)]"
              >
                <span className={`w-2 h-2 rounded-full ${PROVIDER_META[p].colorClass}`} />
                <span className="text-[var(--text)]">{PROVIDER_META[p].label}:</span>
                <span className="text-[var(--accent)] font-semibold">{fmtNum(sum)}</span>
              </span>
            ))}
          </div>
        )}

        {/* Formulário de registro */}
        <form
          onSubmit={handleAdd}
          className="rounded border border-[var(--border)] bg-[var(--bg)]/85 p-3 space-y-2.5 text-xs"
        >
          <div className="font-mono font-semibold text-[var(--cyber-yellow)] uppercase">
            + Lançar uso semanal ou sessão de tokens
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="px-2.5 py-2 rounded border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] font-mono"
            />
            <select
              value={provider}
              onChange={(e) => setProvider(e.target.value as TokenProvider)}
              className="px-2.5 py-2 rounded border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] font-mono"
            >
              <option value="gemini">Gemini / Antigravity</option>
              <option value="gpt">OpenAI GPT</option>
              <option value="claude">Anthropic Claude</option>
              <option value="deepseek">DeepSeek</option>
              <option value="qwen">Qwen</option>
              <option value="other">Outro modelo</option>
            </select>
            <input
              type="number"
              min={0}
              max={100000000}
              value={inputTokens}
              onChange={(e) => setInputTokens(e.target.value)}
              placeholder="Tokens Input (ex.: 45000)"
              className="px-2.5 py-2 rounded border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] font-mono"
            />
            <input
              type="number"
              min={0}
              max={100000000}
              value={outputTokens}
              onChange={(e) => setOutputTokens(e.target.value)}
              placeholder="Tokens Output (ex.: 12000)"
              className="px-2.5 py-2 rounded border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] font-mono"
            />
          </div>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={topic}
              maxLength={160}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="Semana / Assunto (ex.: Fechamento Sem 1 — SQL + Nabucodonosor)"
              className="flex-1 px-2.5 py-2 rounded border border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
            />
            <input
              type="text"
              value={notes}
              maxLength={300}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Nota (opcional)"
              className="flex-1 px-2.5 py-2 rounded border border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
            />
            <button
              type="submit"
              disabled={saving}
              className="cyber-btn-primary inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs cursor-pointer shrink-0 disabled:opacity-50"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Registrar</span>
            </button>
          </div>
        </form>

        {/* Histórico detalhado */}
        <div className="space-y-2">
          {tokenLogs.length === 0 ? (
            <div className="p-4 rounded border border-dashed border-[var(--border)] text-center font-mono text-xs text-[var(--muted)]">
              [ NENHUM REGISTRO DE TOKENS AINDA ]
            </div>
          ) : (
            tokenLogs.map((log) => (
              <div
                key={log.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded border border-[var(--border)] bg-[var(--bg)]/85 text-xs"
              >
                <div className="space-y-1 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11px]">
                    <span className="px-2 py-0.5 rounded border border-[var(--border)] bg-[var(--surface-alt)] text-[var(--accent)]">
                      {log.date}
                    </span>
                    <span className="px-2 py-0.5 rounded border border-[var(--border)] text-[var(--text)] font-semibold">
                      {PROVIDER_META[log.provider]?.label || log.provider}
                    </span>
                  </div>
                  <div className="font-medium text-sm text-[var(--text)]">{log.topic}</div>
                  {log.notes && <p className="text-[var(--muted)]">{log.notes}</p>}
                </div>

                <div className="flex items-center gap-3 shrink-0 font-mono">
                  <div className="text-right">
                    <div className="text-[var(--cyber-yellow)] font-semibold">
                      {fmtNum(log.inputTokens + log.outputTokens)} tok
                    </div>
                    <div className="text-[10px] text-[var(--muted)]">
                      IN {fmtNum(log.inputTokens)} · OUT {fmtNum(log.outputTokens)}
                    </div>
                  </div>
                  <button
                    type="button"
                    aria-label="Remover registro"
                    onClick={() => onDeleteTokenLog(log.id)}
                    className="p-1.5 rounded text-[var(--muted)] hover:text-[var(--danger)] cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}

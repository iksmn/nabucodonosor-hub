import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import {
  AREA_LABELS,
  QUAD_META,
  type AreaId,
  type QuadId,
  type QuadrantItemDoc,
} from '../data/studyData';

interface QuadrantsTabProps {
  items: QuadrantItemDoc[];
  onAddItem: (title: string, area: AreaId, quad: QuadId) => Promise<void>;
  onMoveItem: (id: string, targetQuad: QuadId) => Promise<void>;
  onDeleteItem: (id: string) => Promise<void>;
}

export function QuadrantsTab({
  items,
  onAddItem,
  onMoveItem,
  onDeleteItem,
}: QuadrantsTabProps) {
  const [areaFilter, setAreaFilter] = useState<'all' | AreaId>('all');
  const [newTitle, setNewTitle] = useState('');
  const [newArea, setNewArea] = useState<AreaId>('sql');
  const [newQuad, setNewQuad] = useState<QuadId>('q2');
  const [saving, setSaving] = useState(false);

  const visible = items.filter((it) => areaFilter === 'all' || it.area === areaFilter);
  const total = Math.max(visible.length, 1);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newTitle.trim().slice(0, 200);
    if (!trimmed) return;
    setSaving(true);
    try {
      await onAddItem(trimmed, newArea, newQuad);
      setNewTitle('');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="cyber-card border-t-2 border-t-[var(--accent)] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                ['all', 'ALL_NODES'],
                ['sql', 'SQL_SERVER'],
                ['dotnet', 'C#_DOTNET'],
                ['uniube', 'UNIUBE'],
                ['base', 'BASE_OPS'],
              ] as const
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                onClick={() => setAreaFilter(k)}
                className={`px-2.5 py-1 rounded border transition cursor-pointer ${
                  areaFilter === k
                    ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)] font-semibold'
                    : 'border-[var(--border)] bg-[var(--surface-alt)] text-[var(--muted)] hover:text-[var(--text)]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <span className="text-[var(--accent)]">NODES: {visible.length}</span>
        </div>

        <div className="w-full h-2.5 rounded-sm overflow-hidden flex bg-[var(--surface-alt)] border border-[var(--border)]">
          {QUAD_META.map((q) => {
            const cnt = visible.filter((i) => i.quad === q.id).length;
            const pct = (cnt / total) * 100;
            return (
              <div
                key={q.id}
                className={q.accentClass}
                style={{ width: `${pct}%` }}
                title={`${q.title}: ${cnt}`}
              />
            );
          })}
        </div>

        <form onSubmit={handleAdd} className="flex flex-wrap gap-2 text-xs pt-1">
          <input
            type="text"
            value={newTitle}
            maxLength={200}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="+ Inserir conceito no mapa (ex.: CTEs no SQL, Interfaces em C#...)"
            className="flex-1 min-w-[200px] px-3 py-2 rounded border border-[var(--border)] bg-[var(--bg)] text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
          />
          <select
            value={newArea}
            onChange={(e) => setNewArea(e.target.value as AreaId)}
            className="px-2.5 py-2 rounded border border-[var(--border)] bg-[var(--bg)] text-[var(--text)] font-mono"
          >
            <option value="sql">SQL Server</option>
            <option value="dotnet">C# / .NET</option>
            <option value="uniube">Uniube</option>
            <option value="base">Base / Soft</option>
          </select>
          <select
            value={newQuad}
            onChange={(e) => setNewQuad(e.target.value as QuadId)}
            className="px-2.5 py-2 rounded border border-[var(--border)] bg-[var(--bg)] text-[var(--text)] font-mono"
          >
            <option value="q2">Q2 · Sei que não sei</option>
            <option value="q3">Q3 · Sei que sei</option>
            <option value="q1">Q1 · Não sei que não sei</option>
            <option value="q4">Q4 · Não sei que sei</option>
          </select>
          <button
            type="submit"
            disabled={saving}
            className="cyber-btn-primary inline-flex items-center gap-1 px-3.5 py-2 text-xs cursor-pointer shrink-0 disabled:opacity-50"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Inserir</span>
          </button>
        </form>
      </div>

      <div className="hidden md:grid grid-cols-2 gap-4 font-mono text-[11px] uppercase tracking-wider text-center text-[var(--muted)]">
        <div>&lt;-- NÃO SEI (LACUNA / FOCO ATIVO)</div>
        <div>SEI (DOMÍNIO / CONSOLIDAÇÃO) --&gt;</div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {QUAD_META.map((q) => {
          const qItems = visible.filter((i) => i.quad === q.id);
          return (
            <section key={q.id} className="cyber-card p-4 space-y-3">
              <div className="pb-2 border-b border-[var(--border)] space-y-0.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 font-display font-bold text-sm uppercase tracking-wide">
                    <span className={`w-2.5 h-2.5 rounded-xs shrink-0 ${q.accentClass}`} />
                    <span>{q.title}</span>
                  </div>
                  <span className="font-mono text-xs px-2 py-0.5 rounded border border-[var(--border)] bg-[var(--surface-alt)] text-[var(--accent)]">
                    {qItems.length}
                  </span>
                </div>
                <div className="font-mono text-[11px] text-[var(--muted)]">{q.subtitle}</div>
              </div>

              <p className="text-xs text-[var(--muted)]">{q.rule}</p>

              <div className="space-y-1.5 text-xs">
                {qItems.length === 0 ? (
                  <div className="p-3 rounded border border-dashed border-[var(--border)] font-mono text-[var(--muted)]">
                    [ EMPTY_SECTOR ]
                  </div>
                ) : (
                  qItems.map((it) => (
                    <div
                      key={it.id}
                      className="flex items-start justify-between gap-2 p-2.5 rounded border border-[var(--border)] bg-[var(--bg)]/85 hover:border-[var(--accent)]/60 transition"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="font-medium text-[var(--text)]">{it.title}</div>
                        <span className="inline-block px-1.5 py-0.5 rounded border border-[var(--border)] bg-[var(--surface-alt)] text-[var(--accent)] font-mono text-[10px] uppercase">
                          {AREA_LABELS[it.area]}
                        </span>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        {q.next && (
                          <button
                            type="button"
                            onClick={() => onMoveItem(it.id, q.next!)}
                            className="px-2 py-1 rounded border border-[var(--accent)]/40 bg-[var(--accent)]/10 text-[var(--accent)] hover:bg-[var(--accent)]/20 font-mono text-[11px] cursor-pointer transition"
                          >
                            {q.nextLabel}
                          </button>
                        )}
                        <select
                          aria-label="Mover quadrante"
                          value={it.quad}
                          onChange={(e) => onMoveItem(it.id, e.target.value as QuadId)}
                          className="px-1 py-1 rounded border border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] font-mono cursor-pointer"
                        >
                          {QUAD_META.map((opt) => (
                            <option key={opt.id} value={opt.id}>
                              {opt.id.toUpperCase()}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          aria-label="Remover tópico"
                          onClick={() => onDeleteItem(it.id)}
                          className="p-1 rounded text-[var(--muted)] hover:text-[var(--danger)] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}

import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Eye,
  Layers,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  buildAnkiCsv,
  CARD_TOPIC_BADGE,
  CARD_TOPICS,
  computeNextCardState,
  slugCardKey,
  todayDateKey,
  type CardRating,
  type CardTopic,
  type StudyCardDoc,
} from '../data/studyCards';

export interface CardDraft {
  topic: CardTopic;
  source: string;
  front: string;
  back: string;
  tags: string;
}

interface FlashcardsTabProps {
  cards: StudyCardDoc[];
  draftSeed: CardDraft | null;
  onClearDraftSeed: () => void;
  onReviewCard: (card: StudyCardDoc, rating: CardRating) => Promise<void>;
  onAddCard: (draft: CardDraft & { cardKey: string }) => Promise<void>;
  onResetCard: (card: StudyCardDoc) => Promise<void>;
  onDeleteCard: (id: string) => Promise<void>;
}

export function FlashcardsTab({
  cards,
  draftSeed,
  onClearDraftSeed,
  onReviewCard,
  onAddCard,
  onResetCard,
  onDeleteCard,
}: FlashcardsTabProps) {
  const [topicFilter, setTopicFilter] = useState<'all' | CardTopic>('all');
  const [statusFilter, setStatusFilter] = useState<'due' | 'all' | 'new'>('all');
  const [search, setSearch] = useState('');
  const [mode, setMode] = useState<'study' | 'browse'>('study');
  const [showAnswer, setShowAnswer] = useState(false);
  const [ratingBusy, setRatingBusy] = useState(false);
  const [reviewedToday, setReviewedToday] = useState(0);
  const [exportMsg, setExportMsg] = useState('');

  // Create form state
  const [showForm, setShowForm] = useState(false);
  const [formTopic, setFormTopic] = useState<CardTopic>('SQL Server');
  const [formSource, setFormSource] = useState('');
  const [formFront, setFormFront] = useState('');
  const [formBack, setFormBack] = useState('');
  const [formTags, setFormTags] = useState('');
  const [savingCard, setSavingCard] = useState(false);

  const today = todayDateKey();

  // Accept prefilled draft coming from WeeklyPlanTab when a task is completed
  useEffect(() => {
    if (!draftSeed) return;
    setFormTopic(draftSeed.topic);
    setFormSource(draftSeed.source);
    setFormFront(draftSeed.front);
    setFormBack(draftSeed.back);
    setFormTags(draftSeed.tags);
    setShowForm(true);
    onClearDraftSeed();
  }, [draftSeed, onClearDraftSeed]);

  const dueCards = useMemo(() => {
    return [...cards]
      .filter((c) => {
        if (topicFilter !== 'all' && c.topic !== topicFilter) return false;
        return c.dueAt <= today;
      })
      .sort((a, b) => {
        if (a.dueAt !== b.dueAt) return a.dueAt.localeCompare(b.dueAt);
        return a.reps - b.reps;
      });
  }, [cards, topicFilter, today]);

  const totalDueAll = useMemo(
    () => cards.filter((c) => c.dueAt <= today).length,
    [cards, today]
  );

  const totalNewAll = useMemo(
    () => cards.filter((c) => c.reps === 0 && c.lapses === 0).length,
    [cards]
  );

  const currentCard = dueCards[0] ?? null;

  const filteredBrowse = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...cards]
      .filter((c) => {
        if (topicFilter !== 'all' && c.topic !== topicFilter) return false;
        if (statusFilter === 'due' && c.dueAt > today) return false;
        if (statusFilter === 'new' && (c.reps > 0 || c.lapses > 0)) return false;
        if (!q) return true;
        return (
          c.front.toLowerCase().includes(q) ||
          c.back.toLowerCase().includes(q) ||
          c.tags.toLowerCase().includes(q) ||
          c.source.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => a.topic.localeCompare(b.topic) || a.cardKey.localeCompare(b.cardKey));
  }, [cards, topicFilter, statusFilter, search, today]);

  const handleRate = async (rating: CardRating) => {
    if (!currentCard || ratingBusy) return;
    setRatingBusy(true);
    try {
      await onReviewCard(currentCard, rating);
      setShowAnswer(false);
      setReviewedToday((n) => n + 1);
    } finally {
      setRatingBusy(false);
    }
  };

  // Keyboard shortcuts (Space = reveal, 1..4 = rate) while in study mode
  useEffect(() => {
    if (mode !== 'study' || !currentCard || showForm) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT')
      ) {
        return;
      }
      if (e.code === 'Space' && !showAnswer) {
        e.preventDefault();
        setShowAnswer(true);
      } else if (showAnswer && ['Digit1', 'Digit2', 'Digit3', 'Digit4'].includes(e.code)) {
        e.preventDefault();
        const r = Number(e.code.replace('Digit', '')) as CardRating;
        void handleRate(r);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const handleDownloadCsv = (subset: 'all' | 'filtered') => {
    const list = subset === 'filtered' ? filteredBrowse : cards;
    if (!list.length) return;
    const csv = buildAnkiCsv(list, 'NABUCODONOSOR::Estudos');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const suffix = subset === 'filtered' && topicFilter !== 'all'
      ? `_${topicFilter.toLowerCase().replace(/[^a-z0-9]+/g, '_')}`
      : '';
    a.download = `NABUCODONOSOR_Anki_Flashcards${suffix}_${today}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    setExportMsg(`CSV (${list.length} cards)`);
    setTimeout(() => setExportMsg(''), 2500);
  };

  const handleSubmitCard = async (e: React.FormEvent) => {
    e.preventDefault();
    const front = formFront.trim().slice(0, 600);
    const back = formBack.trim().slice(0, 1200);
    if (!front || !back) return;
    setSavingCard(true);
    try {
      const source = (formSource.trim() || 'Atividade concluída').slice(0, 80);
      const tags = (
        formTags.trim() ||
        formTopic.toLowerCase().replace(/[^a-z0-9]+/g, '_')
      ).slice(0, 200);
      await onAddCard({
        cardKey: slugCardKey('custom', front),
        topic: formTopic,
        source,
        front,
        back,
        tags,
      });
      setFormFront('');
      setFormBack('');
      setFormSource('');
      setFormTags('');
      setShowForm(false);
    } finally {
      setSavingCard(false);
    }
  };

  const previews = currentCard
    ? ([1, 2, 3, 4] as CardRating[]).map((r) => ({
        rating: r,
        ...computeNextCardState(currentCard, r),
      }))
    : [];

  return (
    <div className="space-y-5">
      {/* Cabeçalho e KPIs */}
      <div className="cyber-card border-t-2 border-t-[var(--accent)] p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-[var(--muted)]">
              <span className="px-2 py-0.5 rounded border border-[var(--accent)]/40 bg-[var(--accent)]/10 text-[var(--accent)] font-semibold">
                SRS // REPETIÇÃO ESPAÇADA (SM-2)
              </span>
              <span>ANKI CSV COMPATÍVEL · ATALHOS: ESPAÇO / 1–4</span>
            </div>
            <h2 className="text-base sm:text-lg font-bold tracking-wide">
              Cartões de Estudo (Pergunta &amp; Resposta)
            </h2>
            <p className="text-xs sm:text-sm text-[var(--muted)]">
              Deck alimentado automaticamente pelos temas já estudados. Ao encerrar cada atividade, novos cartões entram aqui e no arquivo CSV do Google Drive.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 font-mono text-xs shrink-0">
            <button
              type="button"
              onClick={() => handleDownloadCsv(mode === 'browse' && topicFilter !== 'all' ? 'filtered' : 'all')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-[var(--success)]/60 bg-[var(--success)]/12 text-[var(--success)] hover:bg-[var(--success)]/20 font-semibold transition cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{exportMsg || 'BAIXAR CSV (ANKI)'}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowForm((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-[var(--accent)] bg-[var(--accent)]/12 text-[var(--accent)] hover:bg-[var(--accent)]/20 font-semibold transition cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{showForm ? 'FECHAR' : 'NOVO CARD'}</span>
            </button>
          </div>
        </div>

        {/* KPIs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono text-xs">
          <div className="rounded border border-[var(--border)] bg-[var(--bg)]/80 p-2.5">
            <div className="text-[11px] text-[var(--muted)]">TOTAL NO DECK</div>
            <div className="text-lg font-bold text-[var(--text)]">{cards.length}</div>
          </div>
          <div className="rounded border border-[var(--cyber-yellow)]/45 bg-[var(--cyber-yellow)]/8 p-2.5">
            <div className="text-[11px] text-[var(--muted)]">A REVISAR HOJE</div>
            <div className="text-lg font-bold text-[var(--cyber-yellow)]">{totalDueAll}</div>
          </div>
          <div className="rounded border border-[var(--accent)]/40 bg-[var(--accent)]/8 p-2.5">
            <div className="text-[11px] text-[var(--muted)]">INÉDITOS (NOVOS)</div>
            <div className="text-lg font-bold text-[var(--accent)]">{totalNewAll}</div>
          </div>
          <div className="rounded border border-[var(--success)]/45 bg-[var(--success)]/8 p-2.5">
            <div className="text-[11px] text-[var(--muted)]">REVISADOS AGORA</div>
            <div className="text-lg font-bold text-[var(--success)]">{reviewedToday}</div>
          </div>
        </div>

        {/* Alternar Modo + Filtro de Tópicos */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 font-mono text-xs">
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setMode('study')}
              className={`px-3 py-1.5 rounded border font-semibold transition cursor-pointer inline-flex items-center gap-1.5 ${
                mode === 'study'
                  ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]'
                  : 'border-[var(--border)] bg-[var(--surface-alt)] text-[var(--muted)] hover:text-[var(--text)]'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>MODO ESTUDO ({dueCards.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setMode('browse')}
              className={`px-3 py-1.5 rounded border font-semibold transition cursor-pointer inline-flex items-center gap-1.5 ${
                mode === 'browse'
                  ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]'
                  : 'border-[var(--border)] bg-[var(--surface-alt)] text-[var(--muted)] hover:text-[var(--text)]'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>TODOS OS CARDS ({cards.length})</span>
            </button>
          </div>

          <div className="flex flex-wrap gap-1">
            <button
              type="button"
              onClick={() => {
                setTopicFilter('all');
                setShowAnswer(false);
              }}
              className={`px-2 py-1 rounded border text-[11px] cursor-pointer transition ${
                topicFilter === 'all'
                  ? 'border-[var(--cyber-yellow)] bg-[var(--cyber-yellow)] text-[var(--cyber-yellow-fg)] font-semibold'
                  : 'border-[var(--border)] bg-[var(--surface-alt)] text-[var(--muted)] hover:text-[var(--text)]'
              }`}
            >
              ALL
            </button>
            {CARD_TOPICS.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => {
                  setTopicFilter(t);
                  setShowAnswer(false);
                }}
                className={`px-2 py-1 rounded border text-[11px] cursor-pointer transition ${
                  topicFilter === t
                    ? 'border-[var(--cyber-yellow)] bg-[var(--cyber-yellow)] text-[var(--cyber-yellow-fg)] font-semibold'
                    : 'border-[var(--border)] bg-[var(--surface-alt)] text-[var(--muted)] hover:text-[var(--text)]'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Formulário de Novo Card */}
      {showForm && (
        <form onSubmit={handleSubmitCard} className="cyber-card border-l-2 border-l-[var(--accent)] p-4 space-y-3">
          <div className="font-mono text-xs font-bold text-[var(--accent)] uppercase">
            + Criar Novo Cartão de Estudo (salva no app e entra no próximo CSV)
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <select
              value={formTopic}
              onChange={(e) => setFormTopic(e.target.value as CardTopic)}
              className="font-mono text-xs px-2.5 py-2 rounded border border-[var(--border)] bg-[var(--bg)] text-[var(--text)]"
            >
              {CARD_TOPICS.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
            <input
              type="text"
              value={formSource}
              onChange={(e) => setFormSource(e.target.value)}
              placeholder="Origem (ex.: SQL Prática 1)"
              maxLength={80}
              className="font-mono text-xs px-2.5 py-2 rounded border border-[var(--border)] bg-[var(--bg)] text-[var(--text)]"
            />
            <input
              type="text"
              value={formTags}
              onChange={(e) => setFormTags(e.target.value)}
              placeholder="Tags (ex.: sql_server where)"
              maxLength={200}
              className="font-mono text-xs px-2.5 py-2 rounded border border-[var(--border)] bg-[var(--bg)] text-[var(--text)]"
            />
          </div>
          <textarea
            value={formFront}
            onChange={(e) => setFormFront(e.target.value)}
            placeholder="FRENTE (Pergunta objetiva)"
            rows={2}
            maxLength={600}
            required
            className="w-full text-xs sm:text-sm px-3 py-2 rounded border border-[var(--border)] bg-[var(--bg)] text-[var(--text)]"
          />
          <textarea
            value={formBack}
            onChange={(e) => setFormBack(e.target.value)}
            placeholder="VERSO (Resposta clara + porquê técnico)"
            rows={3}
            maxLength={1200}
            required
            className="w-full text-xs sm:text-sm px-3 py-2 rounded border border-[var(--border)] bg-[var(--bg)] text-[var(--text)]"
          />
          <div className="flex justify-end gap-2 font-mono text-xs">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-3 py-1.5 rounded border border-[var(--border)] bg-[var(--surface-alt)] text-[var(--muted)] cursor-pointer"
            >
              CANCELAR
            </button>
            <button
              type="submit"
              disabled={savingCard}
              className="px-4 py-1.5 rounded border border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)] font-bold cursor-pointer disabled:opacity-50"
            >
              {savingCard ? 'SALVANDO...' : 'SALVAR CARTÃO'}
            </button>
          </div>
        </form>
      )}

      {/* MODO ESTUDO (Anki SM-2) */}
      {mode === 'study' && (
        <div className="space-y-3">
          {currentCard ? (
            <div className="cyber-card p-5 sm:p-7 space-y-5 border-t-2 border-t-[var(--success)]">
              <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`px-2 py-0.5 rounded border font-semibold ${CARD_TOPIC_BADGE[currentCard.topic]}`}>
                    {currentCard.topic}
                  </span>
                  <span className="text-[var(--muted)]">{currentCard.source}</span>
                </div>
                <span className="text-[var(--muted)]">
                  reps: {currentCard.reps} · ease: {currentCard.ease.toFixed(2)} · int: {currentCard.intervalDays}d
                </span>
              </div>

              {/* Frente (Pergunta) */}
              <div className="rounded border border-[var(--border)] bg-[var(--bg)]/85 p-4 sm:p-6 space-y-2">
                <div className="font-mono text-[10px] uppercase tracking-widest text-[var(--accent)]">
                  FRENTE // PERGUNTA
                </div>
                <div className="text-sm sm:text-base font-medium leading-relaxed whitespace-pre-wrap text-[var(--text)]">
                  {currentCard.front}
                </div>
              </div>

              {/* Verso (Resposta) */}
              {showAnswer ? (
                <div className="space-y-4">
                  <div className="rounded border border-[var(--success)]/45 bg-[var(--success)]/6 p-4 sm:p-6 space-y-2">
                    <div className="font-mono text-[10px] uppercase tracking-widest text-[var(--success)]">
                      VERSO // RESPOSTA &amp; PORQUÊ TÉCNICO
                    </div>
                    <div className="text-xs sm:text-sm leading-relaxed whitespace-pre-wrap text-[var(--text)]">
                      {currentCard.back}
                    </div>
                    {currentCard.tags && (
                      <div className="pt-2 font-mono text-[10px] text-[var(--muted)]">
                        TAGS: {currentCard.tags}
                      </div>
                    )}
                  </div>

                  {/* 4 botões SM-2 estilo Anki */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono text-xs">
                    <button
                      type="button"
                      disabled={ratingBusy}
                      onClick={() => handleRate(1)}
                      className="p-3 rounded border border-rose-500/55 bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 cursor-pointer disabled:opacity-50 space-y-0.5"
                    >
                      <div className="font-bold">[1] ERREI</div>
                      <div className="text-[11px] opacity-85">{previews[0].label}</div>
                    </button>
                    <button
                      type="button"
                      disabled={ratingBusy}
                      onClick={() => handleRate(2)}
                      className="p-3 rounded border border-amber-500/55 bg-amber-500/10 text-amber-400 hover:bg-amber-500/20 cursor-pointer disabled:opacity-50 space-y-0.5"
                    >
                      <div className="font-bold">[2] DIFÍCIL</div>
                      <div className="text-[11px] opacity-85">{previews[1].label}</div>
                    </button>
                    <button
                      type="button"
                      disabled={ratingBusy}
                      onClick={() => handleRate(3)}
                      className="p-3 rounded border border-[var(--accent)]/60 bg-[var(--accent)]/12 text-[var(--accent)] hover:bg-[var(--accent)]/22 cursor-pointer disabled:opacity-50 space-y-0.5"
                    >
                      <div className="font-bold">[3] BOM</div>
                      <div className="text-[11px] opacity-85">{previews[2].label}</div>
                    </button>
                    <button
                      type="button"
                      disabled={ratingBusy}
                      onClick={() => handleRate(4)}
                      className="p-3 rounded border border-[var(--success)]/60 bg-[var(--success)]/12 text-[var(--success)] hover:bg-[var(--success)]/22 cursor-pointer disabled:opacity-50 space-y-0.5"
                    >
                      <div className="font-bold">[4] FÁCIL</div>
                      <div className="text-[11px] opacity-85">{previews[3].label}</div>
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowAnswer(true)}
                  className="w-full py-3.5 rounded border border-[var(--accent)] bg-[var(--accent)]/15 text-[var(--accent)] hover:bg-[var(--accent)]/25 font-mono text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer transition"
                >
                  <Eye className="w-4 h-4" />
                  <span>MOSTRAR RESPOSTA [ESPAÇO]</span>
                </button>
              )}
            </div>
          ) : (
            <div className="cyber-card p-8 text-center space-y-3">
              <CheckCircle2 className="w-8 h-8 text-[var(--success)] mx-auto" />
              <div className="font-mono text-sm font-bold text-[var(--success)]">
                FILA DE REVISÃO ZERADA!
              </div>
              <p className="text-xs text-[var(--muted)] max-w-md mx-auto">
                Você revisou todos os cartões vencidos{topicFilter !== 'all' ? ` de ${topicFilter}` : ''} para hoje ({today}). Use <strong>TODOS OS CARDS</strong> para consultar, pesquisar ou exportar o CSV para o Anki.
              </p>
            </div>
          )}
        </div>
      )}

      {/* MODO NAVEGAÇÃO (Todos os Cards) */}
      {mode === 'browse' && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="w-3.5 h-3.5 text-[var(--muted)] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar pergunta, resposta, origem ou tag..."
                className="w-full font-mono text-xs pl-8 pr-3 py-2 rounded border border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'due' | 'all' | 'new')}
              className="font-mono text-xs px-2.5 py-2 rounded border border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
            >
              <option value="all">Todos os status</option>
              <option value="due">A revisar hoje</option>
              <option value="new">Apenas novos</option>
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filteredBrowse.map((c) => {
              const isDue = c.dueAt <= today;
              return (
                <div key={c.id} className="cyber-card p-4 space-y-2.5 flex flex-col">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10px]">
                      <span className={`px-1.5 py-0.5 rounded border font-semibold ${CARD_TOPIC_BADGE[c.topic]}`}>
                        {c.topic}
                      </span>
                      <span className="text-[var(--muted)]">{c.source}</span>
                      <span
                        className={`px-1.5 py-0.5 rounded border ${
                          isDue
                            ? 'border-[var(--cyber-yellow)]/50 text-[var(--cyber-yellow)]'
                            : 'border-[var(--success)]/40 text-[var(--success)]'
                        }`}
                      >
                        {isDue ? 'HOJE' : c.dueAt}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => onResetCard(c)}
                        title="Reiniciar revisão (voltar para hoje)"
                        className="p-1 rounded border border-[var(--border)] text-[var(--muted)] hover:text-[var(--accent)] cursor-pointer"
                      >
                        <RotateCcw className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteCard(c.id)}
                        title="Excluir cartão"
                        className="p-1 rounded border border-[var(--border)] text-[var(--muted)] hover:text-[var(--danger)] cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>

                  <div className="text-xs sm:text-sm font-semibold text-[var(--text)] whitespace-pre-wrap">
                    {c.front}
                  </div>
                  <div className="text-xs text-[var(--muted)] whitespace-pre-wrap border-t border-[var(--border)] pt-2 flex-1">
                    {c.back}
                  </div>
                  <div className="font-mono text-[10px] text-[var(--muted)] flex flex-wrap justify-between gap-2 pt-1">
                    <span className="truncate">{c.tags}</span>
                    <span>
                      int: {c.intervalDays}d · reps: {c.reps}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {filteredBrowse.length === 0 && (
            <div className="cyber-card p-6 text-center font-mono text-xs text-[var(--muted)]">
              Nenhum cartão encontrado para esse filtro.
            </div>
          )}
        </div>
      )}

      {/* Dica rápida de importação no Anki */}
      <div className="rounded border border-dashed border-[var(--border)] bg-[var(--surface)]/80 px-4 py-3 text-xs text-[var(--muted)]">
        <strong className="font-mono text-[var(--accent)]">ANKI_IMPORT //</strong> O CSV exportado já inclui cabeçalhos nativos (<code className="font-mono text-[var(--text)]">#separator:Comma</code>, <code className="font-mono text-[var(--text)]">#deck:NABUCODONOSOR::Estudos</code>, <code className="font-mono text-[var(--text)]">#tags column:3</code>). No Anki Desktop/AnkiDroid, basta usar <strong>Arquivo → Importar</strong> — sem mapeamento manual.
      </div>
    </div>
  );
}

import type { AreaId, QuadId, QuadrantItemDoc } from '../data/studyData';

export interface ParsedExportTask {
  checked: boolean;
  rawTitle: string;
  sectionArea: AreaId;
}

export interface QuadrantSyncAction {
  kind: 'move' | 'create' | 'noop';
  existingId?: string;
  title: string;
  area: AreaId;
  fromQuad?: QuadId;
  targetQuad: QuadId;
  reason: string;
}

interface MatchRule {
  taskPattern: RegExp;
  existingPattern: RegExp;
  defaultTitle?: string;
  area: AreaId;
}

const IGNORED_TASK_PATTERNS: RegExp[] = [
  /question[aá]rio di[aá]rio/i,
  /revisar matriz dos 4 quadrantes/i,
  /fechamento da pr[eé]-temporada/i,
  /montar plano de fevereiro/i,
];

const KNOWN_RULES: MatchRule[] = [
  {
    taskPattern: /pr[aá]tica 1|select,\s*where,\s*order by|is null|between e like/i,
    existingPattern: /pr[aá]tica 1|select,\s*where,\s*is null/i,
    area: 'sql',
  },
  {
    taskPattern: /pk e fk|inner join|left join/i,
    existingPattern: /inner join vs left join/i,
    area: 'sql',
  },
  {
    taskPattern: /group by|having|begin tran|insert,\s*update e delete/i,
    existingPattern: /group by vs having/i,
    area: 'sql',
  },
  {
    taskPattern: /miss[aã]o 1a|miss[aã]o 1b|101[–-]106|115[–-]121|list<astro>/i,
    existingPattern: /udemy 101[–-]121/i,
    area: 'dotnet',
  },
  {
    taskPattern: /miss[aã]o 2|miss[aã]o 3|miss[aã]o 4|126[–-]135|136[–-]139|140[–-]146|142[–-]147|corpoceleste|iobservavel|sistemaestelar/i,
    existingPattern: /udemy 126[–-]147/i,
    area: 'dotnet',
  },
  {
    taskPattern: /aulas 11,\s*13 e 14|\.csproj|controller\s*→\s*service|endpoint real|mini web api/i,
    existingPattern: /asp\.net core: estrutura \.csproj/i,
    area: 'dotnet',
  },
  {
    taskPattern: /xunit|dictionary|exce[cç][aã]o|149[–-]150|170[–-]175|linq|189[–-]194/i,
    existingPattern: /testes unit[aá]rios com xunit/i,
    area: 'dotnet',
  },
  {
    taskPattern: /subconsulta|cte|with\s+\.\.\.\s*as|join entre 3[–-]4/i,
    existingPattern: /cte|subconsulta/i,
    defaultTitle: 'SQL: Subconsultas e CTEs (WITH ... AS)',
    area: 'sql',
  },
  {
    taskPattern: /revisitar seu pdf da [aâ]ncora sql|sargability/i,
    existingPattern: /p[aá]ginas de 8 kb, logical reads e sargability/i,
    area: 'sql',
  },
  {
    taskPattern: /cancellationtoken|async|221[–-]225/i,
    existingPattern: /threadpool starvation, async\/await/i,
    area: 'dotnet',
  },
  {
    taskPattern: /susanna epp|cap\.\s*1.*conjuntos|cap\.\s*2.*l[oó]gica|matem[aá]tica/i,
    existingPattern: /matem[aá]tica discreta|susanna epp/i,
    area: 'math',
  },
  {
    taskPattern: /grokking algorithms|grokking data structures/i,
    existingPattern: /algoritmos\/ed|grokking/i,
    area: 'uniube',
  },
  {
    taskPattern: /sinais e sistemas lineares|f[ií]sica|eletr[oô]nica/i,
    existingPattern: /f[ií]sica|sinais|eletr[oô]nica anal[oó]gica/i,
    area: 'physics',
  },
];

function detectSectionArea(heading: string): AreaId {
  if (/sql/i.test(heading)) return 'sql';
  if (/c#|asp\.net|udemy|observatoriolab/i.test(heading)) return 'dotnet';
  if (/f[ií]sica|eletr[oô]nica|sinais/i.test(heading)) return 'physics';
  if (/matem[aá]tica|l[oó]gica|papel/i.test(heading)) return 'math';
  if (/uniube/i.test(heading)) return 'uniube';
  return 'base';
}

function normalizeTitle(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

export function parseExportMarkdown(md: string): ParsedExportTask[] {
  const lines = md.split(/\r?\n/);
  let currentArea: AreaId = 'base';
  const parsed: ParsedExportTask[] = [];

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (line.startsWith('###')) {
      currentArea = detectSectionArea(line);
      continue;
    }

    const match = line.match(/^-\s*\[([ xX])\]\s*(?:\([^)]*\)\s*)?(.+)$/);
    if (!match) continue;

    const checked = match[1].toLowerCase() === 'x';
    // Strip trailing DOD description ("— *...*") and trim metadata tags
    let title = match[2].split(/\s+[—–-]\s+\*/)[0].trim();
    title = title.replace(/\s+/g, ' ').slice(0, 200);
    if (!title) continue;

    if (IGNORED_TASK_PATTERNS.some((re) => re.test(title))) continue;

    parsed.push({
      checked,
      rawTitle: title,
      sectionArea: currentArea,
    });
  }

  return parsed;
}

/**
 * Computes deterministic, non-destructive Quadrant updates from an EXPORT_MD document.
 * - Checked tasks ([x]) promote matching items from Q1/Q2 -> Q3 (or create directly in Q3).
 * - Unchecked tasks ([ ]) never downgrade an already-consolidated Q3/Q4 item; if missing, create in Q2.
 */
export function planQuadrantSync(
  md: string,
  existingItems: QuadrantItemDoc[]
): QuadrantSyncAction[] {
  const tasks = parseExportMarkdown(md);
  const actions: QuadrantSyncAction[] = [];
  const plannedMoves = new Map<string, QuadId>();
  const plannedCreates = new Set<string>();

  for (const task of tasks) {
    // 1. Try explicit domain rules first
    const matchedRule = KNOWN_RULES.find((r) => r.taskPattern.test(task.rawTitle));
    let matchedItem: QuadrantItemDoc | undefined;

    if (matchedRule) {
      matchedItem = existingItems.find((it) => matchedRule.existingPattern.test(it.title));
    }

    // 2. Fallback: exact/substring normalized title match
    if (!matchedItem) {
      const normTask = normalizeTitle(task.rawTitle);
      matchedItem = existingItems.find((it) => {
        const normIt = normalizeTitle(it.title);
        return normIt === normTask || (normIt.length >= 12 && normTask.includes(normIt));
      });
    }

    if (matchedItem) {
      const effectiveQuad = plannedMoves.get(matchedItem.id) ?? matchedItem.quad;
      if (task.checked && (effectiveQuad === 'q1' || effectiveQuad === 'q2')) {
        plannedMoves.set(matchedItem.id, 'q3');
        actions.push({
          kind: 'move',
          existingId: matchedItem.id,
          title: matchedItem.title,
          area: matchedItem.area,
          fromQuad: matchedItem.quad,
          targetQuad: 'q3',
          reason: `Concluída no EXPORT_MD: "${task.rawTitle.slice(0, 60)}"`,
        });
      } else {
        actions.push({
          kind: 'noop',
          existingId: matchedItem.id,
          title: matchedItem.title,
          area: matchedItem.area,
          fromQuad: matchedItem.quad,
          targetQuad: effectiveQuad,
          reason: task.checked
            ? `Já consolidada em ${effectiveQuad.toUpperCase()}`
            : `Mantida em ${effectiveQuad.toUpperCase()} (pendente no EXPORT_MD)`,
        });
      }
      continue;
    }

    // 3. No matching existing node -> create new item in Q3 (checked) or Q2 (unchecked)
    const createTitle = (matchedRule?.defaultTitle || task.rawTitle).slice(0, 200);
    const dedupeKey = normalizeTitle(createTitle);
    if (plannedCreates.has(dedupeKey)) continue;
    plannedCreates.add(dedupeKey);

    const targetQuad: QuadId = task.checked ? 'q3' : 'q2';
    actions.push({
      kind: 'create',
      title: createTitle,
      area: matchedRule?.area ?? task.sectionArea,
      targetQuad,
      reason: task.checked
        ? 'Nova atividade concluída no EXPORT_MD → Q3'
        : 'Nova atividade pendente no EXPORT_MD → Q2',
    });
  }

  // Collapse duplicate noop/move entries pointing at the same existing item (moves win)
  const byId = new Map<string, QuadrantSyncAction>();
  const finalActions: QuadrantSyncAction[] = [];

  for (const act of actions) {
    if (!act.existingId) {
      finalActions.push(act);
      continue;
    }
    const prev = byId.get(act.existingId);
    if (!prev || (prev.kind === 'noop' && act.kind === 'move')) {
      byId.set(act.existingId, act);
    }
  }

  return [...byId.values(), ...finalActions];
}

/**
 * Computes automatic 4-Quadrants promotion when a single study task is checked off in the platform.
 * Uses the same deterministic domain rules as EXPORT_MD sync.
 */
export function planTaskCompletionSync(
  task: { title: string; cat: 'sql' | 'dev' | 'paper' },
  existingItems: QuadrantItemDoc[]
): QuadrantSyncAction[] {
  const sectionHeader =
    task.cat === 'sql'
      ? '### 1. SQL Fundamental'
      : task.cat === 'dev'
      ? '### 2. C# / POO / ASP.NET'
      : '### 3. Papel & Caneta · Matemática & Física';
  const syntheticMd = `${sectionHeader}\n- [x] ${task.title}`;
  return planQuadrantSync(syntheticMd, existingItems).filter((a) => a.kind !== 'noop');
}


export type CardRating = 1 | 2 | 3 | 4; // 1=Again, 2=Hard, 3=Good, 4=Easy

export type CardTopic =
  | 'SQL Server'
  | 'C# / .NET'
  | 'Docker & DBeaver'
  | 'Linux & Git'
  | 'Backend & HTTP'
  | 'Arq. & Eng. Soft.'
  | 'Matemática'
  | 'Física';

export interface StudyCardDoc {
  id: string;
  ownerId: string;
  cardKey: string;
  topic: CardTopic;
  source: string;
  front: string;
  back: string;
  tags: string;
  dueAt: string; // YYYY-MM-DD
  intervalDays: number;
  ease: number;
  reps: number;
  lapses: number;
  createdAt: string;
  updatedAt: string;
}

export const CARD_TOPICS: CardTopic[] = [
  'SQL Server',
  'C# / .NET',
  'Docker & DBeaver',
  'Linux & Git',
  'Backend & HTTP',
  'Arq. & Eng. Soft.',
  'Matemática',
  'Física',
];

export const CARD_TOPIC_BADGE: Record<CardTopic, string> = {
  'SQL Server': 'border-amber-500/45 bg-amber-500/10 text-amber-400',
  'C# / .NET': 'border-sky-500/45 bg-sky-500/10 text-sky-400',
  'Docker & DBeaver': 'border-cyan-500/45 bg-cyan-500/10 text-cyan-400',
  'Linux & Git': 'border-emerald-500/45 bg-emerald-500/10 text-emerald-400',
  'Backend & HTTP': 'border-indigo-500/45 bg-indigo-500/10 text-indigo-400',
  'Arq. & Eng. Soft.': 'border-fuchsia-500/45 bg-fuchsia-500/10 text-fuchsia-400',
  'Matemática': 'border-violet-500/45 bg-violet-500/10 text-violet-400',
  'Física': 'border-rose-500/45 bg-rose-500/10 text-rose-400',
};

export function todayDateKey(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDaysToKey(days: number, now: Date = new Date()): string {
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + days);
  return todayDateKey(next);
}

/**
 * Simplified SM-2 scheduler (Anki-compatible intervals).
 * Returns updated scheduling fields and human-friendly next interval label.
 */
export function computeNextCardState(
  card: Pick<StudyCardDoc, 'intervalDays' | 'ease' | 'reps' | 'lapses'>,
  rating: CardRating,
  now: Date = new Date()
): {
  dueAt: string;
  intervalDays: number;
  ease: number;
  reps: number;
  lapses: number;
  label: string;
} {
  const ease0 = Math.max(1.3, Math.min(4.0, Number(card.ease || 2.5)));
  const int0 = Math.max(0, Math.trunc(card.intervalDays || 0));
  const reps0 = Math.max(0, Math.trunc(card.reps || 0));
  const lapses0 = Math.max(0, Math.trunc(card.lapses || 0));

  let intervalDays = 0;
  let ease = ease0;
  let reps = reps0;
  let lapses = lapses0;
  let label = 'hoje';

  if (rating === 1) {
    // Again: reset streak, review today (learning step)
    intervalDays = 0;
    ease = Math.max(1.3, Number((ease0 - 0.2).toFixed(2)));
    reps = 0;
    lapses = Math.min(10000, lapses0 + 1);
    label = 'agora (0d)';
  } else if (rating === 2) {
    // Hard
    intervalDays = reps0 === 0 ? 1 : Math.max(1, Math.round(Math.max(1, int0) * 1.2));
    ease = Math.max(1.3, Number((ease0 - 0.15).toFixed(2)));
    reps = Math.min(10000, reps0 + 1);
    label = `${intervalDays}d`;
  } else if (rating === 3) {
    // Good
    if (reps0 === 0) intervalDays = 1;
    else if (reps0 === 1) intervalDays = 3;
    else intervalDays = Math.max(2, Math.round(int0 * ease0));
    reps = Math.min(10000, reps0 + 1);
    label = `${intervalDays}d`;
  } else {
    // Easy
    if (reps0 === 0) intervalDays = 4;
    else if (reps0 === 1) intervalDays = 7;
    else intervalDays = Math.max(4, Math.round(int0 * ease0 * 1.3));
    ease = Math.min(4.0, Number((ease0 + 0.15).toFixed(2)));
    reps = Math.min(10000, reps0 + 1);
    label = `${intervalDays}d`;
  }

  intervalDays = Math.min(3650, intervalDays);
  return {
    dueAt: addDaysToKey(intervalDays, now),
    intervalDays,
    ease,
    reps,
    lapses,
    label,
  };
}

function escapeCsvCell(value: string): string {
  const clean = value.replace(/\r?\n/g, '\n');
  if (/[",\n;]/.test(clean)) {
    return `"${clean.replace(/"/g, '""')}"`;
  }
  return clean;
}

/**
 * Generates an Anki-ready UTF-8 CSV using Anki 2.1.54+ file headers.
 * Can be imported directly in Anki Desktop / AnkiDroid without manual column mapping.
 */
export function buildAnkiCsv(
  cards: Pick<StudyCardDoc, 'front' | 'back' | 'tags' | 'topic' | 'source'>[],
  deckName = 'NABUCODONOSOR::Estudos'
): string {
  const header = [
    '#separator:Comma',
    '#html:false',
    `#deck:${deckName}`,
    '#columns:Front,Back,Tags',
    '#tags column:3',
  ];
  const rows = cards.map((c) => {
    const metaBack = `${c.back}\n\n[Tema: ${c.topic} · Origem: ${c.source}]`;
    const normalizedTags = c.tags.trim().replace(/\s+/g, ' ');
    return [
      escapeCsvCell(c.front),
      escapeCsvCell(metaBack),
      escapeCsvCell(normalizedTags),
    ].join(',');
  });
  return [...header, ...rows].join('\n') + '\n';
}

export function slugCardKey(prefix: string, title: string): string {
  const slug = title
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32);
  return `${prefix}-${slug || Date.now().toString(36)}`;
}

interface SeedCard {
  cardKey: string;
  topic: CardTopic;
  source: string;
  front: string;
  back: string;
  tags: string;
}

export const INITIAL_CARD_SEEDS: SeedCard[] = [
  // === SQL Server — Âncora Semana 1 (AdventureWorks2022) + Quiz N0/N1 ===
  {
    cardKey: 'sql-anc-01',
    topic: 'SQL Server',
    source: 'Âncora SQL Sem 1',
    front: 'No SQL Server, qual é o tamanho de uma Página (Page) e de um Extent? Por que `logical reads` é a melhor métrica para comparar queries?',
    back: 'Uma Página tem 8 KB e um Extent agrupa 8 páginas (64 KB). `logical reads` conta quantas páginas de 8 KB foram lidas do Buffer Pool (RAM) e é determinístico para o mesmo plano/dados, enquanto `physical reads` varia conforme o cache está frio ou quente.',
    tags: 'sql_server internals logical_reads ancora_sem1',
  },
  {
    cardKey: 'sql-anc-02',
    topic: 'SQL Server',
    source: 'Âncora SQL Sem 1 (Lab)',
    front: 'Se `SET STATISTICS IO ON` reportar `logical reads 686`, aproximadamente quantos MB de páginas foram lidos da RAM?',
    back: '686 × 8 KB = 5.488 KB ≈ 5,36 MiB (~5,49 MB decimais). Converter páginas em MB ajuda a dimensionar o custo real de memória/I/O de uma consulta.',
    tags: 'sql_server logical_reads adventureworks ancora_sem1',
  },
  {
    cardKey: 'sql-anc-03',
    topic: 'SQL Server',
    source: 'Âncora SQL Sem 1 + Quiz N1',
    front: 'Qual a diferença estrutural entre Clustered Index, Nonclustered Index e Heap no SQL Server?',
    back: '• Clustered Index (máx. 1 por tabela): é a própria tabela ordenada pela chave; as folhas guardam todas as colunas.\n• Nonclustered Index (vários): árvore B+ separada contendo chaves + colunas INCLUDE (opcional) + ponteiro para a linha.\n• Heap: tabela sem Clustered Index (armazenamento desordenado).',
    tags: 'sql_server indexes b_tree quiz_n1 ancora_sem1',
  },
  {
    cardKey: 'sql-anc-04',
    topic: 'SQL Server',
    source: 'Âncora SQL Sem 1',
    front: 'Em qual direção lemos um Execution Plan no SQL Server? Diferencie `Index Seek`, `Clustered Index Scan` e `Key Lookup`.',
    back: 'Lemos da direita para a esquerda (espessura da seta = volume de linhas).\n• Index Seek: navega na árvore B+ direto até a faixa filtrada.\n• Clustered Index Scan: varre todas as páginas da tabela.\n• Key Lookup: achou a chave no Nonclustered Index, mas voltou ao Clustered Index para buscar colunas faltantes (ex.: por `SELECT *`).',
    tags: 'sql_server execution_plan quiz_n1 ancora_sem1',
  },
  {
    cardKey: 'sql-anc-05',
    topic: 'SQL Server',
    source: 'Âncora SQL Sem 1 (Lab) + Quiz N1',
    front: '[EN] Why does `WHERE YEAR(OrderDate) = 2013` prevent an Index Seek, and how do you rewrite it to be SARGable?',
    back: 'Applying a function (`YEAR()`) to the indexed column prevents the optimizer from navigating the sorted B+ tree (non-SARGable), forcing a Scan.\nSARGable rewrite:\nWHERE OrderDate >= \'2013-01-01\' AND OrderDate < \'2014-01-01\'',
    tags: 'sql_server sargability en_tech quiz_n1 ancora_sem1',
  },
  {
    cardKey: 'sql-anc-06',
    topic: 'SQL Server',
    source: 'Âncora SQL Sem 1 (Lab)',
    front: 'No seu experimento em `Sales.SalesOrderHeader`, os `logical reads` caíram `686 → 73 → 34`. O que causou cada queda?',
    back: '• 686 → 73: projetar apenas `SalesOrderID, OrderDate` (sem `SELECT *`) permitiu usar o Nonclustered Index `IX_SalesOrderHeader_OrderDate` via Scan (índice muito mais estreito que a tabela inteira).\n• 73 → 34: trocar `YEAR(OrderDate) = 2013` por intervalo `>=` e `<` tornou o filtro SARGable e virou Index Seek.',
    tags: 'sql_server sargability adventureworks ancora_sem1',
  },
  {
    cardKey: 'sql-anc-07',
    topic: 'SQL Server',
    source: 'Âncora SQL Sem 1 + Quiz N1',
    front: 'Quais comandos T-SQL ativam: (a) leitura de páginas e tempo de CPU/elapsed, e (b) o plano em texto no DBeaver?',
    back: '(a) `SET STATISTICS IO, TIME ON;` (desligar com `OFF`).\n(b) `SET STATISTICS PROFILE ON;` (útil no DBeaver para inspecionar operadores, `Rows` e `EstimateRows`).',
    tags: 'sql_server tsql dbeaver quiz_n1 ancora_sem1',
  },
  {
    cardKey: 'sql-anc-08',
    topic: 'SQL Server',
    source: 'Âncora SQL Sem 1 + Quiz N2',
    front: '[EN] Why can a C# `string` parameter cause `CONVERT_IMPLICIT` on a SQL Server `VARCHAR` column, and how do you fix it?',
    back: 'C# `string` maps to `NVARCHAR` by default. Since `NVARCHAR` has higher type precedence than `VARCHAR`, SQL Server converts every row in the column (`CONVERT_IMPLICIT`), breaking Index Seek.\nFix: EF Core `.IsUnicode(false)` / `HasColumnType("varchar(50)")`; Dapper `new DbString { Value = v, IsAnsi = true, Length = 50 }`.',
    tags: 'sql_server dotnet convert_implicit en_tech',
  },
  {
    cardKey: 'sql-n0-01',
    topic: 'SQL Server',
    source: 'Quiz Diário N0',
    front: 'Por que `WHERE Color = NULL` retorna 0 linhas no SQL Server? Qual é a forma correta?',
    back: 'Em SQL, `NULL` representa valor desconhecido (lógica ternária). Qualquer comparação com `= NULL` resulta em UNKNOWN (tratado como falso no `WHERE`). Use sempre `IS NULL` ou `IS NOT NULL`.',
    tags: 'sql_server null quiz_n0',
  },
  {
    cardKey: 'sql-n0-02',
    topic: 'SQL Server',
    source: 'Quiz Diário N0',
    front: 'Qual é a ordem lógica de avaliação de uma query SQL e a diferença entre `WHERE` e `HAVING`?',
    back: 'Ordem lógica: `FROM → WHERE → GROUP BY → HAVING → SELECT → DISTINCT → ORDER BY → TOP`.\nPor isso `WHERE` filtra linhas individuais antes de agrupar, `HAVING` filtra grupos agregados depois do `GROUP BY`, e aliases do `SELECT` funcionam no `ORDER BY`, mas falham no `WHERE`.',
    tags: 'sql_server group_by having quiz_n0',
  },
  {
    cardKey: 'sql-n0-03',
    topic: 'SQL Server',
    source: 'Quiz Diário N0',
    front: 'Qual a diferença entre `INNER JOIN` e `LEFT JOIN` entre Clientes (esquerda) e Pedidos (direita)?',
    back: '• `INNER JOIN`: retorna apenas clientes que possuem correspondência em Pedidos.\n• `LEFT JOIN`: preserva todos os clientes da tabela esquerda, preenchendo com `NULL` as colunas de Pedidos quando não houver pedido (útil para achar "sem pedido" com `WHERE p.ID IS NULL`).',
    tags: 'sql_server joins quiz_n0',
  },
  {
    cardKey: 'sql-n0-04',
    topic: 'SQL Server',
    source: 'Quiz Diário N0',
    front: '[EN] What is the main purpose of a Primary Key (PK), and what happens if you run `UPDATE` without `WHERE`?',
    back: 'PK uniquely identifies each row (no duplicates, no NULL) and serves as the target for Foreign Keys. Running `UPDATE`/`DELETE` without `WHERE` modifies/deletes EVERY row in the table — always test with `SELECT` or `BEGIN TRAN` first.',
    tags: 'sql_server pk dml en_tech quiz_n0',
  },

  // === Docker & DBeaver ===
  {
    cardKey: 'dk-lab-01',
    topic: 'Docker & DBeaver',
    source: 'Lab SQL Docker (Fedora)',
    front: 'Ao ver `Conexão recusada (localhost:1433)` no DBeaver, quais 3 comandos Bash diagnosticam o problema rapidamente?',
    back: '1. `docker ps -a --filter "name=sqlserver-lab"` (ver se está `Up` ou `Exited`).\n2. `docker logs --tail 30 sqlserver-lab` (ver causa da queda).\n3. `ss -tlnp | grep 1433` (confirmar se há processo ouvindo na porta 1433).',
    tags: 'docker dbeaver fedora bash sql_server',
  },
  {
    cardKey: 'dk-lab-02',
    topic: 'Docker & DBeaver',
    source: 'Lab SQL Docker (Fedora)',
    front: 'Por que o container SQL Server 2022 encerra imediatamente com `Exited (255)` na primeira execução?',
    back: 'Causa mais comum: `MSSQL_SA_PASSWORD` não atende à política de complexidade do SQL Server (mínimo 8 caracteres com 3 dos 4 grupos: maiúsculas, minúsculas, dígitos e símbolos).',
    tags: 'docker sql_server troubleshooting',
  },
  {
    cardKey: 'dk-lab-03',
    topic: 'Docker & DBeaver',
    source: 'Lab SQL Docker (Fedora)',
    front: 'Qual a diferença entre `docker start sqlserver-lab` e `docker rm -f sqlserver-lab` + `docker run`?',
    back: '• `docker start`: religa o container existente mantendo bancos restaurados (ex.: `AdventureWorks2022`).\n• `docker rm -f` + `docker run`: destrói o container (perdendo dados que não estejam em volume persistente) e cria um novo do zero.',
    tags: 'docker bash sql_server',
  },
  {
    cardKey: 'dk-lab-04',
    topic: 'Docker & DBeaver',
    source: 'Lab SQL Docker (Fedora)',
    front: 'No `docker run`, por que usar `-p 127.0.0.1:1433:1433` em vez de `-p 1433:1433`?',
    back: '`-p 127.0.0.1:1433:1433` expõe a porta 1433 apenas na interface de loopback (sua máquina local). `-p 1433:1433` publica em todas as interfaces de rede (`0.0.0.0`), ampliando a superfície de ataque.',
    tags: 'docker seguranca redes sql_server',
  },

  // === C# / .NET 10 — ObservatorioLab Missão 1A & 1B + Udemy Base + Quiz ===
  {
    cardKey: 'cs-obs-01',
    topic: 'C# / .NET',
    source: 'ObservatorioLab Missão 1A',
    front: 'Em C#, quando escolher `string[]` (array) em vez de `List<T>`?',
    back: '• `string[]`: tamanho fixo definido na criação; menor overhead de memória; ordenação com `Array.Sort(arr)`.\n• `List<T>`: tamanho dinâmico (cresce automaticamente com array interno dobrando de capacidade); métodos práticos como `AddRange`, `Find`, `FindAll`.',
    tags: 'csharp arrays list observatoriolab',
  },
  {
    cardKey: 'cs-obs-02',
    topic: 'C# / .NET',
    source: 'ObservatorioLab Missão 1A',
    front: 'Qual o modificador de acesso padrão de uma propriedade dentro de uma `class` em C# e o que `public string Nome { get; }` garante?',
    back: 'Sem modificador explícito, membros de classe são `private` (por isso não ficavam visíveis fora de `Astro.cs`). Com `public string Nome { get; }`, qualquer código pode ler o valor, mas ele só pode ser atribuído no construtor (imutabilidade segura).',
    tags: 'csharp oop encapsulamento observatoriolab',
  },
  {
    cardKey: 'cs-obs-03',
    topic: 'C# / .NET',
    source: 'ObservatorioLab Missão 1B (Bug Real)',
    front: 'Por que `listaAstro.Find(a => a.Equals("Sirius A"))` falhava mesmo existindo um astro com nome "Sirius A"?',
    back: '`a` é uma instância da classe `Astro`, não uma `string`. `Equals("Sirius A")` compara tipos incompatíveis e retorna `false`.\nCorreção: comparar a propriedade correta: `listaAstro.Find(a => a.Nome == "Sirius A")`.',
    tags: 'csharp lambda bug_real observatoriolab',
  },
  {
    cardKey: 'cs-obs-04',
    topic: 'C# / .NET',
    source: 'ObservatorioLab Missão 1B',
    front: 'Qual a diferença entre `List<T>.Find(predicado)` e `List<T>.FindAll(predicado)`, e por que usar `is not null`?',
    back: '• `Find(...)`: retorna o **primeiro** item que satisfaz a condição (ou `null`/`default` se não achar).\n• `FindAll(...)`: retorna uma nova `List<T>` com **todos** os itens correspondentes (lista vazia se não achar).\nSempre valide `if (item is not null)` após `Find` para evitar `NullReferenceException`.',
    tags: 'csharp list lambda nullable observatoriolab',
  },
  {
    cardKey: 'cs-n0-01',
    topic: 'C# / .NET',
    source: 'Quiz Diário N0',
    front: 'Em C#, diferencie: (a) classe vs objeto, (b) `=` vs `==`, (c) `void`, e (d) escopo de bloco `{ ... }`.',
    back: '(a) Classe = molde; objeto = instância na memória (`new`).\n(b) `=` atribui; `==` compara igualdade.\n(c) `void` = método sem valor de retorno.\n(d) Variáveis locais existem apenas dentro das chaves `{ }` onde foram declaradas.',
    tags: 'csharp fundamentos quiz_n0',
  },
  {
    cardKey: 'cs-n1-01',
    topic: 'C# / .NET',
    source: 'Quiz Diário N1',
    front: 'Ao atribuir uma `struct` (tipo de valor) vs uma `class` (tipo de referência) para outra variável em C#, o que acontece na memória?',
    back: '• `struct` (value type): copia os dados inteiros; alterar a cópia não altera o original.\n• `class` (reference type): copia apenas a referência/endereço para o mesmo objeto no heap; alterar via segunda variável reflete na primeira.',
    tags: 'csharp memoria value_type ref_type quiz_n1',
  },
  {
    cardKey: 'cs-n1-02',
    topic: 'C# / .NET',
    source: 'Quiz Diário N1',
    front: 'Por que usar `decimal` (e não `double`) para dinheiro em C# integrado ao SQL Server?',
    back: '`decimal` usa representação em **base 10** (precisa para centavos, evitando `0.1 + 0.2 != 0.3`) e mapeia corretamente para `DECIMAL(18,2)` no SQL Server. `double` usa ponto flutuante binário (IEEE 754) e introduz erros de arredondamento.',
    tags: 'csharp decimal sql_server quiz_n1',
  },
  {
    cardKey: 'cs-n1-03',
    topic: 'C# / .NET',
    source: 'Quiz Diário N1',
    front: '[EN] Why is concatenating a `string` with `+=` inside a large loop bad for memory in C#?',
    back: 'Strings in C# are immutable. Every `+=` allocates a brand-new string on the heap and discards the previous one, increasing Garbage Collector (GC) pressure. Use `StringBuilder` inside large loops.',
    tags: 'csharp string gc memoria en_tech quiz_n1',
  },
  {
    cardKey: 'cs-udemy-01',
    topic: 'C# / .NET',
    source: 'Udemy C# (Aulas 73–76 & 126–132)',
    front: 'Em C#, qual a diferença entre: (a) `ref` vs `out`, e (b) `virtual`/`override` vs `new` na herança?',
    back: '(a) `ref` exige que a variável seja inicializada antes da chamada; `out` dispensa inicialização prévia, mas obriga o método a atribuir um valor antes de sair.\n(b) `virtual`/`override` ativa polimorfismo em tempo de execução; `new` apenas oculta (hiding) o membro da classe base conforme o tipo da referência.',
    tags: 'csharp oop heranca parametros udemy',
  },
  {
    cardKey: 'dn-base-01',
    topic: 'C# / .NET',
    source: 'Quiz Diário N0/N1',
    front: 'Qual a diferença entre: (a) C# e .NET, (b) `.csproj` e `.sln`, (c) `<PackageReference>` e `<ProjectReference>`, (d) `dotnet build` e `dotnet run`?',
    back: '(a) C# = linguagem; .NET = plataforma/runtime + bibliotecas.\n(b) `.csproj` = projeto individual; `.sln` = solução que agrupa projetos.\n(c) `<PackageReference>` = pacote NuGet; `<ProjectReference>` = outro projeto da solução.\n(d) `build` compila; `run` compila e executa.',
    tags: 'dotnet csproj nuget cli quiz_n0 quiz_n1',
  },

  // === Linux (Fedora), Git, Backend HTTP, Arquitetura & Eng. Software ===
  {
    cardKey: 'lx-n1-01',
    topic: 'Linux & Git',
    source: 'Quiz Diário N1',
    front: 'No Bash (Fedora), como redirecionar tanto `stdout` (FD 1) quanto `stderr` (FD 2) para `build.log`?',
    back: '`comando > build.log 2>&1` (portável POSIX) ou `comando &> build.log` (atalho Bash).\n`>` envia stdout para o arquivo e `2>&1` direciona stderr para o mesmo destino atual de stdout.',
    tags: 'linux fedora bash redirecionamento quiz_n1',
  },
  {
    cardKey: 'lx-n1-02',
    topic: 'Linux & Git',
    source: 'Quiz Diário N1',
    front: 'No Linux (Fedora), o que concede `chmod 755 script.sh` e qual o significado dos dígitos octais?',
    back: '`rwxr-xr-x`: dono lê/escreve/executa (`7 = 4+2+1`), grupo e outros leem/executam (`5 = 4+0+1`).\nBits: `r = 4` (read), `w = 2` (write), `x = 1` (execute).',
    tags: 'linux fedora permissoes chmod quiz_n1',
  },
  {
    cardKey: 'lx-n0-01',
    topic: 'Linux & Git',
    source: 'Quiz Diário N0',
    front: 'No terminal Bash (Fedora), o que fazem `pwd`, `ls -la`, `~` e `./`?',
    back: '`pwd`: exibe o diretório atual completo. `ls -la`: lista em formato longo incluindo arquivos ocultos (`.env`, `.git`). `~`: pasta pessoal (`/home/usuario`). `./`: pasta atual.',
    tags: 'linux fedora bash quiz_n0',
  },
  {
    cardKey: 'gt-n1-01',
    topic: 'Linux & Git',
    source: 'Quiz Diário N0/N1',
    front: 'Qual comando Git mostra apenas as alterações já adicionadas à Staging Area (prontas para commit)?',
    back: '`git diff --staged` (ou `git diff --cached`), que compara a Staging Area com o último commit (`HEAD`).\nFluxo base: `git status` → `git add` → `git commit` → `git push`.',
    tags: 'git staging diff quiz_n1',
  },
  {
    cardKey: 'bk-n1-01',
    topic: 'Backend & HTTP',
    source: 'Quiz Diário N1',
    front: '[EN] Which HTTP methods are idempotent, and what is the difference between `401` and `403`?',
    back: 'Idempotent methods: `GET`, `PUT`, and `DELETE` (repeating the request leaves server state identical; `POST` usually creates duplicates).\n`401 Unauthorized` = unauthenticated (missing/invalid login); `403 Forbidden` = authenticated, but lacking permission.',
    tags: 'http rest idempotencia seguranca en_tech quiz_n1',
  },
  {
    cardKey: 'es-n1-01',
    topic: 'Arq. & Eng. Soft.',
    source: 'Quiz Diário N0/N1',
    front: 'O que significa o SRP (Princípio da Responsabilidade Única) segundo Robert C. Martin?',
    back: 'Um módulo/classe deve ter apenas **um ator ou motivo de negócio para mudar** — não significa "ter um único método". Separa responsabilidades que evoluem por demandas de áreas diferentes.',
    tags: 'engenharia_software solid srp quiz_n1',
  },
  {
    cardKey: 'ar-n1-01',
    topic: 'Arq. & Eng. Soft.',
    source: 'Quiz Diário N1',
    front: 'Qual é o ciclo básico de instrução da CPU e o principal gargalo da arquitetura de Von Neumann vs Harvard?',
    back: 'Ciclo da CPU: **Fetch → Decode → Execute** (busca, decodifica e executa).\nGargalo de Von Neumann: instruções e dados compartilham o **mesmo barramento e memória**, disputando largura de banda (Harvard separa barramento/memória de instruções e dados).',
    tags: 'arquitetura_computadores cpu von_neumann quiz_n1',
  },
  {
    cardKey: 'ar-n0-01',
    topic: 'Arq. & Eng. Soft.',
    source: 'Quiz Diário N0',
    front: 'Qual a diferença entre RAM e SSD/HD, e quantos bits existem em 1 byte?',
    back: 'RAM é muito mais rápida, porém volátil (perde dados sem energia — usada pelo Buffer Pool do SQL Server e heap do .NET). SSD/HD é mais lento e persistente. `1 byte = 8 bits` (`1 KiB = 1.024 bytes`).',
    tags: 'arquitetura_computadores memoria quiz_n0',
  },
];

export function createInitialStudyCards(ownerId: string): Omit<StudyCardDoc, 'id'>[] {
  const nowIso = new Date().toISOString();
  const today = todayDateKey();
  return INITIAL_CARD_SEEDS.map((s) => ({
    ownerId,
    cardKey: s.cardKey,
    topic: s.topic,
    source: s.source,
    front: s.front,
    back: s.back,
    tags: s.tags,
    dueAt: today,
    intervalDays: 0,
    ease: 2.5,
    reps: 0,
    lapses: 0,
    createdAt: nowIso,
    updatedAt: nowIso,
  }));
}

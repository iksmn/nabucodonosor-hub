export type RegimeMode = 'normal' | 'dificil';
export type TaskCategory = 'sql' | 'dev' | 'micro' | 'paper';
export type QuadId = 'q1' | 'q2' | 'q3' | 'q4';
export type AreaId = 'sql' | 'dotnet' | 'uniube' | 'base';
export type LanguageCode = 'en' | 'it' | 'fr' | 'de' | 'es' | 'zh' | 'ru' | 'other';
export type LessonStatus = 'planned' | 'in_progress' | 'done';
export type TokenProvider = 'gemini' | 'gpt' | 'claude' | 'deepseek' | 'qwen' | 'other';

export interface StudyProfileDoc {
  ownerId: string;
  regime: RegimeMode;
  activeWeek: number;
  completedTasks: Record<string, boolean>;
  taskWeekOverrides: Record<string, number>;
  lastSundayRollover: string;
  taskTimers: Record<string, number>;
  activeTimerId: string;
  activeTimerStartedAt: string;
  quizSize: number;
  quizLevels: Record<string, number>;
  quizReviews: string[];
  quizMastered: Record<string, boolean>;
  quizSessionsCount: number;
  quizWeekKey: string;
  quizWeekDone: number;
  selfAssessmentQuarter: string;
  selfAssessmentScores: Record<string, number>;
  selfAssessmentNotes: string;
  updatedAt: string;
}

export interface QuadrantItemDoc {
  id: string;
  ownerId: string;
  title: string;
  area: AreaId;
  quad: QuadId;
  createdAt: string;
  updatedAt: string;
}

export interface LanguageScheduleDoc {
  id: string;
  ownerId: string;
  language: LanguageCode;
  languageLabel: string;
  title: string;
  stage: string;
  status: LessonStatus;
  ankiCards: string;
  notes: string;
  updatedAt: string;
}

export interface AnkiLogDoc {
  id: string;
  ownerId: string;
  weekIndex: number;
  dayIndex: number;
  enDone: boolean;
  itDone: boolean;
  minutes: number;
  updatedAt: string;
}

export interface TokenLogDoc {
  id: string;
  ownerId: string;
  date: string;
  provider: TokenProvider;
  topic: string;
  inputTokens: number;
  outputTokens: number;
  notes: string;
  createdAt: string;
}

export interface WeekTask {
  id: string;
  cat: TaskCategory;
  mins: number;
  core: boolean;
  title: string;
  dod: string;
}

export interface WeekPlan {
  shortLabel: string;
  title: string;
  goal: string;
  tasks: WeekTask[];
}

export const DAYS_PT = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'] as const;

export const CAT_META: Record<TaskCategory, { label: string; badge: string; colorClass: string }> = {
  sql: {
    label: '1. SQL Fundamental (AdventureWorks2022 · DBeaver)',
    badge: 'SQL',
    colorClass: 'bg-amber-500',
  },
  dev: {
    label: '2. C# / POO / ASP.NET (Udemy + ObservatorioLab · Astronomia)',
    badge: 'C# / .NET',
    colorClass: 'bg-blue-500',
  },
  micro: {
    label: '3. Micro-janelas & Revisão (Quiz 6×/sem Seg–Sáb + 4 Quadrantes)',
    badge: 'Quiz & Gestão',
    colorClass: 'bg-emerald-500',
  },
  paper: {
    label: '4. Papel & Caneta · Lógica, Algoritmos & Matemática (1×/sem · Zero LLM)',
    badge: 'Papel (1×/sem)',
    colorClass: 'bg-fuchsia-500',
  },
};

export const WEEKS: WeekPlan[] = [
  {
    shortLabel: 'Sem 1 (16–20 Dez)',
    title: 'Semana 1 (16–20 Dez) · ObservatorioLab Missão 1 (101–121) + SQL Filtros Básicos',
    goal: 'Meta: fechar Missão 1 (Arrays, List<Astro>, Lambdas) + aulas 11, 13, 14 (.csproj) + SELECT/WHERE/IS NULL no DBeaver + Quiz 6×/sem + 1 bloco no papel (Epp Cap. 1).',
    tasks: [
      {
        id: 'w1s1',
        cat: 'sql',
        mins: 25,
        core: true,
        title: 'SQL N0 — Prática 1: SELECT, WHERE, ORDER BY, TOP e DISTINCT em Production.Product',
        dod: 'Escrever 5 consultas limpas no AdventureWorks2022 sem usar SELECT *.',
      },
      {
        id: 'w1s2',
        cat: 'sql',
        mins: 20,
        core: false,
        title: 'SQL N0 — Prática 2: testar IS NULL vs IS NOT NULL, IN, BETWEEN e LIKE',
        dod: 'Confirmar na prática por que WHERE Color = NULL retorna 0 linhas.',
      },
      {
        id: 'w1d1',
        cat: 'dev',
        mins: 30,
        core: true,
        title: 'Udemy (estrutura .NET): assistir apenas aulas 11, 13 e 14 (.csproj, configurações e Console)',
        dod: 'Entender como um projeto .NET é estruturado e compilado.',
      },
      {
        id: 'w1d2',
        cat: 'dev',
        mins: 35,
        core: true,
        title: 'ObservatorioLab · Missão 1A (101–106): Console App + string[] de 4 constelações + Array.Sort + classe Astro.cs',
        dod: 'dotnet run rodando no Fedora; Astro com construtor e propriedades públicas somente leitura.',
      },
      {
        id: 'w1d3',
        cat: 'dev',
        mins: 35,
        core: true,
        title: 'ObservatorioLab · Missão 1B (115–121): List<Astro> com 5 astros + 3 buscas com Find/FindAll e Lambda',
        dod: 'Buscar "Sirius A" (tratar null), dist <= 5 al e visíveis a olho nu (mag <= 6.0); revisado.',
      },
      {
        id: 'w1m1',
        cat: 'micro',
        mins: 10,
        core: true,
        title: 'Questionário Diário (até 6×/sem · Seg–Sáb, sem débito) usando "Não sei" sem chute',
        dod: 'Avançar na fila semanal; o que sobrar rola limpo para a semana seguinte.',
      },
      {
        id: 'w1m2',
        cat: 'micro',
        mins: 10,
        core: false,
        title: 'Revisar Matriz dos 4 Quadrantes no domingo e mover itens dominados',
        dod: 'Atualizar o que migrou de "Sei que não sei" → "Sei que sei".',
      },
      {
        id: 'w1p1',
        cat: 'paper',
        mins: 50,
        core: false,
        title: 'Papel (1×/sem · Zero LLM) — Susanna Epp, Cap. 1 (1.1–1.3): Variáveis, Conjuntos e Relações',
        dod: '15m leitura + 25m resolver 4 exercícios à mão (conjuntos/funções) + 10m conferir no gabarito do livro.',
      },
    ],
  },
  {
    shortLabel: 'Sem 2 (21–27 Dez)',
    title: 'Semana 2 (21–27 Dez) · ObservatorioLab Missão 2 (Herança 126–139) + SQL JOINs',
    goal: 'Meta: dominar PK/FK e INNER JOIN vs LEFT JOIN no DBeaver + evoluir ObservatorioLab para abstract CorpoCeleste, Planeta, Estrela, sealed BuracoNegro + 1 bloco no papel (Epp Cap. 2).',
    tasks: [
      {
        id: 'w2s1',
        cat: 'sql',
        mins: 25,
        core: true,
        title: 'Mapear PK e FK entre Sales.Customer, Person.Person e Sales.SalesOrderHeader',
        dod: 'Entender exatamente quais colunas ligam uma tabela à outra.',
      },
      {
        id: 'w2s2',
        cat: 'sql',
        mins: 30,
        core: true,
        title: 'Escrever 4 consultas com INNER JOIN (Cliente + Pedido + Produto)',
        dod: 'Usar aliases limpos (c, h, d) e validar contagem de linhas.',
      },
      {
        id: 'w2s3',
        cat: 'sql',
        mins: 25,
        core: true,
        title: 'Comparar INNER JOIN vs LEFT JOIN (encontrar produtos ou clientes SEM pedido)',
        dod: 'Dominar LEFT JOIN + WHERE direita IS NULL.',
      },
      {
        id: 'w2d1',
        cat: 'dev',
        mins: 35,
        core: true,
        title: 'Udemy 136–139: assistir Casting, operadores is/as e Classe Abstrata I–II (~37 min)',
        dod: 'Anotar por que não faz sentido instanciar CorpoCeleste genérico.',
      },
      {
        id: 'w2d2',
        cat: 'dev',
        mins: 40,
        core: true,
        title: 'ObservatorioLab · Missão 2A (126–135): abstract CorpoCeleste, Planeta, Estrela (enum TipoEspectral) e sealed BuracoNegro',
        dod: 'Usar construtor base(...), private set e override Classificar().',
      },
      {
        id: 'w2d3',
        cat: 'dev',
        mins: 25,
        core: false,
        title: 'ObservatorioLab · Missão 2B (136–139): percorrer List<CorpoCeleste> usando operador is para dados específicos de Estrela',
        dod: 'Downcasting seguro sem InvalidCastException; enviar código para revisão.',
      },
      {
        id: 'w2m1',
        cat: 'micro',
        mins: 10,
        core: true,
        title: 'Questionário Diário (até 6×/sem · Seg–Sáb): consolidar N1 em SQL/C# e destravar .NET',
        dod: 'Zerar pendências da fila sem acumular débito semanal.',
      },
      {
        id: 'w2p1',
        cat: 'paper',
        mins: 50,
        core: false,
        title: 'Papel (1×/sem · Zero LLM) — Susanna Epp, Cap. 2 (2.1–2.2): Lógica Proposicional, Tabelas-Verdade e De Morgan',
        dod: 'Montar 4 tabelas-verdade e 2 equivalências de De Morgan à mão (base da DP de Mat. Discreta e WHERE/if).',
      },
    ],
  },
  {
    shortLabel: 'Sem 3 (28 Dez–03 Jan)',
    title: 'Semana 3 (28 Dez–03 Jan) · ObservatorioLab Missões 3–4 (POO 140–147) + GROUP BY/HAVING',
    goal: 'Meta: fechar 100% da Seção 6 (POO) da Udemy no ObservatorioLab + dominar GROUP BY vs HAVING + 1 bloco no papel (Grokking Algorithms Caps. 1–2).',
    tasks: [
      {
        id: 'w3s1',
        cat: 'sql',
        mins: 25,
        core: true,
        title: 'Praticar COUNT, SUM, AVG, MIN, MAX com GROUP BY em Sales.SalesOrderHeader',
        dod: 'Ex.: total de vendas por ano e por território.',
      },
      {
        id: 'w3s2',
        cat: 'sql',
        mins: 25,
        core: true,
        title: 'Praticar WHERE vs HAVING na mesma consulta (ordem lógica do SQL)',
        dod: 'Filtrar linhas antes (WHERE) e grupos agregados depois (HAVING).',
      },
      {
        id: 'w3s3',
        cat: 'sql',
        mins: 25,
        core: false,
        title: 'Combinar INNER JOIN + GROUP BY + HAVING + ORDER BY em 2 relatórios reais',
        dod: 'Ex.: top 10 clientes acima de determinado valor.',
      },
      {
        id: 'w3d1',
        cat: 'dev',
        mins: 45,
        core: true,
        title: 'Udemy 140–146: assistir Interfaces (140), Composição/Agregação (142–144) e Polimorfismo (145–146)',
        dod: 'Entender contrato (interface) e "TEM UM" (composição) vs "É UM" (herança).',
      },
      {
        id: 'w3d2',
        cat: 'dev',
        mins: 35,
        core: true,
        title: 'ObservatorioLab · Missão 3 (140–141): implementar interface IObservavel em Planeta e Estrela (e NÃO em BuracoNegro)',
        dod: 'Filtrar e listar apenas astros IObservavel visíveis a olho nu.',
      },
      {
        id: 'w3d3',
        cat: 'dev',
        mins: 35,
        core: false,
        title: 'ObservatorioLab · Missão 4 (142–147): criar SistemaEstelar (Composição) + loop polimórfico',
        dod: 'Fechar 100% das Aulas 101–148 com código revisado.',
      },
      {
        id: 'w3m1',
        cat: 'micro',
        mins: 10,
        core: true,
        title: 'Questionário Diário (até 6×/sem · Seg–Sáb) + atualizar Matriz dos 4 Quadrantes',
        dod: 'Mover JOIN, GROUP BY e POO para "Sei que sei".',
      },
      {
        id: 'w3p1',
        cat: 'paper',
        mins: 50,
        core: false,
        title: 'Papel (1×/sem · Zero LLM) — Grokking Algorithms, Caps. 1–2: Busca Binária, Big-O e Array vs Lista Encadeada',
        dod: 'Fazer teste de mesa da busca binária em vetor de 16 itens e desenhar inserção em memória contígua vs ponteiros.',
      },
    ],
  },
  {
    shortLabel: 'Sem 4 (04–10 Jan)',
    title: 'Semana 4 (04–10 Jan) · Dictionary + Exceções + 1º xUnit no ObservatorioLab + DML/TRAN',
    goal: 'Meta: praticar UPDATE/DELETE seguros com BEGIN TRAN + adicionar Dictionary, Exceções e xUnit ao ObservatorioLab + 1 bloco no papel (Grokking Algorithms Caps. 3–4).',
    tasks: [
      {
        id: 'w4s1',
        cat: 'sql',
        mins: 25,
        core: true,
        title: 'Criar tabela dbo.ObservacoesLab e praticar INSERT, UPDATE e DELETE com WHERE',
        dod: 'Sempre rodar SELECT com o mesmo WHERE antes de alterar.',
      },
      {
        id: 'w4s2',
        cat: 'sql',
        mins: 25,
        core: true,
        title: 'Praticar BEGIN TRAN → UPDATE → conferir SELECT → ROLLBACK / COMMIT',
        dod: 'Segurança operacional em alterações de banco.',
      },
      {
        id: 'w4d1',
        cat: 'dev',
        mins: 45,
        core: true,
        title: 'Udemy 149–150 e 156–158: Generics + Dictionary<string, CorpoCeleste> (pular 159–167)',
        dod: 'Indexar astros por código/nome no ObservatorioLab com busca O(1).',
      },
      {
        id: 'w4d2',
        cat: 'dev',
        mins: 40,
        core: true,
        title: 'Udemy 170–175: try-catch-finally, throw e exceção personalizada (AstroInvalidoException)',
        dod: 'Impedir distância negativa ou nome vazio no catálogo.',
      },
      {
        id: 'w4d3',
        cat: 'dev',
        mins: 30,
        core: false,
        title: 'Criar projeto ObservatorioLab.Tests (dotnet new xunit) com 3 testes AAA',
        dod: 'Testar VisivelAOlhoNu(), Classificar() e exceção com dotnet test verde.',
      },
      {
        id: 'w4m1',
        cat: 'micro',
        mins: 10,
        core: true,
        title: 'Questionário Diário (até 6×/sem · Seg–Sáb) + revisão dos 4 Quadrantes',
        dod: 'Consolidar N1 em SQL, C# e .NET.',
      },
      {
        id: 'w4p1',
        cat: 'paper',
        mins: 50,
        core: false,
        title: 'Papel (1×/sem · Zero LLM) — Grokking Algorithms, Caps. 3–4: Recursão, Call Stack e Quicksort',
        dod: 'Desenhar a pilha de chamadas (frames) para fatorial(4) e simular 1 partição do Quicksort à mão em 6 números.',
      },
    ],
  },
  {
    shortLabel: 'Sem 5 (11–17 Jan)',
    title: 'Semana 5 (11–17 Jan) · LINQ + JSON (Udemy) + Anatomia ASP.NET Core + CTEs',
    goal: 'Meta: dominar LINQ básico (189–194) + JSON/using + rastrear 1 endpoint real do ASP.NET Core + CTEs no SQL + 1 bloco no papel (Grokking Data Structures).',
    tasks: [
      {
        id: 'w5s1',
        cat: 'sql',
        mins: 25,
        core: true,
        title: 'Praticar 3 consultas com subconsulta (WHERE/IN) e 2 com CTE (WITH ... AS)',
        dod: 'Base direta para Banco de Dados II (fev/2027).',
      },
      {
        id: 'w5s2',
        cat: 'sql',
        mins: 25,
        core: false,
        title: 'Praticar JOIN entre 3–4 tabelas no AdventureWorks2022',
        dod: 'Fluência em modelos normalizados.',
      },
      {
        id: 'w5d1',
        cat: 'dev',
        mins: 45,
        core: true,
        title: 'Udemy 189–194: Extension Methods + LINQ I–III sobre o catálogo do ObservatorioLab',
        dod: 'Praticar Where, Select, OrderBy, GroupBy (pular seção 251–270).',
      },
      {
        id: 'w5d2',
        cat: 'dev',
        mins: 30,
        core: true,
        title: 'Udemy 202 (Path), 205 (using) e 214–215 (JSON) (~27 min) — salvar/ler catálogo em JSON',
        dod: 'Exportar/importar catálogo astronômico usando Path.Combine e System.Text.Json.',
      },
      {
        id: 'w5d3',
        cat: 'dev',
        mins: 35,
        core: true,
        title: 'No expediente: rastrear 1 endpoint real da empresa (Program.cs → Controller → Service → Repo)',
        dod: 'Mapear o fluxo completo de forma anonimizada.',
      },
      {
        id: 'w5m1',
        cat: 'micro',
        mins: 10,
        core: true,
        title: 'Questionário Diário (até 6×/sem · Seg–Sáb): reforçar Backend HTTP e .NET DI',
        dod: 'Destravar N1 em Backend e .NET.',
      },
      {
        id: 'w5p1',
        cat: 'paper',
        mins: 50,
        core: false,
        title: 'Papel (1×/sem · Zero LLM) — Grokking Data Structures (La Rocca): Arrays Dinâmicos, Pilha, Fila e Hash Table',
        dod: 'Desenhar no caderno o redimensionamento de um array dinâmico e colisões em Hash Table (encadeamento) ligando a List<T>/Dictionary.',
      },
    ],
  },
  {
    shortLabel: 'Sem 6 (18–31 Jan)',
    title: 'Semana 6 (18–31 Jan · 2 semanas flexíveis) · ObservatorioLab Web API + Async + Transição Uniube',
    goal: 'Meta: transformar ObservatorioLab numa mini Web API ASP.NET Core com Interface/DI + Async + preparar Fev/2027 (BD II + Eletrônica Analógica I) + 1 bloco no papel (Sinais e Sistemas).',
    tasks: [
      {
        id: 'w6s1',
        cat: 'sql',
        mins: 30,
        core: true,
        title: 'Desafio final SQL Fundamental: 5 consultas mistas (LEFT JOIN, GROUP BY, HAVING, CTE)',
        dod: 'Chegar em Banco de Dados II (fev/2027) com SQL básico firme.',
      },
      {
        id: 'w6s2',
        cat: 'sql',
        mins: 25,
        core: false,
        title: 'Revisitar seu PDF da Âncora SQL (Execution Plan + SARGability) agora com base consolidada',
        dod: 'Unir SQL fundamental com noção de performance.',
      },
      {
        id: 'w6d1',
        cat: 'dev',
        mins: 45,
        core: true,
        title: 'Mini Web API do ObservatorioLab (dotnet new webapi): Controller → ICatalogoService → Fake Repo (AddScoped + xUnit)',
        dod: 'Ver JSON, Interface, DI e Testes funcionando juntos na prática.',
      },
      {
        id: 'w6d2',
        cat: 'dev',
        mins: 40,
        core: false,
        title: 'Udemy 221–225 (CancellationToken/Async) + aula 279 (List vs IQueryable)',
        dod: 'Manter 230–250 (IA) e 271–309 (C# 9–14 extras) estacionados.',
      },
      {
        id: 'w6m1',
        cat: 'micro',
        mins: 20,
        core: true,
        title: 'Fechamento da Pré-Temporada: atualizar Autoavaliação + Matriz dos 4 Quadrantes',
        dod: 'Registrar 3 ganhos concretos de Dez–Jan.',
      },
      {
        id: 'w6m2',
        cat: 'micro',
        mins: 20,
        core: true,
        title: 'Montar plano de Fevereiro/2027 acoplando Uniube (BD II + Eletrônica Analógica I)',
        dod: 'Faculdade assume bloco de PC; trabalho + Quiz mantêm .NET vivo.',
      },
      {
        id: 'w6p1',
        cat: 'paper',
        mins: 50,
        core: false,
        title: 'Papel (1×/sem · Zero LLM) — Sinais e Sistemas Lineares (Cap. 1): Sinais Contínuos/Discretos, Deslocamento e Escalonamento',
        dod: 'Esboçar 4 gráficos à mão: x(t), x(t-2), x(2t) e degrau unitário u(t) (aquecimento para Eletrônica Analógica I).',
      },
    ],
  },
];

export interface QuizTrack {
  id: string;
  label: string;
  weight: number;
}

export interface QuizQuestion {
  id: string;
  track: string;
  level: number;
  type: 'mcq' | 'input';
  lang: 'PT' | 'EN';
  prompt: string;
  options?: string[];
  correct?: number;
  placeholder?: string;
  answers?: string[];
  why: string;
}

export const QUIZ_TRACKS: QuizTrack[] = [
  { id: 'sql', label: 'SQL Server', weight: 3 },
  { id: 'cs', label: 'C#', weight: 3 },
  { id: 'dn', label: '.NET', weight: 2 },
  { id: 'bk', label: 'Backend', weight: 2 },
  { id: 'gt', label: 'Git', weight: 1 },
  { id: 'lx', label: 'Linux', weight: 1 },
  { id: 'es', label: 'Eng. Soft.', weight: 1 },
  { id: 'ar', label: 'Arq. Comp.', weight: 1 },
];

export const QUIZ_BANK: QuizQuestion[] = [
  // N0 — SQL Server
  {
    id: 'sql0_1',
    track: 'sql',
    level: 0,
    type: 'mcq',
    lang: 'PT',
    prompt: 'No SQL Server, qual é a forma correta de filtrar linhas onde a coluna Email está vazia (nula)?',
    options: ['WHERE Email = NULL', 'WHERE Email IS NULL', 'WHERE Email == NULL'],
    correct: 1,
    why: 'Em SQL, NULL significa "valor desconhecido", então qualquer comparação com = NULL resulta em desconhecido (falso no WHERE). Use sempre IS NULL ou IS NOT NULL.',
  },
  {
    id: 'sql0_2',
    track: 'sql',
    level: 0,
    type: 'mcq',
    lang: 'PT',
    prompt: 'Qual a diferença prática entre INNER JOIN e LEFT JOIN entre Clientes (esquerda) e Pedidos (direita)?',
    options: [
      'INNER JOIN traz apenas clientes que têm pedido; LEFT JOIN traz todos os clientes, mesmo sem pedido (com NULL nas colunas de Pedidos).',
      'LEFT JOIN só funciona se a tabela tiver menos de 1.000 linhas.',
      'Ambos retornam exatamente as mesmas linhas, mudando só a ordenação.',
    ],
    correct: 0,
    why: 'INNER JOIN retorna a interseção entre as duas tabelas; LEFT JOIN preserva todas as linhas da tabela da esquerda e completa com NULL quando não há correspondência.',
  },
  {
    id: 'sql0_3',
    track: 'sql',
    level: 0,
    type: 'mcq',
    lang: 'PT',
    prompt: 'Em uma consulta com GROUP BY, qual a diferença entre WHERE e HAVING?',
    options: [
      'WHERE filtra linhas individuais antes de agrupar; HAVING filtra os grupos depois da agregação (ex.: COUNT(*) > 5).',
      'HAVING é apenas um apelido moderno para WHERE.',
      'WHERE filtra grupos e HAVING ordena o resultado.',
    ],
    correct: 0,
    why: 'Ordem lógica do SQL: FROM → WHERE (linhas) → GROUP BY (agrupa) → HAVING (grupos agregados) → SELECT → ORDER BY.',
  },
  {
    id: 'sql0_4',
    track: 'sql',
    level: 0,
    type: 'mcq',
    lang: 'EN',
    prompt: '[EN] What is the main purpose of a Primary Key (PK) in a relational table?',
    options: [
      'To uniquely identify each row in the table and prevent duplicate or NULL keys.',
      'To encrypt all text columns in the table.',
      'To sort query output alphabetically by default.',
    ],
    correct: 0,
    why: 'A Primary Key garante identidade única para cada registro (sem duplicatas nem NULL) e serve de alvo para Foreign Keys.',
  },
  {
    id: 'sql0_5',
    track: 'sql',
    level: 0,
    type: 'mcq',
    lang: 'PT',
    prompt: 'O que acontece se você executar UPDATE Clientes SET Ativo = 0 sem a cláusula WHERE?',
    options: [
      'O SQL Server bloqueia automaticamente e atualiza só a primeira linha.',
      'Todas as linhas da tabela Clientes são atualizadas para Ativo = 0.',
      'Nada acontece até criar um índice.',
    ],
    correct: 1,
    why: 'UPDATE ou DELETE sem WHERE afeta a tabela inteira! Sempre valide com SELECT ou BEGIN TRAN antes de confirmar.',
  },
  // N0 — C#
  {
    id: 'cs0_1',
    track: 'cs',
    level: 0,
    type: 'mcq',
    lang: 'PT',
    prompt: 'Em C#, qual é a diferença entre = e == ?',
    options: [
      '= atribui um valor a uma variável; == compara se dois valores são iguais.',
      '== atribui um valor; = compara igualdade.',
      'Ambos servem para comparar textos.',
    ],
    correct: 0,
    why: 'int x = 10; atribui 10 a x. if (x == 10) compara igualdade retornando bool.',
  },
  {
    id: 'cs0_2',
    track: 'cs',
    level: 0,
    type: 'mcq',
    lang: 'PT',
    prompt: 'Em C#, qual é a diferença entre uma classe (class) e um objeto (instância criada com new)?',
    options: [
      'A classe é o molde/definição; o objeto é uma instância concreta criada na memória a partir desse molde.',
      'Objeto só existe em JavaScript; C# só tem classes.',
      'Não há diferença: são exatamente a mesma coisa na memória.',
    ],
    correct: 0,
    why: 'Uma única classe Astro (molde) pode gerar milhares de objetos distintos na memória com new Astro(...).',
  },
  {
    id: 'cs0_3',
    track: 'cs',
    level: 0,
    type: 'mcq',
    lang: 'PT',
    prompt: 'O que indica a palavra-chave void na declaração de um método em C# (ex.: void ImprimirResumo())?',
    options: [
      'O método não aceita parâmetros.',
      'O método executa uma ação, mas não retorna nenhum valor para quem o chamou.',
      'O método só pode ser chamado uma vez.',
    ],
    correct: 1,
    why: 'Métodos void realizam uma ação sem devolver valor; quando precisa devolver algo, declaramos o tipo de retorno e usamos return.',
  },
  {
    id: 'cs0_4',
    track: 'cs',
    level: 0,
    type: 'mcq',
    lang: 'EN',
    prompt: '[EN] In C#, which type is designed to store only true or false?',
    options: ['bool', 'string', 'int'],
    correct: 0,
    why: 'bool armazena apenas true ou false — base de condicionais e validações.',
  },
  {
    id: 'cs0_5',
    track: 'cs',
    level: 0,
    type: 'mcq',
    lang: 'PT',
    prompt: 'Se uma variável int total = 0; é declarada dentro de um bloco if { ... }, onde ela pode ser usada?',
    options: [
      'Em qualquer arquivo do projeto.',
      'Apenas dentro daquele bloco { ... } onde foi declarada (escopo de bloco).',
      'Apenas fora do if.',
    ],
    correct: 1,
    why: 'Em C#, variáveis locais existem apenas dentro das chaves { } onde foram declaradas.',
  },
  // N0 — .NET
  {
    id: 'dn0_1',
    track: 'dn',
    level: 0,
    type: 'input',
    lang: 'PT',
    prompt: 'Qual comando do terminal compila e executa diretamente o projeto .NET na pasta atual?',
    placeholder: 'dotnet ...',
    answers: ['dotnet run'],
    why: 'dotnet run compila (se necessário) e executa o projeto; dotnet build apenas compila.',
  },
  {
    id: 'dn0_2',
    track: 'dn',
    level: 0,
    type: 'mcq',
    lang: 'PT',
    prompt: 'Qual a diferença entre um arquivo .sln e um arquivo .csproj em .NET?',
    options: [
      '.csproj define um projeto individual (dependências e build); .sln (Solution) agrupa um ou mais projetos relacionados.',
      '.sln contém o código C# e .csproj contém o banco SQL Server.',
      '.csproj só existe no Windows.',
    ],
    correct: 0,
    why: 'Uma Solution (.sln) organiza vários projetos (.csproj), como API, domínio e testes.',
  },
  {
    id: 'dn0_3',
    track: 'dn',
    level: 0,
    type: 'mcq',
    lang: 'PT',
    prompt: 'O que é o NuGet no ecossistema .NET?',
    options: [
      'O gerenciador de pacotes usado para instalar bibliotecas prontas (como Dapper, EF Core ou xUnit).',
      'O servidor web oficial do Linux.',
      'Um substituto para a linguagem C#.',
    ],
    correct: 0,
    why: 'NuGet é o gerenciador de pacotes .NET (via dotnet add package <Nome>).',
  },
  {
    id: 'dn0_4',
    track: 'dn',
    level: 0,
    type: 'mcq',
    lang: 'EN',
    prompt: '[EN] What is the difference between C# and .NET?',
    options: [
      'C# is the programming language; .NET is the platform/runtime and standard libraries where C# code runs.',
      'C# is only for databases and .NET is only for frontend.',
      'They are two completely unrelated technologies.',
    ],
    correct: 0,
    why: 'Você programa em C# e executa sobre a plataforma .NET (runtime + BCL + ASP.NET Core).',
  },
  // N0 — Backend
  {
    id: 'bk0_1',
    track: 'bk',
    level: 0,
    type: 'mcq',
    lang: 'PT',
    prompt: 'Em uma API HTTP/REST, o que significam respectivamente os códigos 200, 404 e 500?',
    options: [
      '200 Sucesso (OK), 404 Recurso não encontrado, 500 Erro interno no servidor.',
      '200 Erro do cliente, 404 Sucesso, 500 Sem internet.',
      'Todos indicam sucesso com velocidades diferentes.',
    ],
    correct: 0,
    why: 'Faixas HTTP: 2xx sucesso, 4xx erro do cliente, 5xx erro no servidor.',
  },
  {
    id: 'bk0_2',
    track: 'bk',
    level: 0,
    type: 'mcq',
    lang: 'PT',
    prompt: 'Em APIs REST, qual método HTTP é usado normalmente para CONSULTAR dados vs CRIAR um novo registro?',
    options: [
      'GET para consultar; POST para criar.',
      'DELETE para consultar; GET para criar.',
      'POST para consultar; PUT para apagar.',
    ],
    correct: 0,
    why: 'GET lê recursos sem alterar estado; POST envia dados para criar um novo recurso.',
  },
  {
    id: 'bk0_3',
    track: 'bk',
    level: 0,
    type: 'mcq',
    lang: 'PT',
    prompt: 'Qual é o formato de texto mais comum usado hoje para trocar dados entre frontend e API backend?',
    options: ['JSON (JavaScript Object Notation)', 'MP3', 'EXE'],
    correct: 0,
    why: 'JSON é leve, legível e suportado nativamente por JavaScript e C# (System.Text.Json).',
  },
  {
    id: 'bk0_4',
    track: 'bk',
    level: 0,
    type: 'mcq',
    lang: 'EN',
    prompt: '[EN] In a typical web app, what is the main role of the Backend?',
    options: [
      'Handle business rules, security/authentication, and database access on the server.',
      'Render CSS animations directly inside the user browser.',
      'Replace the user operating system.',
    ],
    correct: 0,
    why: 'O backend centraliza regras de negócio confiáveis, validações, segurança e acesso ao banco.',
  },
  // N0 — Git
  {
    id: 'gt0_1',
    track: 'gt',
    level: 0,
    type: 'input',
    lang: 'PT',
    prompt: 'Qual comando Git mostra quais arquivos foram modificados, adicionados ou ainda não rastreados na pasta atual?',
    placeholder: 'git ...',
    answers: ['git status'],
    why: 'git status é o painel de bordo antes de qualquer add ou commit.',
  },
  {
    id: 'gt0_2',
    track: 'gt',
    level: 0,
    type: 'mcq',
    lang: 'PT',
    prompt: 'Qual é a sequência básica correta para salvar uma alteração local no histórico do Git e enviar ao GitHub?',
    options: [
      'git add → git commit → git push',
      'git push → git commit → git add',
      'git delete → git status → git clone',
    ],
    correct: 0,
    why: 'Seleciona mudanças (add), cria ponto no histórico (commit) e publica no remoto (push).',
  },
  {
    id: 'gt0_3',
    track: 'gt',
    level: 0,
    type: 'mcq',
    lang: 'PT',
    prompt: 'Para que serve criar uma branch (ex.: feat/ajuste-filtro) antes de mexer no código da empresa?',
    options: [
      'Trabalhar na tarefa de forma isolada sem quebrar a branch principal (main) dos colegas.',
      'Aumentar a velocidade da CPU durante o build.',
      'Apagar commits antigos automaticamente.',
    ],
    correct: 0,
    why: 'Branches isolam o trabalho em andamento até passar por revisão e testes.',
  },
  // N0 — Linux
  {
    id: 'lx0_1',
    track: 'lx',
    level: 0,
    type: 'input',
    lang: 'PT',
    prompt: 'No terminal Bash (Fedora), qual comando curto mostra o caminho completo da pasta onde você está agora?',
    placeholder: '3 letras...',
    answers: ['pwd'],
    why: 'pwd = Print Working Directory.',
  },
  {
    id: 'lx0_2',
    track: 'lx',
    level: 0,
    type: 'mcq',
    lang: 'PT',
    prompt: 'No Linux (Fedora), o que representam os caminhos ~ e ./ ?',
    options: [
      '~ é a sua pasta pessoal (/home/usuario); ./ é a pasta atual.',
      '~ apaga arquivos; ./ reinicia o sistema.',
      'Ambos apontam sempre para a pasta raiz /.',
    ],
    correct: 0,
    why: '/ é a raiz, ~ é seu diretório pessoal e ./ é o diretório atual.',
  },
  {
    id: 'lx0_3',
    track: 'lx',
    level: 0,
    type: 'mcq',
    lang: 'PT',
    prompt: 'No Linux, qual a diferença entre listar arquivos com ls e com ls -la ?',
    options: [
      'ls -la também mostra arquivos ocultos (iniciados por ponto, como .env e .git) e detalhes como permissões e tamanho.',
      'ls -la ordena os arquivos por cor.',
      'ls -la apaga arquivos ocultos.',
    ],
    correct: 0,
    why: '-a inclui ocultos e -l exibe formato longo (permissões, dono, tamanho, data).',
  },
  // N0 — Eng. Software
  {
    id: 'es0_1',
    track: 'es',
    level: 0,
    type: 'mcq',
    lang: 'PT',
    prompt: 'Por que dividimos um código grande em funções/métodos menores com nomes claros?',
    options: [
      'Para facilitar leitura, manutenção, reaproveitamento e testes de cada parte isoladamente.',
      'Porque o compilador C# proíbe métodos com mais de 10 linhas.',
      'Para ocupar mais memória RAM.',
    ],
    correct: 0,
    why: 'Funções coesas reduzem bugs e tornam testes e manutenção muito mais simples.',
  },
  {
    id: 'es0_2',
    track: 'es',
    level: 0,
    type: 'mcq',
    lang: 'PT',
    prompt: 'Por que nunca devemos salvar senhas ou connection strings reais no repositório Git?',
    options: [
      'Porque o Git mantém histórico permanente e qualquer pessoa com acesso ao repo obtém acesso ao banco/serviços.',
      'Porque o Git não aceita arquivos com mais de 1 KB.',
      'Porque deixa o git status lento.',
    ],
    correct: 0,
    why: 'Segredos pertencem a variáveis de ambiente, .env ignorado ou dotnet user-secrets.',
  },
  {
    id: 'es0_3',
    track: 'es',
    level: 0,
    type: 'mcq',
    lang: 'PT',
    prompt: 'Qual a principal função de um teste automatizado simples (ex.: teste unitário)?',
    options: [
      'Verificar automaticamente se uma regra de código continua funcionando após novas alterações, evitando regressões.',
      'Substituir completamente o banco de dados em produção.',
      'Deixar a interface visual mais bonita.',
    ],
    correct: 0,
    why: 'Testes garantem confiança para refatorar sem quebrar regras existentes.',
  },
  // N0 — Arq. Comp.
  {
    id: 'ar0_1',
    track: 'ar',
    level: 0,
    type: 'mcq',
    lang: 'PT',
    prompt: 'Qual é a diferença fundamental entre memória RAM e armazenamento em SSD/HD?',
    options: [
      'RAM é muito mais rápida, mas volátil (perde os dados ao desligar); SSD/HD é mais lento, porém persistente.',
      'SSD é mais rápido que a RAM e perde os dados ao desligar.',
      'Ambos têm exatamente a mesma velocidade e função.',
    ],
    correct: 0,
    why: 'O SQL Server mantém páginas quentes na RAM (Buffer Pool) e grava alterações duráveis em disco.',
  },
  {
    id: 'ar0_2',
    track: 'ar',
    level: 0,
    type: 'mcq',
    lang: 'PT',
    prompt: 'Qual é o papel principal da CPU em um computador?',
    options: [
      'Executar instruções do programa (cálculos, comparações e controle de fluxo).',
      'Guardar arquivos de backup por anos.',
      'Substituir a placa de rede.',
    ],
    correct: 0,
    why: 'A CPU processa instruções carregadas da memória.',
  },
  {
    id: 'ar0_3',
    track: 'ar',
    level: 0,
    type: 'mcq',
    lang: 'PT',
    prompt: 'Um byte equivale a quantos bits (0 ou 1)?',
    options: ['4 bits', '8 bits', '100 bits'],
    correct: 1,
    why: '1 byte = 8 bits; 1 KiB = 1.024 bytes (base para páginas de 8 KB no SQL Server).',
  },
  // N1 — Intermediário / Internals
  {
    id: 'sql1_1',
    track: 'sql',
    level: 1,
    type: 'mcq',
    lang: 'PT',
    prompt: '[N1] No SQL Server, qual a diferença estrutural entre Clustered Index e Nonclustered Index?',
    options: [
      'Clustered organiza fisicamente as linhas da tabela (máx. 1); Nonclustered é uma estrutura separada com ponteiro para a linha.',
      'Clustered só aceita inteiros; Nonclustered só aceita strings.',
      'Ambos podem existir em quantidade ilimitada na mesma tabela.',
    ],
    correct: 0,
    why: 'As folhas do Clustered Index são as próprias páginas de dados da tabela; Nonclustered guarda chaves + ponteiro.',
  },
  {
    id: 'sql1_2',
    track: 'sql',
    level: 1,
    type: 'mcq',
    lang: 'EN',
    prompt: '[N1][EN] Why does WHERE YEAR(CreatedAt) = 2026 prevent an Index Seek on CreatedAt?',
    options: [
      'Because YEAR() is deprecated.',
      'Because applying a function to the indexed column makes the predicate non-SARGable, forcing a Scan.',
      'Because DATETIME columns cannot be indexed.',
    ],
    correct: 1,
    why: 'Aplicar função na coluna impede navegar na B+ Tree ordenada. Use intervalo >= e <.',
  },
  {
    id: 'sql1_3',
    track: 'sql',
    level: 1,
    type: 'input',
    lang: 'PT',
    prompt: '[N1] Qual comando T-SQL ativa a exibição de logical reads e physical reads na aba Messages/Output?',
    placeholder: 'SET ...',
    answers: ['SET STATISTICS IO ON', 'SET STATISTICS IO, TIME ON'],
    why: 'SET STATISTICS IO ON mostra páginas de 8 KB lidas da RAM (logical reads) e do disco (physical reads).',
  },
  {
    id: 'sql1_4',
    track: 'sql',
    level: 1,
    type: 'mcq',
    lang: 'PT',
    prompt: '[N1] O que causa um operador Key Lookup no Execution Plan do SQL Server?',
    options: [
      'A query filtrou por um Nonclustered Index, mas pediu colunas (ex.: SELECT *) que só existem no Clustered Index.',
      'A tabela não possui Primary Key.',
      'Ocorreu um deadlock durante o SELECT.',
    ],
    correct: 0,
    why: 'Para cada linha encontrada no índice não-clustered, o motor volta ao Clustered Index buscar colunas faltantes.',
  },
  {
    id: 'cs1_1',
    track: 'cs',
    level: 1,
    type: 'mcq',
    lang: 'PT',
    prompt: '[N1] Em C#, ao copiar uma struct (tipo de valor) para outra variável, o que acontece na memória?',
    options: [
      'Apenas a referência no heap é copiada.',
      'Os dados são copiados por valor; alterar a cópia não afeta o original.',
      'O compilador gera exceção.',
    ],
    correct: 1,
    why: 'Tipos de valor copiam o conteúdo; tipos de referência (class) copiam o endereço no heap.',
  },
  {
    id: 'cs1_2',
    track: 'cs',
    level: 1,
    type: 'mcq',
    lang: 'PT',
    prompt: '[N1] Por que usar decimal (e não double) para valores financeiros em C# com SQL Server?',
    options: [
      'decimal usa base 10 e evita erros de arredondamento binário, casando com DECIMAL(18,2).',
      'decimal ocupa menos bytes na memória.',
      'double não suporta números negativos.',
    ],
    correct: 0,
    why: 'double (ponto flutuante binário) não representa 0.1+0.2 exatamente; decimal usa base 10.',
  },
  {
    id: 'cs1_3',
    track: 'cs',
    level: 1,
    type: 'mcq',
    lang: 'EN',
    prompt: '[N1][EN] Why is concatenating a string with += inside a large loop bad for memory in C#?',
    options: [
      'Strings are immutable, so each += allocates a new string on the heap and increases GC pressure.',
      'The += operator locks the ThreadPool.',
      'Strings cannot exceed 256 characters.',
    ],
    correct: 0,
    why: 'Strings são imutáveis; use StringBuilder em loops grandes.',
  },
  {
    id: 'dn1_1',
    track: 'dn',
    level: 1,
    type: 'mcq',
    lang: 'PT',
    prompt: '[N1] No ASP.NET Core, qual lifetime de DI cria uma nova instância por requisição HTTP?',
    options: ['Singleton', 'Scoped', 'Transient'],
    correct: 1,
    why: 'Scoped vive durante 1 requisição HTTP (padrão do DbContext).',
  },
  {
    id: 'dn1_4',
    track: 'dn',
    level: 1,
    type: 'mcq',
    lang: 'PT',
    prompt: '[N1] Em um .csproj moderno, qual elemento XML declara um pacote NuGet?',
    options: [
      '<PackageReference Include="..." Version="..." />',
      '<NuGetImport Name="..." />',
      '<ProjectReference Include="..." />',
    ],
    correct: 0,
    why: '<PackageReference> declara pacotes NuGet; <ProjectReference> referencia outro projeto da solution.',
  },
  {
    id: 'bk1_1',
    track: 'bk',
    level: 1,
    type: 'mcq',
    lang: 'EN',
    prompt: '[N1][EN] Which HTTP methods are defined as idempotent by the HTTP specification?',
    options: [
      'GET, PUT, and DELETE (repeating the same request leaves the server in the same state).',
      'POST and PATCH only.',
      'All HTTP methods returning 200 OK.',
    ],
    correct: 0,
    why: 'GET, PUT e DELETE são idempotentes; POST normalmente cria novos recursos a cada chamada.',
  },
  {
    id: 'bk1_2',
    track: 'bk',
    level: 1,
    type: 'mcq',
    lang: 'PT',
    prompt: '[N1] Qual a diferença entre HTTP 401 Unauthorized e 403 Forbidden?',
    options: [
      '401 = não autenticado; 403 = autenticado, mas sem permissão.',
      '403 = não autenticado; 401 = página não encontrada.',
      'São sinônimos exatos.',
    ],
    correct: 0,
    why: '401 indica falha de autenticação; 403 indica falta de autorização.',
  },
  {
    id: 'gt1_5',
    track: 'gt',
    level: 1,
    type: 'input',
    lang: 'PT',
    prompt: '[N1] Qual comando Git mostra apenas as alterações já adicionadas à Staging Area?',
    placeholder: 'git ...',
    answers: ['git diff --staged', 'git diff --cached'],
    why: 'git diff --staged (ou --cached) compara a Staging Area com o último commit (HEAD).',
  },
  {
    id: 'lx1_2',
    track: 'lx',
    level: 1,
    type: 'mcq',
    lang: 'PT',
    prompt: '[N1] Em Linux (Fedora), o que o comando chmod 755 deploy.sh concede?',
    options: [
      'rwx para dono; r-x para grupo e outros (leitura e execução).',
      'rw- para dono; r-- para grupo e outros.',
      'rwx para todos os usuários do sistema.',
    ],
    correct: 0,
    why: 'Em octal: 7 = 4(r)+2(w)+1(x) e 5 = 4(r)+0(-)+1(x).',
  },
  {
    id: 'lx1_4',
    track: 'lx',
    level: 1,
    type: 'input',
    lang: 'PT',
    prompt: '[N1] No Bash (Fedora), qual operador no final do comando redireciona stdout E stderr para build.log?',
    placeholder: 'Ex.: > arquivo ...',
    answers: ['> build.log 2>&1', '&> build.log'],
    why: '> redireciona stdout (FD 1) e 2>&1 envia stderr (FD 2) para o mesmo destino.',
  },
  {
    id: 'es1_2',
    track: 'es',
    level: 1,
    type: 'mcq',
    lang: 'PT',
    prompt: '[N1] Segundo Robert C. Martin, o Princípio da Responsabilidade Única (SRP) significa que um módulo deve:',
    options: [
      'Ter apenas um único método público.',
      'Ter apenas um motivo (ator de negócio) para mudar.',
      'Nunca depender de interfaces.',
    ],
    correct: 1,
    why: 'SRP separa responsabilidades que mudam por demandas de atores de negócio diferentes.',
  },
  {
    id: 'ar1_1',
    track: 'ar',
    level: 1,
    type: 'mcq',
    lang: 'PT',
    prompt: '[N1] Qual é a sequência clássica do ciclo básico de instrução da CPU?',
    options: ['Decode → Fetch → Execute', 'Fetch → Decode → Execute', 'Execute → Cache → Commit'],
    correct: 1,
    why: 'A CPU busca a instrução (Fetch), decodifica (Decode) e executa (Execute).',
  },
  {
    id: 'ar1_5',
    track: 'ar',
    level: 1,
    type: 'mcq',
    lang: 'PT',
    prompt: '[N1] Qual é o principal gargalo da arquitetura de Von Neumann em comparação à arquitetura Harvard?',
    options: [
      'Não suporta desvios condicionais.',
      'Instruções e dados compartilham o mesmo barramento e memória, disputando largura de banda.',
      'Exige compilação interpretada.',
    ],
    correct: 1,
    why: 'No modelo Von Neumann, buscar instruções e dados compete pelo mesmo barramento.',
  },
  // N2 — SQL Server (próximo patamar após N1)
  {
    id: 'sql2_1',
    track: 'sql',
    level: 2,
    type: 'mcq',
    lang: 'PT',
    prompt: '[N2] Para eliminar um Key Lookup em um índice não-clustered de filtro frequente, qual recurso do SQL Server adiciona colunas apenas nas páginas folha do índice?',
    options: ['Cláusula INCLUDE (Covering Index)', 'Cláusula NOLOCK', 'TRIGGER AFTER SELECT'],
    correct: 0,
    why: 'INCLUDE guarda colunas extras nas folhas do Nonclustered Index sem inflar a árvore de busca, cobrindo a query sem voltar ao Clustered Index.',
  },
  {
    id: 'sql2_2',
    track: 'sql',
    level: 2,
    type: 'mcq',
    lang: 'EN',
    prompt: '[N2][EN] What happens in SQL Server when an application passes an NVARCHAR parameter to filter an indexed VARCHAR column?',
    options: [
      'SQL Server performs an implicit conversion (CONVERT_IMPLICIT) on the column, which can prevent an Index Seek.',
      'SQL Server automatically changes the column schema to NVARCHAR.',
      'Nothing happens; both types have identical collation and byte encoding.',
    ],
    correct: 0,
    why: 'NVARCHAR tem precedência de tipo maior que VARCHAR, forçando CONVERT_IMPLICIT na coluna e degradando o plano para Scan.',
  },
];

export const QUAD_META: {
  id: QuadId;
  title: string;
  subtitle: string;
  rule: string;
  accentClass: string;
  next: QuadId | null;
  nextLabel: string;
}[] = [
  {
    id: 'q2',
    title: 'Sei que não sei',
    subtitle: 'Consciente · Não sei · Zona de Foco Ativo',
    rule: 'Onde concentrar as 6 semanas de pré-temporada. Ao dominar um item na prática, avance para "Sei que sei".',
    accentClass: 'bg-amber-500',
    next: 'q3',
    nextLabel: 'Dominar →',
  },
  {
    id: 'q3',
    title: 'Sei que sei',
    subtitle: 'Consciente · Sei · Zona de Prática & Repetição',
    rule: 'Você já executa pensando no passo a passo. Pratique no expediente e no Quiz até automatizar.',
    accentClass: 'bg-blue-500',
    next: 'q4',
    nextLabel: 'Automatizar →',
  },
  {
    id: 'q1',
    title: 'Não sei que não sei',
    subtitle: 'Inconsciente · Não sei · Radar Futuro (Estacionado)',
    rule: 'Pontos cegos ou tópicos avançados. Só puxe para "Sei que não sei" quando a base estiver firme.',
    accentClass: 'bg-slate-400',
    next: 'q2',
    nextLabel: 'Trazer p/ foco ↑',
  },
  {
    id: 'q4',
    title: 'Não sei que sei',
    subtitle: 'Inconsciente · Sei · Automático / Natural',
    rule: 'Competências já internalizadas. Use como alavanca no trabalho e torne visíveis em 1:1 e code reviews.',
    accentClass: 'bg-emerald-500',
    next: null,
    nextLabel: '',
  },
];

export const AREA_LABELS: Record<AreaId, string> = {
  sql: 'SQL',
  dotnet: 'C#/.NET',
  uniube: 'Uniube',
  base: 'Base',
};

export const LANGUAGE_META: Record<LanguageCode, { label: string; colorClass: string; pillClass: string }> = {
  en: { label: 'Inglês (en-GB)', colorClass: 'bg-blue-500', pillClass: 'bg-blue-500/15 text-blue-600 dark:text-blue-300' },
  it: { label: 'Italiano (it-IT)', colorClass: 'bg-emerald-500', pillClass: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300' },
  fr: { label: 'Francês (fr)', colorClass: 'bg-indigo-500', pillClass: 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-300' },
  de: { label: 'Alemão (de-DE)', colorClass: 'bg-amber-500', pillClass: 'bg-amber-500/15 text-amber-600 dark:text-amber-300' },
  es: { label: 'Espanhol (es-ES)', colorClass: 'bg-rose-500', pillClass: 'bg-rose-500/15 text-rose-600 dark:text-rose-300' },
  zh: { label: 'Mandarim (zh-CN)', colorClass: 'bg-red-500', pillClass: 'bg-red-500/15 text-red-600 dark:text-red-300' },
  ru: { label: 'Russo (ru-RU)', colorClass: 'bg-cyan-500', pillClass: 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-300' },
  other: { label: 'Outro idioma', colorClass: 'bg-violet-500', pillClass: 'bg-violet-500/15 text-violet-600 dark:text-violet-300' },
};

export const PROVIDER_META: Record<TokenProvider, { label: string; colorClass: string }> = {
  gemini: { label: 'Gemini / Antigravity', colorClass: 'bg-cyan-400' },
  gpt: { label: 'OpenAI GPT', colorClass: 'bg-emerald-400' },
  claude: { label: 'Anthropic Claude', colorClass: 'bg-amber-400' },
  deepseek: { label: 'DeepSeek', colorClass: 'bg-blue-400' },
  qwen: { label: 'Qwen', colorClass: 'bg-violet-400' },
  other: { label: 'Outro', colorClass: 'bg-slate-400' },
};

export const UDEMY_BLOCKS = [
  {
    id: 'now',
    label: '1. Praticar Agora',
    sub: 'Aulas 17–133 + 11, 13, 14',
    colorClass: 'bg-blue-500',
    summary:
      'Você já assistiu ~100 vídeos de base/classes/listas/herança, mas pulou os exercícios. Missão 1 (101–121) concluída em 17/12!',
    items: [
      'Assistir só 11, 13, 14 (~31 min): estrutura do projeto e .csproj (fecha a lacuna de projetos .NET).',
      'Missão 1 (101–121) concluída no ObservatorioLab (Arrays, Astro.cs, List<Astro>, Find/FindAll + Lambda).',
    ],
  },
  {
    id: 'poo',
    label: '2. Fechar POO',
    sub: 'Aulas 135–147 (~2h)',
    colorClass: 'bg-emerald-500',
    summary: 'O trecho de maior retorno do curso inteiro para destravar ASP.NET Core e o trabalho.',
    items: [
      '136–139: Upcasting/Downcasting, is/as e Classe Abstrata (~37 min) → Missão 2 no ObservatorioLab.',
      '140–146: Interfaces, Composição, Agregação e Polimorfismo (~68 min) → Missões 3–4.',
    ],
  },
  {
    id: 'core',
    label: '3. Núcleo Backend',
    sub: '~5h selecionadas',
    colorClass: 'bg-amber-500',
    summary: 'Só o que você usa toda semana em APIs .NET + SQL Server (após fechar POO):',
    items: [
      '149–158: Generics + Dictionary<K,V> (~1h20) · 170–175: Exceções (~1h15).',
      '189–194: Extension Methods + LINQ I–III · 202, 205, 214–215: Path, using e JSON · 218–225: Async/CancellationToken + aula 279 (List vs IQueryable).',
    ],
  },
  {
    id: 'skip',
    label: '4. Pular / Estacionar',
    sub: '~25h economizadas',
    colorClass: 'bg-slate-400',
    summary: 'Cortar estes blocos agora evita sobrecarga antes da Uniube voltar em Fev/2027:',
    items: [
      'Pular: 7–10, 12, 15–16 (instalação VS), 108–110 (matrizes), 122–123, 159–167 (outras coleções), 197–213 (File/XML/Binário).',
      'Estacionar: 230–250 (IA/Ollama/RAG/MCP), 251–270 (LINQ enciclopédia 6h30) e 271–309 (C# 9–14 extras).',
    ],
  },
];

export const COMPETENCIES = [
  { id: 'cs', label: 'C# e .NET', short: 'C#/.NET', init: 1 },
  { id: 'sql', label: 'SQL Server', short: 'SQL Server', init: 1 },
  { id: 'debug', label: 'Depuração de código', short: 'Depuração', init: 1 },
  { id: 'auto', label: 'Autonomia profissional', short: 'Autonomia', init: 1 },
  { id: 'tests', label: 'Testes automatizados', short: 'Testes', init: 1 },
  { id: 'arch', label: 'Arquitetura de software', short: 'Arquitetura', init: 1 },
  { id: 'sec', label: 'Segurança de aplicações', short: 'Segurança', init: 1 },
  { id: 'comm', label: 'Comunicação técnica', short: 'Comunicação', init: 2 },
  { id: 'biz', label: 'Regras de negócio', short: 'Negócio', init: 2 },
  { id: 'eng', label: 'Inglês técnico', short: 'Inglês', init: 3 },
];

export const WORK_INCIDENTS = [
  {
    problem: 'Consulta lenta no SQL',
    topic: 'Índices, Execution Plans e SARGability',
    action: 'Ative SET STATISTICS IO, TIME ON e o Actual Execution Plan. Procure Scan, Key Lookup e funções em colunas no WHERE.',
    cap: 'Trava de 40 min: analise apenas 1 query (anonimizada) e registre antes/depois de logical reads.',
  },
  {
    problem: 'Erro intermitente',
    topic: 'Concorrência, async/await e DI Lifetimes',
    action: 'Verifique DbContext compartilhado entre threads, .Result/.Wait() bloqueando ThreadPool ou Scoped injetado em Singleton.',
    cap: 'Trava de 40 min: reproduza o padrão num mini console .NET com 2 Tasks concorrentes.',
  },
  {
    problem: 'Erro na persistência',
    topic: 'Transações, locks e integridade',
    action: 'Revise escopo da transação, ordem de atualização de tabelas e constraints/FKs.',
    cap: 'Trava de 40 min: mapeie o que acontece se a escrita falhar no meio.',
  },
  {
    problem: 'API lenta',
    topic: 'N+1 queries, paginação e profiling',
    action: 'Inspecione o SQL emitido pelo ORM, cheque AsNoTracking() em leituras e payloads sem paginação.',
    cap: 'Trava de 40 min: separe tempo de banco vs tempo de serialização em 1 endpoint.',
  },
  {
    problem: 'Difícil de testar',
    topic: 'Injeção de dependência e separação',
    action: 'Isole a regra de negócio pura de I/O (banco/HTTP/relógio) para testar com xUnit sem subir banco.',
    cap: 'Trava de 40 min: extraia 1 método puro e escreva 3 testes AAA.',
  },
];

export interface ResolvedWeekTask extends WeekTask {
  baseWeek: number;
  effectiveWeek: number;
  deferredCount: number;
}

export interface ResolvedWeekPlan {
  index: number;
  shortLabel: string;
  title: string;
  goal: string;
  isExtended: boolean;
  tasks: ResolvedWeekTask[];
}

export interface RolloverPreview {
  fromWeek: number;
  toWeek: number;
  completedInWeek: ResolvedWeekTask[];
  deferredFromWeek: ResolvedWeekTask[];
  closedRecurring: ResolvedWeekTask[];
  nextOverrides: Record<string, number>;
  nextWeekTasks: ResolvedWeekTask[];
  nextWeekTotalMins: number;
  totalWeeksAfter: number;
  budgetMins: number;
}

const MONTHS_PT = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'] as const;

export function getLocalDateKey(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function isRecurringQuizTask(task: WeekTask): boolean {
  return task.cat === 'micro' && /question[aá]rio di[aá]rio/i.test(task.title);
}

function formatExtendedWeekRange(weekIndex: number): string {
  // Week 6 (Sem 7) starts Monday 2027-02-01 (immediately after Sem 6: 18-31 Jan)
  const extraOffset = Math.max(0, weekIndex - WEEKS.length);
  const start = new Date(2027, 1, 1 + extraOffset * 7);
  const end = new Date(start.getFullYear(), start.getMonth(), start.getDate() + 6);
  const d1 = String(start.getDate()).padStart(2, '0');
  const d2 = String(end.getDate()).padStart(2, '0');
  const m1 = MONTHS_PT[start.getMonth()];
  const m2 = MONTHS_PT[end.getMonth()];
  return m1 === m2 ? `${d1}–${d2} ${m1}` : `${d1} ${m1}–${d2} ${m2}`;
}

export function buildDynamicWeeks(overrides: Record<string, number> = {}): ResolvedWeekPlan[] {
  const flatTasks: ResolvedWeekTask[] = [];
  let maxWeek = WEEKS.length - 1;

  WEEKS.forEach((w, baseWeek) => {
    w.tasks.forEach((t) => {
      const rawOverride = overrides[t.id];
      const effectiveWeek =
        typeof rawOverride === 'number' && Number.isFinite(rawOverride)
          ? Math.min(Math.max(Math.trunc(rawOverride), 0), 52)
          : baseWeek;
      if (effectiveWeek > maxWeek) maxWeek = effectiveWeek;
      flatTasks.push({
        ...t,
        baseWeek,
        effectiveWeek,
        deferredCount: Math.max(0, effectiveWeek - baseWeek),
      });
    });
  });

  const result: ResolvedWeekPlan[] = [];
  for (let i = 0; i <= maxWeek; i++) {
    const tasks = flatTasks.filter((t) => t.effectiveWeek === i);
    if (i < WEEKS.length) {
      const base = WEEKS[i];
      result.push({
        index: i,
        shortLabel: base.shortLabel,
        title: base.title,
        goal: base.goal,
        isExtended: false,
        tasks,
      });
    } else {
      const range = formatExtendedWeekRange(i);
      result.push({
        index: i,
        shortLabel: `Sem ${i + 1} (${range})`,
        title: `Semana ${i + 1} (${range}) · Continuação da Fila (Sem Débito)`,
        goal: 'Atividades adiadas nos fechamentos de domingo, rebalanceadas dentro do teto semanal sem acúmulo.',
        isExtended: true,
        tasks,
      });
    }
  }
  return result;
}

export function computeSundayRollover(
  currentWeekIdx: number,
  completedTasks: Record<string, boolean>,
  currentOverrides: Record<string, number>,
  regime: RegimeMode
): RolloverPreview {
  const weeks = buildDynamicWeeks(currentOverrides);
  const safeFrom = Math.min(Math.max(currentWeekIdx, 0), weeks.length - 1);
  const toWeek = Math.min(safeFrom + 1, 52);
  const currentWeek = weeks[safeFrom];

  const completedInWeek = currentWeek.tasks.filter((t) => !!completedTasks[t.id]);
  const unfinishedInWeek = currentWeek.tasks.filter((t) => !completedTasks[t.id]);
  const closedRecurring = unfinishedInWeek.filter((t) => isRecurringQuizTask(t));
  const deferredFromWeek = unfinishedInWeek.filter((t) => !isRecurringQuizTask(t));

  const budgetMins = regime === 'dificil' ? 120 : 210;

  // Start clean from preserved assignments (completed tasks + tasks before currentWeek + recurring quiz tasks)
  const nextOverrides: Record<string, number> = {};
  const techQueue: ResolvedWeekTask[] = [];
  const paperQueue: ResolvedWeekTask[] = [];

  for (const w of weeks) {
    for (const t of w.tasks) {
      const isDone = !!completedTasks[t.id];
      if (isDone || t.effectiveWeek < safeFrom || isRecurringQuizTask(t)) {
        if (t.effectiveWeek !== t.baseWeek) {
          nextOverrides[t.id] = t.effectiveWeek;
        }
      } else if (t.cat === 'paper') {
        paperQueue.push(t);
      } else {
        techQueue.push(t);
      }
    }
  }

  const deferredTech = deferredFromWeek.filter((t) => t.cat !== 'paper');
  const deferredPaper = deferredFromWeek.filter((t) => t.cat === 'paper');

  // 1. Re-pack PC/tech sequential tasks starting at toWeek within weekly minute budget
  if (deferredTech.length === 0) {
    for (const t of techQueue) {
      if (t.effectiveWeek !== t.baseWeek) {
        nextOverrides[t.id] = t.effectiveWeek;
      }
    }
  } else {
    let targetWeek = toWeek;
    let bucketMins = 0;
    let bucketCount = 0;

    for (const t of techQueue) {
      const exceedsBudget = bucketCount > 0 && bucketMins + t.mins > budgetMins;
      if (exceedsBudget && targetWeek < 52) {
        targetWeek += 1;
        bucketMins = 0;
        bucketCount = 0;
      }
      if (targetWeek !== t.baseWeek) {
        nextOverrides[t.id] = targetWeek;
      }
      bucketMins += t.mins;
      bucketCount += 1;
    }
  }

  // 2. Re-pack offline Paper & Pen tasks in a dedicated 1-per-week lane starting at toWeek
  // Guarantees every week gets at most 1 paper block and deferred paper tasks always land on the immediate next week
  const hasPaperGap = paperQueue.length > 0 && paperQueue[0].effectiveWeek !== toWeek;
  if (deferredPaper.length > 0 || hasPaperGap) {
    paperQueue.forEach((t, idx) => {
      const targetWeek = Math.min(toWeek + idx, 52);
      if (targetWeek !== t.baseWeek) {
        nextOverrides[t.id] = targetWeek;
      }
    });
  } else {
    for (const t of paperQueue) {
      if (t.effectiveWeek !== t.baseWeek) {
        nextOverrides[t.id] = t.effectiveWeek;
      }
    }
  }

  const nextWeeks = buildDynamicWeeks(nextOverrides);
  const clampedTo = Math.min(toWeek, nextWeeks.length - 1);
  const nextWeekTasks = nextWeeks[clampedTo]?.tasks ?? [];
  const nextWeekTotalMins = nextWeekTasks
    .filter((t) => !completedTasks[t.id] && !isRecurringQuizTask(t))
    .reduce((acc, t) => acc + t.mins, 0);

  return {
    fromWeek: safeFrom,
    toWeek: clampedTo,
    completedInWeek,
    deferredFromWeek,
    closedRecurring,
    nextOverrides,
    nextWeekTasks,
    nextWeekTotalMins,
    totalWeeksAfter: nextWeeks.length,
    budgetMins,
  };
}

export function getCurrentQuizWeekKey(now: Date = new Date()): string {
  const local = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const day = local.getDay(); // 0=Sun..6=Sat
  const diffToMon = day === 0 ? -6 : 1 - day;
  local.setDate(local.getDate() + diffToMon);
  const y = local.getFullYear();
  const m = String(local.getMonth() + 1).padStart(2, '0');
  const d = String(local.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatTimerSeconds(totalSec: number): string {
  const safe = Math.max(0, Math.floor(totalSec));
  const h = Math.floor(safe / 3600);
  const m = Math.floor((safe % 3600) / 60);
  const s = safe % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function createInitialProfile(ownerId: string): StudyProfileDoc {
  const scores: Record<string, number> = {};
  for (const c of COMPETENCIES) {
    scores[c.id] = c.init;
  }
  return {
    ownerId,
    regime: 'normal',
    activeWeek: 0,
    completedTasks: {
      w1d2: true,
      w1d3: true,
    },
    taskWeekOverrides: {},
    lastSundayRollover: '',
    taskTimers: {},
    activeTimerId: '',
    activeTimerStartedAt: '',
    quizSize: 6,
    quizLevels: {
      sql: 1,
      cs: 1,
      dn: 0,
      bk: 0,
      gt: 0,
      lx: 0,
      es: 0,
      ar: 0,
    },
    quizReviews: ['sql1_1', 'sql1_2', 'sql1_3', 'sql1_4', 'cs1_1', 'cs1_2'],
    quizMastered: {
      sql0_1: true,
      sql0_2: true,
      sql0_3: true,
      sql0_4: true,
      sql0_5: true,
      cs0_1: true,
      cs0_2: true,
      cs0_3: true,
      cs0_4: true,
      cs0_5: true,
    },
    quizSessionsCount: 4,
    quizWeekKey: getCurrentQuizWeekKey(),
    quizWeekDone: 4,
    selfAssessmentQuarter: '2026-Q4',
    selfAssessmentScores: scores,
    selfAssessmentNotes:
      '1) Lab SQL Server 2022 + AdventureWorks2022 no Docker/DBeaver (686 → 34 logical reads).\n2) ObservatorioLab Missão 1 compilada em .NET 10 (Arrays, Astro.cs, List<Astro>, Find/FindAll + Lambda).\n3) SQL Server e C# subiram para N1 no Questionário Diário.',
    updatedAt: new Date().toISOString(),
  };
}

export function createInitialQuadrants(ownerId: string): Omit<QuadrantItemDoc, 'id'>[] {
  const now = new Date().toISOString();
  const base: { title: string; area: AreaId; quad: QuadId }[] = [
    { title: 'SQL: SELECT, WHERE, IS NULL, ORDER BY (Prática 1)', area: 'sql', quad: 'q2' },
    { title: 'SQL: INNER JOIN vs LEFT JOIN (PK/FK)', area: 'sql', quad: 'q2' },
    { title: 'SQL: GROUP BY vs HAVING e DML com BEGIN TRAN', area: 'sql', quad: 'q2' },
    { title: 'C# (ObservatorioLab · Udemy 126–147): Herança, Abstrata, Interfaces, Composição e Polimorfismo', area: 'dotnet', quad: 'q2' },
    { title: 'ASP.NET Core: Estrutura .csproj (Udemy 11,13,14) + Controller → Service → Repo + DI', area: 'dotnet', quad: 'q2' },
    { title: 'Testes unitários com xUnit (AAA) + Dictionary + Exceções + LINQ', area: 'dotnet', quad: 'q2' },
    { title: 'Uniube Fev/2027: Banco de Dados II & Eletrônica Analógica I', area: 'uniube', quad: 'q2' },
    { title: 'Uniube DPs: Banco de Dados (3.6) e Algoritmos/ED (5.8)', area: 'uniube', quad: 'q2' },
    { title: 'C# (ObservatorioLab · Udemy 101–121): Arrays, List<T>, Find e Lambdas', area: 'dotnet', quad: 'q3' },
    { title: 'Lab SQL local: Docker SQL Server 2022 + AdventureWorks2022 + DBeaver', area: 'sql', quad: 'q3' },
    { title: 'SQL: Páginas de 8 KB, logical reads e SARGability básica (PDF salvo)', area: 'sql', quad: 'q3' },
    { title: 'C# Teoria base assistida (Udemy 17–99): tipos, fluxo, classes/métodos', area: 'dotnet', quad: 'q3' },
    { title: 'Git & Linux básicos (git status/add/commit/push, pwd, ls -la)', area: 'base', quad: 'q3' },
    { title: 'Uniube aprovadas: Cálculo, Álgebra Linear, Estatística e Arq. Comp.', area: 'uniube', quad: 'q3' },
    { title: 'Inglês técnico: leitura de docs + Anki diário (descontração)', area: 'base', quad: 'q3' },
    { title: 'SQL: Locks, Deadlocks e Níveis de Isolamento', area: 'sql', quad: 'q1' },
    { title: 'SQL: Parameter Sniffing, Estatísticas e CONVERT_IMPLICIT no ORM', area: 'sql', quad: 'q1' },
    { title: '.NET: ThreadPool starvation, async/await avançado e CancellationToken', area: 'dotnet', quad: 'q1' },
    { title: '.NET: Profiling de memória, Garbage Collector (Gen0/1/2) e Span<T>', area: 'dotnet', quad: 'q1' },
    { title: 'Arquitetura: Mensageria, Sistemas Distribuídos e Observabilidade', area: 'dotnet', quad: 'q1' },
    { title: 'Raciocínio sistêmico (conectar camadas e dependências)', area: 'base', quad: 'q4' },
    { title: 'Investigação de causa raiz e tradução para público não-técnico', area: 'base', quad: 'q4' },
    { title: 'Uso cotidiano de Fedora Linux + terminal', area: 'base', quad: 'q4' },
    { title: 'Rigor analítico (recusar código caixa-preta e validar números)', area: 'base', quad: 'q4' },
  ];
  return base.map((item) => ({
    ...item,
    ownerId,
    createdAt: now,
    updatedAt: now,
  }));
}

export function createInitialLanguageSchedules(ownerId: string): Omit<LanguageScheduleDoc, 'id'>[] {
  const now = new Date().toISOString();
  const rows: Omit<LanguageScheduleDoc, 'id' | 'ownerId' | 'updatedAt'>[] = [
    // 1. English — The English Odyssey (3 aulas entregues + Day 004)
    {
      language: 'en',
      languageLabel: 'The English Odyssey (en-GB)',
      title: 'Day 001 — Introducing Yourself (London)',
      stage: 'Island 01 · Day 001',
      status: 'in_progress',
      ankiCards: 'EN-001 a EN-008',
      notes: 'PDF + CSV no Drive; exercícios pendentes de confirmação no chat dedicado.',
    },
    {
      language: 'en',
      languageLabel: 'The English Odyssey (en-GB)',
      title: 'Day 002 — Origins, Nationalities and Cultural Identity (Greenwich)',
      stage: 'Island 01 · Day 002',
      status: 'planned',
      ankiCards: 'EN-009 a EN-016',
      notes: 'PDF + mapa 4 escalas London/Greenwich prontos no Drive.',
    },
    {
      language: 'en',
      languageLabel: 'The English Odyssey (en-GB)',
      title: 'Day 003 — Professions, Academic Life and Personal Interests (Royal Observatory)',
      stage: 'Island 01 · Day 003',
      status: 'planned',
      ankiCards: 'EN-017 a EN-024',
      notes: 'PDF + mapa Royal Observatory Greenwich prontos no Drive.',
    },
    {
      language: 'en',
      languageLabel: 'The English Odyssey (en-GB)',
      title: 'Day 004 — Personal Goals, Challenges and Future Plans',
      stage: 'Island 01 · Day 004',
      status: 'planned',
      ankiCards: 'EN-025 a EN-032',
      notes: 'Próxima aula planejada no English Odyssey.',
    },
    // 2. Italiano — L'Odissea italiana (2 aulas entregues)
    {
      language: 'it',
      languageLabel: "L'Odissea italiana (it-IT)",
      title: "Giorno 001 — Presentarsi (Roma · Sant'Eustachio)",
      stage: 'Isola 01 · Giorno 001',
      status: 'in_progress',
      ankiCards: 'IT-001 a IT-008',
      notes: 'PDF + mapa Roma Sant’Eustachio prontos; 4 blocos de exercícios pendentes.',
    },
    {
      language: 'it',
      languageLabel: "L'Odissea italiana (it-IT)",
      title: 'Giorno 002 — Le mie origini (Roma · Trastevere)',
      stage: 'Isola 01 · Giorno 002',
      status: 'planned',
      ankiCards: 'IT-009 a IT-016',
      notes: 'PDF + mapa Roma Trastevere + CSV Anki no Drive.',
    },
    // 3. Français — L'Archipel francophone (5 aulas no Drive)
    {
      language: 'fr',
      languageLabel: "L'Archipel francophone (fr)",
      title: 'Jour 001 — Se présenter (Paris)',
      stage: 'Île 01 · Jour 001',
      status: 'in_progress',
      ankiCards: 'FR-001 a FR-008',
      notes: 'Anki reportado 8/8; material PDF + CSV no Drive.',
    },
    {
      language: 'fr',
      languageLabel: "L'Archipel francophone (fr)",
      title: 'Jour 002 — Mes origines (Paris)',
      stage: 'Île 01 · Jour 002',
      status: 'done',
      ankiCards: 'FR-009 a FR-016',
      notes: 'Recuperação concluída em 08/12 (80% compreensão estrutural; 12/20 estrito).',
    },
    {
      language: 'fr',
      languageLabel: "L'Archipel francophone (fr)",
      title: 'Jour 003 — Paris · Saint-Germain',
      stage: 'Île 01 · Jour 003',
      status: 'planned',
      ankiCards: 'FR-017 a FR-024',
      notes: 'PDF + mapa Saint-Germain + CSV Anki no Drive.',
    },
    {
      language: 'fr',
      languageLabel: "L'Archipel francophone (fr)",
      title: 'Jour 004 — Paris · Observatoire',
      stage: 'Île 01 · Jour 004',
      status: 'planned',
      ankiCards: 'FR-025 a FR-032',
      notes: 'PDF + mapa Observatoire + CSV Anki no Drive.',
    },
    {
      language: 'fr',
      languageLabel: "L'Archipel francophone (fr)",
      title: 'Jour 005 — Mes objectifs (Paris · Panthéon)',
      stage: 'Île 01 · Jour 005',
      status: 'planned',
      ankiCards: 'FR-033 a FR-040',
      notes: 'PDF + mapa Panthéon + CSV Anki no Drive.',
    },
    // 4. Deutsch — Die deutsche Sprachodyssee (2 aulas entregues)
    {
      language: 'de',
      languageLabel: 'Die deutsche Sprachodyssee (de-DE)',
      title: 'Tag 001 — Sich vorstellen',
      stage: 'Insel 01 · Tag 001',
      status: 'in_progress',
      ankiCards: 'DE-001 a DE-008',
      notes: 'PDF + CSV no Drive; exercícios 01–03 pendentes de confirmação.',
    },
    {
      language: 'de',
      languageLabel: 'Die deutsche Sprachodyssee (de-DE)',
      title: 'Tag 002 — Meine Herkunft (Berlin · Mitte)',
      stage: 'Insel 01 · Tag 002',
      status: 'planned',
      ankiCards: 'DE-009 a DE-016',
      notes: 'PDF + mapa Berlin Mitte (Am Kupfergraben) + CSV no Drive.',
    },
    // 5. Español — La Odisea hispanohablante (2 aulas entregues + Día 003)
    {
      language: 'es',
      languageLabel: 'La Odisea hispanohablante (es-ES)',
      title: 'Día 001 — Presentarse (Madrid)',
      stage: 'Isla 01 · Día 001',
      status: 'in_progress',
      ankiCards: 'ES-001 a ES-008',
      notes: 'PDF + CSV no Drive; exercícios 01–05 pendentes de confirmação.',
    },
    {
      language: 'es',
      languageLabel: 'La Odisea hispanohablante (es-ES)',
      title: 'Día 002 — Mis orígenes (Madrid · Barrio de las Letras)',
      stage: 'Isla 01 · Día 002',
      status: 'planned',
      ankiCards: 'ES-009 a ES-016',
      notes: 'PDF + mapa Madrid Centro + CSV Anki no Drive.',
    },
    {
      language: 'es',
      languageLabel: 'La Odisea hispanohablante (es-ES)',
      title: 'Día 003 — Los idiomas que hablo',
      stage: 'Isla 01 · Día 003',
      status: 'planned',
      ankiCards: 'ES-017 a ES-024',
      notes: 'Próxima aula planejada no La Odisea hispanohablante.',
    },
    // 6. Mandarim — 汉语之旅 (2 aulas entregues + Aula 003)
    {
      language: 'zh',
      languageLabel: '汉语之旅 · Mandarim (zh-CN)',
      title: 'Aula 001 — Apresentação (Pequim)',
      stage: 'Ilha 01 · Dia 001',
      status: 'in_progress',
      ankiCards: 'ZH-001 a ZH-008',
      notes: 'PDF + 4 CSVs Anki (frases, hanzi, pinyin) no Drive; avaliação pendente.',
    },
    {
      language: 'zh',
      languageLabel: '汉语之旅 · Mandarim (zh-CN)',
      title: 'Aula 002 — Origens (Pequim · Nanluoguxiang)',
      stage: 'Ilha 01 · Dia 002',
      status: 'planned',
      ankiCards: 'ZH-009 a ZH-016',
      notes: 'PDF + mapa Pequim Nanluoguxiang + CSVs no Drive (16 hanzi prioritários).',
    },
    {
      language: 'zh',
      languageLabel: '汉语之旅 · Mandarim (zh-CN)',
      title: 'Aula 003 — 你的工作是什么？ (Profissões e perguntas)',
      stage: 'Ilha 01 · Dia 003',
      status: 'planned',
      ankiCards: 'ZH-017 a ZH-024',
      notes: 'Próxima aula prevista após revisão das Aulas 001–002.',
    },
    // 7. Russo — Русская одиссея (2 aulas entregues + Aula 003)
    {
      language: 'ru',
      languageLabel: 'Русская одиссея · Russo (ru-RU)',
      title: 'Aula 001 — Знакомство (Apresentação · Moscou)',
      stage: 'Ilha 01 · Dia 001',
      status: 'in_progress',
      ankiCards: 'RU-001 a RU-008',
      notes: 'PDF no Drive; exercícios pendentes de envio.',
    },
    {
      language: 'ru',
      languageLabel: 'Русская одиссея · Russo (ru-RU)',
      title: 'Aula 002 — Откуда вы? (Origens · Moscou Arbat)',
      stage: 'Ilha 01 · Dia 002',
      status: 'planned',
      ankiCards: 'RU-009 a RU-016',
      notes: 'PDF + mapa Moscou Arbat + CSVs alfabeto/frases (14 letras cirílicas).',
    },
    {
      language: 'ru',
      languageLabel: 'Русская одиссея · Russo (ru-RU)',
      title: 'Aula 003 — Кто это? Профессии и работа',
      stage: 'Ilha 01 · Dia 003',
      status: 'planned',
      ankiCards: 'RU-017 a RU-024',
      notes: 'Próxima aula planejada na Odisseia Russa.',
    },
  ];

  return rows.map((r) => ({ ...r, ownerId, updatedAt: now }));
}

export function createInitialTokenLogs(ownerId: string): Omit<TokenLogDoc, 'id'>[] {
  const now = new Date().toISOString();
  return [
    {
      ownerId,
      date: now.slice(0, 10),
      provider: 'gemini',
      topic: 'Setup NABUCODONOSOR Hub + Revisão SQL/C# N1',
      inputTokens: 120000,
      outputTokens: 28000,
      notes: 'Registro inicial de referência — edite ou adicione novas sessões conforme seu uso.',
      createdAt: now,
    },
  ];
}

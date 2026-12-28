export type RegimeMode = 'normal' | 'dificil';
export type TaskCategory = 'sql' | 'dev' | 'micro' | 'paper';
export type QuadId = 'q1' | 'q2' | 'q3' | 'q4';
export type AreaId = 'sql' | 'dotnet' | 'math' | 'physics' | 'uniube' | 'base';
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
    label: '3. Revisão & Gestão (Matriz 4Q + Planejamento Uniube)',
    badge: 'Gestão',
    colorClass: 'bg-emerald-500',
  },
  paper: {
    label: '4. Papel & Caneta · Lógica, Algoritmos, Matemática & Física (1×/sem · Zero LLM)',
    badge: 'Papel (1×/sem)',
    colorClass: 'bg-fuchsia-500',
  },
};

export const WEEKS: WeekPlan[] = [
  {
    shortLabel: 'Sem 1 (16–20 Dez)',
    title: 'Semana 1 (16–20 Dez) · ObservatorioLab Missão 1 (101–121) + SQL Filtros Básicos',
    goal: 'Meta: fechar Missão 1 (Arrays, List<Astro>, Lambdas) + aulas 11, 13, 14 (.csproj) + SELECT/WHERE/IS NULL no DBeaver + 1 bloco no papel (Epp Cap. 1).',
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
        dod: 'Faculdade assume bloco de PC; trabalho + Cartões de Estudo mantêm .NET vivo.',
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
    rule: 'Onde concentrar as semanas de estudo em Computação, Matemática e Física. Ao dominar um item na prática, avance para "Sei que sei".',
    accentClass: 'bg-amber-500',
    next: 'q3',
    nextLabel: 'Dominar →',
  },
  {
    id: 'q3',
    title: 'Sei que sei',
    subtitle: 'Consciente · Sei · Zona de Prática & Repetição',
    rule: 'Você já executa pensando no passo a passo. Pratique no expediente e nos Cartões de Estudo até automatizar.',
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
  math: 'Matemática',
  physics: 'Física',
  uniube: 'Uniube',
  base: 'Computação',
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
  { id: 'math_phys', label: 'Matemática & Física (Eng.)', short: 'Mat/Fís', init: 2 },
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
    action: 'Procure .Result/.Wait() bloqueando threads, DbContext compartilhado em Singleton ou falta de await.',
    cap: 'Trava de 30 min: anote o stack trace anonimizado e teste a hipótese em um console mínimo.',
  },
  {
    problem: 'Erro de persistência',
    topic: 'Transações, Chaves e Isolamento',
    action: 'Cheque PK/FK, constraints, ordem de operações em transação e se há rollback seguro.',
    cap: 'Trava de 30 min: reproduza a regra com BEGIN TRAN / ROLLBACK no banco de dev.',
  },
  {
    problem: 'Código difícil de testar',
    topic: 'Interfaces, Injeção de Dependência e SRP',
    action: 'Extraia a dependência externa (banco, HTTP, relógio) para uma interface injetada no construtor.',
    cap: 'Trava de 30 min: crie apenas 1 teste unitário AAA cobrindo a regra isolada.',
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

function formatExtendedWeekRange(weekIndex: number): string {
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
  const deferredFromWeek = currentWeek.tasks.filter((t) => !completedTasks[t.id]);

  const budgetMins = regime === 'dificil' ? 120 : 210;

  // Preserve completed tasks and tasks before currentWeek; split remaining into PC lane + dedicated Paper 1x/week lane
  const nextOverrides: Record<string, number> = {};
  const techQueue: ResolvedWeekTask[] = [];
  const paperQueue: ResolvedWeekTask[] = [];

  for (const w of weeks) {
    for (const t of w.tasks) {
      const isDone = !!completedTasks[t.id];
      if (isDone || t.effectiveWeek < safeFrom) {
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
    .filter((t) => !completedTasks[t.id])
    .reduce((acc, t) => acc + t.mins, 0);

  return {
    fromWeek: safeFrom,
    toWeek: clampedTo,
    completedInWeek,
    deferredFromWeek,
    nextOverrides,
    nextWeekTasks,
    nextWeekTotalMins,
    totalWeeksAfter: nextWeeks.length,
    budgetMins,
  };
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
    regime: 'dificil',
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
    selfAssessmentQuarter: '2026-Q4',
    selfAssessmentScores: scores,
    selfAssessmentNotes:
      '1) Lab SQL Server 2022 + AdventureWorks2022 no Docker/DBeaver (686 → 34 logical reads).\n2) ObservatorioLab Missão 1 compilada em .NET 10 (Arrays, Astro.cs, List<Astro>, Find/FindAll + Lambda).',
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
    { title: 'Matemática Discreta (DP 1.6): Conjuntos, Lógica Proposicional e Provas (Susanna Epp)', area: 'math', quad: 'q2' },
    { title: 'Física (DP 3.2) & Sinais/Sistemas — Base para Eletrônica Analógica I', area: 'physics', quad: 'q2' },
    { title: 'Uniube Fev/2027: Banco de Dados II & Eletrônica Analógica I', area: 'uniube', quad: 'q2' },
    { title: 'Uniube DPs: Banco de Dados (3.6) e Algoritmos/ED (5.8)', area: 'uniube', quad: 'q2' },
    { title: 'C# (ObservatorioLab · Udemy 101–121): Arrays, List<T>, Find e Lambdas', area: 'dotnet', quad: 'q3' },
    { title: 'Lab SQL local: Docker SQL Server 2022 + AdventureWorks2022 + DBeaver', area: 'sql', quad: 'q3' },
    { title: 'SQL: Páginas de 8 KB, logical reads e SARGability básica (PDF salvo)', area: 'sql', quad: 'q3' },
    { title: 'C# Teoria base assistida (Udemy 17–99): tipos, fluxo, classes/métodos', area: 'dotnet', quad: 'q3' },
    { title: 'Git & Linux básicos (git status/add/commit/push, pwd, ls -la)', area: 'base', quad: 'q3' },
    { title: 'Uniube aprovadas: Cálculo, Álgebra Linear, Estatística e Arq. Comp.', area: 'uniube', quad: 'q3' },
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

export function createInitialTokenLogs(ownerId: string): Omit<TokenLogDoc, 'id'>[] {
  const now = new Date().toISOString();
  return [
    {
      ownerId,
      date: now.slice(0, 10),
      provider: 'gemini',
      topic: 'Setup NABUCODONOSOR Hub — Ciência & Engenharia da Computação',
      inputTokens: 120000,
      outputTokens: 28000,
      notes: 'Registro inicial de referência — edite ou adicione novas sessões conforme seu uso.',
      createdAt: now,
    },
  ];
}

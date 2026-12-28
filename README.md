# NABUCODONOSOR // Hub de Estudos

Console web pessoal com estética **Cyberpunk / Matrix (1999)** focado exclusivamente em **Ciência da Computação, Engenharia da Computação, Física e Matemática** (C#/.NET, SQL Server, Uniube, algoritmos, lógica e sistemas lineares), com sincronização em tempo real e acesso privado travado a um único operador autenticado.

## Funcionalidades
- **World Clock Ticker:** barra deslizante contínua no topo com relógios ao vivo em LA, NY, Londres, Paris, Amsterdam, Moscow, Teerã, Delhi, Pequim e Tóquio.
- **01 // Plano Semanal:** fila sequencial deslizante com **Fechamento de Domingo (sem débito)** — atividades não concluídas são adiadas automaticamente para a semana seguinte com rebalanceamento de carga (criando semanas extras quando necessário), modos *Normal* e *Difícil*, cronômetro **Play/Pause** por atividade e 1 sessão semanal **Papel & Caneta (Zero LLM)** em faixa dedicada (1×/sem) por *Discrete Mathematics (Epp)*, *Grokking Algorithms*, *Grokking Data Structures* e *Sinais e Sistemas Lineares*.
- **02 // Cartões de Estudo (SRS):** flashcards de pergunta e resposta em Computação, Engenharia, Matemática e Física com repetição espaçada (**SM-2**), atalhos de teclado (`Espaço` e `1–4`), exportação **CSV** e botão **`+CARD`** em toda atividade concluída.
- **03 // Matriz 4Q:** quadro editável dos 4 Quadrantes do Conhecimento (*SQL*, *C#/.NET*, *Matemática*, *Física*, *Uniube*, *Computação*) com **sincronização automática via `EXPORT_MD`**.
- **04 // Udemy & Carreira:** mapa cirúrgico do curso C# Essencial, telemetria de autoavaliação trimestral e protocolo de micro-estudo no expediente.
- **05 // Telemetria & Quota:** estimativa em tempo real de armazenamento nas 4 coleções ativas (`studyProfiles`, `quadrantItems`, `studyCards`, `tokenLogs`), tempo contabilizado pelos timers e somatória semanal/geral de consumo de tokens LLM.

## Stack
- **Frontend:** React 19, TypeScript, Vite 6, Tailwind CSS v4, Lucide Icons
- **Persistência & Auth:** Firebase Web SDK (Google Sign-In + Firestore Enterprise com isolamento por proprietário verificado)
- **Servidor:** Node.js 22 + Express (`server.js`), pronto para Google Cloud Run (`PORT` / `0.0.0.0`)

## Configuração Local (Fedora / Linux e Windows)

1. **Instale as dependências** (`bun` ou `npm`):
   ```bash
   bun install
   # ou: npm install
   ```

2. **Configure as variáveis locais** (arquivos ignorados pelo Git):
   - **Fedora / Bash:**
     ```bash
     cp .env.example .env.local
     cp firebase-applet-config.example.json firebase-applet-config.json
     cp firestore.rules.example firestore.rules
     ```
   - **Windows / PowerShell:**
     ```powershell
     Copy-Item .env.example .env.local
     Copy-Item firebase-applet-config.example.json firebase-applet-config.json
     Copy-Item firestore.rules.example firestore.rules
     ```

3. **Preencha seus dados reais nos arquivos locais:**
   - Em `.env.local`, defina `VITE_ALLOWED_EMAIL` com o e-mail verificado da sua conta Google.
   - Em `firebase-applet-config.json`, cole a configuração do seu Firebase Web App e o `firestoreDatabaseId`.
   - Em `firestore.rules`, substitua `owner@example.com` pelo mesmo e-mail verificado antes de publicar as regras no Firestore.

4. **Execute localmente:**
   ```bash
   bun run dev      # desenvolvimento (Vite)
   bun run build    # valida TypeScript + gera dist/
   npm start        # sobe server.js na porta PORT (padrão 8080)
   ```

## Segurança
- Nenhum e-mail pessoal, chave de projeto ou regra com dados privados é versionado neste repositório.
- O acesso aos dados é bloqueado em duas camadas: checagem fail-closed no frontend (`VITE_ALLOWED_EMAIL`) e regras estritas de proprietário verificado no servidor (`firestore.rules.example`).

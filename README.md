# Quadro de Tarefas Educativo

Aplicação web estilo Google Agenda para gerenciar as tarefas diárias do seu filho, com sistema de créditos, metas semanais, consolidação de desempenho e exportação do quadro semanal.

## Funcionalidades

- **Visualizações**: Dia, Semana e Mês.
- **Gerenciamento de tarefas**: adicionar, editar, atualizar e apagar tarefas (com título, descrição, horário, duração, créditos e cor).
- **Classificação de tarefas**:
  - **Concluída no Prazo** — ganha todos os créditos.
  - **Fora do Prazo** — perde metade dos créditos.
  - **Perdida** — perde todos os créditos.
- **Sistema de créditos**:
  - Máximo de **100 créditos por dia**.
  - Meta semanal de **600+** créditos (mensagem de meta batida).
  - Alerta de desempenho baixo abaixo de **500** créditos.
- **Consolidação diária e semanal** com classificação de desempenho.
- **Exportação** do quadro semanal com horários, duração e status das tarefas.

## Tecnologias

- [Next.js 16](https://nextjs.org/) (App Router)
- [React 19](https://react.dev/)
- [TypeScript](https://www.typescriptlang.org/)
- [Tailwind CSS 4](https://tailwindcss.com/)
- [Supabase](https://supabase.com/) (banco de dados PostgreSQL)
- [SWR](https://swr.vercel.app/) para data fetching

---

## Pré-requisitos

Antes de começar, garanta que você tem instalado:

- [Node.js](https://nodejs.org/) versão **18.18 ou superior**
- [pnpm](https://pnpm.io/) (gerenciador de pacotes usado neste projeto)

Para instalar o pnpm (caso ainda não tenha):

```bash
npm install -g pnpm
```

---

## Como configurar no VSCode

### 1. Clonar o repositório

```bash
git clone https://github.com/SEU_USUARIO/SEU_REPOSITORIO.git
cd SEU_REPOSITORIO
```

> Substitua a URL pela do seu repositório no GitHub.

### 2. Abrir no VSCode

```bash
code .
```

### 3. Instalar as dependências

```bash
pnpm install
```

### 4. Configurar as variáveis de ambiente

Crie um arquivo chamado `.env.local` na raiz do projeto (você pode copiar o modelo do `.env.example`):

```bash
cp .env.example .env.local
```

Em seguida, preencha com as suas credenciais do Supabase:

```bash
NEXT_PUBLIC_SUPABASE_URL=sua_url_do_supabase
NEXT_PUBLIC_SUPABASE_ANON_KEY=sua_chave_anonima_do_supabase
```

> **Onde encontrar essas credenciais:** No v0, abra o menu de configurações (ícone de engrenagem no canto superior direito) e vá até a aba **Vars**. Lá estarão as variáveis `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY`.

> **Importante:** Sem essas variáveis a aplicação não conseguirá se conectar ao banco de dados.

---

## Como rodar localmente

### Modo de desenvolvimento

```bash
pnpm dev
```

A aplicação ficará disponível sempre em:

**http://localhost:3000**

O modo de desenvolvimento possui Hot Reload — qualquer alteração salva nos arquivos é refletida automaticamente no navegador.

### Modo de produção (build local)

Para testar a versão otimizada de produção localmente:

```bash
pnpm build
pnpm start
```

A aplicação também ficará disponível em **http://localhost:3000**.

---

## Scripts disponíveis

| Comando | Descrição |
| --- | --- |
| `pnpm dev` | Inicia o servidor de desenvolvimento na porta 3000 |
| `pnpm build` | Gera a build de produção |
| `pnpm start` | Inicia o servidor de produção na porta 3000 |
| `pnpm lint` | Executa o linter |

---

## Estrutura do projeto

```
.
├── app/                  # Páginas e layout (App Router)
│   ├── layout.tsx
│   ├── page.tsx
│   └── globals.css
├── components/           # Componentes da aplicação
│   ├── calendar/         # Visões de dia, semana, mês e o calendário
│   ├── credit-display.tsx
│   ├── performance-dashboard.tsx
│   ├── task-card.tsx
│   ├── task-dialog.tsx
│   ├── weekly-goal-alert.tsx
│   └── ui/               # Componentes de UI (shadcn/ui)
├── hooks/
│   └── use-tasks.ts      # Lógica de tarefas e créditos
├── lib/
│   ├── supabase/         # Clientes Supabase (browser e server)
│   ├── calendar-utils.ts # Utilitários de data e exportação
│   └── types.ts          # Tipos e configurações de créditos
└── .env.example          # Modelo de variáveis de ambiente
```

---

## Banco de dados

O projeto utiliza o Supabase com as seguintes tabelas:

- **`tasks`** — tarefas com título, descrição, horário, duração, status e créditos.
- **`credit_history`** — histórico de créditos obtidos e perdidos.
- **`settings`** — total de créditos acumulados.
- **`credit_consolidation`** — consolidação diária e semanal do desempenho.

> As tabelas já estão criadas no seu projeto Supabase. Caso queira recriá-las em outro projeto, será necessário replicar essas estruturas.

---

## Alterando a porta (opcional)

Por padrão, a aplicação roda na porta **3000**. Caso queira usar outra porta, edite os scripts no `package.json`:

```json
"dev": "next dev -p SUA_PORTA",
"start": "next start -p SUA_PORTA"
```

---

## Desenvolvimento via v0

Este repositório está vinculado a um projeto [v0](https://v0.app). Você pode continuar desenvolvendo tanto localmente no VSCode quanto pelo v0 — as alterações feitas no v0 são enviadas automaticamente para este repositório.

[Continuar trabalhando no v0 →](https://v0.app/chat/projects/prj_PNhRkziBiWVgOvSOxbciTL3h7egt)

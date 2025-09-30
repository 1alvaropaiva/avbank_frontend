# AvBank (Frontend)

## Descrição
Interface web para o desafio AvBank. Este frontend consome a API do projeto para oferecer autenticação, abertura de conta e operações bancárias básicas (depósito, saque, transferência), além do histórico de transações.

- [Documento do desafio](https://docs.google.com/document/d/109Des7J2tU1Gk_Tg8gwvgAsSm2hm1abN8XNAydOZVts/edit?usp=sharing)
- [Backend do projeto](https://github.com/1alvaropaiva/avbank-backend)

A aplicação foi construída em React + TypeScript, utiliza Vite como bundler e TailwindCSS para estilização. O consumo da API é feito via Axios, com interceptors para lidar com autenticação via token JWT.

## Principais funcionalidades
- Autenticação de usuários (login) e criação de conta (cadastro).
- Rota protegida por autenticação (Dashboard) com verificação de token e usuário.
- Visualização de dados do usuário autenticado (login, email, CPF e saldo atual).
- Operações:
  - Depósito em conta.
  - Saque (com validação de saldo insuficiente).
  - Transferência entre contas (valida conta de destino e saldo).
- Histórico de transações (com origem, destino, tipo, valor e data).
- Atualização do saldo e histórico sob demanda.
- Remoção da conta do usuário logado.
- Gerenciamento de sessão no localStorage (token + dados normalizados do usuário).
- Tratamento de erros de autenticação globalmente (401) via interceptors do Axios.

## Como executar
Pré‑requisitos:
- Node.js 18+ (recomendado LTS)
- NPM
- Backend do AvBank em execução e acessível por HTTP

1. Configure as variáveis de ambiente do frontend. Na raiz do projeto, crie um arquivo `.env` com:

```
VITE_API_URL=http://localhost:3000
```

A URL deve apontar para a API do backend.

2. Instale as dependências:

```
npm install
```

3. Execute em modo desenvolvimento:

```
npm run dev
```

4. Build de produção:

```
npm run build
```

5. Pré-visualização do build:

```
npm run preview
```

## Tecnologias utilizadas
- React 
- TypeScript
- Vite
- React Router DOM
- Axios
- Tailwind CSS
- ESLint (com TypeScript ESLint e plugins React)
- PostCSS / Autoprefixer

## Funções de cada tecnologia
- React: criação da UI declarativa com componentes e hooks.
- TypeScript: tipagem estática e melhor DX.
- Vite: dev server rápido e bundler para build de produção.
- React Router DOM: controle de rotas, incluindo proteção (PrivateRoute) e navegação programática.
- Axios: cliente HTTP com interceptors para anexar/limpar o token e tratar 401.
- Tailwind CSS: utilitários CSS para estilização rápida e consistente.
- ESLint + TypeScript ESLint: linting e padronização do código.
- PostCSS + Autoprefixer: processamento de CSS e compatibilidade entre navegadores.

## Estrutura de pastas
``` YAML
avbank-frontend
  src: Pasta base do código-fonte.
    components: Componentes reutilizáveis da interface.
      Button.tsx
      FormInput.tsx
      Header.tsx
    pages: Páginas da aplicação.
      Home.tsx
      Login.tsx
      Register.tsx
      Dashboard.tsx
    routes: Configuração de rotas.
      index.tsx
      PrivateRoute.tsx
    services: Integração com APIs externas.
      api.ts
    types: Tipos compartilhados (TypeScript).
      user.ts
      transaction.ts
    index.css: Import do Tailwind CSS.
    main.tsx: Entrypoint React; monta <App /> no DOM.
    App.tsx: Carrega as rotas da aplicação.
  index.html: HTML base que injeta o bundle e root da aplicação.
  vite.config.ts: Configuração do Vite (plugin React etc.).
  tailwind.config.js: Configura Tailwind (paths e presets).
  postcss.config.js: Pipeline PostCSS (Tailwind e Autoprefixer).
  tsconfig*.json: Configurações TypeScript (projeto, app e node).
  eslint.config.js: Regras ESLint.
  package.json: Metadados e scripts (dev, build, preview, lint).
  package-lock.json: Lockfile do NPM.
  .gitignore: Arquivos/pastas ignorados pelo Git.
  README.md: Documentação do projeto.
```

### Explicação por pasta/arquivo
- src/components
  - Button.tsx: Componente de botão com variantes e estados de disabled.
  - FormInput.tsx: Input controlado com label e estilos focados em acessibilidade.
  - Header.tsx: Mostra o nome da aplicação e disponibiliza Logout.
- src/pages
  - Home.tsx: Landing simples para navegar a Login/Cadastro.
  - Login.tsx: Realiza POST /auth/login; tenta obter perfil em /auth/me; salva sessão e redireciona.
  - Register.tsx: Realiza POST /auth/register; se necessário, faz login; busca perfil; salva sessão.
  - Dashboard.tsx: Busca perfil, executa transações (POST /transactions/{deposit|withdraw|transfer}), atualiza histórico (GET /transactions/history/:id) e permite deletar conta (DELETE /accounts/:id).
- src/routes
  - index.tsx: Declara rotas /, /login, /register, /dashboard e fallback 404.
  - PrivateRoute.tsx: Garante que apenas usuários autenticados acessem /dashboard; caso contrário, faz logout e redireciona para /login.
- src/services
  - api.ts: Cria a instância Axios com baseURL `VITE_API_URL`. Possui:
    - setAuthToken(token): define/limpa Authorization globalmente e persiste token.
    - saveUserSession(token, user): normaliza e salva dados do usuário.
    - logout(): limpa sessão e redireciona para /login.
    - Interceptors: request (anexa token) e response (trata 401 globalmente).
- src/types
  - user.ts e transaction.ts: Tipos usados nas páginas e serviços.

## Principais abordagens
- Separação de responsabilidades: páginas cuidam de UI/fluxo, services concentram chamadas HTTP, tipos em `src/types` padronizam dados.
- Autenticação baseada em token: gerenciamento de sessão via localStorage com helpers (setAuthToken/saveUserSession/logout).
- Proteção de rota: `PrivateRoute` garante que `Dashboard` só abre com token e usuário válidos.
- Interceptors do Axios: adicionam Authorization automaticamente e tratam 401 realizando logout centralizado.
- Normalização de dados: o saldo e objeto de usuário são normalizados antes de salvar em cache local.
- Tailwind utility-first: estilos consistentes sem CSS custom pesado.
- UX de feedback: mensagens de sucesso/erro e loading para transações (ponto a ser melhorado).

## Tecnologias auxiliares necessárias
- axios: cliente HTTP para consumir o backend.
- react-router-dom: roteamento SPA e proteção de rotas.
- tailwindcss: utilitários CSS para estilização rápida.
- @tailwindcss/postcss, postcss, autoprefixer: pipeline CSS.
- eslint, typescript-eslint, @eslint/js, plugins React: qualidade de código.
- vite e @vitejs/plugin-react: desenvolvimento e build.

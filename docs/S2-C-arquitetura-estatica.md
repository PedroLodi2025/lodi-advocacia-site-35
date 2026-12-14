# S2-C — Arquitetura estática e saneamento de dependências

**Projeto**: Lodi Advocacia
**Etapa**: S2-C (cronograma v1.2)
**Data**: 11 de dezembro de 2026
**Baseline**: `daa2abd2061d50e4cf6fb48986357f11f5e1c175` (58 commits)

---

## 1. Arquitetura anterior e arquitetura consolidada

### 1.1 Antes (S2-B)

```
┌──────────────────────────────────────────────────────────────┐
│ Express 4 (server/)                                          │
│  ├── express-session + memorystore + Passport                │
│  ├── Drizzle ORM + PostgreSQL (@neondatabase/serverless)     │
│  ├── Multer + Sharp (upload local)                           │
│  └── esbuild (empacotamento do backend no build)             │
└───────────────────────────┬──────────────────────────────────┘
                            │ (não utilizado pelo frontend)
┌───────────────────────────▼──────────────────────────────────┐
│ React + Vite (client/) — Firebase Auth + Firestore           │
│ static/ — versão HTML/JS legada (modelo camelCase próprio)    │
└──────────────────────────────────────────────────────────────┘
```

O frontend **nunca** consumiu a API Express: a auditoria confirmou ausência de `fetch('/api/...')`,
ausência de imports de `server/` ou `@shared` em `client/`, e autenticação/dados já migrados para
Firebase (S2-B). O backend permanecia apenas no repositório (não executado/publicado).

### 1.2 Depois (S2-C)

```
┌──────────────────────────────────────────────────────────────┐
│ Cloudflare Pages (arquivos estáticos)                        │
│  └── dist/public (HTML + JS + CSS + assets)                  │
│      └── _redirects: /* -> /index.html 200 (SPA)             │
└───────────────────────────┬──────────────────────────────────┘
                            │ HTTPS (SDK web)
┌───────────────────────────▼──────────────────────────────────┐
│ Firebase                                                     │
│  ├── Authentication (e-mail/senha)                           │
│  └── Cloud Firestore (regras fail-closed em firestore.rules) │
└──────────────────────────────────────────────────────────────┘
```

- Build **exclusivamente** estático (`vite build` → `dist/public`).
- Sem servidor Node.js, sem banco relacional, sem uploads locais, sem sessões Express.
- Segurança inalterada em relação à S2-B (regras, hook e guarda de rota preservados).

---

## 2. Auditoria realizada antes das remoções

Método (somente leitura, antes de qualquer exclusão):

1. Inventário de arquivos e imports de `client/`, `server/`, `shared/`, `static/`.
2. Busca por `@shared`, `server/`, `@assets`, `/api/`, `axios`, `fetch` no frontend.
3. Análise de **alcançabilidade** a partir de `client/src/main.tsx`, resolvendo imports relativos
   e o alias `@/` (75 módulos analisados → 34 alcançáveis, 41 órfãos confirmados).
4. Verificação de uso de cada pacote externo nos módulos alcançáveis.
5. Confirmação de que `server/`, `shared/` e `static/` não são referenciados por `tests/` nem
   por `scripts/`.

Resultados relevantes:

| Evidência | Conclusão |
|---|---|
| `grep -rn "@shared" client/src` → nenhum resultado | `shared/` não é usado pelo frontend |
| `grep -rn "from .*server" client/src` → nenhum resultado | frontend não depende do Express |
| `grep -rn "fetch('/api" client/src` → nenhum resultado | não há API própria em uso |
| `@tanstack/react-query`: nenhum `useQuery`/`useMutation` | camada de query sem uso funcional |
| `client/src/lib/queryClient.ts`: helpers `apiRequest`/token sem consumidores | API legada morta |
| `static/`: nenhuma imagem/ativo binário; nenhum arquivo do app referencia a pasta | remoção sem perda de ativos |
| `static/`: mesmas seções institucionais do React (Hero, Experiência, Artigos, Áreas, Contato) | conteúdo já coberto pela aplicação atual |
| `InstitutionalVideo.tsx` órfão; vídeo real está em `Hero.tsx` | vídeo institucional preservado |
| `Articles.tsx` órfão; lista real usa `ArticlesList.tsx` (Firestore) | artigos preservados |

### 2.1 Ativos institucionais preservados

- `attached_assets/Logo PedroLodi 2025 reduzida sem fundo_1754521524712.png` (usado via alias
  `@assets` em `client/src/components/Header.tsx`).
- `client/public/lodi-logo.png`, `lodi-logo-transparent.png`, `favicon.ico`, `placeholder.svg`,
  `robots.txt`, `lovable-uploads/`.

---

## 3. Componentes removidos

### 3.1 Infraestrutura legada

| Item | Arquivos |
|---|---|
| Backend Express | `server/db.ts`, `server/index.ts`, `server/routes.ts`, `server/storage.ts`, `server/vite.ts` |
| Tipos/schema compartilhados (Drizzle) | `shared/schema.ts` |
| Configuração Drizzle | `drizzle.config.ts` |
| Versão HTML/JS legada | `static/` (13 arquivos: `index.html`, `admin.html`, `admin.js`, `articles.js`, `auth.js`, `main.js`, `styles.css`, `firebase-config.js`, `README.md`, `setup-instructions.md`, `INSTRUCOES_CONFIGURACAO.md`, `ATUALIZACAO-IMAGENS.md`, `ENTREGA-FINAL.md`) |
| Scripts/config Replit | `.replit`, `replit.md`, `run-dev.js`, `start.js`, banner Replit em `client/index.html` |
| Documento operacional obsoleto | `GIT_UPDATES.md` |
| Camada de API/query legada | `client/src/lib/queryClient.ts`, `App.css` (não importado) |

### 3.2 Componentes comprovadamente órfãos (41 arquivos)

- Componentes: `Articles.tsx`, `InstitutionalVideo.tsx`, `LoginDialog.tsx`
- Hook: `hooks/use-mobile.tsx`
- UI não alcançável: `accordion`, `alert`, `alert-dialog`, `aspect-ratio`, `avatar`,
  `breadcrumb`, `calendar`, `carousel`, `chart`, `checkbox`, `collapsible`, `command`,
  `context-menu`, `dialog`, `drawer`, `dropdown-menu`, `form`, `hover-card`, `input-otp`,
  `menubar`, `navigation-menu`, `pagination`, `popover`, `progress`, `radio-group`,
  `resizable`, `scroll-area`, `select`, `sheet`, `sidebar`, `skeleton`, `slider`, `switch`,
  `table`, `toggle`, `toggle-group`, e o duplicado `ui/use-toast.ts`.

### 3.3 Informações históricas consolidadas

Antes da remoção de `static/`, `replit.md` e `GIT_UPDATES.md`, foram preservadas neste documento
e em `README.md`: a trajetória de migração (Lovable → Replit → Firebase → hospedagem estática),
as instruções de configuração do Firebase (já vigentes em `docs/S2-B-FIX-seguranca.md` e
`client/src/lib/firestore-rules.md`), o conteúdo institucional e o modelo de dados canônico de
artigos. Tudo o que foi removido é recuperável pelo histórico Git (seção 10).

---

## 4. Dependências

### 4.1 Removidas (backend legado e órfãs)

**Runtime**: `express`, `express-session`, `memorystore`, `connect-pg-simple`,
`connect-session-file`, `passport`, `passport-local`, `multer`, `sharp`, `bcrypt`,
`drizzle-orm`, `drizzle-zod`, `@neondatabase/serverless`, `ws`, `zod`, `zod-validation-error`,
`@types/bcrypt`, `@types/multer`, `@jridgewell/trace-mapping`, `date-fns`, `react-icons`,
`react-router-dom`, `framer-motion`, `embla-carousel-react`, `cmdk`, `input-otp`,
`react-day-picker`, `react-hook-form`, `@hookform/resolvers`, `recharts`,
`react-resizable-panels`, `vaul`, `tw-animate-css`, `@tanstack/react-query`,
`@radix-ui/react-{accordion,alert-dialog,aspect-ratio,avatar,checkbox,collapsible,context-menu,dialog,dropdown-menu,hover-card,menubar,navigation-menu,popover,progress,radio-group,scroll-area,select,slider,switch,toggle,toggle-group}`.

**Desenvolvimento**: `@replit/vite-plugin-cartographer`, `@replit/vite-plugin-runtime-error-modal`,
`@tailwindcss/vite`, `@types/{connect-pg-simple,express,express-session,passport,passport-local,ws}`,
`drizzle-kit`, `esbuild`.

### 4.2 Preservadas

**Runtime**: `react`, `react-dom`, `wouter`, `firebase`, `lucide-react`, `sonner`, `next-themes`,
`class-variance-authority`, `clsx`, `tailwind-merge`, `@radix-ui/react-{label,separator,slot,tabs,toast,tooltip}`.

**Desenvolvimento**: `typescript`, `vite`, `@vitejs/plugin-react`, `tailwindcss`, `postcss`,
`autoprefixer`, `@tailwindcss/typography`, `tailwindcss-animate`, `@types/{node,react,react-dom}`,
`tsx`, `firebase-tools`, `@firebase/rules-unit-testing`, `jsdom`, `@testing-library/react`,
`@testing-library/dom`.

Nenhuma migração de versão principal foi executada; `firebase` permanece em **12.1.0**.

---

## 5. Configuração final do Vite

[`vite.config.ts`](../vite.config.ts): apenas `@vitejs/plugin-react`, aliases `@` (client/src) e
`@assets` (attached_assets), `root: client/`, `build.outDir: dist/public`.
Plugins e condicionais do Replit foram eliminados; o build não empacota backend.

[`tsconfig.json`](../tsconfig.json): `include` restrito a `client/src/**/*`; alias `@/*`;
`types: ["vite/client"]`. Erros TypeScript passam a **0**.

---

## 6. Cloudflare Pages (configuração prevista — sem publicação)

| Configuração | Valor |
|---|---|
| Build command | `npm run build` |
| Output directory | `dist/public` |
| Root directory | `/` (raiz do repositório) |
| Node version | 22 (variável `NODE_VERSION=22`) |
| SPA fallback | `client/public/_redirects` → `/* /index.html 200` |
| Variáveis de ambiente | nenhuma obrigatória (config Firebase é pública e versionada) |

O arquivo `_redirects` é copiado para `dist/public` no build, garantindo que `/admin` e `/auth`
funcionem em acesso direto e recarregamento (validado localmente com `vite preview`).

---

## 7. Infraestrutura de Armazenamento — Cloudflare R2

| Item | Valor |
|---|---|
| Bucket | `lodiadvocacia-media` |
| Classe | Standard |
| Acesso público | Desabilitado |
| Prefixos | `artigos/`, `institucional/`, `servicos/` |
| Data de criação | 14 de dezembro de 2026 |
| Subdomínio de distribuição (proposto) | `media.lodiadvocacia.com.br` (não configurado) |
| Integração prevista | Cloudflare Worker com validação de autenticação Firebase e privilégios administrativos |
| Etapa de implementação | S5 (futura — não implementada nesta etapa) |

O bucket está preparado para a futura implementação do gerenciamento de imagens na etapa S5. A
integração deverá utilizar Cloudflare Worker com validação da autenticação Firebase e dos privilégios
administrativos. Não foram gerados tokens, não houve alteração de DNS e nenhum dado existente foi
modificado nesta etapa. O cronograma oficial foi preservado.

---

## 8. Comandos oficiais

```bash
npm ci                 # instalação reproduzível
npm run dev            # Vite dev server (5173)
npm run build          # build estático (dist/public)
npm run preview        # pré-visualização do build (4173)
npm run check          # tsc do frontend (exit 0)
npm run check:tests    # tsc de testes e configurações (exit 0)
npm test               # deterministic + auth + arch
npm run test:deterministic
npm run test:auth
npm run test:arch
npm run test:rules     # Firebase Emulator (requer OpenJDK 21)
```

`@types/node` foi alinhado ao runtime de testes (Node 22) e `@types/jsdom` foi adicionado para
permitir a verificação de tipagem dos testes sem reduzir as verificações existentes.

---

## 9. Auditoria de dependências

### 9.1 Antes e depois

| Escopo | Antes (S2-B) | Depois (S2-C) |
|---|---|---|
| `npm audit` (completo) | 38 (1 low, 14 moderate, 22 high, 1 critical) | 29 (1 low, 11 moderate, 16 high, 1 critical) |
| `npm audit --omit=dev` (produção) | 21 (2 moderate, 18 high, 1 critical) | **2 (1 high, 1 critical)** |
| Pacotes vulneráveis em produção | 18 | 2 |

Redução de **19 vulnerabilidades de produção** (17 altas) e de **9 no total**.

### 9.2 Vulnerabilidades de produção remanescentes (diagnóstico)

**`@grpc/grpc-js` 1.9.15** — cadeia `firebase@12.1.0 → @firebase/firestore@4.9.0 → @grpc/grpc-js (~1.9.0)`.
Advisories: GHSA-5375-pq7m-f5r2 e GHSA-99f4-grh7-6pcq (corrigidos em `<1.9.16`), GHSA-m9gg-hp2v-232j
(high) e GHSA-f596-whhp-79r4 (low) (corrigidos em `<1.13.6`). A versão instalada é inferior a todos
os limiares.

**`websocket-driver` 0.7.4** — cadeia `firebase@12.1.0 → @firebase/database@1.1.0 → faye-websocket@0.11.4
(requer `>=0.5.1`). Advisories: GHSA-mp7j-qc5w-4988, GHSA-xv26-6w52-cph6, GHSA-c4gv-fww2-jp3r,
GHSA-v36f-rjg3-3v46, GHSA-9g4r-f5gq-qjrr, GHSA-7487-9gcw-9w8w, GHSA-v674-7268-hvqh,
GHSA-j7r2-xppq-m353, GHSA-mxfr-rg9v-vp3c, GHSA-pgmr-8h6h-x8vv (corrigidos progressivamente até
`<0.8.3`).

**Presença no bundle (análise de grafo de módulos, não busca textual):** build de produção com
**1662 módulos**; `@grpc/*` = **0 módulos**; `websocket-driver`/`faye-websocket`/`@firebase/database`
= **0 módulos**. Os módulos Firebase efetivamente empacotados são apenas `logger`, `auth`,
`component`, `util`, `app`, `webchannel-wrapper` e `firestore`.

**Exposição real:**

| Fase | Exposição |
|---|---|
| Publicação (artefato estático) | **Nenhuma** — pacotes não estão no bundle nem são executados no navegador |
| Desenvolvimento/build | Apenas presença no `node_modules`; o Vite não os inclui no grafo |
| Runtime Node | Não há servidor Node em produção; nenhum processo os executa neste projeto |

**Viabilidade de correção sem migração principal:**

| Pacote | Correção disponível | Observação |
|---|---|---|
| `@grpc/grpc-js` | `1.9.16` satisfaz `~1.9.0` (corrige 2 de 4 advisories); os 2 restantes exigem `>=1.13.6`, fora do range | correção parcial via `npm update`; correção integral exige override (risco) ou `firebase@13` |
| `websocket-driver` | `0.8.3` satisfaz `>=0.5.1` do `faye-websocket` — corrige **todos** os 10 advisories | correção possível via `npm update websocket-driver`, sem migração principal |

Nenhuma correção automática foi executada: a S2-C-CLOSE veda `npm audit fix`/`overrides` sem
autorização. `npm audit fix` (sem `--force`) alteraria 47 pacotes do toolchain
(rollup/esbuild/babel/etc.), ampliando o escopo. **Recomendação:** em etapa autorizada, aplicar
`npm update websocket-driver` e `npm update @grpc/grpc-js` (patch dentro dos ranges), reexecutar as
4 suítes e o build; a correção integral do `@grpc/grpc-js` permanece atrelada ao `firebase@13`.

### 9.3 Vulnerabilidades de desenvolvimento (17 → 27)

O aumento de 17 para 27 é **reclassificação**, não surgimento de novas falhas:

- Antes, pacotes como `express`, `qs`, `body-parser`, `glob`, `minimatch`, `postcss` e `zod`
  eram alcançáveis por dependências **de produção** (Express/Drizzle/Sharp legados), sendo
  contabilizados como produção.
- Após a remoção do backend, os mesmos pacotes permanecem apenas como transitivos do
  `firebase-tools` (ferramenta de desenvolvimento) e passam a ser contabilizados como
  desenvolvimento. Evidência: `npm explain express` → somente `firebase-tools` (dev).
- Balanço: 38 = 21 (prod) + 17 (dev) → 29 = 2 (prod) + 27 (dev). **19 corrigidas** em produção,
  **10 reclassificadas** para desenvolvimento.

Nenhum desses pacotes compõe o artefato publicado.

---

## 10. Recuperação de componentes removidos (histórico Git)

Tudo o que foi removido permanece no commit homologado da S2-B:
**`daa2abd2061d50e4cf6fb48986357f11f5e1c175`**.

```bash
# Recuperar um arquivo pontual
git show daa2abd2061d50e4cf6fb48986357f11f5e1c175:server/storage.ts > /tmp/storage.ts

# Recuperar um diretório inteiro em área temporária
git archive daa2abd2061d50e4cf6fb48986357f11f5e1c175 static | tar -x -C /tmp

# Inspecionar o estado anterior completo
git worktree add /tmp/lodi-s2b daa2abd2061d50e4cf6fb48986357f11f5e1c175
```

O histórico **não** foi reescrito nesta etapa.

---

## 11. Riscos e pendências remanescentes

1. **`firebase@12` com 2 vulnerabilidades transitivas de produção** (seção 9.2) — upgrade major
   planejado e autorização específica necessária.
2. **Vulnerabilidades de ferramental de desenvolvimento** (27) — sem impacto no artefato publicado;
   saneamento acompanha futuras atualizações de toolchain.
3. **Credenciais históricas no histórico Git** — rotação obrigatória pelo proprietário antes da
   homologação de produção (permanece da S2-B).
4. **Publicação das regras remotas no Firebase** — reservada ao proprietário.
5. **Premissa de que todos os documentos de `articles` são públicos** — confirmar na homologação.
6. **Bundle único de ~800 kB** (aviso do Vite) — code-splitting pertence a etapa de performance.
7. **Versionamento da documentação Replit removida** — conteúdo consolidado neste documento;
   original recuperável pelo commit `daa2abd`.

---

## 12. Testes

| Suíte | Testes | Comando |
|---|---|---|
| Segurança determinística | 14 | `npm run test:deterministic` |
| Autenticação (implementação real) | 25 | `npm run test:auth` |
| Regras reais no Firebase Emulator | 14 | `npm run test:rules` |
| Arquitetura estática (nova) | 9 | `npm run test:arch` |
| **Total** | **62** | |

A suíte arquitetural bloqueia regressões: scripts oficiais, ausência de dependências/imports
legados, fallback SPA, artefatos de segurança e consistência do lockfile.
---

## 13. Validação funcional (S2-C-CLOSE)

Validação realizada com navegador automatizado (Playwright/Chromium integrado) sobre o build de
produção servido localmente.

### 12.1 Isolamento

- O build real aponta para o projeto Firebase de produção. Para a validação funcional **sem acesso
  a dados reais**, foi gerada uma cópia temporária em `/tmp` do `dist/public` com o identificador
  do projeto substituído por um projeto fictício (`demo-s2c-validation`) e servida por um servidor
  estático local com fallback SPA.
- Resultado observado: **0 requisições** ao projeto de produção; as requisições do Firestore
  dirigiram-se exclusivamente ao projeto fictício e falharam (`unavailable`), exercitando o
  caminho fail-closed do frontend.
- Nenhum login, formulário ou canal externo foi acionado (Formspree, Chatvolt, WhatsApp e YouTube
  não receberam envio de dados; o iframe do vídeo foi apenas renderizado).
- **Registro de incidente de validação:** a primeira navegação, antes da intercepção efetiva, abriu
  a home do build real e o Firestore realizou consultas **somente de leitura** à coleção pública
  `articles` (conteúdo institucional público). Não houve autenticação, escrita, envio de
  formulário ou acesso a dados privados. A partir daí, toda validação foi refeita em ambiente
  isolado com projeto fictício.

### 12.2 Resultados

| Rota | Resultado |
|---|---|
| `/` | `#root` renderizado; header, main e footer presentes; logotipo carregado (`naturalWidth > 0`, `alt="Lodi Advocacia"`); seções “Experiência Profissional”, “Artigos Recentes”, “Como Funciona o Atendimento”, “Entenda Seus Direitos” e “Entre em Contato”; iframe do vídeo presente; botões de Chatvolt e WhatsApp presentes; formulário com campos `name`, `email`, `whatsapp`, `message` |
| Navegação interna | clique em “Contato” → `scrollY` 0 → 5353; seção `#contact` presente; header permanece visível |
| Navegação SPA | botão “Acesso Administrativo” → URL `/auth` com formulário de login |
| `/auth` (acesso direto) | formulário com `#login-email`, `#login-password` e botão “Entrar”; título “Acesso Administrativo”; painel administrativo ausente |
| `/admin` (acesso direto) | redirecionado para `/auth`; painel administrativo **não** renderizado; formulário de login presente |

Console: **0 exceções não tratadas** (`pageerror`). Os únicos erros de console no ambiente
isolado são as tentativas de conexão ao projeto fictício do Firestore (esperadas) e falhas de rede
do iframe do YouTube.

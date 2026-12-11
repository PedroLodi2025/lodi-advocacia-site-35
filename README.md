# Lodi Advocacia — Site institucional

Site institucional do escritório **Lodi Advocacia**, construído como aplicação
**frontend estática** com React, TypeScript, Vite e Firebase.

> A arquitetura foi consolidada na etapa **S2-C**: não há servidor Node.js, banco relacional
> nem API própria em produção. Autenticação e dados são providos pelo Firebase
> (Authentication + Firestore), protegidos por regras de segurança versionadas.

## Tecnologias

- **Frontend**: React 18 + TypeScript + Vite 5
- **Roteamento**: Wouter (SPA)
- **Estilo**: Tailwind CSS + Shadcn/UI (Radix UI)
- **Backend de dados**: Firebase Authentication + Cloud Firestore
- **Segurança**: `firestore.rules` (fail-closed), autorização administrativa por perfil protegido
- **Testes**: Node.js test runner + jsdom + `@firebase/rules-unit-testing` (Firebase Emulator)

## Estrutura

```
├── client/                     # Aplicação frontend
│   ├── index.html              # Entrada HTML (Vite)
│   ├── public/                 # Ativos públicos (_redirects, logos, favicon, robots.txt)
│   └── src/
│       ├── components/         # Seções institucionais e UI (Shadcn/UI)
│       ├── hooks/              # useAuth (sessão e autorização fail-closed), use-toast
│       ├── lib/                # firebase, articles (Firestore), authConfig, utils
│       ├── pages/              # Index, Auth (/auth), AdminPanel (/admin), NotFound
│       ├── App.tsx             # Rotas e provedores
│       └── main.tsx            # Bootstrap React
├── attached_assets/            # Logotipo institucional usado pelo Header
├── docs/                       # Documentação técnica (segurança e arquitetura)
├── scripts/test-rules.sh       # Execução dos testes no Firebase Emulator
├── tests/                      # Suítes automatizadas
├── firestore.rules             # Regras de segurança do Firestore (fonte oficial)
├── firebase.json / .firebaserc # Configuração do Firebase Emulator (projeto demo)
├── vite.config.ts              # root: client/ · build: dist/public
└── tsconfig.json
```

## Funcionalidades

### Site público
- Página inicial com apresentação, experiência, áreas de atuação e contato
- Vídeo institucional incorporado
- Artigos jurídicos carregados do Firestore (leitura pública)
- Formulário de contato via **Formspree**
- Assistente online (**Chatvolt**) e contato por **WhatsApp**
- Design responsivo com tema escuro/claro

### Painel administrativo (`/auth` → `/admin`)
- Login com Firebase Authentication (somente administradores autorizados)
- Autorização fail-closed: exige perfil `/users/{uid}` com `role: "admin"`
- CRUD de artigos (criação, edição e exclusão) validado pelas regras do Firestore
- Encerramento de sessão revoga imediatamente o acesso administrativo

## Comandos

Requisitos: **Node.js 22 LTS** (ver `.nvmrc`) e npm.

```bash
npm ci                 # instalação reproduzível (lockfile)
npm run dev            # servidor de desenvolvimento (Vite, porta 5173)
npm run build          # build estático em dist/public
npm run preview        # pré-visualização do build (porta 4173)
npm run check          # verificação TypeScript
npm test               # testes determinísticos + autenticação + arquitetura
npm run test:rules     # testes das regras no Firebase Emulator (requer OpenJDK 21)
```

Detalhes do ambiente de testes (Node 22 via nvm e OpenJDK 21 isolado) em
[`docs/S2-B-FIX-seguranca.md`](docs/S2-B-FIX-seguranca.md).

## Firebase

A configuração pública do SDK está em [`client/src/lib/firebase.ts`](client/src/lib/firebase.ts)
(a `apiKey` do SDK web é uma configuração pública; a proteção real está nas regras e no Auth).

- **Regras de segurança**: [`firestore.rules`](firestore.rules) — fonte única.
- **Provisionamento do administrador**: exclusivamente no Firebase Console
  (Authentication + documento `/users/{uid}` com `role: "admin"`).
- **Procedimento de publicação, teste pós-publicação e contingência restritiva**:
  [`docs/S2-B-FIX-seguranca.md`](docs/S2-B-FIX-seguranca.md).

> As regras remotas **não** são publicadas por este repositório; a publicação é uma operação
> reservada ao proprietário no Firebase Console.

## Deploy (Cloudflare Pages)

- **Build command**: `npm run build`
- **Output directory**: `dist/public`
- **SPA fallback**: [`client/public/_redirects`](client/public/_redirects) (`/* /index.html 200`),
  garantindo `/admin` e `/auth` em acesso direto ou recarregamento.

Procedimento completo e configuração prevista em
[`docs/S2-C-arquitetura-estatica.md`](docs/S2-C-arquitetura-estatica.md).

## Segurança

- Autorização administrativa baseada em UID + perfil protegido (`firestore.rules`)
- Nenhum cliente do Firebase pode escrever na coleção `users`
- Leitura pública restrita à coleção `articles`; todo o restante é negado por padrão
- Nenhuma credencial administrativa é versionada neste repositório

## Categorias de artigos

Direito Civil · Direito Bancário · Direito do Trabalho · Direito de Família ·
Direito do Consumidor · Direito Empresarial

## Contato

**Dr. Pedro H. M. Lodi** — OAB/SP 210.428
Áreas de atuação: Direito Civil, Bancário, Trabalhista, Família, Consumidor e Empresarial.
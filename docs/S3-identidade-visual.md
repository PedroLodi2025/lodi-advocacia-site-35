# S3 — Identidade visual institucional

**Projeto**: Lodi Advocacia
**Etapa**: S3 (modernização visual e identidade institucional)
**Baseline**: `93ddc4eb34dcaa13adaaf5d78277961102ee488f` (59 commits)

Este documento registra as decisões visuais adotadas na S3. A arquitetura técnica
(React + Vite + Firebase), a segurança (`firestore.rules`, `useAuth`, `ProtectedRoute`) e as
funcionalidades permanecem inalteradas.

---

## 1. Paleta e tokens

Fonte única: [`client/src/index.css`](../client/src/index.css). Os tokens são expostos ao
Tailwind em [`tailwind.config.ts`](../tailwind.config.ts).

| Token | Valor | Uso |
|---|---|---|
| `--background` | `240 10% 4%` → **#09090B** (Preto) | fundo geral |
| `--card` | `240 6% 10%` → **#18181B** (Grafite) | painéis, cards, cabeçalho do painel |
| `--primary` | `39 50% 57%` → **#C9A35B** (Dourado) | destaque institucional, ações principais |
| `--primary-soft` / `--primary-strong` | `39 50% 72%` / `39 52% 46%` | estados de hover / contraste |
| `--foreground` | `42 31% 94%` → **#F4F1EA** (Marfim) | texto principal |
| `--muted-foreground` | `42 14% 68%` | texto secundário |
| `--border` / `--border-strong` | `240 6% 18%` / `39 30% 32%` | filetes neutros / filete dourado |
| `--success` | `152 34% 38%` | identificação do WhatsApp (verde moderado) |
| `--destructive` | `0 52% 46%` | erros (dessaturado) |

Geometria: `--radius: 0.5rem` (sm 6px / default 8px / lg 12px).
Elevação: `--shadow-sm|md|lg` discretas + `--shadow-gold` apenas em ações primárias.
Movimento: `--ease-out`, `--duration-fast|base|slow` (150/240/420 ms).

### Acessibilidade e movimento

- Contraste: marfim `#F4F1EA` sobre preto `#09090B` ≈ 16:1; dourado `#C9A35B` sobre preto ≈ 8:1.
- `prefers-reduced-motion: reduce` desativa animações e transições e o scroll suave.
- Foco visível padronizado (`:focus-visible` com anel dourado).

---

## 2. Tipografia

Fontes OFL (Google Fonts) **auto-hospedadas** em `client/public/fonts/` — sem requisições
externas em tempo de execução:

| Família | Arquivo | Pesos | Papel |
|---|---|---|---|
| Cormorant Garamond | `cormorant-garamond-var-latin.woff2` (36,8 KB) | variável 300–700 | títulos (institucional) |
| Inter | `inter-var-latin.woff2` (47,2 KB) | variável 100–900 | interface e texto |

Subset `latin`, que cobre integralmente os caracteres do português (á, â, ã, ç, é, ê, í, ó, ô, õ, ú).
Total: **84 KB**. Fallbacks declarados (`ui-serif`/`Georgia` e `ui-sans-serif`/`system-ui`).

Escala: `--text-xs` (0,75rem) a `--text-6xl` (3,75rem); entrelinhas 1,15 / 1,35 / 1,65;
títulos com `letter-spacing` negativo leve e `text-wrap: balance`.

---

## 3. Logotipo oficial

Arquivo de origem, **preservado sem alteração**:
`attached_assets/lodi-logo-oficial.jpeg` (927×1120 px, 457,5 KB, SHA-256 `ef2f3965…80a5`).

Derivação (somente remoção do fundo escuro e recorte; a arte não foi redesenhada):

1. Ajuste quadrático do fundo em vinheta (erro mediano 1,6 nível) e recuperação da cor do traço
   por *unpremultiply* — erro médio de reconstrução de 3,8/255.
2. Recorte ao conteúdo + despeckle (ruído JPEG) → emblema 660×806 px com canal alfa.

| Ativo | Dimensões | Tamanho | Uso |
|---|---|---|---|
| `client/public/lodi-logo-transparent.png` | 330×403 | 25,7 KB | cabeçalho, rodapé, autenticação, painel |
| `client/public/lodi-logo.png` | 512×512 | 21,6 KB | placa sólida (fundo preto) para contextos quadrados |
| `client/public/apple-touch-icon.png` | 180×180 | 5,5 KB | iOS/Android |
| `client/public/favicon.ico` | 16/32/48/64 | 13,5 KB | navegadores |
| `client/public/favicon-32.png` | 32×32 | 1,5 KB | navegadores modernos |

Os arquivos inválidos anteriores (`lodi-logo.png` e `lodi-logo-transparent.png`, com 118 bytes
de texto contendo data URI) foram **substituídos** pelas versões válidas acima.

`client/index.html` declara `favicon.ico`, `favicon-32.png`, `apple-touch-icon.png`,
`theme-color` **#09090B** e descrição institucional.

---

## 4. Componentes modernizados

| Componente | Alterações |
|---|---|
| `Header.tsx` | marca com logotipo + nome/OAB, navegação com filete dourado em hover, menu de serviços em painel, estado de scroll, menu mobile com rolagem travada, acesso administrativo discreto |
| `Hero.tsx` | hierarquia tipográfica, `eyebrow`, filete dourado, métricas institucionais, vídeo em painel com moldura, botões primário/contorno |
| `Experience.tsx` | cards com ícone em moldura dourada, linha de destaque no hover, bloco de estatísticas com divisores |
| `ArticlesList.tsx` | cards com imagem 16:9, `Badge` dourado, data com ícone, botão com seta, estado vazio, CTA em painel |
| `HowItWorks.tsx` | linha do tempo institucional (números em Cormorant), versão mobile com trilho vertical |
| `Rights.tsx` | cards com cabeçalho ícone+título, lista de exemplos com marcador dourado, CTA em painel |
| `Contact.tsx` | canais em lista com ícones, formulário com rótulos em caixa alta, botões Chatvolt (primário) e WhatsApp (verde moderado) |
| `Footer.tsx` | logotipo oficial, colunas em caixa alta, citação com filete dourado, notas legais |
| `Auth.tsx` | logotipo oficial, card centralizado, rótulos em caixa alta, aviso de acesso restrito |
| `AdminPanel.tsx` | cabeçalho com logotipo, abas compactas, prévias de imagem em fundo neutro, badges de categoria institucionais |
| `NotFound.tsx` | padronizado com a identidade |
| UI base | `button` (variantes institucionais), `input`/`textarea` (foco dourado), `card`, `badge` |

Estética saturada removida: gradientes vermelho/verde de CTA, círculos `rounded-full` coloridos,
`bg-gray-*`, `bg-blue-100`/`bg-green-100`/`bg-yellow-100`/`bg-purple-100`/`bg-red-100` e os
verdes fixos `#1a9830`/`#1a9c30`.

---

## 5. Validação visual e isolamento

Validação executada em ambiente **fictício isolado**:

- Emuladores locais (Firestore 127.0.0.1:8085 e Auth 127.0.0.1:9099), projeto `demo-s3-visual`.
- O módulo de inicialização do Firebase foi substituído, apenas para o build de validação, por um
  dublê ligado aos emuladores (intercepção por ID resolvido, cobrindo o import relativo em
  `lib/articles.ts`) — **0 referências** ao projeto de produção no bundle de validação.
- Bloqueio de rede para todo host não local configurado **antes** da primeira navegação.
- Dados exclusivamente fictícios: 1 perfil administrativo e 6 artigos representativos.
- Nenhum formulário, mensagem ou solicitação foi enviado aos canais externos.

### Responsividade (sem rolagem horizontal)

| Largura | largura doc × viewport | Cards por linha | Menu | H1 |
|---|---|---|---|---|
| 360 px | 345 × 360 | 1 | hambúrguer | 36 px |
| 390 px | 375 × 390 | 1 | hambúrguer | 36 px |
| 768 px | 753 × 768 | 2 | hambúrguer | 48 px |
| 1024 px | 1009 × 1024 | 3 | completo | 60 px |
| 1440 px | 1425 × 1440 | 3 | completo | 60 px |
| 1920 px | 1905 × 1920 | 3 | completo | 60 px |

Zero elementos excedentes e zero alvos de toque menores que 24×20 px em todas as larguras.

### Capturas para revisão

Em `docs/revisao-visual-s3/`:

- `01-home-desktop-1440.png` — página inicial completa (desktop)
- `02-home-mobile-390.png` — página inicial completa (mobile)
- `03-cabecalho-menu-mobile-390.png` — cabeçalho com menu mobile aberto
- `04-autenticacao-1280.png` — tela de autenticação
- `05-painel-admin-1440.png` — painel administrativo com dados fictícios

---

## 6. Testes e verificações

| Comando | Resultado |
|---|---|
| `npm run check` | exit 0 |
| `npm run check:tests` | exit 0 |
| `npm run build` | exit 0 — `dist/public` |
| `npm test` | 48 testes (14 + 25 + 9) |
| `npm run test:rules` | 14 testes no emulador |
| **Total** | **62 testes, 0 falhas** |
| `git diff --check` | exit 0 |

---

## 7. Pendências

1. **Homologação visual expressa do proprietário** antes de qualquer commit.
2. Aprovação da paleta/tipografia e do tratamento do logotipo em fundo escuro.
3. Eventual remoção do logotipo anterior (`attached_assets/Logo PedroLodi 2025…png`, agora sem uso)
   e do pacote `@tailwindcss/typography` (declarado, sem uso) — dependem de autorização.
4. Revisão de conteúdo, conformidade ética/OAB, links dos subdomínios e centralização dos canais de
   atendimento permanecem na S4, assim como a integração com Lodis Agent Studio/Themis.

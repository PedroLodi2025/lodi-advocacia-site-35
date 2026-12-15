# S6-B — Arquitetura das páginas jurídicas, landing pages e artigos

Status: proposta local para aprovação. Este documento não implementa rotas, não altera dados reais e não modifica regras ou infraestrutura.

## 1. Baseline e decisões

- Repositório: `PedroLodi2025/lodi-advocacia-site-35`
- Aplicação: React + Vite + Wouter + Cloudflare Pages
- Firebase: autenticação, Firestore e conteúdo público atual
- Mídia: Worker Cloudflare + R2 privado, já homologados na S5
- Domínio canônico proposto: `https://lodiadvocacia.com.br`
- Branch de produção: `main`
- Branch de desenvolvimento: `recovery/site-modernization`

A arquitetura proposta mantém uma aplicação e um repositório. As páginas jurídicas serão rotas do domínio principal; os quatro subdomínios antigos não serão transformados em projetos independentes.

As rotas de serviço implementadas localmente nesta etapa usam os caminhos curtos `/servicos/bancario`, `/servicos/trabalhista`, `/servicos/familia`, `/servicos/consumidor` e `/servicos/previdenciario`. Os caminhos descritivos abaixo permanecem como proposta de evolução ou redirecionamento interno, sem duplicação de conteúdo.

## 2. Mapa de rotas proposto

### Rotas públicas

| Rota | Finalidade | Indexável |
|---|---|---:|
| `/` | Página institucional e visão geral | Sim |
| `/sobre` | História, atuação e informações institucionais aprovadas | Sim |
| `/servicos` | Visão geral das áreas jurídicas | Sim |
| `/servicos/direito-bancario` | Página geral de Direito Bancário | Sim |
| `/servicos/direito-do-trabalho` | Página geral de Direito do Trabalho | Sim |
| `/servicos/direito-de-familia` | Página geral de Direito de Família | Sim |
| `/servicos/direito-do-consumidor` | Página geral de Direito do Consumidor | Sim |
| `/servicos/previdenciario` | Página geral de Direito Previdenciário | Sim |
| `/temas/bloqueio-e-penhora-de-contas-bancarias` | Landing page temática bancária | Sim |
| `/temas/assedio-moral-no-ambiente-de-trabalho` | Landing page temática trabalhista | Sim |
| `/temas/revisao-de-financiamentos` | Landing page temática de consumo/bancária | Sim |
| `/temas/bpc-loas-para-pessoas-autistas` | Landing page sobre benefício assistencial | Sim |
| `/artigos` | Listagem pública de artigos | Sim |
| `/artigos/:slug` | Artigo individual com slug permanente | Sim, quando publicado |
| `/contato` | Página ou âncora de contato humano | Sim, se houver conteúdo próprio |
| `/privacidade` | Política de Privacidade | Opcional |

Os identificadores atuais `/#about`, `/#articles`, `/#contact` e `/#rights` devem continuar funcionando durante a transição. A navegação nova deve utilizar links reais (`href`/`Link`) sempre que houver uma rota própria, em vez de depender exclusivamente de botões e rolagem JavaScript.

### Rotas preservadas e não indexáveis

| Rota | Finalidade | Tratamento |
|---|---|---|
| `/auth` | Autenticação administrativa | `noindex`, sem sitemap |
| `/admin` | Painel administrativo protegido | `noindex`, sem sitemap |
| `*` | Página inexistente | HTTP 404 real, sem soft 404 |

O painel atual e a autenticação permanecem preservados. O carregamento desses módulos deve ser feito sob demanda em etapa de implementação.

## 3. Mapa de navegação e vinculação

```text
Início
├── Sobre
├── Serviços
│   ├── Direito Bancário
│   │   └── Bloqueio e penhora de contas bancárias
│   ├── Direito do Trabalho
│   │   └── Assédio moral no ambiente de trabalho
│   ├── Direito de Família
│   ├── Direito do Consumidor
│       └── Revisão de financiamentos
│   └── Direito Previdenciário
│       └── BPC/LOAS para pessoas autistas
├── Artigos
│   └── Artigo individual
├── Contato
└── Política de Privacidade
```

Cada página de serviço deve apontar para suas landing pages e artigos relacionados. Cada landing page deve apontar para a área jurídica pai, artigos relacionados e canais humanos de contato. Cada artigo deve exibir breadcrumb, serviço relacionado, tema relacionado quando aplicável e links para outros artigos.

O BPC/LOAS será apresentado como **benefício assistencial**, não como aposentadoria ou promessa de concessão. A classificação histórica atualmente registrada como `Direito de Família` não será alterada no Firestore: o roteamento editorial local da página previdenciária inclui esse registro, enquanto a página de Família o exclui explicitamente.

## 4. Template reutilizável

O componente conceitual `LegalPageLayout` deverá receber dados, e não conteúdo rígido. Seus estilos deverão ficar isolados das páginas inicial e administrativa, que preservam integralmente o tema escuro homologado. O mesmo layout será reutilizado nas páginas de serviços, landing pages e artigos individuais:

```ts
type LegalPageModel = {
  slug: string;
  kind: 'service' | 'topic';
  parentService?: string;
  title: string;
  eyebrow: string;
  summary: string;
  image: { src: string; alt: string };
  sections: Array<{ heading: string; paragraphs: string[]; bullets?: string[] }>;
  faq: Array<{ question: string; answer: string }>;
  relatedArticleSlugs: string[];
  seo: { title: string; description: string; canonicalPath: string };
};
```

Estrutura visual:

1. Skip link e cabeçalho institucional.
2. Breadcrumb rastreável.
3. Hero temático panorâmico, com fotografia jurídica e tratamento visual sóbrio.
4. Conteúdo jurídico informativo em fundo branco marfim.
5. Direitos, situações relevantes e limites da informação geral em colunas confortáveis.
6. Perguntas frequentes visíveis e acessíveis.
7. Artigos relacionados, com uso moderado de cards, bordas e sombras.
8. Seção institucional de atendimento em fundo escuro.
9. CTA para WhatsApp humano e e-mail.
10. Rodapé institucional, aviso informativo e Política de Privacidade.

### Diretriz visual híbrida

- Página inicial e painel administrativo: tema escuro homologado, sem alteração.
- Páginas de serviços, landing pages e artigos: composição editorial clara, com amplo espaçamento entre seções.
- Cabeçalho e rodapé: preto e dourado institucional, preservando a assinatura visual existente.
- Conteúdo principal: branco marfim `#FAF9F6`.
- Seções complementares: bege suave `#EFEAE2`.
- Texto principal: grafite `#292929`.
- Dourado institucional: `#C9A35B`.
- Elementos dourados em fundos claros: tonalidade escurecida derivada do dourado, com contraste validado por ferramenta automatizada antes da homologação.
- Tipografia: Inter para leitura e interface; Cormorant Garamond para títulos e destaques editoriais.
- Hero: fotografia temática panorâmica, sóbria, com `alt` editorial e sem uso de imagens que sugiram resultados ou situações não comprovadas.

O `LegalPageLayout` deverá manter títulos elegantes, hierarquia tipográfica clara, largura confortável de leitura e ritmo editorial consistente. Cards, bordas, sombras e ornamentos serão usados com moderação para não transformar o conteúdo jurídico em uma interface excessivamente promocional. Imagens terão proporções estáveis, dimensões declaradas e carregamento adequado. O slot opcional `themis` será apenas uma interface de integração futura; por padrão não fará requisições nem carregará serviço externo.

### Banners institucionais

O conjunto institucional reúne cinco banners panorâmicos em WebP, com dimensões `1916×821`. Quatro foram fornecidos e aprovados pelo proprietário; o quinto, previdenciário, foi criado localmente com geração nativa e refinado usando como referência a Themis aprovada nos demais banners e a composição previdenciária autorizada:

| Ativo WebP | Página correspondente | Uso nesta etapa |
|---|---|---|
| `client/public/images/banners/direito-bancario.webp` | Direito Bancário | Reservado para S6-C3 |
| `client/public/images/banners/direito-trabalhista.webp` | Direito do Trabalho (`/servicos/trabalhista`) | Utilizado na página piloto S6-C2 |
| `client/public/images/banners/direito-familia.webp` | Direito de Família | Reservado para S6-C3 |
| `client/public/images/banners/direito-consumidor.webp` | Direito do Consumidor | Reservado para S6-C3 |
| `client/public/images/banners/direito-previdenciario.webp` | Direito Previdenciário (`/servicos/previdenciario`) | Implementado localmente na S6-C3-FIX |

O arquivo original de Família foi localizado como `Banner Direito de Famíli.png`, sem o `a` final; essa diferença foi normalizada somente no nome do ativo WebP. Os PNG originais permanecem preservados no diretório fornecido pelo proprietário. Nenhum banner foi enviado ao R2.

### Imagens editoriais autorais

As cinco páginas utilizam quinze imagens editoriais autorais em WebP, todas em proporção `3:2`, três por página. Os ativos trabalhistas têm `1536×1024` px; os demais têm `1200×800` px.

| Página | Ativos |
|---|---|
| Direito do Trabalho | `analise-documentos.webp`, `atuacao-equipe.webp`, `producao-prova.webp` |
| Direito Bancário | `bancario-analise-caso.webp`, `bancario-atuacao.webp`, `bancario-producao-prova.webp` |
| Direito de Família | `familia-analise-caso.webp`, `familia-atuacao.webp`, `familia-producao-prova.webp` |
| Direito do Consumidor | `consumidor-analise-caso.webp`, `consumidor-atuacao.webp`, `consumidor-producao-prova.webp` |
| Direito Previdenciário | `previdenciario-analise-caso.webp`, `previdenciario-atuacao.webp`, `previdenciario-producao-prova.webp` |

Os ativos foram criados para o projeto, receberam marca d’água oficial quando aplicável e permanecem locais. Nenhuma imagem foi enviada ao R2 nesta etapa.

## 5. Landing pages prioritárias

| Tema | Área pai | Observação editorial |
|---|---|---|
| Bloqueio e penhora de contas bancárias | Direito Bancário | Explicar análise do caso, documentos e possíveis medidas, sem promessa de desbloqueio |
| Assédio moral no ambiente de trabalho | Direito do Trabalho | Diferenciar conflito, cobrança legítima e assédio conforme os fatos e provas |
| Revisão de financiamentos | Direito do Consumidor / Direito Bancário | Explicar análise contratual e financeira sem afirmar abusividade antecipada |
| BPC/LOAS para pessoas autistas | Benefício assistencial | Explicar requisitos e avaliação do caso, sem garantir concessão |

Os textos definitivos dependerão de aprovação jurídica e editorial. Não serão adicionadas avaliações, resultados, números de casos, qualificações ou afirmações não comprovadas.

## 6. Modelo editorial incremental

### Modelo atual observado

Os quatro documentos públicos atuais usam os campos `user_id`, `title`, `description`, `category`, `date`, `button_text`, `url`, `image_url`, `created_at` e `updated_at`. Não possuem `slug`, conteúdo integral, texto alternativo, autor, estado de publicação, fontes ou metadados SEO.

Os registros históricos permanecem compatíveis e não serão regravados nesta etapa. Há classificações legadas que exigem roteamento editorial local, incluindo o artigo bancário registrado como `Direito Civil` e o artigo de BPC/LOAS registrado como `Direito de Família`.

### Mapeamento editorial local

O frontend mantém a categoria histórica e aplica uma seleção explícita por ID somente na apresentação dos artigos relacionados:

| ID histórico | Registro | Página editorial |
|---|---|---|
| `vtkob30AbR7ZSAO8wqBm` | Direito Bancário – Bloqueio Ilegal de Contas Bancárias (`Direito Civil`) | Direito Bancário |
| `NJhnkTifh4PVWxuMzEhT` | Direito de Família – BPC Loas para Autistas (`Direito de Família`) | Direito Previdenciário |

O registro do BPC/LOAS é excluído da seção relacionada da página de Família e incluído explicitamente na página Previdenciária. Essa decisão é exclusivamente de apresentação; não altera dados, categorias ou regras remotas do Firestore.

### Pendência destinada à S6-D

O artigo histórico `NJhnkTifh4PVWxuMzEhT`, atualmente intitulado `Direito de Família – BPC Loas para Autistas` e classificado como `Direito de Família`, deverá ser avaliado na S6-D para correção editorial do título para `BPC/LOAS para pessoas autistas` e classificação pública como `Direito Previdenciário`. Até essa etapa, o registro real do Firestore permanece inalterado; a S6-C3-CLOSE usa somente o mapeamento local de apresentação.

### Modelo futuro compatível

```text
articles/{articleId}
  slug: string                       // imutável depois de publicado
  title: string
  summary: string                   // novo; fallback para description
  content: string                   // Markdown sanitizado ou blocos aprovados
  category: string                  // preservado por compatibilidade
  service_key: string               // banking, labor, family, consumer, previdenciario
  topic_slug: string | null
  image_url: string | null
  image_alt: string
  author_name: string
  author_registration: string | null
  published_at: timestamp | null
  updated_at: timestamp
  sources: [{ title: string, url: string }]
  seo_title: string | null
  seo_description: string | null
  status: 'draft' | 'review' | 'published' | 'archived'
  created_at: timestamp

  // Campos legados mantidos durante a transição:
  description: string
  date: string
  button_text: string
  url: string
  user_id: string
```

O `slug` deve ser único e permanente. A opção preferencial é reservar slugs por processo administrativo confiável, com registro de unicidade ou identificador documental controlado; a regra não deve depender apenas de uma consulta client-side sujeita a corrida.

O conteúdo deve ser Markdown sanitizado ou uma estrutura de blocos permitidos. HTML arbitrário não deve ser renderizado diretamente. URLs de fontes devem ser HTTPS e passar por validação.

### Compatibilidade e migração

1. Criar um adaptador de leitura: `summary ?? description`, `published_at ?? created_at` e `image_alt ?? title`.
2. Tratar os quatro históricos como conteúdo legado público até decisão editorial.
3. Fazer backfill em ambiente de emulação ou cópia de homologação, nunca diretamente nos dados reais nesta etapa.
4. Adicionar validação e campos às regras Firestore somente em uma etapa própria, após aprovação.
5. Migrar o controle público para `status == 'published'` apenas depois que todos os documentos tiverem estado definido e os leitores administrativos tiverem permissão separada.
6. Preservar `url` e `image_url` dos históricos até que os novos destinos sejam homologados.

O modelo atual permite leitura pública de toda a coleção e não possui estado de publicação. Qualquer introdução de rascunhos exige alteração coordenada de regras, cliente administrativo, gerador de páginas e testes.

## 7. Renderização e publicação

### Estratégia recomendada

Manter React, Vite, Wouter e Cloudflare Pages. Adicionar uma etapa de pré-renderização estática no build:

1. O build consulta somente documentos públicos `published` por endpoint de leitura controlado.
2. A lista de rotas institucionais e landing pages é conhecida no código.
3. Cada artigo publicado gera HTML inicial para `/artigos/{slug}`.
4. O React hidrata a página e mantém a navegação do Wouter.
5. O painel administrativo e o Firebase Auth ficam em chunks carregados sob demanda.
6. A publicação editorial aprovada aciona um build hook protegido ou pipeline autorizado do Pages para atualizar páginas e sitemap.

Essa estratégia preserva a aplicação atual, evita migração para outro framework e produz HTML indexável sem exigir intervenção manual no código a cada artigo. A atualização automática não deve ser acionada por segredo exposto no frontend; deverá usar mecanismo protegido aprovado em etapa posterior.

### Sitemap e indexação

O gerador deverá incluir somente:

- `/` e páginas institucionais públicas;
- páginas de serviços e landing pages publicadas;
- `/artigos`;
- artigos com `status: published` e slug permanente.

Deverá excluir `/auth`, `/admin`, rascunhos, previews, `pages.dev`, subdomínios antigos e URLs inexistentes. O `robots.txt` deverá declarar `Sitemap: https://lodiadvocacia.com.br/sitemap.xml` e aplicar tratamento de não indexação às rotas administrativas.

O fallback atual `/* /index.html 200` deve ser substituído por uma estratégia que mantenha as rotas conhecidas da SPA e entregue 404 real para endereços desconhecidos.

## 8. Estratégia SEO por página

Cada página pública deverá possuir:

- `<title>` exclusivo;
- meta description exclusiva e fiel ao conteúdo;
- canonical absoluto no domínio principal;
- Open Graph e Twitter Cards;
- `WebSite`/`Organization` ou `LegalService` quando os dados estiverem confirmados;
- `BreadcrumbList` nas páginas internas;
- `Article` somente nas páginas individuais de artigos;
- `FAQPage` somente para perguntas realmente visíveis na página;
- links HTML rastreáveis entre serviços, temas e artigos.

Não utilizar marcação de avaliações, depoimentos, resultados ou qualificações não comprovados.

## 9. Redirecionamentos futuros

Os destinos abaixo são a proposta inicial, baseada nos quatro assuntos atualmente associados aos subdomínios:

| Origem antiga | Destino temático proposto |
|---|---|
| `https://bancos.lodiadvocacia.com.br/` | `/temas/bloqueio-e-penhora-de-contas-bancarias` |
| `https://trabalhista.lodiadvocacia.com.br/` | `/temas/assedio-moral-no-ambiente-de-trabalho` |
| `https://familia.lodiadvocacia.com.br/` | `/temas/bpc-loas-para-pessoas-autistas` |
| `https://consumidor.lodiadvocacia.com.br/` | `/temas/revisao-de-financiamentos` |

Como os registros Firestore atuais armazenam apenas a raiz desses subdomínios, a correspondência deve ser confirmada antes de aplicar 301/308. Se houver inventário de caminhos históricos, caminhos específicos devem ser mapeados individualmente; parâmetros de consulta devem ser preservados quando úteis.

Também deverá ser planejado:

- `www.lodiadvocacia.com.br` → `https://lodiadvocacia.com.br`, preservando caminho e query string;
- `lodi-advocacia.pages.dev` → domínio canônico, ou resposta controlada de não indexação;
- nenhum subdomínio antigo ou futuro deve aparecer no sitemap.

Nenhum redirecionamento, DNS ou regra externa será configurado nesta etapa.

## 10. Conformidade e acessibilidade

- Usar conteúdo informativo, sem promessa de resultado ou captação indevida.
- Manter identificação profissional e OAB somente com dados confirmados.
- Manter WhatsApp e e-mail como canais humanos.
- Usar links, breadcrumbs, headings e landmarks semânticos.
- Adicionar skip link, foco visível, estados `aria-live`, labels e suporte completo a teclado.
- Não carregar Themis, YouTube ou qualquer terceiro sem a autorização e o fluxo de privacidade correspondentes.
- Usar textos alternativos editoriais, não repetir automaticamente o título quando isso não descrever a imagem.

## 11. Cronograma revisado — versão 2.0

| Fase | Escopo | Critério de saída |
|---|---|---|
| S5 | Mídia, Worker e R2 | Homologada e encerrada |
| S6-A | Auditoria SEO, desempenho e acessibilidade | Diagnóstico concluído |
| S6-B | Arquitetura e aprovação | Este documento aprovado pelo proprietário |
| S6-C | Rotas, templates, links reais e metadados | Implementação local, sem alteração de produção |
| S6-D | Adaptador editorial, slug e backfill de homologação | Compatibilidade histórica comprovada |
| S6-E | Pré-renderização, sitemap e 404 | HTML indexável e rotas validadas |
| S6-F | Homologação funcional, SEO, WCAG e desempenho | Critérios aprovados e pendências registradas |
| S6-G | Publicação controlada | Deploy autorizado, monitorado e reversível |

S6-C3-FIX está concluída localmente, com as páginas jurídicas e os ativos previdenciários prontos para conferência final. Não houve alteração de produção.

## 12. Critérios de homologação futura

- HEAD e working tree conferidos antes de cada etapa.
- Cinco páginas jurídicas públicas, incluindo Direito Previdenciário, com template e metadados específicos.
- Quatro artigos históricos preservados e renderizados sem perda de título, resumo, categoria, data ou imagem.
- Slugs únicos, estáveis e sem alteração retroativa depois de publicados.
- Rotas públicas respondendo 200 com HTML inicial significativo.
- Rotas administrativas protegidas e não indexáveis.
- URL inexistente respondendo 404 real.
- Sitemap válido, sem URLs futuras, inexistentes ou administrativas.
- Canonical, title, description, Open Graph e Schema.org específicos por rota.
- Redirecionamentos antigos testados com 301/308 e preservação de parâmetros aprovada.
- Lighthouse desktop/mobile executado em navegador estável; metas sugeridas: LCP até 2,5 s, CLS até 0,10, INP até 200 ms e TBT laboratorial até 200 ms.
- axe-core sem violações críticas ou sérias; navegação completa por teclado e verificação com leitor de tela.
- Firebase Emulator e dados fictícios para migrações e regras.
- Nenhuma alteração remota, rastreador, dependência ou integração externa sem autorização específica.
- Identidade visual preta/dourada e conformidade ética preservadas.

## 13. Estado desta etapa

Este arquivo é documentação de planejamento. Não houve alteração de código funcional, dependências, dados reais, regras Firestore, Worker, R2, Pages ou DNS. Não houve commit, merge, push ou deploy. A implementação permanece condicionada à aprovação do proprietário.

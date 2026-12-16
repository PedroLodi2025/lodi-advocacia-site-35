# S6-C4-A — Página temática piloto de bloqueio e penhora de contas

Status: implementação local para homologação visual e jurídica. Esta etapa não cria commit, não publica a rota e não altera Firebase, Firestore, R2, Worker, DNS ou a produção.

## 1. Baseline e objetivo

- Branch de desenvolvimento: `recovery/site-modernization`
- Baseline: `07b0af638818d2a984e8ed819d212ec31a3e1b53`
- Histórico no início da etapa: 65 commits
- Produção: preservada no checkpoint publicado anteriormente
- Rota piloto: `/servicos/bancario/bloqueio-de-contas`
- Título: **Bloqueio e Penhora de Contas Bancárias**

A página é uma extensão temática do serviço de Direito Bancário. Ela usa a aplicação React/Vite existente e o mesmo `LegalPageLayout` das páginas institucionais, sem criar projeto, dependência ou infraestrutura paralela.

## 2. Arquitetura implementada

O modelo `LegalPageModel` recebeu apenas extensões opcionais:

- `kind: 'topic'` identifica uma página temática sem alterar o comportamento das páginas `service`;
- `parentService` registra a área jurídica pai para evolução futura;
- `navigation` fornece links HTML reais para Início e Direito Bancário;
- `featuredTopic` permite que uma página de serviço indique um tema relacionado.

O `LegalPageLayout` continua responsável por hero, blocos editoriais, FAQ, fontes, atendimento e SEO. A navegação contextual e o cartão de referência temática só são renderizados quando os dados opcionais existem; por isso, as cinco páginas da S6-C3 não recebem mudanças visuais involuntárias.

A página bancária `/servicos/bancario` agora aponta para a página temática por meio de uma referência editorial discreta. O artigo histórico do Firestore continua sendo selecionado por seu ID já homologado, sem alteração do documento remoto.

Rotas previstas para evolução, não implementadas nesta etapa:

- `/servicos/trabalhista/assedio-moral`
- `/servicos/consumidor/revisao-de-financiamentos`
- `/servicos/previdenciario/bpc-loas-autismo`

## 3. Conteúdo da página piloto

Os três blocos editoriais cobrem:

1. significado do bloqueio judicial e papel do Sisbajud;
2. situações que justificam conferência profissional, sem presumir ilegalidade;
3. impenhorabilidade, documentação e produção de prova.

As quatro perguntas frequentes tratam da regularidade do bloqueio, dos primeiros documentos, das verbas protegidas e da regra dos 40 salários mínimos com ressalvas sobre o caso concreto. O texto não promete desbloqueio, resultado, prazo ou recuperação de valores.

## 4. Fontes jurídicas oficiais utilizadas

As fontes são apresentadas na própria página como links externos:

- [Código de Processo Civil — Planalto](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2015/lei/l13105.htm), especialmente os arts. 833 e 854;
- [Sisbajud — Conselho Nacional de Justiça](https://www.cnj.jus.br/sistemas/Sisbajud/);
- [Informativo de jurisprudência do STJ sobre impenhorabilidade](https://scon.stj.jus.br/jurisprudencia/externo/informativo/?acao=pesquisar&aplicacao=informativo&livre=%40CNOT%3D%27019155%27);
- [Código de Defesa do Consumidor — Planalto](https://planalto.gov.br/ccivil_03/leis/l8078compilado.htm).

As referências servem como leitura pública e não substituem a análise do processo, da ordem judicial e dos documentos da pessoa interessada. A jurisprudência pode evoluir; a página evita transformar decisões ou hipóteses legais em garantia aplicável a todos os casos.

## 5. Ativos e preservação

- Banner: `client/public/images/banners/direito-bancario.webp`, reutilizado sem gerar ou alterar ativo visual;
- imagens editoriais exclusivas da página temática, em WebP 1200 × 800, com marca d’água institucional central sutil:
  - `client/public/images/legal/topics/bancario/bloqueio-valores.webp`;
  - `client/public/images/legal/topics/bancario/analise-extratos-decisoes.webp`;
  - `client/public/images/legal/topics/bancario/origem-recursos-bloqueados.webp`;
- contatos: continuam centralizados em `siteConfig.ts`;
- dados históricos: nenhuma escrita no Firestore;
- produção e infraestrutura: nenhuma alteração.

O título do hero é apresentado em duas linhas — “Bloqueio e Penhora” e “de Contas Bancárias” — sem alteração das proporções do banner. Após o terceiro bloco editorial há um link discreto para o atendimento da própria página. A leitura complementar da página temática exibe somente artigos efetivamente existentes; os espaços vazios continuam disponíveis apenas nas páginas gerais.

## 6. SEO e acessibilidade

A rota possui título, descrição, canonical individual, Open Graph e Twitter Card por meio do mecanismo já existente no `LegalPageLayout`. A hierarquia usa um `h1` no hero e `h2` nos blocos, FAQ e fontes. Os links de retorno são rastreáveis por HTML e a navegação contextual tem `aria-label` e indicação de página atual.

Não foi adicionada marcação `FAQPage` ou `Article`, pois esta etapa ainda não implementa artigo individual nem uma camada estruturada adicional.

## 7. Critérios de homologação

- abrir `http://127.0.0.1:5173/servicos/bancario/bloqueio-de-contas`;
- conferir a composição do banner bancário em desktop, tablet e mobile;
- confirmar os links para Início e Direito Bancário;
- verificar os três blocos, quatro FAQs, fontes oficiais e atendimento;
- confirmar que a referência temática aparece na página bancária;
- confirmar que as cinco páginas da S6-C3 continuam funcionais;
- executar typecheck, build, testes, regras Firestore, `git diff --check` e `git fsck --full`;
- revisar juridicamente o texto antes de qualquer publicação.

O próximo passo autorizado, se houver aprovação visual e jurídica, será definido separadamente. Esta etapa não autoriza commit, push, merge ou deploy.

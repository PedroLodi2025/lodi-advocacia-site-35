# S6-C4-B — Demais páginas temáticas

Status: implementação local para homologação visual e jurídica. Esta etapa não cria commit, não publica a rota e não altera Firebase, Firestore, R2, Worker, DNS ou a produção Cloudflare Pages.

## 1. Escopo e arquitetura

Foram implementadas três páginas temáticas, todas reutilizando `LegalPageLayout` e o padrão visual homologado na página piloto `/servicos/bancario/bloqueio-de-contas`:

| Área | Rota | Banner reutilizado |
| --- | --- | --- |
| Direito do Trabalho | `/servicos/trabalhista/assedio-moral` | `direito-trabalhista.webp` |
| Direito do Consumidor | `/servicos/consumidor/revisao-de-financiamentos` | `direito-consumidor.webp` |
| Direito Previdenciário | `/servicos/previdenciario/bpc-loas-autismo` | `direito-previdenciario.webp` |

Cada página é um `LegalPageModel` de tipo `topic`, com:

- navegação hierárquica HTML para Início, área jurídica pai e página temática;
- hero em duas linhas, três blocos editoriais alternados e imagens próprias;
- quatro perguntas frequentes, fontes oficiais, contato após o terceiro bloco e rodapé institucional;
- title, description, canonical, Open Graph, Twitter Card e hierarquia semântica fornecidos pelo `LegalPageLayout`;
- leitura complementar condicionada à existência real de artigos no Firestore, sem placeholders nas páginas temáticas;
- preservação dos IDs históricos, sem alteração ou escrita em documentos remotos.

As páginas gerais receberam apenas a referência contextual para o tema correspondente:

- Direito do Trabalho → Assédio Moral no Trabalho;
- Direito do Consumidor → Revisão de Financiamentos Bancários;
- Direito Previdenciário → BPC/LOAS para Pessoas Autistas.

As rotas filhas são registradas antes das rotas-pai no `App.tsx`. Nenhum componente de layout da página piloto ou das cinco páginas gerais foi reestruturado.

## 2. Inventário de arquivos

### Código e testes

- `client/src/lib/legalPages.ts` — três modelos temáticos, textos editoriais, FAQs, fontes e SEO;
- `client/src/App.tsx` — três rotas temáticas locais;
- `tests/legal-page.test.ts` — testes específicos de S6-C4-B, além da preservação dos testes anteriores.

### Imagens autorais

Todas as imagens abaixo são WebP 1200 × 800, proporção 3:2, sem dados pessoais reais e com a marca d’água oficial central em baixa opacidade:

- `client/public/images/legal/topics/trabalhista/assedio-identificacao.webp`;
- `client/public/images/legal/topics/trabalhista/assedio-condutas.webp`;
- `client/public/images/legal/topics/trabalhista/assedio-provas.webp`;
- `client/public/images/legal/topics/consumidor/financiamento-contrato.webp`;
- `client/public/images/legal/topics/consumidor/financiamento-encargos.webp`;
- `client/public/images/legal/topics/consumidor/financiamento-documentos.webp`;
- `client/public/images/legal/topics/previdenciario/bpc-compreensao.webp`;
- `client/public/images/legal/topics/previdenciario/bpc-avaliacao.webp`;
- `client/public/images/legal/topics/previdenciario/bpc-documentos.webp`.

Origem dos ativos: geração nativa com a ferramenta interna de geração de imagens, usando prompts editoriais fotográficos sem texto legível, marcas ou pessoas identificáveis. Os resultados foram convertidos localmente para 1200 × 800 WebP e receberam a marca d’água derivada de `client/public/lodi-logo-transparent.png` com opacidade sutil. Os prompts trataram, respectivamente, de identificação e documentação de assédio moral, leitura e conferência de financiamento e organização de documentos do BPC/LOAS. Os arquivos gerados de referência permanecem no diretório local de geração; os nove derivados finais foram copiados para o projeto.

## 3. Conteúdo e fontes jurídicas

### Assédio moral no trabalho

O conteúdo diferencia cobrança ou conflito de possível assédio, explica que a análise depende de forma, frequência, contexto e gravidade, apresenta exemplos de condutas abusivas sem transformá-los em diagnóstico e orienta a preservação lícita de documentos.

Fontes vinculadas na página:

- CLT — Planalto: `https://www.planalto.gov.br/ccivil_03/decreto-lei/del5452compilado.htm`;
- Lei nº 14.457/2022 — Planalto: `https://www.planalto.gov.br/ccivil_03/_ato2019-2022/2022/lei/l14457.htm`;
- Cartilha de Prevenção ao Assédio Moral e Sexual — TST: `https://www.tst.jus.br/documents/10157/26144164/Campanha%2Bass%C3%A9dio%2Bmoral%2Be%2Bsexual%2B-%2Ba5%2B-%2B12092022.pdf`;
- Prevenção e combate ao assédio no trabalho — MTE: `https://www.gov.br/trabalho-e-emprego/pt-br/servicos/mte/prevencao-e-combate-a-discriminacao-e-assedio-no-trabalho`.

### Revisão de financiamentos bancários

O conteúdo explica contrato, CET, juros, tarifas, seguros, amortização e documentação. Registra que a aplicação do CDC às instituições financeiras não torna toda cláusula abusiva e que juros acima de 12% ao ano não são, sozinhos, prova de abusividade.

Fontes vinculadas na página:

- CDC — Planalto: `https://planalto.gov.br/ccivil_03/leis/l8078compilado.htm`;
- Súmula 297 — STJ: `https://scon.stj.jus.br/SCON/sumstj/doc.jsp?b=SUMU&h=true&i=1&l=10&livre=SUMULA+INPATH%28TIPO%29+AND+297+INPATH%28NUM%29&ordenacao=-%40NUM&p=false`;
- Cuidados na contratação de crédito — Banco Central: `https://www.bcb.gov.br/meubc/faqs/p/cuidados-na-hora-de-contratar-uma-operacao-de-credito`;
- Taxas de juros por modalidade — Banco Central: `https://www.bcb.gov.br/estatisticas/txjuros`.

### BPC/LOAS para pessoas autistas

O conteúdo diferencia benefício assistencial de aposentadoria, explica que a Lei do TEA reconhece a pessoa autista como pessoa com deficiência sem criar concessão automática e descreve, em linguagem acessível, a análise conjunta de impedimento de longo prazo, barreiras, situação socioeconômica, CadÚnico e avaliações médica e social.

Fontes vinculadas na página:

- LOAS — Planalto: `https://www.planalto.gov.br/ccivil_03/leis/l8742compilado.htm`;
- Estatuto da Pessoa com Deficiência — Planalto: `https://planalto.gov.br/ccivil_03/_ato2015-2018/2015/lei/l13146.htm`;
- Lei da Política Nacional de Proteção dos Direitos da Pessoa com TEA — Planalto: `https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2012/lei/l12764.htm`;
- BPC para pessoa com deficiência — INSS: `https://www.gov.br/inss/pt-br/direitos-e-deveres/beneficios-assistenciais/beneficio-assistencial-a-pessoa-com-deficiencia-bpc-loas`;
- As quatro fontes acima permanecem como referências oficiais da página temática.

As referências foram conferidas em 16/12/2026. O texto público evita promessa de resultado, conclusão absoluta, recomendação de interrupção de pagamentos ou exposição de dados pessoais.

## 4. Navegação e artigos

O vínculo temático é feito por `featuredTopic` apenas nas páginas gerais. As páginas temáticas não apontam para si mesmas. A seleção de artigos continua baseada em categoria e nos IDs históricos já homologados; o tema previdenciário preserva `NJhnkTifh4PVWxuMzEhT` sem modificar título, classificação, URL ou qualquer outro campo do Firestore.

O componente `RelatedArticles` mantém a regra existente: páginas gerais podem exibir os três espaços editoriais homologados, enquanto páginas `topic` exibem somente artigos efetivamente retornados pelo Firestore. Quando não há artigo, a seção não é exibida.

## 5. Ajustes finais de homologação

- o banner de revisão de financiamentos usa as linhas `Revisão de`, `Financiamentos` e `Bancários`, com contenção horizontal específica na área escura central;
- os links das fontes oficiais aceitam quebra natural, preservam o alinhamento dos ícones e evitam overflow em desktop, tablet e mobile;
- os mesmos estilos foram verificados nas quatro páginas temáticas, sem alteração dos conteúdos, imagens, cabeçalho ou layout estrutural;
- a correção editorial do artigo histórico do BPC continua fora desta etapa e permanece reservada à S6-D.

## 6. Validações executadas

Resultados desta implementação local, executados com Node 22.24.0 (o `node` padrão do ambiente é v18.19.1 e não suporta a flag de mocks usada pelo teste de autenticação):

- suíte `npm test`: 101 testes aprovados;
- regras Firestore no emulador isolado: 14 testes aprovados;
- total da validação automatizada desta entrega: 115 testes aprovados;
- testes legais: 20 aprovados, incluindo os testes específicos da S6-C4-B;
- conteúdo institucional: 11 aprovados;
- typecheck frontend: aprovado;
- typecheck dos testes: aprovado;
- typecheck Worker: aprovado;
- build de produção: aprovado;
- `git diff --check`: aprovado;
- `git fsck --full`: executado com código de saída 0; o repositório já contém objetos dangling históricos, listados pelo próprio Git, sem erro de integridade;
- dimensões dos nove ativos: 1200 × 800 confirmadas por inspeção local;
- formato dos nove ativos: WebP confirmado por inspeção local.

A inspeção visual pode ser feita pelo proprietário no servidor local `http://127.0.0.1:5173`. As quatro páginas temáticas e as rotas preexistentes retornaram HTTP 200 no smoke test. Esta etapa não autoriza commit, push, merge, deploy ou início da S6-D.

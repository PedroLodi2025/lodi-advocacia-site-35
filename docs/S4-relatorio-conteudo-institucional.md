# S4 — Relatório de conteúdo institucional, conformidade ética e comunicação

Data da validação: 14 de dezembro de 2026<br>
Branch: `recovery/site-modernization`<br>
HEAD de referência: `fc740b66ed2875f7b91d1b5eb24d0f0005d937b9`

## 1. Baseline e escopo

O branch e o HEAD informados foram confirmados antes da intervenção. A árvore já continha artefatos
temporários `.s3-visual-*` não rastreados; eles foram preservados. Não houve commit, push, publicação,
alteração de DNS, alteração de dependências, alteração de autenticação, alteração de regras do Firestore,
alteração de dados reais ou início da S5.

## 2. Alterações realizadas

- Criado [`client/src/lib/siteConfig.ts`](../client/src/lib/siteConfig.ts), que concentra identidade, OAB,
  experiência, localização, WhatsApp, telefone, e-mail profissional, Formspree, Chatvolt, redes sociais e
  subdomínios jurídicos futuros.
- Criada a rota [`/privacidade`](../client/src/pages/Privacy.tsx) e vinculada ao rodapé e ao formulário.
- Substituídos os quatro links externos temporariamente indisponíveis por navegação interna para a seção
  informativa de direitos. Os endereços originais permanecem somente na configuração centralizada.
- Em artigos históricos, os botões são ocultados quando o URL pertence a um dos quatro subdomínios
  indisponíveis. O valor do Firestore não é modificado.
- O Chatvolt foi mantido e identificado como atendimento automatizado. O WhatsApp foi identificado como contato
  humano. A configuração admite troca futura do provedor para Themis sem reescrever os componentes; a integração
  com Themis não foi implementada.
- Removidos do frontend público os indicadores “Inúmeros casos atendidos” e “Taxa de sucesso”, além de
  expressões de especialização, promessa de resultado, comparação ou solução garantida.
- Padronizada a identificação como Lodi Advocacia, Dr. Pedro Henrique Monteiro Lodi, OAB/SP 210.428, mais de
  20 anos de atuação jurídica, Pirassununga/SP e atendimento presencial e online em âmbito nacional.
- O endereço de e-mail exibido nos canais foi padronizado para `pedro.lodi@lodiadvocacia.com.br`. O telefone
  existente foi preservado. Não havia rede social identificável no frontend auditado; a configuração mantém a
  coleção vazia para evitar a criação de URL não confirmada.

## 3. Comparativo editorial

| Antes | Revisado |
| --- | --- |
| “Atuação jurídica especializada” | “Atuação jurídica com responsabilidade” |
| “Inúmeros casos atendidos” | Indicador removido |
| “Alta taxa de sucesso” | Indicador removido |
| “melhores soluções jurídicas” | Informação sobre dúvida e próximos passos possíveis |
| “Atendimento online” | “Atendimento automatizado (Chatvolt)” |
| Destinos externos para bancos, trabalhista, família e consumidor | Navegação interna para conteúdo informativo provisório |
| `#privacy` e `#terms` sem destinos | Rota funcional `/privacidade`; link de termos não publicado removido |

Os artigos e conteúdos jurídicos continuam apresentados como informação geral. Não foram adicionados títulos,
especialidades certificadas, clientes, resultados de processos, honorários, descontos ou qualificações não
confirmadas.

## 4. Fundamentação normativa

As decisões editoriais foram orientadas pela exigência de publicidade profissional objetiva, verdadeira,
informativa, discreta e sóbria, sem captação indevida, mercantilização, autoengrandecimento, comparação,
promessa de resultado ou anúncio de especialidade não comprovada:

- [Provimento CFOAB n.º 205/2021 — publicidade e informação da advocacia](https://www.oab.org.br/leisnormas/legislacao/provimentos/205-2021)
- [Código de Ética e Disciplina — Resolução n.º 02/2015](https://www.oab.org.br/leisnormas/legislacao/resolucoes/02-2015)
- [Estatuto da Advocacia e da OAB](https://www.oab.org.br/Content/pdf/LegislacaoOab/Lei-8906-94-site.pdf)
- [Consulta de provimentos do Conselho Federal da OAB](https://www.oab.org.br/leisnormas/legislacao/provimentos/), usada para conferir a existência de alteração superveniente aplicável na data da validação.

A revisão não substitui a aprovação final do proprietário nem eventual orientação do Tribunal de Ética e Disciplina
competente. A OAB mantém grupo de trabalho sobre atualização do Provimento 205/2021; por isso, a revisão deverá
ser repetida antes de uma publicação futura que altere o conteúdo publicitário.

## 5. Inventário de privacidade e LGPD

A página [`client/src/pages/Privacy.tsx`](../client/src/pages/Privacy.tsx) descreve os fluxos efetivamente
identificados:

- formulário: nome, e-mail, WhatsApp opcional e mensagem enviados ao endpoint Formspree configurado;
- WhatsApp: redirecionamento voluntário para o canal externo;
- Chatvolt: canal automatizado separado do contato humano;
- Firebase Authentication: acesso administrativo;
- Firestore: leitura e administração de artigos;
- YouTube: iframe do vídeo institucional, com possíveis requisições e tecnologias do provedor;
- não foram encontrados scripts próprios de analytics, publicidade ou rastreamento no frontend auditado.

A política não inventa base legal, prazo de retenção, local de armazenamento, garantia de segurança ou designação
formal de encarregado. Esses itens aparecem como pendências de confirmação. Também ficou registrado que o iframe
do YouTube pode exigir avaliação de consentimento; nenhum rastreador novo ou banner foi adicionado nesta etapa.

Referências oficiais: [Lei Geral de Proteção de Dados — texto compilado](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709compilado.htm)
e [Direitos dos titulares — ANPD](https://www.gov.br/anpd/pt-br/assuntos/titular-de-dados-1/direito-dos-titulares).

## 6. Pendências de aprovação do proprietário

1. Confirmar o endereço `pedro.lodi@lodiadvocacia.com.br`, telefone, endereço físico, horário de atendimento e
   eventual existência de redes sociais oficiais.
2. Confirmar o responsável formal pelo atendimento de direitos LGPD/encarregado, bases legais por finalidade,
   prazos de retenção, fornecedores e eventuais transferências internacionais.
3. Revisar as políticas e condições atuais do Formspree, Chatvolt, WhatsApp/Meta, Firebase e YouTube antes da
   publicação definitiva.
4. Fornecer o arquivo do vídeo ou acesso que permita análise audiovisual. O repositório contém apenas o embed do
   YouTube; não foi possível validar fala, trilha, legendas, imagens, depoimentos, direitos de uso ou eventual
   promessa de resultado. A pendência é confirmar que o vídeo segue o caráter informativo e as normas aplicáveis.
5. Reavaliar consentimento para o iframe do YouTube e quaisquer alterações futuras nos serviços de terceiros.

## 7. Testes e validação

Ambiente utilizado: Node.js 22 via NVM e OpenJDK 21 em `~/.local/share/jvm/openjdk-21`.

- `npm run check` — passou.
- `npm run check:tests` — passou.
- `npm run build` — passou; houve apenas avisos não bloqueantes sobre dados antigos do Browserslist e tamanho de chunk.
- `npm test` — passou: 56 testes, sendo 14 de segurança, 25 de autenticação/guarda, 9 de arquitetura e 8
  testes novos da S4.
- `npm run test:rules` — passou: 14 testes das regras reais no Firebase Emulator, com projeto demo e dados
  fictícios/isolados.
- `git diff --check` — passou.
- `git fsck --full` — terminou com código 0. O Git reportou objetos dangling preexistentes, sem corrupção.

Os 62 testes homologados da baseline foram preservados: 48 continuam em `npm test` e 14 continuam em
`npm run test:rules`. Foram acrescentados 8 testes específicos para centralização, links indisponíveis, privacidade
e conformidade editorial, totalizando 70 testes executados nas validações S4.

## 8. Estado final do Git

Branch e HEAD permanecem os mesmos. Há alterações locais nos componentes públicos, rota de privacidade, módulo de
configuração, testes e `package.json`, além dos quatro artefatos `.s3-visual-*` não rastreados já existentes. Não
foi executado commit nem push.

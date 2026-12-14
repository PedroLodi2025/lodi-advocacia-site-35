# S4-PUBLISH — Relatório conclusivo de prontidão para publicação

Data da verificação: 14 de dezembro de 2026
Workspace: `/home/pedrolodi/Projetos/lodi-advocacia-site`
Branch: `recovery/site-modernization`
Baseline preservada: `21a36f061b024b1bbbe151337cb2a1e6f358e421`
Histórico no início da intervenção: 61 commits

## Conclusão executiva

As adequações locais autorizadas foram implementadas e o build estático é compatível com a configuração prevista
para Cloudflare Pages. O vídeo institucional agora usa um marcador local e só cria o iframe do YouTube após uma
ação afirmativa do visitante. Formspree e Chatvolt foram desativados na interface; WhatsApp humano e e-mail
continuam disponíveis.

A publicação não está liberada como operação externa neste checkpoint. Permanecem três grupos de pendências:

1. O proprietário precisa confirmar as informações operacionais de privacidade listadas adiante.
2. A conexão GitHub/Cloudflare, os domínios autorizados do Firebase e as demais configurações de terceiros ainda
   não foram alterados nem validados em contas externas.
3. A auditoria completa ainda aponta vulnerabilidades em dependências de desenvolvimento; sua correção exigiria
   atualizações generalizadas fora deste escopo.

Não houve commit, merge, push, publicação, alteração de DNS, alteração de dados/regras reais do Firebase ou
implementação de R2.

## Alterações realizadas

- `client/src/pages/Privacy.tsx`: política pública reescrita sem observações internas, referências ao código ou
  linguagem de validação provisória.
- `client/src/components/Hero.tsx`: vídeo YouTube condicionado a consentimento explícito, com `/placeholder.svg`
  local antes da autorização.
- `client/src/lib/siteConfig.ts`: `automated.enabled` e `formspree.enabled` definidos como `false`; o vídeo usa
  o domínio de privacidade `youtube-nocookie.com` e mantém o carregamento condicionado ao consentimento.
- `client/src/components/Contact.tsx`: formulário não é renderizado enquanto Formspree estiver desativado; o
  visitante recebe os canais WhatsApp e e-mail.
- `client/src/components/ArticlesList.tsx`, `HowItWorks.tsx` e `Rights.tsx`: removidas as ações públicas para o
  atendimento automatizado desativado.
- `package.json` e `package-lock.json`: overrides pontuais para `@grpc/grpc-js@1.13.6` no caminho do Firestore e
  `websocket-driver@0.8.3`; `websocket-extensions@0.3.0` foi resolvido como dependência transitiva necessária.
- `tests/content.test.ts`: dois testes determinísticos novos para o bloqueio do vídeo e a política pública; os
  testes existentes foram preservados.

## Validação executada

Ambiente efetivamente utilizado:

- Node.js `v22.24.0` / npm `10.9.9`;
- OpenJDK `21.0.13.1`;
- emuladores Firebase com projeto demo `demo-lodi-advocacia` e dados fictícios.

| Comando | Resultado |
| --- | --- |
| `npm run check` | aprovado |
| `npm run check:tests` | aprovado |
| `npm run build` | aprovado; saída em `dist/public` |
| `npm audit --omit=dev --audit-level=high` | aprovado; 0 vulnerabilidades |
| `npm audit --audit-level=high` | executado; 27 vulnerabilidades residuais somente na árvore de desenvolvimento |
| `npm test` | aprovado: 58 testes, sem falhas |
| `npm run test:rules` | aprovado: 14 testes no Firestore Emulator |
| `git diff --check` | aprovado |
| `git fsck --full` | código de saída 0; sem objeto inválido ou corrompido |

O total executado foi 72 testes: 70 casos anteriormente homologados mais 2 casos novos. Os avisos `PERMISSION_DENIED`
dos testes de regras são as negativas esperadas nas tentativas de escrita não autorizadas. O Firebase Tools também
emitiu um aviso informativo sobre suporte futuro a Java inferior a 25; a suíte atual passou com OpenJDK 21, como
determinado.

O `git fsck --full` listou objetos dangling, mas não apontou `bad`, `missing` ou corrupção. Esses objetos não foram
removidos, pois a autorização não permite limpeza destrutiva ou reescrita do histórico.

## Política de Privacidade — texto integral publicado

### Transparência

# Política de Privacidade

Esta política informa como a Lodi Advocacia trata dados pessoais nos canais disponíveis neste site e como o visitante
pode exercer seus direitos.

Última atualização: 14 de dezembro de 2026.

### 1. Quem trata os dados

O responsável pelo atendimento é a Lodi Advocacia, representada por Dr. Pedro Henrique Monteiro Lodi, OAB/SP 210.428,
com sede em Pirassununga/SP. O canal de contato para assuntos de privacidade é o e-mail
`pedro.lodi@lodiadvocacia.com.br`.

### 2. Canais e finalidades

- **WhatsApp:** ao escolher o contato humano, o visitante é direcionado ao WhatsApp e decide quais informações
  compartilhar para receber atendimento.
- **E-mail:** as informações enviadas voluntariamente ao endereço profissional são utilizadas para responder ao
  contato e tratar a solicitação apresentada.
- **Formulário e atendimento automatizado:** esses canais estão temporariamente indisponíveis. O site não encaminha
  dados ao Formspree ou ao Chatvolt enquanto permanecerem desativados.
- **Conteúdo e administração:** o site utiliza serviços do Firebase para disponibilizar conteúdo e permitir o acesso
  administrativo autorizado.
- **Vídeo institucional:** o vídeo do YouTube somente é carregado depois que o visitante seleciona “Autorizar e
  carregar vídeo”. Antes dessa ação, o site exibe um marcador local e não solicita o vídeo ao YouTube.

### 3. Compartilhamento

Os dados são compartilhados com o provedor do canal escolhido pelo visitante. Conversas iniciadas no WhatsApp seguem
para a Meta, e o vídeo autorizado é carregado pelo YouTube/Google. O e-mail é tratado pelos serviços necessários à
entrega da mensagem. Os canais Formspree e Chatvolt permanecem desativados e, por isso, não recebem dados por este
site.

### 4. Segurança e tecnologias de terceiros

O site não utiliza ferramentas próprias de publicidade, analytics ou rastreamento identificadas nesta política.
Serviços externos podem aplicar suas próprias tecnologias quando o visitante escolhe acessá-los ou autoriza seu
carregamento. O visitante deve consultar as políticas desses serviços para conhecer suas práticas específicas.

### 5. Direitos dos titulares

O titular pode solicitar confirmação da existência de tratamento, acesso, correção, anonimização, bloqueio, eliminação,
portabilidade, informação sobre compartilhamentos e demais direitos previstos na LGPD. O pedido pode ser encaminhado
ao e-mail `pedro.lodi@lodiadvocacia.com.br`.

### 6. Contato e atualizações

Para contato geral, utilize o e-mail profissional ou o WhatsApp humano identificado no site. Esta política poderá ser
atualizada quando houver mudança nos canais, nos fluxos de atendimento ou na legislação aplicável.

**Canais de contato:** e-mail `pedro.lodi@lodiadvocacia.com.br` · WhatsApp `(19) 99939-1285`.

Referências institucionais: [LGPD](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709compilado.htm)
e [direitos dos titulares na ANPD](https://www.gov.br/anpd/pt-br/assuntos/titular-de-dados-1/direito-dos-titulares).

## Canais Formspree e Chatvolt

### Formspree

O fornecedor declara hospedagem na AWS nos Estados Unidos, TLS mínimo 1.2, criptografia AES-256 em repouso, WAF,
princípio do menor privilégio, autenticação de dois fatores, SOC 2 Type II e uso de Standard Contractual Clauses como
processador. Isso documenta controles gerais do fornecedor, mas não confirma a configuração específica da conta Lodi:
destinatários, retenção, exclusão, acesso administrativo, contrato/DPA e fluxo de atendimento.

### Chatvolt

Na política consultada, o Chatvolt declara ser provedor, enquanto o criador do chatbot responde pelos dados dos
respondentes. A política informa que as respostas podem permanecer pelo período definido pelo criador, que os dados de
chatbot são armazenados nos Estados Unidos e que pode haver tratamento por terceiros fora dos Estados Unidos e do
Brasil. A configuração concreta do bot, suas instruções, subprocessadores, retenção efetiva, exclusão e eventual uso
para treinamento não foram confirmados para este projeto.

### Decisão operacional

Como a utilização específica e segura desses canais não pôde ser confirmada, ambos permanecem temporariamente
desativados. Não há botão público do Chatvolt nem formulário Formspree renderizado; o contato humano por WhatsApp e
e-mail permanece ativo.

Para eventual reativação, o proprietário deve confirmar documentalmente: finalidade, categorias de dados, destinatários,
local de tratamento, transferências internacionais, retenção, exclusão, contrato/DPA, responsável por responder aos
titulares e configuração da conta/endpoint. A decisão de reativação deve ser acompanhada de novo teste e revisão da
política pública.

## Vulnerabilidades na árvore de dependências

Na baseline, `npm audit --omit=dev --audit-level=high` identificou 2 vulnerabilidades agregadas: 1 alta em
`@grpc/grpc-js` e 1 crítica em `websocket-driver`. A correção foi feita por overrides pontuais, sem
`npm audit fix --force`, sem atualização generalizada e sem alteração da versão do Firebase:

- `@firebase/firestore@4.9.0` continua em uso, mas seu `@grpc/grpc-js` resolvido foi fixado em `1.13.6`.
- `websocket-driver` foi fixado em `0.8.3`, que exige `websocket-extensions@0.3.0`.
- `firebase@12.1.0` e `firebase-tools@15.39.0` não foram atualizados.
- Após a instalação da árvore corrigida, tanto `npm audit --omit=dev --audit-level=high` quanto `npm audit
  --audit-level=high` retornou 0 vulnerabilidades.
- A auditoria completa (`npm audit --audit-level=high`) ainda reporta 27 vulnerabilidades na árvore total: 1 baixa,
  11 moderadas e 15 altas. Elas aparecem em ferramentas de desenvolvimento e suas dependências ascendentes, incluindo
  `firebase-tools`, `@opentelemetry/core`, `express/body-parser`, `browserslist`, `esbuild`, `glob`, `postcss`,
  `rollup`, `tar`, `uuid` e `zod`. Algumas correções propostas pelo npm envolvem `npm audit fix --force` ou versões
  breaking de ferramentas; nenhuma foi executada.

### `@grpc/grpc-js`

- Versão vulnerável na baseline: `1.9.15`; versão resolvida após a correção: `1.13.6`.
- Caminho ascendente preservado: `firebase@12.1.0` → `@firebase/firestore@4.9.0` → override de
  `@grpc/grpc-js@1.13.6`.
- Versão de desenvolvimento separada: `1.14.7`, trazida por `firebase-tools@15.39.0` através de dependências
  Google Cloud; ela não está no alerta de produção atual.
- `GHSA-5375-pq7m-f5r2` / `CVE-2026-48068`: início de stream HTTP/2 inválido pode derrubar servidor. Correções:
  `1.9.16`, `1.10.12`, `1.11.4`, `1.12.7`, `1.13.5` ou `1.14.4`.
- `GHSA-99f4-grh7-6pcq` / `CVE-2026-48069`: mensagem comprimida inválida pode derrubar cliente ou servidor. As
  mesmas linhas corrigidas acima se aplicam.
- `GHSA-m9gg-hp2v-232j` / `CVE-2026-101916`: em configuração específica, `getAuthContext` pode tratar certificado
  não autorizado como autorizado. Correções: `1.13.6` ou `1.14.5`.
- `GHSA-f596-whhp-79r4` / `CVE-2026-101915`: mensagens de erro de handlers podem ser transmitidas ao cliente.
  Correções: `1.13.6` ou `1.14.5`.

### `websocket-driver`

- Versão vulnerável na baseline: `0.7.4`; versão resolvida após a correção: `0.8.3`.
- Caminho ascendente preservado: `firebase@12.1.0` → `@firebase/database@1.1.0` → `faye-websocket@0.11.4` →
  override de `websocket-driver@0.8.3`.
- `GHSA-mp7j-qc5w-4988` / `CVE-2026-54490`: limite de recursos pode ser contornado com compressão. Correção:
  `0.7.5`.
- `GHSA-xv26-6w52-cph6` / `CVE-2026-54466`: corrupção por abuso dos cabeçalhos de comprimento. Correção: `0.7.5`.
- `GHSA-c4gv-fww2-jp3r` / `CVE-2026-140003`: DoS por cabeçalho `Sec-WebSocket-Key1` malformado. Correção:
  `0.8.0`.
- `GHSA-v36f-rjg3-3v46` / `CVE-2026-140004`: corrupção/DoS por mensagem artesanal em protocolos draft. Correção:
  `0.8.0`.
- `GHSA-9g4r-f5gq-qjrr` / `CVE-2026-140005`: DoS por frame pong único. Correção: `0.8.0`.
- `GHSA-7487-9gcw-9w8w` / `CVE-2026-140001`: exaustão de memória por fragmentos vazios. Correção: `0.8.1`.
- `GHSA-v674-7268-hvqh` / `CVE-2026-140002`: exaustão de memória após fechamento do socket. Correção: `0.8.1`.
- `GHSA-j7r2-xppq-m353` / `CVE-2026-140000`: referências persistentes a leituras TCP em pequenos fragmentos.
  Correção: `0.8.2`.
- `GHSA-mxfr-rg9v-vp3c` / `CVE-2026-144303`: crash quando dados chegam no mesmo bloco do handshake. Correção:
  `0.8.3`.
- `GHSA-pgmr-8h6h-x8vv` / `CVE-2026-144302`: exaustão de memória após o servidor enviar Close. Correção: `0.8.3`.

A menor versão única que cobre o conjunto identificado de `websocket-driver` é `0.8.3`, aplicada por override.

### Exposição efetiva verificada

O build Vite é estático. A busca no `dist/public` encontrou os nomes `@grpc/grpc-js` e `websocket-driver` ausentes,
portanto esses módulos Node não foram incorporados ao bundle servido pelo Pages. O site não executa servidor Node ou
servidor WebSocket em produção; o risco residual está na manutenção futura dos overrides e na compatibilidade de uma
eventual atualização do Firebase, não no runtime estático verificado.

## Credenciais e histórico

Verificações realizadas sem exibir valores:

- não há arquivos `.env`, certificados, chaves privadas, arquivos de service account ou nomes de arquivos de segredo
  no estado atual;
- não há esses artefatos nos nomes de arquivos encontrados no histórico Git examinado;
- não foram encontrados padrões de chaves privadas, tokens GitHub, tokens AWS ou tokens de provedores conhecidos;
- o histórico contém configurações Web do Firebase em arquivos antigos e atuais. A `apiKey` Web é um identificador
  público do SDK, não uma credencial administrativa, mas deve ter as restrições de API/domínio conferidas no Google
  Cloud/Firebase;
- o endpoint Formspree e a URL pública do bot Chatvolt são identificadores de serviço, não segredos. Como os canais
  estão desativados, o proprietário deve confirmar se deseja manter os identificadores ou revogá-los/rotacioná-los
  antes de eventual reativação;
- não foram identificadas credenciais administrativas do Firebase no repositório ou no histórico.

Dependem do proprietário: revisar/restringir a chave Web Firebase, rotacionar o endpoint Formspree se houver qualquer
indício de abuso, confirmar a conta Chatvolt e revogar/rotacionar credenciais de painel fora do Git caso tenham sido
compartilhadas em qualquer outro canal. Nenhum valor foi reproduzido neste relatório.

## Configuração prevista para implantação contínua

Configuração preparada documentalmente, sem executar alterações externas:

- Repositório GitHub: `PedroLodi2025/lodi-advocacia-site-35`;
- produção: branch `main`;
- desenvolvimento: branch `recovery/site-modernization`;
- plataforma: Cloudflare Pages;
- Node.js: 22;
- comando de build: `npm run build`;
- diretório de saída: `dist/public`;
- domínio previsto: `lodiadvocacia.com.br`;
- fallback SPA presente em `client/public/_redirects`: `/* /index.html 200`;
- R2: não implementado.

Estado local observado: `origin` aponta para o repositório acima; existe referência remota `origin/main`, mas não há
referência remota para `recovery/site-modernization`. A branch de desenvolvimento local continua em
`21a36f061b024b1bbbe151337cb2a1e6f358e421` antes das alterações S4-PUBLISH.

## Configurações Firebase, LGPD e serviços externos pendentes

- O frontend identifica o projeto Firebase `lodiadvocacia-79fd5`; `.firebaserc` continua apontando apenas para o
  projeto demo usado pelos emuladores.
- Antes do uso em produção, o proprietário deve autorizar `lodiadvocacia.com.br` e `www.lodiadvocacia.com.br` nos
  domínios autorizados do Firebase Authentication e conferir provedores OAuth, se houver.
- As regras do Firestore foram testadas no emulador e não foram alteradas nesta intervenção. Não foram feitas
  operações em dados reais.
- A política pública não inventa bases legais, prazos de retenção ou práticas não confirmadas. O proprietário precisa
  definir e documentar esses itens por fluxo, além do procedimento para responder aos titulares e eventual contato do
  encarregado.
- Formspree e Chatvolt precisam de autorização específica do proprietário, análise contratual/DPA, confirmação de
  transferências internacionais e retenção antes de qualquer reativação.
- O vídeo deve ser confirmado pelo proprietário quanto à autoria, conteúdo e autorização de incorporação. O carregamento
  só ocorre após escolha afirmativa do visitante.
- Não houve autorização de domínio, alteração de DNS, alteração de infraestrutura de e-mail ou configuração externa.

## Situação do Git e impedimentos

As alterações desta rodada estão destinadas a um único checkpoint local com a mensagem autorizada. Não haverá merge,
push ou publicação externa. O histórico não foi reescrito.

O estado é **tecnicamente preparado para uma futura publicação estática quanto aos dois alvos corrigidos**, mas a
publicação externa continua fora do escopo e depende da confirmação do proprietário sobre os itens operacionais de
privacidade, Firebase e provedores externos. A árvore de desenvolvimento deve ser atualizada em etapa própria antes
de tratar a auditoria completa como limpa; isso não foi feito por restrição expressa.

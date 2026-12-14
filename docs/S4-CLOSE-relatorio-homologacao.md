# S4-CLOSE — Relatório de homologação e prontidão para publicação

Data: 14 de dezembro de 2026<br>
Workspace: `/home/pedrolodi/Projetos/lodi-advocacia-site`<br>
Branch de desenvolvimento: `recovery/site-modernization`<br>
Baseline: `fc740b66ed2875f7b91d1b5eb24d0f0005d937b9`<br>
Commit previsto: `feat(content): improve institutional content, privacy and communication (S4)`

## 1. Resultado executivo

O checkpoint S4 está tecnicamente pronto para ser registrado localmente. A identidade visual homologada foi
preservada: `client/src/index.css`, imagens e componentes visuais da S3 não foram alterados estruturalmente.
Os arquivos protegidos de autenticação, autorização, Firebase e regras do Firestore permanecem inalterados.

A publicação antecipada permanece condicional à configuração externa no GitHub, Cloudflare Pages e Firebase
Console. Nenhuma alteração externa foi executada.

## 2. Revisão final da S4

- [`client/src/lib/siteConfig.ts`](../client/src/lib/siteConfig.ts) centraliza identidade, contatos, Formspree,
  Chatvolt, redes sociais e os quatro subdomínios jurídicos futuros.
- O Header não possui redirecionamento ativo para `bancos`, `trabalhista`, `familia` ou `consumidor`; os itens
  levam à seção interna informativa `#rights`.
- Artigos históricos mantêm seus registros e URLs no Firestore. O frontend esconde apenas a ação de artigos cujo
  host pertence a um subdomínio temporariamente indisponível.
- A rota `/privacidade` está registrada em `client/src/App.tsx`, o rodapé aponta para ela e o formulário informa
  o visitante sobre a política.
- Chatvolt e WhatsApp estão configurados, mas nenhum teste abriu os links ou enviou mensagens reais.
- O vídeo institucional continua apenas como embed do YouTube. A revisão audiovisual real depende de arquivo ou
  acesso fornecido pelo proprietário.

## 3. Dados institucionais e contatos para conferência

| Item | Valor configurado |
| --- | --- |
| Marca | Lodi Advocacia |
| Advogado | Dr. Pedro Henrique Monteiro Lodi |
| Inscrição | OAB/SP 210.428 |
| Experiência | Mais de 20 anos de atuação jurídica |
| Sede | Pirassununga/SP |
| Atendimento | Presencial e online em âmbito nacional |
| WhatsApp / telefone | (19) 99939-1285 |
| WhatsApp | `https://wa.me/5519999391285` |
| E-mail profissional | `pedro.lodi@lodiadvocacia.com.br` |
| Formspree | `https://formspree.io/f/xdkdkevp` |
| Atendimento automatizado | Chatvolt — `https://chatvolt.ai/@assistentelodi` |
| Endereço | Rua Gal. Luiz F. de Matos, 3338, Jardim Roma, Pirassununga/SP |
| Horário | Segunda a sexta-feira: 8h às 18h; sábado: 8h às 12h |
| Redes sociais | Nenhuma URL oficial identificada no frontend auditado |

O proprietário deve confirmar os dados acima antes da publicação. A configuração futura dos subdomínios mantém:

- `https://bancos.lodiadvocacia.com.br`
- `https://trabalhista.lodiadvocacia.com.br`
- `https://familia.lodiadvocacia.com.br`
- `https://consumidor.lodiadvocacia.com.br`

Todos estão marcados como indisponíveis e não são destinos públicos nesta etapa.

## 4. Política de Privacidade — texto integral implementado

### Política de Privacidade

Esta página descreve os tratamentos de dados pessoais identificados no site da Lodi Advocacia, incluindo os
serviços de terceiros atualmente conectados ao frontend.

**Versão para validação do responsável**

Os prazos de retenção, a base legal específica de cada operação e a eventual designação formal de encarregado não
estão definidos no código do site. Esses pontos devem ser confirmados antes da publicação definitiva desta política.

### 1. Quem trata os dados

O site identifica como responsável pelo atendimento a Lodi Advocacia, representada por Dr. Pedro Henrique Monteiro
Lodi, OAB/SP 210.428, com sede em Pirassununga/SP. Para assuntos de privacidade, o canal atualmente indicado é o
e-mail `pedro.lodi@lodiadvocacia.com.br`. A confirmação do responsável formal por solicitações de titulares
permanece pendente.

### 2. Dados e finalidades identificados

- **Formulário de contato:** nome, e-mail, WhatsApp opcional e mensagem são enviados ao Formspree para receber e
  responder ao contato iniciado pelo visitante.
- **WhatsApp:** ao escolher esse canal, o visitante é direcionado ao serviço da Meta e decide quais dados
  compartilhar na conversa.
- **Atendimento automatizado:** o Chatvolt é um canal automatizado separado do contato humano. As informações
  digitadas nele podem ser tratadas pelo provedor para viabilizar a conversa; seus prazos e condições devem ser
  conferidos pelo responsável antes da publicação final.
- **Firebase:** o código utiliza Firebase Authentication para o acesso administrativo e Firestore para a leitura e
  administração de artigos. O formulário público não envia seus dados ao Firebase no fluxo identificado.
- **YouTube:** o vídeo institucional é incorporado por iframe. O carregamento pode envolver requisições e
  tecnologias do Google/YouTube, conforme as configurações do navegador e do serviço.

### 3. Compartilhamento com terceiros

O compartilhamento decorre da escolha do canal ou do carregamento do recurso correspondente: os dados do formulário
são encaminhados ao Formspree; as conversas iniciadas no WhatsApp seguem para a Meta; as mensagens no Chatvolt
seguem para o provedor do atendimento automatizado; e o vídeo é carregado a partir do YouTube. O Firebase opera os
recursos administrativos descritos acima. As políticas e os locais de tratamento desses fornecedores devem ser
confirmados pelo responsável.

### 4. Bases legais, retenção e segurança

O site não afirma nesta versão uma base legal ou prazo de retenção específico que não tenha sido confirmado pelo
responsável. A definição deverá considerar a finalidade de cada fluxo, os pedidos do titular, obrigações legais e o
uso efetivo dos serviços contratados.

Não foram identificados no repositório scripts próprios de publicidade, analytics ou rastreamento. O iframe do
YouTube e os serviços externos podem utilizar tecnologias próprias, e o site atualmente não implementa um banner de
consentimento para esses recursos. A necessidade e o desenho de um mecanismo de consentimento devem ser avaliados
antes da publicação definitiva.

### 5. Direitos dos titulares

O titular pode solicitar confirmação da existência de tratamento, acesso, correção, anonimização, bloqueio,
eliminação, portabilidade, informação sobre compartilhamentos e demais direitos aplicáveis pela LGPD. O pedido pode
ser encaminhado ao e-mail `pedro.lodi@lodiadvocacia.com.br`. A resposta observará a legislação e os procedimentos
que forem confirmados pelo responsável.

### 6. Atualizações e contato

Esta política poderá ser atualizada quando os serviços, os fluxos do site ou as orientações aplicáveis mudarem. Para
contato geral, utilize o e-mail profissional ou o WhatsApp humano identificado no site.

Canais atualmente configurados: e-mail `pedro.lodi@lodiadvocacia.com.br` e WhatsApp `(19) 99939-1285`.

Referências institucionais: [LGPD — texto compilado](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709compilado.htm)
e [direitos dos titulares na ANPD](https://www.gov.br/anpd/pt-br/assuntos/titular-de-dados-1/direito-dos-titulares).

## 5. Auditoria preparatória para publicação

### Git e branches

- `origin`: `https://github.com/PedroLodi2025/lodi-advocacia-site-35.git`.
- `main` local e `origin/main`: `9a73a8a3800d25c3afeb6a704603e86b3764b7a0`.
- `recovery/site-modernization`: baseline S4 em `fc740b6`; não há referência remota publicada para essa branch.
- O histórico tem 60 commits antes do checkpoint; o commit S4-CLOSE deverá elevar o histórico para 61.
- O `git fsck --full` concluiu com código 0. Objetos dangling existentes foram reportados, sem corrupção.
- Não haverá push, merge, reescrita de histórico ou alteração de referências remotas.

### Segredos e credenciais

Não foram encontrados arquivos `.env`, chaves privadas, certificados ou credenciais administrativas no workspace ou
no histórico auditado. A configuração Firebase contém a chave pública do SDK Web, que é empacotada no frontend; não
há Admin SDK, service account ou segredo de servidor no projeto. A chave pública não deve ser tratada como segredo,
mas a proteção efetiva continua dependendo do Authentication e das regras do Firestore.

### Dependências e exposição efetiva

`npm audit --omit=dev --audit-level=high` reportou dois avisos transitive: um high em `@grpc/grpc-js` e um critical
em `websocket-driver`. Eles permanecem no lockfile e devem ser tratados em uma atualização futura de dependências.
O build estático final não contém os módulos `@grpc/grpc-js` ou `websocket-driver` como arquivos ou referências de
pacote; a exposição observada é do grafo de instalação/build, não de um servidor Node publicado pelo Cloudflare Pages.
Nenhum `npm audit fix` foi executado neste checkpoint.

### Cloudflare Pages

Configuração prevista, sem aplicação externa:

- Framework: React + Vite.
- Build command: `npm run build`.
- Output directory: `dist/public`.
- Node.js: 22.
- Branch de produção: `main`.
- Domínio: `lodiadvocacia.com.br`.
- Fallback SPA: `client/public/_redirects` com `/* /index.html 200`, copiado para `dist/public`.
- O repositório não contém `wrangler.toml`; as configurações de Pages, domínio e variáveis deverão ser feitas no
  painel Cloudflare quando autorizadas.

### Firebase e serviços externos

- O bundle usa o projeto Firebase `lodiadvocacia-79fd5`, com `authDomain` `lodiadvocacia-79fd5.firebaseapp.com`.
- O domínio oficial e `www` precisam ser conferidos/adicionados em Authentication → Settings → Authorized domains
  no Firebase Console, se ainda não estiverem autorizados.
- O `firebase.json` local aponta os testes para o projeto demo `demo-lodi-advocacia`; as regras remotas de produção
  não foram publicadas.
- Formspree, Chatvolt, WhatsApp/Meta e YouTube devem ter suas políticas, domínios autorizados, consentimento e
  configurações de produção conferidos pelo proprietário. Nenhum desses serviços recebeu alteração externa.

### Build e artefatos

O build contém apenas o site estático, fontes, imagens, `robots.txt`, `_redirects`, `index.html`, CSS e JavaScript.
Não foram encontrados mapas de source, `.env`, chaves privadas ou arquivos `.s3-visual-*` em `dist/public`.

## 6. Testes executados

Ambiente: Node.js 22 via NVM e OpenJDK 21 em `~/.local/share/jvm/openjdk-21`.

- `npm run check` — passou.
- `npm run check:tests` — passou.
- `npm run build` — passou; avisos não bloqueantes: Browserslist desatualizado e chunk JavaScript acima de 500 kB.
- `npm test` — passou com 56 testes: 14 segurança, 25 autenticação/guarda, 9 arquitetura e 8 S4.
- `npm run test:rules` — passou com 14 testes no Firebase Emulator, em projeto demo e dados fictícios.
- `git diff --check` — passou.
- `git fsck --full` — passou com código 0.

Total S4: 70 testes aprovados, sem exclusões injustificadas.

## 7. Pendências e impedimentos

1. A autorização do domínio oficial no Firebase Console e as configurações do Cloudflare Pages ainda dependem de
   operação externa autorizada.
2. Bases legais, retenção, encarregado LGPD, consentimento para YouTube e políticas dos provedores precisam de
   confirmação do proprietário.
3. O vídeo institucional ainda não foi avaliado audiovisual e documentalmente porque só há um embed no repositório.
4. Os dois avisos transitive do `npm audit` devem ser remediados em etapa própria de dependências, sem alteração
   neste checkpoint.

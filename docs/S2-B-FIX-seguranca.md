# S2-B-FIX — Segurança, Autenticação e Autorização (Documentação Vigente)

**Projeto**: Lodi Advocacia
**Etapa**: S2-B-FIX (corretiva da S2-B, cronograma v1.2)
**Data**: 11 de dezembro de 2026
**Fonte oficial das regras**: [`/firestore.rules`](../../firestore.rules)

Este documento substitui, para fins de operação e auditoria, as seções da documentação S2-B
referentes a regras do Firestore, execução de testes e provisionamento de privilégios.

---

## 1. Ambiente de testes e versões efetivamente utilizadas

| Ferramenta | Versão utilizada | Observação |
|---|---|---|
| Node.js | **22.24.0 LTS** | Instalado via `nvm` no espaço do usuário. O Node do sistema (`/usr/bin/node v18.19.1`) permaneceu intacto. |
| npm | 10.9.9 | Fornecido pelo Node 22 do `nvm`. |
| OpenJDK | **Eclipse Temurin 21.0.13.1+2 LTS** | Instalado isoladamente em `~/.local/share/jvm/openjdk-21`. |
| firebase-tools | 15.39.0 | devDependency local (`npx firebase`). |
| Firebase JS SDK | 12.19.0 (resolvido de `firebase@^12.1.0`) | Aplicação e testes. |
| @firebase/rules-unit-testing | **5.0.2** | Compatível com `firebase@^12` (peer `firebase ^12.0.0`). |
| Firestore Emulator | cloud-firestore-emulator v1.22.0 | Baixado pelo Firebase CLI. |
| jsdom | 31.x | devDependency — DOM para testar o hook React real. |
| @testing-library/react | 16.x | devDependency — renderização do componente real. |

Projeto utilizado nos testes: **`demo-lodi-advocacia`** (prefixo `demo-` → o SDK não acessa
serviços reais; `singleProjectMode` habilitado em `firebase.json`).

Portas utilizadas pelo emulador (verificadas previamente e livres, sem conflito com Lodis Juris /
Lodis Agent Studio): Firestore `8085`, Auth `9099`, Hub `4400`, Logging `4500`, WebSocket UI `9150`.

---

## 2. Instalação reproduzível do OpenJDK 21 (isolada, sem root)

Executado com autorização expressa do proprietário. Nenhuma variável global, `.bashrc`/`.profile`
ou pacote do sistema foi alterado.

```bash
mkdir -p "$HOME/.local/share/jvm"
cd "$HOME/.local/share/jvm"

# 1. Metadados oficiais (Adoptium API) — distribuição Eclipse Temurin 21 LTS
curl -s "https://api.adoptium.net/v3/assets/latest/21/hotspot?architecture=x64&image_type=jdk&os=linux&vendor=eclipse"
#    Pacote: OpenJDK21U-jdk_x64_linux_hotspot_21.0.13.1_2.tar.gz
#    SHA-256 oficial: bb8a93f9ae6e7a693b2b721e85dbeff26ae1a77447985a8d7afcdd9c7cf6222e

# 2. Download e verificação de integridade
curl -sL -o temurin21.tar.gz \
  "https://github.com/adoptium/temurin21-binaries/releases/download/jdk-21.0.13.1%2B2/OpenJDK21U-jdk_x64_linux_hotspot_21.0.13.1_2.tar.gz"
echo "bb8a93f9ae6e7a693b2b721e85dbeff26ae1a77447985a8d7afcdd9c7cf6222e  temurin21.tar.gz" | sha256sum -c -

# 3. Extração
tar -xzf temurin21.tar.gz
mv "jdk-21.0.13.1+2" openjdk-21
rm -f temurin21.tar.gz

# 4. Validação
"$HOME/.local/share/jvm/openjdk-21/bin/java" -version
# openjdk version "21.0.13.1" 2026-11-17 LTS (Eclipse Temurin-21.0.13.1+2)
```

`JAVA_HOME` e `PATH` são definidos **apenas** no processo de execução dos testes (ver
`scripts/test-rules.sh`). O Java 17 do IRPF e o Java 8 do PJe permaneceram inalterados.

### Node.js 22 via nvm (sem alterar a versão global)

```bash
. "$HOME/.nvm/nvm.sh"
nvm install 22      # instala v22.24.0 no diretório do usuário
nvm use 22          # escopo do shell atual
```

O repositório inclui `.nvmrc` com `22` para reprodutibilidade.

---

## 3. Dependências adicionadas e justificativa

Todas em `devDependencies` (nenhuma dependência de runtime foi adicionada):

| Pacote | Versão | Justificativa |
|---|---|---|
| `firebase-tools` | ^15.39.0 | Execução do Firebase Emulator Suite (Firestore) e comando `emulators:exec`. |
| `@firebase/rules-unit-testing` | ^5.0.2 | Asserções `assertSucceeds` / `assertFails` contra as regras reais no emulador. A versão 5.x é a compatível com `firebase@^12`; a 6.x exigiria `firebase@^13` (conflito `ERESOLVE`). |
| `jsdom` | ^31.2.0 | DOM necessário para renderizar o hook/componente React reais em Node. |
| `@testing-library/react` | ^16.3.3 | Renderização e `act()` para exercitar a implementação real de autenticação. |
| `@testing-library/dom` | ^10.4.2 | Peer dependency da testing-library. |

Nenhuma instalação global foi realizada. Nenhum `--force` ou `--legacy-peer-deps` foi usado.

---

## 4. Decisões finais das regras do Firestore

Arquivo versionado: [`/firestore.rules`](../../firestore.rules).

1. **Negação por padrão**: `match /{document=**} { allow read, write: if false; }` bloqueia
   qualquer coleção não prevista.
2. **Autorização administrativa por UID + perfil protegido**:
   `isAdmin()` exige `request.auth != null`, existência de `/users/{uid}` e `role == "admin"`.
   Nenhuma decisão depende de e-mail.
3. **Leitura pública de artigos**: `allow read: if true` em `/articles/{id}`, preservando o modelo.
4. **Escrita de artigos apenas por administradores confirmados**, com validação de payload.
5. **Coleção `users` sem escrita por clientes**: `allow create, update, delete: if false;`.
   Provisionamento e revogação são exclusivos do Firebase Console / Admin SDK. Isso impede
   autoatribuição de privilégios e elevação por qualquer cliente, inclusive administradores.
6. **Leitura do próprio perfil**: `allow read: if isAuthenticated() && request.auth.uid == userId;`
   (necessária para a interface confirmar a autorização). Perfis alheios não são legíveis.
7. **Validação de campos de artigos**:
   - Obrigatórios: `title` (1–300), `description` (1–5000), `category` (1–100).
   - Opcionais: `date` (≤40), `button_text` (≤100), `user_id` (≤128), `url`, `image_url`,
     `created_at`/`updated_at` como `timestamp`.
   - `create`: `keys().hasOnly([...])` — nenhum campo desconhecido é aceito.
   - `update`: `diff().affectedKeys().hasOnly([...])` — não permite introduzir campos novos,
     mas preserva campos legados já existentes no documento.
8. **URLs externas**: apenas `https://…` ou string vazia para novos valores. Protocolos inseguros
   (`javascript:`, `data:`, `vbscript:`, `file:`, `http:`) são rejeitados. Em atualizações, um valor
   `http://` legado é tolerado **somente se permanecer inalterado**, viabilizando a edição de
   artigos históricos sem reescrever o link.
9. **Compatibilidade histórica**: nenhum campo novo é obrigatório; campos opcionais ausentes
   continuam válidos; documentos antigos podem ser editados e migrados para `https`.
10. **Artigos não publicados**: o modelo atual **não possui** campo de publicação
    (`published`/`status`). Toda a coleção `articles` é conteúdo público institucional. Essa
    premissa deve ser confirmada pelo proprietário; caso venha a existir conteúdo não publicado,
    as regras precisarão de um filtro de leitura adicional.

---

## 5. Execução dos testes (comandos reproduzíveis)

```bash
# 1. Suíte determinística (sem emulador)
npm run test:deterministic

# 2. Implementação real de autenticação (React + jsdom, Firebase mockado nas fronteiras)
npm run test:auth

# 3. Regras reais no Firebase Emulator Suite (requer Java 21+)
npm run test:rules

# 4. Tudo exceto o emulador
npm test
```

`npm run test:rules` usa `scripts/test-rules.sh`, que:
- localiza o JDK em `$JAVA_HOME` ou `~/.local/share/jvm/openjdk-21`;
- valida que a versão é ≥ 21;
- executa `firebase emulators:exec --project demo-lodi-advocacia --only firestore …`;
- carrega o arquivo real `firestore.rules` no emulador.

### Sobre mensagens "evaluation error" no log do emulador

Em requisições **negadas**, o Firestore Emulator, ao montar a mensagem de erro detalhada
(`verboseError`), reavalia as regras em um contexto sem `request.auth`, o que produz
`evaluation error at L…` apontando para `$(database)`/`$(request.auth.uid)`. Trata-se de um
artefato do relatório de negação: o resultado da requisição continua sendo corretamente negado.
Requisições permitidas (administrador legítimo) não geram essa mensagem — verificado nos testes
6 e 11 da suíte de regras.

---

## 6. Provisionamento e revogação de privilégios (somente proprietário)

1. **Criar/garantir o usuário** no Firebase Authentication e copiar o UID.
2. **Criar o documento** `/users/{UID}` no Firestore Console com:
   - `email`: e-mail do administrador
   - `role`: `"admin"`
   - `username`: nome de exibição
3. **Somente depois** publicar as regras (evita bloqueio administrativo).
4. **Revogar acesso**: alterar `role` para `"user"` ou excluir o documento no Console. A revogação
   passa a valer imediatamente nas regras e na interface (listener em tempo real no hook).

Nunca versionar senhas. A senha administrativa deve ser forte (≥ 12 caracteres) e rotacionada
pelo proprietário no Console.

---

## 7. Aplicação e reversão das regras remotas (procedimento reservado ao proprietário)

> A S2-B-FIX **não** altera regras remotas. O procedimento abaixo é para execução futura.

### Aplicação
1. Confirmar no Console que `/users/{UID}` do administrador legítimo existe com `role: "admin"`.
2. Abrir Firestore Database → Rules, colar o conteúdo de `firestore.rules` e publicar.
3. Validar em aba anônima: leitura de artigos funciona; login administrativo funciona;
   criação/edição/exclusão de artigo funciona; acesso a `/admin` por usuário comum é negado.

### Reversão e contingência (procedimento restritivo)

> **Regra absoluta:** é proibido publicar regras permissivas de emergência (por exemplo,
> `allow write: if request.auth != null`) ou qualquer regra não previamente verificada.
> A reversão somente pode utilizar um conjunto de regras **previamente auditado e validado
> como seguro** (o último ruleset homologado, disponível no histórico de versões do Console).
> Se não houver versão auditada disponível, aplica-se a contingência restritiva abaixo.

1. **Reversão preferencial:** Firestore Database → Rules → histórico de versões → restaurar
   a última versão **previamente verificada como segura** (idealmente o ruleset da S2-B-FIX).
2. **Contingência restritiva** (somente se a versão auditada não estiver disponível): manter o
   site público operacional em modo somente leitura, preservando a leitura de artigos e
   bloqueando todas as escritas:
   ```javascript
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /{document=**} { allow read, write: if false; }
       match /articles/{article} {
         allow read: if true;
         allow write: if false;
       }
       match /users/{userId} {
         allow read, write: if false;
       }
     }
   }
   ```
   Efeito: artigos continuam visíveis ao público; toda escrita e todo o painel administrativo
   ficam bloqueados (fail-closed) até a correção da causa.
3. Corrigir a causa (UID/role do administrador) e reaplicar o ruleset auditado.
4. Registrar no histórico operacional a versão publicada, a data e o responsável.

---

## 8. Credenciais históricas

As credenciais administrativas em texto plano foram removidas dos arquivos atuais, mas
**permanecem no histórico Git** (57 commits anteriores). O histórico não foi reescrito nesta etapa.

**Pendência obrigatória do proprietário:** considerar a senha histórica **comprometida** e
**rotacioná-la** (Firebase Authentication e qualquer serviço onde tenha sido reutilizada)
**antes da homologação de produção**. Enquanto a rotação não ocorrer, a credencial histórica deve
ser tratada como pública. Nenhuma senha real é reproduzida nesta documentação.

---

## 9. Riscos remanescentes

1. **Histórico Git** com credenciais antigas (requer **rotação obrigatória** pelo proprietário
   antes da homologação de produção).
2. **Regras remotas ainda não publicadas** — a proteção efetiva em produção depende da publicação
   pelo proprietário (as regras locais já estão validadas no emulador).
3. **Dependências legadas** (Express/PostgreSQL/Drizzle/Multer/Sharp) mantêm vulnerabilidades de
   `npm audit`; o backend está inativo e sua remoção pertence à S2-C.
4. **Premissa de publicação irrestrita da coleção `articles`** — o modelo atual não possui campo
   de publicação; todos os documentos da coleção são tratados como públicos. Esta premissa é
   **condicionada à homologação de produção**: se for identificado qualquer documento que não
   deva ser público, as regras deverão receber filtro de leitura adicional antes da publicação.
5. **Versão estática legada (`static/`)** — usava modelo camelCase próprio (`imageUrl`,
   `buttonText`, `createdAt`) incompatível com o modelo canônico e com as regras atuais.
   **Removida na S2-C** (ver docs/S2-C-arquitetura-estatica.md); recuperável pelo histórico Git.
6. **Frontend não é barreira de segurança** — a autorização efetiva de escrita é garantida pelas
   regras do Firestore; a interface apenas reflete o estado confirmado.
---

## 10. Endurecimento de sessão (S2-B-CLOSE)

Ajustes finais aplicados ao hook `client/src/hooks/useAuth.tsx`, cobertos por testes
automatizados da implementação real:

1. **`includeMetadataChanges: true`** no listener do perfil (`onSnapshot`), necessário para
   detectar eventos exclusivamente de cache (perda de conectividade).
2. **Cache nunca concede nem mantém privilégios**: qualquer snapshot com `metadata.fromCache`
   suspende imediatamente a autorização administrativa (interface bloqueada), sem revogar a
   sessão. Quando o servidor volta a confirmar o perfil, o acesso é restaurado automaticamente.
3. **Epoch de sessão**: cada evento de `onAuthStateChanged` incrementa um contador. Callbacks,
   erros e timers de sessões anteriores são descartados — inclusive quando o **mesmo UID**
   realiza novo login. Respostas atrasadas não reativam privilégios de uma sessão encerrada.
4. **Token de tentativa de login**: respostas assíncronas de um login substituído (por logout ou
   por outra tentativa) são descartadas e não encerram a sessão posterior.
5. **Bloqueio imediato no logout**: `signOut()` invalida a sessão corrente e limpa o estado
   administrativo **antes** de aguardar o SDK, impedindo qualquer janela de acesso durante o
   encerramento.

Cobertura específica (ver `tests/auth-state.test.ts`): A16 (`includeMetadataChanges`),
A17 (cache após perda de conectividade), A18 (mesmo UID em novo login), A19 (bloqueio imediato
no logout), A20 (timer de sessão anterior descartado), A21 (resposta obsoleta de login).
Total da suíte de autenticação: **25 testes**.

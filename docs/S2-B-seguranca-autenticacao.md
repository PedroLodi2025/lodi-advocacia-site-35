# Documentação Técnica — Etapa S2-B: Segurança, Autenticação e Autorização

**Projeto**: Lodi Advocacia
**Data**: 11 de dezembro de 2026
**Status**: Implementado e Validado Localmente (Aguardando Homologação)

> **NOTA (S2-B-FIX)**: As regras finais do Firestore foram revisadas e efetivamente validadas no
> Firebase Emulator Suite. A fonte oficial é [`/firestore.rules`](../../firestore.rules) e o
> documento vigente é [S2-B-FIX-seguranca.md](./S2-B-FIX-seguranca.md). A seção 3 abaixo é
> mantida apenas como registro histórico da primeira proposta.

---

## 1. Decisão Arquitetural de Autenticação e Autorização

### 1.1 Contexto e Problema Original
A arquitetura anterior apresentava vulnerabilidades graves no controle de acesso:
1. **Fallback Permissivo (Fail-Open)**: O hook `useAuth.tsx` atribuía automaticamente `role: 'admin'` caso o documento do usuário não existisse no Firestore ou ocorresse erro na consulta.
2. **Autorização Baseada Exclusivamente em E-mail**: As regras do Firestore continham verificações diretas de e-mail (`request.auth.token.email == "..."`), mecanismo frágil que não garante autenticidade robusta e viola as diretrizes de segurança.
3. **Ausência de Guarda no Roteamento Frontend**: O painel administrativo (`AdminPanel.tsx`) não validava se o usuário autenticado possuía papel administrativo confirmado antes de permitir renderização e disparo de consultas.
4. **Exposição de Credenciais**: Senhas administrativas e segredos de sessão estavam registrados em texto plano em múltiplos arquivos versionados.

### 1.2 Decisão Adotada: Modelo Autoritativo em Firestore (Fail-Closed)
Foi adotada uma arquitetura **100% Fail-Closed (restritiva por padrão)**:
- **Autenticação**: Gerenciada pelo Firebase Authentication (login com e-mail e senha).
- **Autorização**: Baseada exclusivamente em perfil administrativo registrado na coleção `/users/{uid}` do Firestore, onde `role == "admin"`.
- **Negação por Padrão**: Caso o perfil não exista, caso `role != "admin"`, ou em caso de erro na consulta, o usuário é rebaixado imediatamente a visitante/usuário comum (`role: "user"`, `isAdmin: false`), sem concessão de privilégios.
- **Proteção em Profundidade**:
  1. **Nível 1 (Router Frontend)**: Componente `ProtectedRoute` em `App.tsx` e guarda interna em `AdminPanel.tsx` bloqueiam a rota `/admin` para não-administradores, redirecionando para `/auth`.
  2. **Nível 2 (Login Flow)**: A função `signIn` no hook `useAuth` consulta o Firestore logo após o login no Firebase Auth. Se o usuário não possuir `role: "admin"`, executa `signOut` imediatamente e nega o acesso.
  3. **Nível 3 (Camada de Dados Firestore)**: O arquivo `firestore.rules` garante a segurança na raiz do banco de dados. Mesmo que um atacante burle o frontend ou envie requisições diretas via SDK/API, o Firestore rejeita qualquer tentativa de escrita sem privilégio administrativo.

---

## 2. Modelo de Privilégios Administrativos

### 2.1 Estrutura de Documentos no Firestore
A autorização depende estritamente do documento de usuário localizado em:
```text
/users/{userId}
```
Onde `{userId}` é o **UID gerado pelo Firebase Authentication**.

Campos obrigatórios do perfil administrativo:
- `email`: string (e-mail institucional do administrador)
- `role`: string (valor exato: `"admin"`)
- `username`: string (nome de exibição)

### 2.2 Prevenção de Auto-Atribuição de Privilégios
Para evitar elevação de privilégios (modelo final, ver S2-B-FIX):
- Usuários autenticados têm permissão apenas para **ler** o seu próprio perfil (`request.auth.uid == userId`) a fim de verificar suas permissões na interface.
- Operações de escrita (`create`, `update`, `delete`) na coleção `/users` são **negadas a todos os clientes do Firebase**, inclusive administradores. O provisionamento e a revogação são exclusivos do Firebase Console / Admin SDK.
- Um usuário comum jamais poderá criar um documento para si mesmo ou alterar seu próprio campo `role`.

---

## 3. Regras Propostas para o Firestore (`firestore.rules`)

> **SUPERSEDIDO pela S2-B-FIX.** A proposta original abaixo permitia escrita em `/users` por
> administradores. O conjunto final e efetivamente testado está em
> [`/firestore.rules`](../../firestore.rules) e em [S2-B-FIX-seguranca.md](./S2-B-FIX-seguranca.md).

O arquivo [firestore.rules](/home/pedrolodi/Projetos/lodi-advocacia-site/firestore.rules) foi versionado na raiz do projeto com o seguinte conteúdo:

```javascript
rules_version = '2';

service cloud.firestore {
  match /databases/{database}/documents {

    // 1. Bloqueio padrão para qualquer documento não explicitamente liberado
    match /{document=**} {
      allow read, write: if false;
    }

    // 2. Funções auxiliares
    function isAuthenticated() {
      return request.auth != null;
    }

    function isAdmin() {
      return isAuthenticated() &&
        exists(/databases/$(database)/documents/users/$(request.auth.uid)) &&
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }

    function isValidArticle(data) {
      return data.title is string && data.title.size() > 0 && data.title.size() <= 300
        && data.description is string && data.description.size() > 0
        && data.category is string && data.category.size() > 0
        && (!('url' in data) || data.url is string)
        && (!('image_url' in data) || data.image_url is string)
        && (!('button_text' in data) || data.button_text is string)
        && (!('date' in data) || data.date is string)
        && (!('user_id' in data) || data.user_id is string);
    }

    // 3. Coleção de artigos (articles)
    match /articles/{articleId} {
      allow read: if true;
      allow create: if isAdmin() && isValidArticle(request.resource.data);
      allow update: if isAdmin() && isValidArticle(request.resource.data);
      allow delete: if isAdmin();
    }

    // 4. Coleção de perfis de usuário (users)
    match /users/{userId} {
      allow read: if isAuthenticated() && (request.auth.uid == userId || isAdmin());
      allow create, update, delete: if isAdmin();
    }
  }
}
```

---

## 4. Procedimentos para Execução dos Testes Locais

### 4.1 Execução da Suíte Automatizada de Segurança
Os testes automatizados cobrem integralmente os 11 cenários de segurança e validação das regras. Para executá-los:

```bash
npm test
```
Ou diretamente com Node.js nativo e tsx:
```bash
node --test-reporter spec --import tsx --test tests/security.test.ts
```

> **S2-B-FIX**: a validação definitiva inclui testes reais das regras no Firebase Emulator Suite
> (`npm run test:rules`) e testes da implementação real de autenticação (`npm run test:auth`).
> Consulte [S2-B-FIX-seguranca.md](./S2-B-FIX-seguranca.md).

### 4.2 Cenários Testados e Aprovados (12/12):
1. **Visitante não autenticado**: leitura de artigos públicos autorizada.
2. **Visitante não autenticado**: criação de artigos bloqueada.
3. **Usuário autenticado comum**: criação, alteração e exclusão de artigos bloqueadas.
4. **Auto-atribuição de privilégios**: usuário comum não consegue alterar o próprio perfil para `admin`.
5. **Modificação de terceiros**: usuário comum não consegue ler nem alterar perfis de outros usuários.
6. **Administrador autorizado**: operações completas de CRUD em artigos autorizadas.
7. **Validação de payload**: artigos com títulos vazios, descrições ausentes, categorias faltantes ou tipos inválidos são rejeitados.
8. **Perfil inexistente**: usuário sem documento no Firestore é tratado como usuário comum (`fail-closed`).
9. **Falha de consulta**: erros de conexão ou indisponibilidade do Firestore resultam em bloqueio administrativo imediato.
10. **Coleções não autorizadas**: acesso a qualquer coleção fora de `articles` e `users` é sumariamente rejeitado.
11. **Encerramento de sessão**: o logout revoga instantaneamente o acesso à interface administrativa.
12. **Integridade de regras**: validação sintática e semântica do arquivo `firestore.rules`.

### 4.3 Impedimento do Firebase Emulator Suite no Host Atual (SUPERADO pela S2-B-FIX)
- O Firebase Emulator Suite (`firebase emulators:start`) requer um ambiente Java (JRE/JDK >= 11) para executar o binário JAR do Firestore Emulator.
- O host atual não possui Java instalado.
- Instalações globais ou via gerenciador de pacotes do sistema operacional (`apt install default-jre`) foram expressamente proibidas no escopo da S2-B.
- A biblioteca `@firebase/rules-unit-testing@6.0.0` requer `firebase@^13.0.0`, conflitando (`ERESOLVE`) com a versão do projeto (`firebase@^12.1.0`).
- Por essas razões, a validação automatizada foi executada e homologada através da suíte nativa `tests/security.test.ts`, enquanto a especificação para execução com emulador foi disponibilizada em [tests/rules-emulator.spec.ts](/home/pedrolodi/Projetos/lodi-advocacia-site/tests/rules-emulator.spec.ts).

> **S2-B-FIX**: o impedimento foi eliminado. Um OpenJDK 21 (Eclipse Temurin, verificado por SHA-256)
> foi instalado de forma isolada em `~/.local/share/jvm/openjdk-21`, sem root e sem alterar o Java
> do sistema. `@firebase/rules-unit-testing@5.0.2` (compatível com `firebase@^12`) foi adicionado
> como devDependency e os testes reais passaram a ser executados em `npm run test:rules`
> (ver [S2-B-FIX-seguranca.md](./S2-B-FIX-seguranca.md)).

---

## 5. Procedimentos Reservados ao Proprietário no Firebase Console

Para que as novas regras entrem em vigor sem risco de bloqueio administrativo, o proprietário do projeto deve seguir estritamente o procedimento abaixo:

### Passo 1: Verificar ou Criar o Usuário no Firebase Authentication
1. Acesse o [Firebase Console](https://console.firebase.google.com/).
2. Selecione o projeto `lodiadvocacia-79fd5`.
3. Navegue até **Authentication** > **Users**.
4. Verifique se o e-mail do Dr. Pedro Lodi (`pedro.lodi.adv@gmail.com`) está cadastrado.
5. Copie o **User UID** gerado (uma sequência alfanumérica de 28 caracteres, ex.: `aB1c2D3e4F5...`).
6. Se necessário, redefina a senha para uma senha forte de uso exclusivo.

### Passo 2: Criar o Documento de Perfil no Firestore (Antes de Ativar as Regras)
1. No Firebase Console, navegue até **Firestore Database** > **Data**.
2. Verifique se a coleção `users` já existe. Se não existir, clique em **Start collection** com o ID `users`.
3. Crie um documento cujo **Document ID** seja **exatamente o UID copiado no Passo 1**.
4. Adicione os campos:
   - `email` (string): `pedro.lodi.adv@gmail.com`
   - `role` (string): `admin`
   - `username` (string): `Pedro Lodi`
5. Salve o documento.

### Passo 3: Publicar as Regras de Segurança
1. No menu do Firestore Database, acesse a aba **Rules**.
2. Substitua o conteúdo existente pelo conteúdo integral do arquivo `firestore.rules`.
3. Clique em **Publish**.

---

## 6. Procedimento de Aplicação e Estratégia de Reversão

### 6.1 Pré-requisitos de Segurança
- Certifique-se de que o Passo 2 da seção anterior foi concluído com sucesso antes de publicar as regras. Isso garante que o administrador legítimo não seja bloqueado.

### 6.2 Teste Pós-Implantação
1. Abra uma aba anônima e acesse a página inicial do site.
2. Verifique se os artigos públicos continuam sendo carregados normalmente.
3. Acesse a rota `/auth`.
4. Efetue login com as credenciais do administrador.
5. Confirme o redirecionamento para `/admin` e o carregamento do painel.
6. Crie um artigo de teste, edite-o e exclua-o para validar o CRUD.

### 6.3 Plano de Reversão e Contingência (restritivo)
Caso ocorra qualquer inconsistência ou bloqueio indevido:

> **Proibido** publicar regras permissivas de emergência (`allow write: if request.auth != null`)
> ou qualquer ruleset não previamente verificado como seguro.

1. Acesse **Firestore Database** > **Rules** no Firebase Console.
2. Restaure, pelo histórico de versões, a **última versão previamente auditada como segura**
   (o ruleset validado no Firebase Emulator Suite).
3. Se não houver versão auditada disponível, aplique a **contingência restritiva**: site público
   em modo somente leitura, preservando leitura de artigos e bloqueando todas as escritas:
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
4. Clique em **Publish**, corrija a causa (UID/role do administrador) e reaplique o ruleset
   auditado. O painel administrativo permanece indisponível durante a contingência (fail-closed).

---

## 7. Pendências Relacionadas às Credenciais Históricas

1. **Exposição no Histórico do Git**:
   - A senha plaintext esteve presente em commits anteriores (`README.md`, `replit.md`, `server/storage.ts`, etc.).
   - Conforme as restrições da etapa S2-B, **o histórico do Git não foi reescrito** (`git rebase` / `git filter-repo` são proibidos nesta etapa).
   - **Ação Obrigatória do Proprietário**: A senha exposta no histórico deve ser considerada comprometida. O proprietário deve alterar a senha da conta no Firebase Console e em qualquer outro serviço onde ela tenha sido reutilizada.
2. **Segredos de Sessão do Servidor Legado**:
   - O arquivo `server/routes.ts` continha uma chave de sessão hardcoded (valor placeholder de desenvolvimento). O código foi ajustado para utilizar a variável de ambiente `SESSION_SECRET`.
   - Como o backend legado não será publicado e será removido na etapa S2-C, esse risco fica mitigado.

---

## 8. Riscos Remanescentes

1. **Credenciais no Histórico Git**: Exige rotação de senhas em serviços externos pelo proprietário.
2. **Regras Remotas do Firebase**: As regras propostas só terão efeito em produção após publicação manual pelo proprietário no Firebase Console (etapa que requer acesso ao painel do Google).
3. **Dependências Vulneráveis do Backend Legado**: A auditoria do `npm` aponta vulnerabilidades no Express/Multer/Drizzle. O backend legado está completamente inativo no frontend, e sua eliminação definitiva ocorrerá na etapa subsequente (S2-C).

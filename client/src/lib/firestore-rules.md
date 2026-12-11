# Firebase Firestore Security Rules

Fonte oficial e única das regras: [`/firestore.rules`](../../firestore.rules).
Este documento é apenas uma referência de leitura; em caso de divergência, vale o arquivo versionado.

Regras propostas (validadas no Firebase Emulator Suite, projeto fictício `demo-lodi-advocacia`):

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // 1. Negação de acesso por padrão (fail-closed)
    match /{document=**} {
      allow read, write: if false;
    }

    function isAuthenticated() {
      return request.auth != null;
    }

    function adminProfilePath() {
      return /databases/$(database)/documents/users/$(request.auth.uid);
    }

    function isAdmin() {
      return isAuthenticated()
        && exists(adminProfilePath())
        && get(adminProfilePath()).data.role == 'admin';
    }

    function allowedArticleFields() {
      return [
        'title', 'description', 'category', 'date', 'button_text',
        'url', 'image_url', 'user_id', 'created_at', 'updated_at'
      ];
    }

    function isSafeUrl(value) {
      return value == ''
        || (value is string && value.matches('^https://.+$'));
    }

    function isAllowedUrlOnUpdate(newValue, oldValue) {
      return isSafeUrl(newValue)
        || (newValue is string
            && oldValue is string
            && newValue == oldValue
            && newValue.matches('^https?://.+$'));
    }

    function isValidArticleFields(data, oldUrl, oldImageUrl) {
      let title = data.get('title', '');
      let description = data.get('description', '');
      let category = data.get('category', '');
      let date = data.get('date', '');
      let buttonText = data.get('button_text', '');
      let userId = data.get('user_id', '');
      let url = data.get('url', '');
      let imageUrl = data.get('image_url', '');

      return title is string && title.size() > 0 && title.size() <= 300
        && description is string && description.size() > 0 && description.size() <= 5000
        && category is string && category.size() > 0 && category.size() <= 100
        && date is string && date.size() <= 40
        && buttonText is string && buttonText.size() <= 100
        && userId is string && userId.size() <= 128
        && isAllowedUrlOnUpdate(url, oldUrl)
        && isAllowedUrlOnUpdate(imageUrl, oldImageUrl)
        && (!('created_at' in data) || data.created_at is timestamp)
        && (!('updated_at' in data) || data.updated_at is timestamp);
    }

    match /articles/{articleId} {
      allow read: if true;

      allow create: if isAdmin()
        && request.resource.data.keys().hasOnly(allowedArticleFields())
        && isValidArticleFields(request.resource.data, '', '');

      allow update: if isAdmin()
        && request.resource.data.diff(resource.data).affectedKeys().hasOnly(allowedArticleFields())
        && isValidArticleFields(
             request.resource.data,
             resource.data.get('url', ''),
             resource.data.get('image_url', '')
           );

      allow delete: if isAdmin();
    }

    match /users/{userId} {
      allow read: if isAuthenticated() && request.auth.uid == userId;
      allow create, update, delete: if false;
    }
  }
}
```

## Passos para Configuração (somente pelo proprietário)

1. Acesse https://console.firebase.google.com/
2. Selecione o projeto: `lodiadvocacia-79fd5`
3. Acesse Firestore Database > Rules
4. Substitua as regras existentes pelo conteúdo de `firestore.rules`
5. Clique em "Publish"

> Pré-requisito obrigatório: o documento `/users/{UID}` do administrador legítimo deve existir
> com `role: "admin"` **antes** da publicação das regras, para evitar bloqueio administrativo.

## Configuração do Administrador (Firebase Console / Admin SDK)

1. Acesse Authentication > Users
2. Clique em "Add user"
3. Email: [email do administrador]
4. Senha: [senha forte, mínimo 12 caracteres — nunca versionar]
5. Salve o usuário e copie o UID gerado

## Cadastro Obrigatório do Perfil no Firestore (somente via Console)

Em Firestore Database > Data:
1. Coleção: `users`
2. Document ID: [o UID do usuário administrador criado no Authentication]
3. Campos:
   - `email`: [email do administrador]
   - `role`: `"admin"` (obrigatório para autorização administrativa)
   - `username`: `"Pedro Lodi"`

> A coleção `users` **não aceita escrita de nenhum cliente do Firebase** (nem de administradores).
> Provisionamento e revogação de privilégios são exclusivos do Firebase Console / Admin SDK.
> Para revogar acesso, altere `role` para `"user"` ou remova o documento — a revogação passa a
> valer imediatamente nas regras e na interface (listener em tempo real).
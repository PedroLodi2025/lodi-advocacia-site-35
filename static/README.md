# Lodi Advocacia - Site Estático

Este diretório contém uma implementação estática legada da Lodi Advocacia, mantida para
referência. **A aplicação oficial é a React + Vite em `client/`.**

> ⚠ **Aviso de compatibilidade (S2-B):** esta versão estática utiliza um modelo de dados
> próprio em camelCase (`imageUrl`, `buttonText`, `createdAt`, `updatedAt`) e grava `url: null`.
> Esse formato **não é aceito** pelas regras de segurança atuais de
> [`/firestore.rules`](../../firestore.rules), que exigem o modelo canônico (`image_url`,
> `button_text`, `created_at`, `updated_at`) e URLs `https` ou vazias.
> Portanto, **não publique esta pasta com o ruleset da S2-B**. A consolidação/remoção desta
> versão legada pertence à etapa S2-C.

## Configuração do Firebase

### 1. Criar Projeto Firebase

1. Acesse [Firebase Console](https://console.firebase.google.com/)
2. Clique em "Criar projeto"
3. Nomeie o projeto

### 2. Configurar Authentication

1. No console Firebase, vá em **Authentication**
2. Clique na aba **Sign-in method**
3. Habilite **Email/Password**
4. Na aba **Users**, adicione um usuário administrativo:
   - Email: [e-mail do administrador]
   - Senha: [senha forte — nunca versionar]

### 3. Configurar Firestore Database

1. Vá em **Firestore Database**
2. Clique em **Criar banco de dados**
3. Escolha **Iniciar no modo de produção**
4. Selecione uma localização próxima (southamerica-east1)

### 4. Configurar Regras de Segurança

**Não utilize regras permissivas.** A única fonte autorizada de regras é
[`/firestore.rules`](../../firestore.rules), validada no Firebase Emulator Suite.

O procedimento de publicação, provisionamento do administrador e contingência restritiva está
descrito em [docs/S2-B-FIX-seguranca.md](../../docs/S2-B-FIX-seguranca.md).

### 5. Obter Configuração do Projeto

1. Vá em **Configurações do projeto** (ícone de engrenagem)
2. Na aba **Geral**, role até **Seus aplicativos**
3. Clique em **Adicionar app** → **Web**
4. Registre o app com um nome
5. Copie a configuração fornecida

### 6. Atualizar firebase-config.js

Substitua os valores em `firebase-config.js` pela configuração do seu próprio projeto:

```javascript
const firebaseConfig = {
    apiKey: "sua-api-key",
    authDomain: "seu-projeto.firebaseapp.com",
    projectId: "seu-project-id",
    storageBucket: "seu-projeto.appspot.com",
    messagingSenderId: "seu-sender-id",
    appId: "seu-app-id"
};
```

> A `apiKey` do SDK web é uma configuração pública. Ela não substitui as regras de segurança.

## Funcionalidades (versão legada)

### Página Principal (index.html)
- Hero section com informações da advocacia
- Seção de experiência com estatísticas
- Artigos recentes carregados do Firebase
- Áreas de atuação
- Informações de contato
- Modal de login administrativo

### Painel Administrativo (admin.html)
- Login obrigatório via Firebase Auth
- Adicionar artigos (máximo 4)
- Editar artigos existentes
- Excluir artigos
- Limite de 20 linhas por descrição
- **APENAS URLs de imagens externas** (sem upload local)
- Preview automático de imagens
- Validação de formato de imagem (JPG, PNG, WebP, GIF, SVG)

## Categorias Disponíveis

- Direito Civil
- Direito Bancário
- Direito do Trabalho
- Direito de Família
- Direito do Consumidor
- Direito Empresarial

## Segurança

- Autorização administrativa fail-closed (perfil em `/users/{uid}` com `role: "admin"`)
- Leitura pública restrita à coleção `articles`
- Escrita de artigos exclusiva para administradores confirmados pelas regras do Firestore
- Nenhuma escrita de perfis permitida a clientes do Firebase
- Nenhuma credencial versionada

## Suporte

Para dúvidas ou problemas:
1. Verifique se o Firebase foi configurado corretamente
2. Confirme se as regras do Firestore estão aplicadas
3. Verifique o console do navegador para erros

---

**Desenvolvido para Lodi Advocacia**
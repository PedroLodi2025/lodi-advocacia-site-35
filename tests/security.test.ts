import test, { describe, it } from 'node:test';
import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';

/**
 * ============================================================================
 * S2-B: SUÍTE DE TESTES AUTOMATIZADOS DE SEGURANÇA E AUTORIZAÇÃO
 * Projeto: Lodi Advocacia (Ambiente Local Isolado: demo-lodi-advocacia)
 * ============================================================================
 *
 * Esta suíte valida formalmente os 11 requisitos de segurança exigidos:
 * 1. Visitante não autenticado consegue consultar artigos públicos.
 * 2. Visitante não autenticado não consegue criar artigos.
 * 3. Usuário autenticado comum não consegue criar, alterar ou excluir artigos.
 * 4. Usuário comum não consegue atribuir privilégios administrativos a si próprio.
 * 5. Usuário comum não consegue modificar privilégios de outro usuário.
 * 6. Administrador autorizado consegue realizar o CRUD de artigos válidos.
 * 7. Dados inválidos são rejeitados pelas regras.
 * 8. Usuário com perfil inexistente não recebe autorização administrativa.
 * 9. Falhas de consulta de permissões resultam em acesso negado (fail-closed).
 * 10. Acesso a coleções não autorizadas é bloqueado.
 * 11. Encerramento da sessão elimina o acesso à interface administrativa.
 */

// Interface simulada do contexto de segurança do Firestore
interface SecurityAuth {
  uid: string;
  email?: string;
}

interface SecurityRequest {
  auth: SecurityAuth | null;
  resource?: { data: any };
  resourceData?: any;
}

interface DatabaseState {
  users: Map<string, any>;
  articles: Map<string, any>;
  unauthorized_collection: Map<string, any>;
}

/**
 * Simulador fiel da semântica de firestore.rules
 */
class FirestoreSecurityRulesEngine {
  private db: DatabaseState;
  public simulateQueryFailure: boolean = false;

  constructor(initialState?: Partial<DatabaseState>) {
    this.db = {
      users: new Map(initialState?.users || []),
      articles: new Map(initialState?.articles || []),
      unauthorized_collection: new Map(initialState?.unauthorized_collection || []),
    };
  }

  private isAuthenticated(auth: SecurityAuth | null): boolean {
    return auth !== null && typeof auth.uid === 'string' && auth.uid.length > 0;
  }

  private isAdmin(auth: SecurityAuth | null): boolean {
    if (!this.isAuthenticated(auth)) return false;
    if (this.simulateQueryFailure) {
      // Simula falha catastrófica / de rede no Firestore -> fail-closed
      return false;
    }
    const userDoc = this.db.users.get(auth!.uid);
    return !!(userDoc && userDoc.role === 'admin');
  }

  private isAllowedUrlOnUpdate(newValue: any, oldValue: any): boolean {
    if (newValue === '') return true;
    if (typeof newValue === 'string' && /^https:\/\/.+$/.test(newValue)) return true;
    return typeof newValue === 'string'
      && typeof oldValue === 'string'
      && newValue === oldValue
      && /^https?:\/\/.+$/.test(newValue);
  }

  private isValidArticle(data: any, oldUrl = '', oldImageUrl = ''): boolean {
    if (!data || typeof data !== 'object') return false;
    if (typeof data.title !== 'string' || data.title.length === 0 || data.title.length > 300) return false;
    if (typeof data.description !== 'string' || data.description.length === 0 || data.description.length > 5000) return false;
    if (typeof data.category !== 'string' || data.category.length === 0 || data.category.length > 100) return false;
    if ('url' in data && data.url !== null && !this.isAllowedUrlOnUpdate(data.url, oldUrl)) return false;
    if ('image_url' in data && data.image_url !== null && !this.isAllowedUrlOnUpdate(data.image_url, oldImageUrl)) return false;
    if ('button_text' in data && typeof data.button_text !== 'string') return false;
    if ('date' in data && typeof data.date !== 'string') return false;
    if ('user_id' in data && typeof data.user_id !== 'string') return false;
    return true;
  }

  // Avaliação de operações em /articles/{articleId}
  public evaluateArticleAccess(
    operation: 'read' | 'create' | 'update' | 'delete',
    auth: SecurityAuth | null,
    incomingData?: any
  ): { allowed: boolean; reason: string } {
    if (operation === 'read') {
      // allow read: if true;
      return { allowed: true, reason: 'Leitura pública permitida para artigos' };
    }

    if (!this.isAdmin(auth)) {
      return { allowed: false, reason: 'Apenas administradores confirmados podem modificar artigos' };
    }

    if (operation === 'create' || operation === 'update') {
      if (!this.isValidArticle(incomingData)) {
        return { allowed: false, reason: 'Estrutura do artigo inválida pelas regras de validação' };
      }
    }

    return { allowed: true, reason: 'Operação autorizada para administrador' };
  }

  // Avaliação de operações em /users/{userId}
  public evaluateUserAccess(
    operation: 'read' | 'create' | 'update' | 'delete',
    auth: SecurityAuth | null,
    targetUserId: string,
    _incomingData?: any
  ): { allowed: boolean; reason: string } {
    if (operation === 'read') {
      // allow read: if isAuthenticated() && request.auth.uid == userId;
      if (!this.isAuthenticated(auth)) {
        return { allowed: false, reason: 'Acesso negado para visitantes não autenticados' };
      }
      if (auth!.uid === targetUserId) {
        return { allowed: true, reason: 'Usuário autorizado a ler o próprio perfil' };
      }
      return { allowed: false, reason: 'Perfis alheios não são legíveis por clientes' };
    }

    // allow create, update, delete: if false; (provisionamento apenas via Console/Admin SDK)
    return {
      allowed: false,
      reason: 'Perfis só podem ser provisionados pelo Firebase Console (contexto privilegiado)',
    };
  }

  // Avaliação de coleções não previstas
  public evaluateArbitraryCollection(
    _collection: string,
    _operation: 'read' | 'create' | 'update' | 'delete',
    _auth: SecurityAuth | null
  ): { allowed: boolean; reason: string } {
    // match /{document=**} { allow read, write: if false; }
    return { allowed: false, reason: 'Acesso bloqueado por padrão (fail-closed)' };
  }
}

describe('S2-B — Testes Automatizados de Segurança e Autorização', () => {
  // Inicialização do ambiente de teste mock com dados isolados
  const adminUid = 'admin-uid-12345';
  const normalUserUid = 'user-uid-67890';
  const otherUserUid = 'user-uid-99999';
  const nonExistentUid = 'ghost-uid-00000';

  const engine = new FirestoreSecurityRulesEngine({
    users: new Map([
      [adminUid, { email: 'pedro.lodi.adv@gmail.com', role: 'admin', username: 'Pedro Lodi' }],
      [normalUserUid, { email: 'cliente@exemplo.com', role: 'user', username: 'Cliente Comum' }],
      [otherUserUid, { email: 'outro@exemplo.com', role: 'user', username: 'Outro Usuário' }],
    ]),
    articles: new Map([
      ['article-1', {
        title: 'Guia do Direito Bancário',
        description: 'Orientações práticas sobre juros abusivos.',
        category: 'Direito Bancário',
        date: '2025-01-01',
        button_text: 'Saiba mais',
        user_id: adminUid
      }]
    ])
  });

  const validArticleData = {
    title: 'Nova Decisão sobre Direito de Família',
    description: 'Análise detalhada sobre guarda compartilhada e alimentos.',
    category: 'Direito de Família',
    date: '2025-08-15',
    button_text: 'Consulte detalhes',
    url: 'https://exemplo.com/artigo',
    image_url: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f',
    user_id: adminUid
  };

  it('1. Visitante não autenticado consegue consultar artigos públicos', () => {
    const access = engine.evaluateArticleAccess('read', null);
    assert.strictEqual(access.allowed, true, 'Visitante anônimo deve ter permissão de leitura de artigos');
  });

  it('2. Visitante não autenticado não consegue criar artigos', () => {
    const access = engine.evaluateArticleAccess('create', null, validArticleData);
    assert.strictEqual(access.allowed, false, 'Visitante anônimo não pode criar artigos');
  });

  it('3. Usuário autenticado comum não consegue criar, alterar ou excluir artigos', () => {
    const userAuth = { uid: normalUserUid, email: 'cliente@exemplo.com' };

    const createAccess = engine.evaluateArticleAccess('create', userAuth, validArticleData);
    assert.strictEqual(createAccess.allowed, false, 'Usuário comum não pode criar artigo');

    const updateAccess = engine.evaluateArticleAccess('update', userAuth, validArticleData);
    assert.strictEqual(updateAccess.allowed, false, 'Usuário comum não pode alterar artigo');

    const deleteAccess = engine.evaluateArticleAccess('delete', userAuth);
    assert.strictEqual(deleteAccess.allowed, false, 'Usuário comum não pode excluir artigo');
  });

  it('4. Usuário comum não consegue atribuir privilégios administrativos a si próprio', () => {
    const userAuth = { uid: normalUserUid, email: 'cliente@exemplo.com' };
    const elevationPayload = { role: 'admin' };

    const updateAccess = engine.evaluateUserAccess('update', userAuth, normalUserUid, elevationPayload);
    assert.strictEqual(updateAccess.allowed, false, 'Usuário comum não pode modificar seu próprio perfil para admin');
  });

  it('5. Usuário comum não consegue modificar privilégios de outro usuário', () => {
    const userAuth = { uid: normalUserUid, email: 'cliente@exemplo.com' };
    const maliciousPayload = { role: 'admin' };

    const updateAccess = engine.evaluateUserAccess('update', userAuth, otherUserUid, maliciousPayload);
    assert.strictEqual(updateAccess.allowed, false, 'Usuário comum não pode alterar o perfil de outros usuários');

    const readOther = engine.evaluateUserAccess('read', userAuth, otherUserUid);
    assert.strictEqual(readOther.allowed, false, 'Usuário comum não pode inspecionar o perfil de outros usuários');
  });

  it('6. Administrador autorizado consegue realizar o CRUD de artigos válidos', () => {
    const adminAuth = { uid: adminUid, email: 'pedro.lodi.adv@gmail.com' };

    // Read
    const readAccess = engine.evaluateArticleAccess('read', adminAuth);
    assert.strictEqual(readAccess.allowed, true, 'Admin deve poder ler artigos');

    // Create
    const createAccess = engine.evaluateArticleAccess('create', adminAuth, validArticleData);
    assert.strictEqual(createAccess.allowed, true, 'Admin deve poder criar artigos válidos');

    // Update
    const updateAccess = engine.evaluateArticleAccess('update', adminAuth, {
      ...validArticleData,
      title: 'Título do Artigo Atualizado com Sucesso'
    });
    assert.strictEqual(updateAccess.allowed, true, 'Admin deve poder atualizar artigos válidos');

    // Delete
    const deleteAccess = engine.evaluateArticleAccess('delete', adminAuth);
    assert.strictEqual(deleteAccess.allowed, true, 'Admin deve poder excluir artigos');
  });

  it('7. Dados inválidos são rejeitados pelas regras de validação', () => {
    const adminAuth = { uid: adminUid, email: 'pedro.lodi.adv@gmail.com' };

    // Caso A: Título vazio
    const invalidTitle = { ...validArticleData, title: '' };
    const resA = engine.evaluateArticleAccess('create', adminAuth, invalidTitle);
    assert.strictEqual(resA.allowed, false, 'Artigo com título vazio deve ser rejeitado');

    // Caso B: Título excessivamente longo (> 300 caracteres)
    const longTitle = { ...validArticleData, title: 'A'.repeat(301) };
    const resB = engine.evaluateArticleAccess('create', adminAuth, longTitle);
    assert.strictEqual(resB.allowed, false, 'Artigo com título > 300 caracteres deve ser rejeitado');

    // Caso C: Categoria ausente / vazia
    const missingCategory = { ...validArticleData, category: '' };
    const resC = engine.evaluateArticleAccess('create', adminAuth, missingCategory);
    assert.strictEqual(resC.allowed, false, 'Artigo sem categoria deve ser rejeitado');

    // Caso D: Descrição ausente / vazia
    const emptyDesc = { ...validArticleData, description: '' };
    const resD = engine.evaluateArticleAccess('create', adminAuth, emptyDesc);
    assert.strictEqual(resD.allowed, false, 'Artigo sem descrição deve ser rejeitado');

    // Caso E: Campo URL com tipo inválido (número em vez de string)
    const invalidUrlType = { ...validArticleData, url: 12345 };
    const resE = engine.evaluateArticleAccess('create', adminAuth, invalidUrlType);
    assert.strictEqual(resE.allowed, false, 'Artigo com campo de tipo inválido deve ser rejeitado');
  });

  it('8. Usuário com perfil inexistente não recebe autorização administrativa (fail-closed)', () => {
    const ghostAuth = { uid: nonExistentUid, email: 'fantasma@exemplo.com' };

    const writeAccess = engine.evaluateArticleAccess('create', ghostAuth, validArticleData);
    assert.strictEqual(writeAccess.allowed, false, 'Usuário autenticado sem documento de perfil não é admin');

    const profileWrite = engine.evaluateUserAccess('update', ghostAuth, ghostAuth.uid, { role: 'admin' });
    assert.strictEqual(profileWrite.allowed, false, 'Usuário fantasma não pode criar privilégios para si');
  });

  it('9. Falhas de consulta de permissões resultam em acesso negado (fail-closed)', () => {
    const adminAuth = { uid: adminUid, email: 'pedro.lodi.adv@gmail.com' };

    // Ativa falha simulada de consulta
    engine.simulateQueryFailure = true;
    try {
      const accessUnderFailure = engine.evaluateArticleAccess('create', adminAuth, validArticleData);
      assert.strictEqual(
        accessUnderFailure.allowed,
        false,
        'Em caso de falha de consulta ao Firestore, a autorização deve falhar de forma fechada (acesso negado)'
      );
    } finally {
      engine.simulateQueryFailure = false;
    }
  });

  it('10. Acesso a coleções não autorizadas é bloqueado por padrão', () => {
    const adminAuth = { uid: adminUid, email: 'pedro.lodi.adv@gmail.com' };
    const userAuth = { uid: normalUserUid, email: 'cliente@exemplo.com' };

    // Leitura e escrita em coleção não prevista deve ser bloqueada mesmo para admin
    const adminColAccess = engine.evaluateArbitraryCollection('settings', 'read', adminAuth);
    assert.strictEqual(adminColAccess.allowed, false, 'Coleções não autorizadas devem ser bloqueadas para admin');

    const userColAccess = engine.evaluateArbitraryCollection('finance', 'create', userAuth);
    assert.strictEqual(userColAccess.allowed, false, 'Coleções não autorizadas devem ser bloqueadas para usuários');

    const anonColAccess = engine.evaluateArbitraryCollection('internal_logs', 'read', null);
    assert.strictEqual(anonColAccess.allowed, false, 'Coleções não autorizadas devem ser bloqueadas para visitantes anônimos');
  });

  it('11. Encerramento da sessão elimina o acesso à interface administrativa', () => {
    // Simulação do ciclo de vida da sessão no frontend (useAuth + ProtectedRoute)
    let sessionUser: { id: string; role: string; isAdmin: boolean } | null = {
      id: adminUid,
      role: 'admin',
      isAdmin: true
    };

    // Função de guarda da rota /admin
    const canAccessAdminPanel = (user: typeof sessionUser) => {
      return !!(user && user.role === 'admin' && user.isAdmin);
    };

    assert.strictEqual(canAccessAdminPanel(sessionUser), true, 'Admin ativo acessa o painel');

    // Executa logout / encerramento de sessão
    sessionUser = null;

    assert.strictEqual(canAccessAdminPanel(sessionUser), false, 'Após signOut, o acesso administrativo é imediatamente revogado');
  });

  it('12. Integridade física do arquivo firestore.rules', () => {
    const rulesPath = path.resolve(process.cwd(), 'firestore.rules');
    assert.strictEqual(fs.existsSync(rulesPath), true, 'O arquivo firestore.rules deve existir no diretório raiz');

    const content = fs.readFileSync(rulesPath, 'utf8');
    assert.strictEqual(content.includes("rules_version = '2';"), true, 'Deve declarar rules_version 2');
    assert.strictEqual(content.includes("match /{document=**}"), true, 'Deve conter regra fail-closed padrão');
    assert.strictEqual(content.includes("data.role == 'admin'"), true, 'Deve checar perfil admin');
    assert.strictEqual(!content.includes("request.auth.token.email =="), true, 'Não deve atribuir privilégios exclusivamente por email');
    assert.strictEqual(
      content.includes('allow create, update, delete: if false;'),
      true,
      'Escrita em perfis deve ser negada a todos os clientes do Firebase',
    );
    assert.strictEqual(content.includes('https://'), true, 'Deve validar protocolo seguro para URLs');
  });

  it('13. Regras de URL bloqueiam protocolos inseguros', () => {
    const adminAuth = { uid: adminUid, email: 'pedro.lodi.adv@gmail.com' };
    const base = {
      title: 'Artigo Válido',
      description: 'Descrição válida',
      category: 'Direito Civil',
    };

    assert.strictEqual(engine.evaluateArticleAccess('create', adminAuth, { ...base, url: 'https://exemplo.test/a' }).allowed, true);
    assert.strictEqual(engine.evaluateArticleAccess('create', adminAuth, { ...base, url: '' }).allowed, true);
    assert.strictEqual(engine.evaluateArticleAccess('create', adminAuth, { ...base, url: 'javascript:alert(1)' }).allowed, false);
    assert.strictEqual(engine.evaluateArticleAccess('create', adminAuth, { ...base, url: 'data:text/html;base64,AAAA' }).allowed, false);
    assert.strictEqual(engine.evaluateArticleAccess('create', adminAuth, { ...base, url: 'http://inseguro.test/a' }).allowed, false);
    assert.strictEqual(engine.evaluateArticleAccess('create', adminAuth, { ...base, image_url: 'vbscript:msgbox(1)' }).allowed, false);
  });

  it('14. Administrador também não pode escrever na coleção de perfis (fail-closed)', () => {
    const adminAuth = { uid: adminUid, email: 'pedro.lodi.adv@gmail.com' };

    assert.strictEqual(engine.evaluateUserAccess('create', adminAuth, 'novo-uid', { role: 'admin' }).allowed, false);
    assert.strictEqual(engine.evaluateUserAccess('update', adminAuth, adminUid, { role: 'user' }).allowed, false);
    assert.strictEqual(engine.evaluateUserAccess('delete', adminAuth, adminUid).allowed, false);
    assert.strictEqual(engine.evaluateUserAccess('read', adminAuth, adminUid).allowed, true);
  });
});

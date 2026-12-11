/**
 * Testes da implementação real de autenticação/autorização do frontend.
 *
 * Estratégia: o módulo real `@/hooks/useAuth` é carregado e exercitado em DOM
 * (jsdom) com React real. Apenas as fronteiras do Firebase (Auth/Firestore) são
 * substituídas por dublês que reproduzem a semântica assíncrona do SDK, incluindo
 * latência, snapshots de cache, erros de permissão e notificações de logout.
 *
 * Execução:
 *   npm run test:auth
 */

import './support/jsdom-setup';
import { afterEach, beforeEach, describe, it, mock } from 'node:test';
import assert from 'node:assert';

interface FakeAuthUser {
  uid: string;
  email: string | null;
}

interface ProfileSnapshot {
  exists: () => boolean;
  data: () => any;
  metadata: { fromCache: boolean };
}

interface ProfileSub {
  next: (snapshot: ProfileSnapshot) => void;
  error: (err: unknown) => void;
}

const state = {
  currentUser: null as FakeAuthUser | null,
  authListeners: [] as Array<(user: FakeAuthUser | null) => void>,
  profileSubs: new Map<string, ProfileSub>(),
  profileSubsUnsubscribed: new Set<string>(),
  snapshotOptions: [] as any[],
  serverProfiles: new Map<string, any>(),
  serverProfileMissing: new Set<string>(),
  getDocFromServerThrows: false,
  holdGetDocFromServer: false,
  pendingGetDocResolver: null as null | (() => void),
  holdSignOut: false,
  pendingSignOutResolver: null as null | (() => void),
  signOutCalls: 0,
  getDocFromServerCalls: 0,
  signInShouldFail: false,
};

const notifyAuthListeners = () => {
  for (const listener of [...state.authListeners]) {
    listener(state.currentUser);
  }
};

const buildSnapshot = (data: any, fromCache = false): ProfileSnapshot => ({
  exists: () => data !== undefined && data !== null,
  data: () => data,
  metadata: { fromCache },
});

const fakeAuth = {
  get currentUser() {
    return state.currentUser;
  },
  set currentUser(value: FakeAuthUser | null) {
    state.currentUser = value;
  },
  app: { name: '[DEFAULT]' },
};

const fakeDb = { __fake: 'firestore' };

mock.module('@/lib/firebase', {
  namedExports: {
    auth: fakeAuth,
    db: fakeDb,
  },
});

mock.module('firebase/auth', {
  namedExports: {
    getAuth: () => fakeAuth,
    onAuthStateChanged: (_auth: unknown, listener: (user: FakeAuthUser | null) => void) => {
      state.authListeners.push(listener);
      return () => {
        state.authListeners = state.authListeners.filter((item) => item !== listener);
      };
    },
    signInWithEmailAndPassword: async (_auth: unknown, email: string, _password: string) => {
      if (state.signInShouldFail) {
        const error: any = new Error('auth/invalid-credential');
        error.code = 'auth/invalid-credential';
        throw error;
      }
      const user: FakeAuthUser = { uid: 'admin-uid', email };
      state.currentUser = user;
      notifyAuthListeners();
      return { user };
    },
    signOut: async () => {
      state.signOutCalls += 1;
      if (state.holdSignOut) {
        await new Promise<void>((resolve) => {
          state.pendingSignOutResolver = resolve;
        });
      }
      state.currentUser = null;
      notifyAuthListeners();
    },
    User: class {},
  },
});

mock.module('firebase/firestore', {
  namedExports: {
    doc: (_db: unknown, collectionName: string, id: string) => ({
      __kind: 'doc',
      path: `${collectionName}/${id}`,
      id,
    }),
    getDocFromServer: async (ref: any) => {
      state.getDocFromServerCalls += 1;
      if (state.holdGetDocFromServer) {
        await new Promise<void>((resolve) => {
          state.pendingGetDocResolver = resolve;
        });
      }
      if (state.getDocFromServerThrows) {
        const error: any = new Error('permission-denied');
        error.code = 'permission-denied';
        throw error;
      }
      const uid = ref.id as string;
      if (state.serverProfileMissing.has(uid) || !state.serverProfiles.has(uid)) {
        return buildSnapshot(null);
      }
      return buildSnapshot(state.serverProfiles.get(uid));
    },
    onSnapshot: (ref: any, ...args: any[]) => {
      // Suporta tanto (ref, next, error) quanto (ref, options, next, error).
      const options = typeof args[0] === 'function' ? undefined : args[0];
      const next = (typeof args[0] === 'function' ? args[0] : args[1]) as (snapshot: ProfileSnapshot) => void;
      const error = (typeof args[0] === 'function' ? args[1] : args[2]) as (err: unknown) => void;
      state.snapshotOptions.push(options);

      const uid = ref.id as string;
      state.profileSubs.set(uid, { next, error });
      state.profileSubsUnsubscribed.delete(uid);
      return () => {
        const current = state.profileSubs.get(uid);
        if (current && current.next === next) {
          state.profileSubs.delete(uid);
          state.profileSubsUnsubscribed.add(uid);
        }
      };
    },
    getFirestore: () => fakeDb,
  },
});

mock.module('@/hooks/use-toast', {
  namedExports: {
    useToast: () => ({ toast: () => {}, dismiss: () => {} }),
    toast: () => {},
  },
});

// Tempo de verificação reduzido para exercitar o caminho de timeout (fail-closed).
const TEST_AUTHORIZATION_TIMEOUT_MS = 60;

mock.module('@/lib/authConfig', {
  namedExports: {
    DEFAULT_AUTHORIZATION_TIMEOUT_MS: TEST_AUTHORIZATION_TIMEOUT_MS,
    getAuthorizationTimeoutMs: () => TEST_AUTHORIZATION_TIMEOUT_MS,
  },
});

// Carregamento tardio: garante que os dublês acima já estejam registrados.
const React = await import('react');
// O tsconfig usa "jsx": "preserve"; o runtime clássico do esbuild exige o global React.
(globalThis as any).React = React;
const { render, cleanup, act } = await import('@testing-library/react');
const { AuthProvider, useAuth } = await import('@/hooks/useAuth');
const { default: ProtectedRoute } = await import('@/components/ProtectedRoute');

type AuthState = {
  user: any;
  loading: boolean;
  isAdmin: boolean;
  signIn: (email: string, password: string) => Promise<{ error: any }>;
  signOut: () => Promise<void>;
};

const renderProbe = () => {
  const states: AuthState[] = [];
  let latest: AuthState | null = null;

  const Probe = () => {
    const authState = useAuth() as AuthState;
    latest = authState;
    states.push(authState);
    return null;
  };

  const utils = render(
    React.createElement(AuthProvider, null, React.createElement(Probe)),
  );

  return {
    utils,
    get latest(): AuthState {
      return latest as AuthState;
    },
    states,
  };
};

const emitAuth = async (user: FakeAuthUser | null) => {
  await act(async () => {
    state.currentUser = user;
    notifyAuthListeners();
  });
};

const emitProfile = async (uid: string, data: any, options: { fromCache?: boolean } = {}) => {
  const sub = state.profileSubs.get(uid);
  assert.ok(sub, `nenhuma assinatura de perfil ativa para ${uid}`);
  await act(async () => {
    sub!.next(buildSnapshot(data, options.fromCache ?? false));
  });
};

const emitProfileError = async (uid: string, error: unknown = { code: 'permission-denied' }) => {
  const sub = state.profileSubs.get(uid);
  assert.ok(sub, `nenhuma assinatura de perfil ativa para ${uid}`);
  await act(async () => {
    sub!.error(error);
  });
};

beforeEach(() => {
  state.currentUser = null;
  state.authListeners = [];
  state.profileSubs.clear();
  state.profileSubsUnsubscribed.clear();
  state.snapshotOptions = [];
  state.serverProfiles.clear();
  state.serverProfileMissing.clear();
  state.getDocFromServerThrows = false;
  state.holdGetDocFromServer = false;
  state.pendingGetDocResolver = null;
  state.holdSignOut = false;
  state.pendingSignOutResolver = null;
  state.signOutCalls = 0;
  state.getDocFromServerCalls = 0;
  state.signInShouldFail = false;
});

afterEach(() => {
  cleanup();
});

describe('S2-B-FIX — Implementação real de autenticação (fail-closed)', () => {
  it('A1. Sem usuário autenticado o carregamento encerra sem privilégios', async () => {
    const probe = renderProbe();
    assert.strictEqual(probe.latest.loading, true);
    assert.strictEqual(probe.latest.user, null);

    await emitAuth(null);

    assert.strictEqual(probe.latest.loading, false);
    assert.strictEqual(probe.latest.user, null);
    assert.strictEqual(probe.latest.isAdmin, false);
  });

  it('A2. Não há acesso administrativo durante o carregamento inicial', async () => {
    const probe = renderProbe();
    await emitAuth({ uid: 'admin-uid', email: 'admin@demo.test' });

    // Nenhum snapshot de perfil entregue ainda.
    assert.strictEqual(probe.latest.loading, true);
    assert.strictEqual(probe.latest.user, null);
    assert.strictEqual(probe.latest.isAdmin, false);
  });

  it('A3. Perfil administrativo confirmado pelo servidor concede acesso', async () => {
    const probe = renderProbe();
    await emitAuth({ uid: 'admin-uid', email: 'admin@demo.test' });
    await emitProfile('admin-uid', { role: 'admin', username: 'Pedro Lodi' });

    assert.strictEqual(probe.latest.loading, false);
    assert.strictEqual(probe.latest.isAdmin, true);
    assert.strictEqual(probe.latest.user?.role, 'admin');
    assert.strictEqual(probe.latest.user?.username, 'Pedro Lodi');
    assert.strictEqual(state.signOutCalls, 0);
  });

  it('A4. Dados servidos apenas pelo cache local não autorizam privilégios', async () => {
    const probe = renderProbe();
    await emitAuth({ uid: 'admin-uid', email: 'admin@demo.test' });

    await emitProfile('admin-uid', { role: 'admin' }, { fromCache: true });
    assert.strictEqual(probe.latest.isAdmin, false);
    // Cache não bloqueia a interface indefinidamente: nega acesso (fail-closed).
    assert.strictEqual(probe.latest.loading, false);

    await emitProfile('admin-uid', { role: 'admin' }, { fromCache: false });
    assert.strictEqual(probe.latest.isAdmin, true);
  });

  it('A5. Perfil com papel não administrativo é rejeitado e a sessão é revogada', async () => {
    const probe = renderProbe();
    await emitAuth({ uid: 'user-uid', email: 'cliente@demo.test' });
    await emitProfile('user-uid', { role: 'user' });

    assert.strictEqual(probe.latest.user, null);
    assert.strictEqual(probe.latest.isAdmin, false);
    assert.strictEqual(probe.latest.loading, false);
    assert.ok(state.signOutCalls >= 1, 'signOut deve ser chamado para revogar a sessão');
  });

  it('A6. Perfil inexistente não recebe autorização', async () => {
    const probe = renderProbe();
    await emitAuth({ uid: 'ghost-uid', email: 'ghost@demo.test' });
    await emitProfile('ghost-uid', null);

    assert.strictEqual(probe.latest.user, null);
    assert.strictEqual(probe.latest.isAdmin, false);
    assert.ok(state.signOutCalls >= 1);
  });

  it('A7. Falha na consulta de permissões nega o acesso', async () => {
    const probe = renderProbe();
    await emitAuth({ uid: 'admin-uid', email: 'admin@demo.test' });
    await emitProfileError('admin-uid');

    assert.strictEqual(probe.latest.user, null);
    assert.strictEqual(probe.latest.isAdmin, false);
    assert.strictEqual(probe.latest.loading, false);
    assert.ok(state.signOutCalls >= 1);
  });

  it('A8. Revogação em tempo real remove privilégios de administrador', async () => {
    const probe = renderProbe();
    await emitAuth({ uid: 'admin-uid', email: 'admin@demo.test' });
    await emitProfile('admin-uid', { role: 'admin' });
    assert.strictEqual(probe.latest.isAdmin, true);

    await emitProfile('admin-uid', { role: 'user' });

    assert.strictEqual(probe.latest.isAdmin, false);
    assert.strictEqual(probe.latest.user, null);
    assert.ok(state.signOutCalls >= 1);
  });

  it('A9. Respostas assíncronas obsoletas são ignoradas (condição de corrida)', async () => {
    const probe = renderProbe();
    await emitAuth({ uid: 'admin-uid', email: 'admin@demo.test' });

    // Captura a assinatura do primeiro usuário antes da troca de sessão.
    const staleSub = state.profileSubs.get('admin-uid');
    assert.ok(staleSub);

    // Sessão encerrada antes do snapshot do servidor chegar.
    await emitAuth(null);
    assert.strictEqual(probe.latest.user, null);

    // Snapshot atrasado do usuário anterior não pode conceder privilégios.
    await act(async () => {
      staleSub!.next(buildSnapshot({ role: 'admin' }));
    });

    assert.strictEqual(probe.latest.user, null);
    assert.strictEqual(probe.latest.isAdmin, false);
  });

  it('A10. Login com perfil administrativo é aceito', async () => {
    state.serverProfiles.set('admin-uid', { role: 'admin', username: 'Pedro Lodi' });
    const probe = renderProbe();

    let result: any;
    await act(async () => {
      result = await probe.latest.signIn('admin@demo.test', 'senha-ficticia');
    });

    assert.strictEqual(result.error, null);
    assert.strictEqual(state.signOutCalls, 0);
    assert.ok(state.getDocFromServerCalls >= 1, 'perfil deve ser validado no servidor');

    await emitProfile('admin-uid', { role: 'admin', username: 'Pedro Lodi' });
    assert.strictEqual(probe.latest.isAdmin, true);
  });

  it('A11. Login com perfil não administrativo é recusado e encerra a sessão', async () => {
    state.serverProfiles.set('admin-uid', { role: 'user' });
    const probe = renderProbe();

    let result: any;
    await act(async () => {
      result = await probe.latest.signIn('cliente@demo.test', 'senha-ficticia');
    });

    assert.ok(result.error instanceof Error);
    assert.strictEqual(probe.latest.user, null);
    assert.ok(state.signOutCalls >= 1);
  });

  it('A12. Falha de leitura de permissões no login resulta em acesso negado', async () => {
    state.getDocFromServerThrows = true;
    const probe = renderProbe();

    let result: any;
    await act(async () => {
      result = await probe.latest.signIn('admin@demo.test', 'senha-ficticia');
    });

    assert.ok(result.error instanceof Error);
    assert.strictEqual(probe.latest.user, null);
    assert.ok(state.signOutCalls >= 1);
  });

  it('A13. Credenciais inválidas retornam erro sem conceder acesso', async () => {
    state.signInShouldFail = true;
    const probe = renderProbe();

    let result: any;
    await act(async () => {
      result = await probe.latest.signIn('admin@demo.test', 'senha-errada');
    });

    assert.ok(result.error instanceof Error);
    assert.strictEqual(probe.latest.user, null);
    assert.strictEqual(probe.latest.isAdmin, false);
  });

  it('A14. Logout limpa imediatamente o estado administrativo', async () => {
    const probe = renderProbe();
    await emitAuth({ uid: 'admin-uid', email: 'admin@demo.test' });
    await emitProfile('admin-uid', { role: 'admin' });
    assert.strictEqual(probe.latest.isAdmin, true);

    await act(async () => {
      await probe.latest.signOut();
    });

    assert.strictEqual(probe.latest.user, null);
    assert.strictEqual(probe.latest.isAdmin, false);
    assert.strictEqual(probe.latest.loading, false);
    assert.ok(state.signOutCalls >= 1);
    assert.strictEqual(state.currentUser, null);
  });

  it('A15. Indisponibilidade na verificação de perfil expira e revoga a sessão (fail-closed)', async () => {
    const probe = renderProbe();
    await emitAuth({ uid: 'admin-uid', email: 'admin@demo.test' });

    // Nenhum snapshot chega (falha de conectividade / indisponibilidade).
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, TEST_AUTHORIZATION_TIMEOUT_MS + 80));
    });

    assert.strictEqual(probe.latest.isAdmin, false);
    assert.strictEqual(probe.latest.user, null);
    assert.strictEqual(probe.latest.loading, false);
    assert.ok(state.signOutCalls >= 1, 'a sessão deve ser revogada quando a verificação expira');
  });

  it('A16. Listener de perfil é registrado com includeMetadataChanges', async () => {
    renderProbe();
    await emitAuth({ uid: 'admin-uid', email: 'admin@demo.test' });

    assert.ok(state.snapshotOptions.length >= 1, 'listener deve ter sido registrado');
    const lastOptions = state.snapshotOptions[state.snapshotOptions.length - 1];
    assert.deepStrictEqual(lastOptions, { includeMetadataChanges: true });
  });

  it('A17. Cache após perda de conectividade suspende privilégios sem revogar a sessão', async () => {
    const probe = renderProbe();
    await emitAuth({ uid: 'admin-uid', email: 'admin@demo.test' });
    await emitProfile('admin-uid', { role: 'admin' });
    assert.strictEqual(probe.latest.isAdmin, true);
    const signOutCallsBefore = state.signOutCalls;

    // Firestore emite atualização apenas de metadados indicando cache local.
    await emitProfile('admin-uid', { role: 'admin' }, { fromCache: true });
    assert.strictEqual(probe.latest.isAdmin, false);
    assert.strictEqual(probe.latest.user, null);
    assert.strictEqual(state.signOutCalls, signOutCallsBefore, 'a sessão não deve ser revogada');

    // Reconexão: o servidor confirma e o acesso é restaurado.
    await emitProfile('admin-uid', { role: 'admin' }, { fromCache: false });
    assert.strictEqual(probe.latest.isAdmin, true);
  });

  it('A18. Callback de sessão anterior com o mesmo UID não interfere no novo login', async () => {
    const probe = renderProbe();
    const user = { uid: 'admin-uid', email: 'admin@demo.test' };

    await emitAuth(user);
    await emitProfile('admin-uid', { role: 'admin' });
    assert.strictEqual(probe.latest.isAdmin, true);
    const staleSub = state.profileSubs.get('admin-uid');
    assert.ok(staleSub);

    // Logout e novo login com o MESMO UID.
    await emitAuth(null);
    await emitAuth(user);

    // Callback atrasado da sessão anterior (mesmo UID) não pode conceder acesso.
    await act(async () => {
      staleSub!.next(buildSnapshot({ role: 'admin' }));
    });
    assert.strictEqual(probe.latest.isAdmin, false);
    assert.strictEqual(probe.latest.user, null);

    // Apenas o listener da sessão atual confirma o acesso.
    await emitProfile('admin-uid', { role: 'admin' });
    assert.strictEqual(probe.latest.isAdmin, true);
  });

  it('A19. Logout bloqueia a interface administrativa imediatamente', async () => {
    const probe = renderProbe();
    await emitAuth({ uid: 'admin-uid', email: 'admin@demo.test' });
    await emitProfile('admin-uid', { role: 'admin' });
    assert.strictEqual(probe.latest.isAdmin, true);

    state.holdSignOut = true;
    let signOutPromise: Promise<void> = Promise.resolve();

    await act(async () => {
      signOutPromise = probe.latest.signOut();
      // Não aguarda o SDK concluir: o bloqueio deve ocorrer de imediato.
      await Promise.resolve();
    });

    assert.strictEqual(probe.latest.user, null);
    assert.strictEqual(probe.latest.isAdmin, false);

    await act(async () => {
      state.pendingSignOutResolver?.();
      await signOutPromise;
    });
    assert.strictEqual(probe.latest.isAdmin, false);
  });

  it('A20. Timer de verificação de sessão anterior é descartado', async () => {
    const probe = renderProbe();
    await emitAuth({ uid: 'admin-uid', email: 'admin@demo.test' });
    // Timer armado; logout antes do vencimento.
    await emitAuth(null);

    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, TEST_AUTHORIZATION_TIMEOUT_MS + 80));
    });

    assert.strictEqual(state.signOutCalls, 0, 'timer obsoleto não deve revogar sessão');
    assert.strictEqual(probe.latest.user, null);
    assert.strictEqual(probe.latest.loading, false);
  });

  it('A21. Resposta obsoleta de login substituído não interfere na sessão', async () => {
    state.holdGetDocFromServer = true;
    state.serverProfiles.set('admin-uid', { role: 'admin' });
    const probe = renderProbe();

    let signInPromise: Promise<any> = Promise.resolve({ error: null });
    await act(async () => {
      signInPromise = probe.latest.signIn('admin@demo.test', 'senha-ficticia');
      await Promise.resolve();
    });

    // Logout durante a verificação do login.
    await act(async () => {
      await probe.latest.signOut();
    });
    const signOutCallsAfterLogout = state.signOutCalls;

    let result: any;
    await act(async () => {
      state.pendingGetDocResolver?.();
      result = await signInPromise;
    });

    assert.ok(result.error instanceof Error, 'login substituído deve ser descartado');
    assert.strictEqual(probe.latest.user, null);
    assert.strictEqual(probe.latest.isAdmin, false);
    assert.strictEqual(
      state.signOutCalls,
      signOutCallsAfterLogout,
      'resposta obsoleta não deve revogar a sessão novamente',
    );
  });
});

describe('S2-B-FIX — Guarda de rota administrativa (ProtectedRoute)', () => {
  const Secured = ({ onRender }: { onRender: () => void }) => {
    onRender();
    return React.createElement('div', { 'data-testid': 'secured-content' }, 'Conteúdo administrativo');
  };

  it('R1. Durante o carregamento inicial o conteúdo administrativo não é renderizado', async () => {
    let rendered = 0;
    const { container } = render(
      React.createElement(
        AuthProvider,
        null,
        React.createElement(ProtectedRoute, { component: () => React.createElement(Secured, { onRender: () => { rendered += 1; } }) }),
      ),
    );

    await emitAuth({ uid: 'admin-uid', email: 'admin@demo.test' });
    // Ainda aguardando a confirmação do perfil.
    assert.strictEqual(rendered, 0);
    assert.ok(container.querySelector('[data-testid="auth-loading"]'));

    await emitProfile('admin-uid', { role: 'admin' });
    assert.strictEqual(rendered, 1);
  });

  it('R2. Usuário sem perfil administrativo é redirecionado para /auth', async () => {
    let rendered = 0;
    render(
      React.createElement(
        AuthProvider,
        null,
        React.createElement(ProtectedRoute, { component: () => React.createElement(Secured, { onRender: () => { rendered += 1; } }) }),
      ),
    );

    await emitAuth(null);
    assert.strictEqual(rendered, 0);
    assert.strictEqual(window.location.pathname, '/auth');
  });

  it('R3. Perfil não administrativo não renderiza o conteúdo e é redirecionado', async () => {
    let rendered = 0;
    render(
      React.createElement(
        AuthProvider,
        null,
        React.createElement(ProtectedRoute, { component: () => React.createElement(Secured, { onRender: () => { rendered += 1; } }) }),
      ),
    );

    await emitAuth({ uid: 'user-uid', email: 'cliente@demo.test' });
    await emitProfile('user-uid', { role: 'user' });

    assert.strictEqual(rendered, 0);
    assert.strictEqual(window.location.pathname, '/auth');
  });

  it('R4. Logout remove o conteúdo administrativo da árvore', async () => {
    let rendered = 0;
    const Probe = () => {
      const { signOut } = useAuth() as AuthState;
      return React.createElement(
        'div',
        null,
        React.createElement('button', { onClick: () => { void signOut(); } }, 'sair'),
        React.createElement(ProtectedRoute, { component: () => React.createElement(Secured, { onRender: () => { rendered += 1; } }) }),
      );
    };

    const { container } = render(React.createElement(AuthProvider, null, React.createElement(Probe)));

    await emitAuth({ uid: 'admin-uid', email: 'admin@demo.test' });
    await emitProfile('admin-uid', { role: 'admin' });
    assert.ok(container.querySelector('[data-testid="secured-content"]'));

    const button = container.querySelector('button') as HTMLButtonElement;
    await act(async () => {
      button.click();
    });

    assert.strictEqual(container.querySelector('[data-testid="secured-content"]'), null);
    assert.strictEqual(window.location.pathname, '/auth');
  });
});
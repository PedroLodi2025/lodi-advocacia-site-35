import { useState, useEffect, useRef, createContext, useContext } from 'react';
import { useToast } from '@/hooks/use-toast';
import {
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  User as FirebaseUser,
} from 'firebase/auth';
import { doc, getDocFromServer, onSnapshot } from 'firebase/firestore';
import { auth, db } from '@/lib/firebase';
import { getAuthorizationTimeoutMs } from '@/lib/authConfig';

interface AuthUser {
  id: string;
  email: string;
  username: string;
  role: string;
  isAdmin: boolean;
}

interface AuthContextType {
  user: AuthUser | null;
  loading: boolean;
  isAdmin: boolean;
  signIn: (email: string, password: string) => Promise<{ error: any }>;
  signUp: (email: string, password: string, username: string) => Promise<{ error: any }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const buildUser = (uid: string, email: string, data: any): AuthUser => {
  const isAdmin = !!data && data.role === 'admin';
  return {
    id: uid,
    email,
    username: (data && data.username) || email.split('@')[0] || 'Usuário',
    role: isAdmin ? 'admin' : (data && data.role) || 'user',
    isAdmin,
  };
};

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  const revokingRef = useRef(false);
  // Identifica a sessão de autenticação atual. Qualquer callback, timer ou
  // resposta assíncrona de uma sessão anterior é descartado, inclusive quando
  // o mesmo UID realiza novo login.
  const sessionEpochRef = useRef(0);
  // Identifica a tentativa de login atual (evita respostas obsoletas de logins
  // substituídos por logout ou por outra tentativa).
  const signInAttemptRef = useRef(0);

  useEffect(() => {
    let cancelled = false;
    let unsubscribeProfile: (() => void) | null = null;
    let timeoutHandle: ReturnType<typeof setTimeout> | null = null;

    const clearTimeoutHandle = () => {
      if (timeoutHandle !== null) {
        clearTimeout(timeoutHandle);
        timeoutHandle = null;
      }
    };

    const isCurrentSession = (generation: number) =>
      !cancelled && generation === sessionEpochRef.current;

    // Revoga a sessão quando o perfil administrativo não é confirmado.
    // Protegido contra execução concorrente e contra sessões superadas.
    const revokeSession = async (generation: number) => {
      if (revokingRef.current) return;
      revokingRef.current = true;
      try {
        await firebaseSignOut(auth);
      } catch (error) {
        console.error('[Auth] Falha ao encerrar sessão não autorizada:', error);
      } finally {
        revokingRef.current = false;
      }
      if (isCurrentSession(generation)) {
        setUser(null);
        setLoading(false);
      }
    };

    const unsubscribeAuth = onAuthStateChanged(auth, (firebaseUser: FirebaseUser | null) => {
      // Nova sessão: invalida listeners, timers e respostas anteriores.
      const generation = ++sessionEpochRef.current;

      if (unsubscribeProfile) {
        unsubscribeProfile();
        unsubscribeProfile = null;
      }
      clearTimeoutHandle();

      if (!firebaseUser) {
        if (isCurrentSession(generation)) {
          setUser(null);
          setLoading(false);
        }
        return;
      }

      const uid = firebaseUser.uid;
      const email = firebaseUser.email || '';

      // Fail-closed: nenhum privilégio é mantido até a confirmação do perfil.
      if (isCurrentSession(generation)) {
        setUser(null);
        setLoading(true);
      }

      timeoutHandle = setTimeout(() => {
        if (!isCurrentSession(generation)) return;
        console.error('[Auth] Tempo esgotado ao verificar autorização administrativa.');
        void revokeSession(generation);
      }, getAuthorizationTimeoutMs());

      unsubscribeProfile = onSnapshot(
        doc(db, 'users', uid),
        // Metadados são necessários para detectar perda de conectividade
        // (snapshots exclusivamente de cache) e suspender privilégios.
        { includeMetadataChanges: true },
        (snapshot) => {
          if (!isCurrentSession(generation)) return;
          // Descarta respostas de uma sessão que já não é a atual.
          if (!auth.currentUser || auth.currentUser.uid !== uid) return;

          if (snapshot.metadata.fromCache) {
            // Dados não confirmados pelo servidor nunca concedem nem mantêm
            // autorização administrativa (ex.: perda de conectividade).
            // A sessão não é revogada: a próxima confirmação do servidor
            // restaura o acesso automaticamente.
            setUser(null);
            setLoading(false);
            return;
          }

          clearTimeoutHandle();

          const data = snapshot.exists() ? snapshot.data() : null;
          if (data && data.role === 'admin') {
            setUser(buildUser(uid, email, data));
            setLoading(false);
            return;
          }

          // Perfil ausente ou não administrativo: acesso negado imediatamente.
          setUser(null);
          setLoading(false);
          void revokeSession(generation);
        },
        (error) => {
          // Falha de consulta/regras: acesso negado (fail-closed).
          if (!isCurrentSession(generation)) return;
          console.error('[Auth] Erro ao verificar autorização:', error);
          clearTimeoutHandle();
          setUser(null);
          setLoading(false);
          void revokeSession(generation);
        },
      );
    });

    return () => {
      cancelled = true;
      clearTimeoutHandle();
      if (unsubscribeProfile) unsubscribeProfile();
      unsubscribeAuth();
    };
  }, []);

  const signIn = async (email: string, password: string) => {
    const attempt = ++signInAttemptRef.current;
    try {
      const credential = await signInWithEmailAndPassword(auth, email, password);
      const uid = credential.user.uid;

      // Confirmação autoritativa no servidor antes de liberar a navegação.
      let authorized = false;
      try {
        const profile = await getDocFromServer(doc(db, 'users', uid));
        authorized = profile.exists() && profile.data()?.role === 'admin';
      } catch (permissionError) {
        console.error('[Auth] Falha ao validar permissões administrativas:', permissionError);
        authorized = false;
      }

      // Tentativa substituída por logout ou por outro login durante a verificação.
      if (attempt !== signInAttemptRef.current) {
        return { error: new Error('Login substituído durante a verificação.') };
      }

      // Sessão trocada ou encerrada durante a verificação.
      if (!auth.currentUser || auth.currentUser.uid !== uid) {
        return { error: new Error('Sessão encerrada durante a verificação.') };
      }

      if (!authorized) {
        await firebaseSignOut(auth);
        setUser(null);
        setLoading(false);
        const authError = new Error(
          'Área Exclusiva para Administradores do Sistema. Usuário não autorizado.',
        );
        toast({
          title: 'Acesso Não Autorizado',
          description: authError.message,
          variant: 'destructive',
        });
        return { error: authError };
      }

      toast({
        title: 'Login realizado com sucesso',
        description: 'Bem-vindo de volta ao painel administrativo!',
      });
      return { error: null };
    } catch (error: any) {
      console.error('[Auth] Erro no login:', error?.code || error?.message);
      toast({
        title: 'Erro no login',
        description: 'Credenciais inválidas ou acesso não autorizado.',
        variant: 'destructive',
      });
      return { error };
    }
  };

  const signUp = async (_email: string, _password: string, _username: string) => {
    // Cadastro público desabilitado (fail-closed).
    const errorMessage = 'Área Exclusiva para Administradores do Sistema';
    toast({
      title: 'Erro no cadastro',
      description: errorMessage,
      variant: 'destructive',
    });
    return { error: new Error(errorMessage) };
  };

  const signOut = async () => {
    // Bloqueio imediato da interface administrativa e invalidação de callbacks,
    // timers e respostas assíncronas da sessão encerrada.
    signInAttemptRef.current += 1;
    sessionEpochRef.current += 1;
    setUser(null);
    setLoading(false);

    try {
      await firebaseSignOut(auth);
    } catch (error) {
      console.error('[Auth] Erro ao encerrar sessão:', error);
    }

    // Garante o estado limpo mesmo se o SDK falhar durante o logout.
    setUser(null);
    setLoading(false);
    toast({
      title: 'Logout realizado',
      description: 'Até logo!',
    });
  };

  const value = {
    user,
    loading,
    isAdmin: !!(user && user.role === 'admin' && user.isAdmin),
    signIn,
    signUp,
    signOut,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
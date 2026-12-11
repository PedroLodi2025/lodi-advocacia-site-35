import type { ComponentType } from 'react';
import { Redirect } from 'wouter';
import { useAuth } from '@/hooks/useAuth';

interface ProtectedRouteProps {
  component: ComponentType<any>;
}

/**
 * Guarda de rota administrativa (fail-closed).
 * - Durante o carregamento inicial, nada da área administrativa é renderizado.
 * - Sem usuário confirmado como administrador, redireciona para a autenticação.
 */
const ProtectedRoute = ({ component: Component }: ProtectedRouteProps) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" data-testid="auth-loading">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p>Verificando autorização administrativa...</p>
        </div>
      </div>
    );
  }

  if (!user || user.role !== 'admin' || !user.isAdmin) {
    return <Redirect to="/auth" />;
  }

  return <Component />;
};

export default ProtectedRoute;
import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Redirect } from 'wouter';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertCircle, ArrowLeft, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const Auth = () => {
  const { user, loading, signIn } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const [loginData, setLoginData] = useState({
    email: '',
    password: '',
  });

  // Redireciona apenas administradores confirmados.
  if (!loading && user && user.role === 'admin') {
    return <Redirect to="/admin" />;
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-2 border-border border-t-primary" />
          <p className="text-sm text-muted-foreground">Verificando sessão...</p>
        </div>
      </div>
    );
  }

  const handleLogin = async (event: React.FormEvent) => {
    event.preventDefault();
    setIsSubmitting(true);

    try {
      await signIn(loginData.email, loginData.password);
    } catch (error) {
      toast({
        title: 'Área exclusiva para administradores do sistema',
        description: 'Usuário ou senha não autorizados para acesso administrativo.',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center px-4 py-12">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_50%_0%,hsl(var(--primary)/0.10),transparent_60%)]"
      />

      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <img
            src="/lodi-logo-transparent.png"
            alt="Lodi Advocacia"
            width={330}
            height={403}
            className="mx-auto mb-6 h-24 w-auto"
          />
          <h1 className="font-display text-3xl font-semibold text-foreground">Lodi Advocacia</h1>
          <div className="rule-gold mx-auto mt-4" />
          <p className="mt-4 text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
            Painel administrativo
          </p>
        </div>

        <Card className="shadow-md">
          <CardHeader className="space-y-3 text-center">
            <CardTitle className="flex items-center justify-center gap-2 font-display text-xl">
              <AlertCircle className="h-5 w-5 text-primary" />
              Acesso administrativo
            </CardTitle>
            <CardDescription className="text-sm text-muted-foreground">
              Área exclusiva para administradores do sistema
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleLogin} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="login-email" className="text-sm font-medium text-foreground/90">
                  E-mail
                </Label>
                <Input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  placeholder="seu@email.com"
                  value={loginData.email}
                  onChange={(event) => setLoginData({ ...loginData, email: event.target.value })}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="login-password" className="text-sm font-medium text-foreground/90">
                  Senha
                </Label>
                <div className="relative">
                  <Input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="Digite sua senha"
                    value={loginData.password}
                    onChange={(event) => setLoginData({ ...loginData, password: event.target.value })}
                    required
                    className="pr-11"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="absolute right-0.5 top-1/2 h-9 w-9 -translate-y-1/2 text-muted-foreground hover:bg-transparent hover:text-foreground"
                    onClick={() => setShowPassword((visible) => !visible)}
                    aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </Button>
                </div>
              </div>

              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? 'Entrando...' : 'Entrar'}
              </Button>
            </form>

            <p className="mt-6 flex items-center justify-center gap-2 text-sm text-muted-foreground">
              <ShieldCheck className="h-4 w-4 text-primary" />
              Acesso administrativo restrito
            </p>
          </CardContent>
        </Card>

        <div className="mt-6 text-center">
          <Button variant="ghost" size="sm" onClick={() => (window.location.href = '/')}>
            <ArrowLeft className="h-4 w-4" />
            Voltar ao site
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Auth;

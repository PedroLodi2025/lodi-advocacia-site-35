/**
 * Configurações de autenticação.
 *
 * O tempo máximo de verificação de autorização é fail-closed: se o perfil
 * administrativo não puder ser confirmado nesse intervalo (por exemplo, em
 * falha de conectividade), a sessão é revogada.
 *
 * Pode ser ajustado em build via `VITE_AUTHORIZATION_TIMEOUT_MS`.
 */
export const DEFAULT_AUTHORIZATION_TIMEOUT_MS = 15000;

export const getAuthorizationTimeoutMs = (): number => {
  const env = typeof import.meta !== 'undefined' ? (import.meta as any).env : undefined;
  const raw = env ? env.VITE_AUTHORIZATION_TIMEOUT_MS : undefined;
  const parsed = Number(raw);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : DEFAULT_AUTHORIZATION_TIMEOUT_MS;
};
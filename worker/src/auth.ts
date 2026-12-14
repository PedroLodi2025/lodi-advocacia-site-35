import {
  DEFAULT_CLOCK_SKEW_SECONDS,
  DEFAULT_JWKS_CACHE_TTL_SECONDS,
} from './constants';
import type { MediaWorkerEnv, VerifiedFirebaseToken } from './types';

interface JsonWebKeySet {
  keys: FirebaseJsonWebKey[];
}

interface FirebaseJsonWebKey extends JsonWebKey {
  kid?: string;
}

interface JwtHeader {
  alg?: unknown;
  kid?: unknown;
}

type JwtClaims = Record<string, unknown>;

const memoryJwksCache = new Map<string, { value: JsonWebKeySet; expiresAt: number }>();

export class InvalidTokenError extends Error {
  constructor() {
    super('Token inválido ou expirado.');
    this.name = 'InvalidTokenError';
  }
}

const decodeBase64Url = (value: string): Uint8Array => {
  const normalized = value.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(value.length / 4) * 4, '=');
  const binary = atob(normalized);
  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
};

const decodeJson = <T>(value: string): T => {
  try {
    return JSON.parse(new TextDecoder().decode(decodeBase64Url(value))) as T;
  } catch {
    throw new InvalidTokenError();
  }
};

const positiveInteger = (value: string | undefined, fallback: number): number => {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
};

const getJwksUrl = (env: MediaWorkerEnv): string =>
  env.FIREBASE_JWKS_URL?.trim() ||
  'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com';

const fetchJwks = async (
  env: MediaWorkerEnv,
  fetchImpl: typeof fetch,
  nowMs: number,
  forceRefresh = false,
): Promise<JsonWebKeySet> => {
  const url = getJwksUrl(env);
  const cached = memoryJwksCache.get(url);
  if (!forceRefresh && cached && cached.expiresAt > nowMs) return cached.value;

  const response = await fetchImpl(url, {
    method: 'GET',
    headers: { Accept: 'application/json' },
  });
  if (!response.ok) throw new InvalidTokenError();

  let parsed: JsonWebKeySet;
  try {
    parsed = (await response.json()) as JsonWebKeySet;
  } catch {
    throw new InvalidTokenError();
  }

  if (!parsed || !Array.isArray(parsed.keys) || parsed.keys.length === 0) {
    throw new InvalidTokenError();
  }

  const cacheControl = response.headers.get('Cache-Control') || '';
  const cacheMaxAge = /(?:^|,)\s*max-age=(\d+)/i.exec(cacheControl)?.[1];
  const ttlSeconds = positiveInteger(
    cacheMaxAge,
    positiveInteger(env.JWKS_CACHE_TTL_SECONDS, DEFAULT_JWKS_CACHE_TTL_SECONDS),
  );
  memoryJwksCache.set(url, { value: parsed, expiresAt: nowMs + ttlSeconds * 1000 });
  return parsed;
};

const validateTemporalClaims = (claims: JwtClaims, nowSeconds: number, skewSeconds: number): void => {
  if (typeof claims.exp !== 'number' || claims.exp <= nowSeconds - skewSeconds) {
    throw new InvalidTokenError();
  }
  if (typeof claims.iat !== 'number' || claims.iat > nowSeconds + skewSeconds) {
    throw new InvalidTokenError();
  }
  if (typeof claims.auth_time !== 'number' || claims.auth_time > nowSeconds + skewSeconds || claims.auth_time < 0) {
    throw new InvalidTokenError();
  }
  if (claims.nbf !== undefined && (typeof claims.nbf !== 'number' || claims.nbf > nowSeconds + skewSeconds)) {
    throw new InvalidTokenError();
  }
};

const verifySignature = async (
  signingInput: string,
  signature: Uint8Array,
  keyData: FirebaseJsonWebKey,
): Promise<boolean> => {
  try {
    const key = await crypto.subtle.importKey(
      'jwk',
      keyData,
      { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
      false,
      ['verify'],
    );
    return await crypto.subtle.verify(
      { name: 'RSASSA-PKCS1-v1_5' },
      key,
      signature,
      new TextEncoder().encode(signingInput),
    );
  } catch {
    return false;
  }
};

export const clearJwksCacheForTests = (): void => {
  memoryJwksCache.clear();
};

export const extractBearerToken = (request: Request): string | null => {
  const header = request.headers.get('Authorization')?.trim() || '';
  const match = /^Bearer\s+([^\s]+)$/i.exec(header);
  return match?.[1] || null;
};

export const verifyFirebaseIdToken = async (
  token: string,
  env: MediaWorkerEnv,
  dependencies: { fetchImpl?: typeof fetch; now?: () => number } = {},
): Promise<VerifiedFirebaseToken> => {
  const parts = token.split('.');
  if (parts.length !== 3) throw new InvalidTokenError();

  const [encodedHeader, encodedClaims, encodedSignature] = parts;
  const header = decodeJson<JwtHeader>(encodedHeader);
  const claims = decodeJson<JwtClaims>(encodedClaims);
  if (header.alg !== 'RS256' || typeof header.kid !== 'string' || !header.kid) {
    throw new InvalidTokenError();
  }

  const projectId = env.FIREBASE_PROJECT_ID?.trim();
  if (!projectId) throw new InvalidTokenError();

  if (claims.iss !== `https://securetoken.google.com/${projectId}` || claims.aud !== projectId) {
    throw new InvalidTokenError();
  }
  if (typeof claims.sub !== 'string' || claims.sub.length === 0 || claims.sub.length > 128) {
    throw new InvalidTokenError();
  }

  const now = dependencies.now ?? (() => Date.now());
  const nowMs = now();
  const nowSeconds = Math.floor(nowMs / 1000);
  const skewSeconds = positiveInteger(env.FIREBASE_CLOCK_SKEW_SECONDS, DEFAULT_CLOCK_SKEW_SECONDS);
  validateTemporalClaims(claims, nowSeconds, skewSeconds);

  const fetchImpl = dependencies.fetchImpl ?? fetch;
  let jwks = await fetchJwks(env, fetchImpl, nowMs);
  let keyData = jwks.keys.find((key) => key.kid === header.kid);
  if (!keyData) {
    jwks = await fetchJwks(env, fetchImpl, nowMs, true);
    keyData = jwks.keys.find((key) => key.kid === header.kid);
  }
  if (!keyData) throw new InvalidTokenError();

  const valid = await verifySignature(`${encodedHeader}.${encodedClaims}`, decodeBase64Url(encodedSignature), keyData);
  if (!valid) throw new InvalidTokenError();

  return { uid: claims.sub, claims };
};

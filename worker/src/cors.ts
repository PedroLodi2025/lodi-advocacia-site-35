import type { MediaWorkerEnv } from './types';

export const getAllowedOrigins = (env: MediaWorkerEnv): string[] =>
  (env.ALLOWED_ORIGINS || '')
    .split(',')
    .map((origin) => origin.trim())
    .filter((origin) => /^https?:\/\/[^\s/]+(?:\/[^\s]*)?$/i.test(origin));

export const isAllowedOrigin = (env: MediaWorkerEnv, origin: string | null): boolean => {
  if (!origin) return false;
  return getAllowedOrigins(env).includes(origin);
};

export const corsHeaders = (env: MediaWorkerEnv, origin: string | null): HeadersInit => {
  const headers: Record<string, string> = {
    Vary: 'Origin',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Authorization, Content-Type',
    'Access-Control-Max-Age': '600',
  };
  if (isAllowedOrigin(env, origin)) headers['Access-Control-Allow-Origin'] = origin as string;
  return headers;
};

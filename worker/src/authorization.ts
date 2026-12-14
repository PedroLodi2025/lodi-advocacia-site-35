import type { MediaWorkerEnv } from './types';

const readFields = (document: unknown): Record<string, unknown> | null => {
  if (!document || typeof document !== 'object') return null;
  const fields = (document as { fields?: Record<string, unknown> }).fields;
  return fields && typeof fields === 'object' ? fields : null;
};

const readRole = (fields: Record<string, unknown> | null): string | null => {
  const role = fields?.role;
  if (!role || typeof role !== 'object') return null;
  const value = (role as { stringValue?: unknown }).stringValue;
  return typeof value === 'string' ? value : null;
};

const readBoolean = (fields: Record<string, unknown> | null, name: string): boolean => {
  const value = fields?.[name];
  return Boolean(value && typeof value === 'object' && (value as { booleanValue?: unknown }).booleanValue === true);
};

const isEmergencyBlocked = (env: MediaWorkerEnv, uid: string): boolean =>
  new Set((env.ADMIN_EMERGENCY_BLOCK_UIDS || '').split(',').map((value) => value.trim()).filter(Boolean)).has(uid);

export const isAuthorizedAdmin = async (
  env: MediaWorkerEnv,
  uid: string,
  token: string,
  fetchImpl: typeof fetch = fetch,
): Promise<boolean> => {
  const projectId = env.FIREBASE_PROJECT_ID?.trim();
  if (!projectId) return false;
  if (isEmergencyBlocked(env, uid)) return false;

  const database = env.FIRESTORE_DATABASE_ID?.trim() || '(default)';
  const apiBase = (env.FIRESTORE_API_BASE_URL?.trim() || 'https://firestore.googleapis.com/v1').replace(/\/$/, '');
  const url = `${apiBase}/projects/${encodeURIComponent(projectId)}/databases/${encodeURIComponent(database)}/documents/users/${encodeURIComponent(uid)}`;

  try {
    const response = await fetchImpl(url, {
      method: 'GET',
      headers: { Accept: 'application/json', Authorization: `Bearer ${token}` },
    });
    if (!response.ok) return false;
    const fields = readFields(await response.json());
    if (readBoolean(fields, 'disabled') || readBoolean(fields, 'mediaUploadDisabled')) return false;
    return readRole(fields) === 'admin';
  } catch {
    return false;
  }
};

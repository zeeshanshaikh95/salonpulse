import type { WorkspaceData } from './types';

export type ApiRole = 'owner' | 'manager' | 'stylist' | 'client';

export type ApiUser = {
  id: string;
  name: string;
  email: string;
  role: ApiRole;
  salonId: string;
  salonName?: string;
  clientId: string | null;
};

export type AuthSession = {
  token: string;
  user: ApiUser;
};

export type RemoteWorkspace = {
  data: WorkspaceData | null;
  version: number;
  updatedAt: string | null;
  empty: WorkspaceData;
};

export type AccountRecord = {
  id: string;
  email: string;
  name: string;
  role: ApiRole;
  client_id: string | null;
  active: boolean;
  created_at: string;
};

export type AuditRecord = {
  id: string;
  user_id: string | null;
  actor_name: string;
  actor_role: string;
  action: string;
  entity: string;
  detail: Record<string, unknown>;
  ip: string;
  created_at: string;
};

export type BackupRecord = {
  id: string;
  kind: 'manual' | 'scheduled';
  created_by: string | null;
  created_at: string;
  bytes: string | number;
};

export type PaymentRecord = {
  id: string;
  stripe_session_id: string | null;
  amount_cents: number;
  currency: string;
  status: string;
  description: string;
  created_at: string;
};

export type ClientPortalData = {
  client: WorkspaceData['clients'][number] | null;
  appointments: WorkspaceData['appointments'];
  memberships: WorkspaceData['memberships'];
  giftCards: WorkspaceData['giftCards'];
  salonName?: string;
};

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').trim().replace(/\/+$/, '');
export const apiEnabled = Boolean(API_BASE);

const TOKEN_KEY = 'salonpulse:auth-token:v1';
const USER_KEY = 'salonpulse:auth-user:v1';

export function loadSession(): AuthSession | null {
  if (!apiEnabled) return null;
  try {
    const token = localStorage.getItem(TOKEN_KEY);
    const raw = localStorage.getItem(USER_KEY);
    if (!token || !raw) return null;
    return { token, user: JSON.parse(raw) as ApiUser };
  } catch {
    return null;
  }
}

export function saveSession(session: AuthSession | null): void {
  try {
    if (!session) {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
      return;
    }
    localStorage.setItem(TOKEN_KEY, session.token);
    localStorage.setItem(USER_KEY, JSON.stringify(session.user));
  } catch {
    // Local storage may be unavailable in private mode.
  }
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function request<T>(
  path: string,
  options: {
    method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
    token?: string | null;
    body?: unknown;
  } = {},
): Promise<T> {
  if (!apiEnabled) throw new ApiError('Cloud sync is not configured.', 503);
  const response = await fetch(`${API_BASE}${path}`, {
    method: options.method ?? 'GET',
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  let payload: unknown = null;
  const text = await response.text();
  try {
    payload = text ? JSON.parse(text) : null;
  } catch {
    payload = text;
  }

  if (!response.ok) {
    const message =
      payload && typeof payload === 'object' && 'error' in payload
        ? String((payload as { error: unknown }).error)
        : 'Something went wrong. Please try again.';
    throw new ApiError(message, response.status);
  }

  return payload as T;
}

function bearer(session: AuthSession | null | undefined): string {
  if (!session?.token) throw new ApiError('Please sign in again.', 401);
  return session.token;
}

export async function register(input: {
  salonName: string;
  name: string;
  email: string;
  password: string;
}): Promise<AuthSession> {
  return request<AuthSession>('/api/auth/register', { method: 'POST', body: input });
}

export async function login(input: { email: string; password: string }): Promise<AuthSession> {
  return request<AuthSession>('/api/auth/login', { method: 'POST', body: input });
}

export async function me(session: AuthSession): Promise<AuthSession> {
  const data = await request<{ user: ApiUser }>('/api/auth/me', { token: bearer(session) });
  return { token: session.token, user: data.user };
}

export async function getWorkspace(session: AuthSession): Promise<RemoteWorkspace> {
  return request<RemoteWorkspace>('/api/workspace', { token: bearer(session) });
}

export async function saveWorkspace(
  session: AuthSession,
  data: WorkspaceData,
  version: number,
): Promise<{ ok: boolean; version: number; updatedAt: string }> {
  return request('/api/workspace', {
    method: 'PUT',
    token: bearer(session),
    body: { data, version },
  });
}

export async function listAccounts(session: AuthSession): Promise<AccountRecord[]> {
  const data = await request<{ users: AccountRecord[] }>('/api/users', {
    token: bearer(session),
  });
  return data.users;
}

export async function createAccount(
  session: AuthSession,
  input: {
    name: string;
    email: string;
    password: string;
    role: Exclude<ApiRole, 'owner'>;
    clientId?: string | null;
  },
): Promise<AccountRecord> {
  const data = await request<{ user: AccountRecord }>('/api/users', {
    method: 'POST',
    token: bearer(session),
    body: input,
  });
  return data.user;
}

export async function listAudit(session: AuthSession, limit = 60): Promise<AuditRecord[]> {
  const data = await request<{ logs: AuditRecord[] }>(`/api/audit?limit=${limit}`, {
    token: bearer(session),
  });
  return data.logs;
}

export async function listBackups(session: AuthSession): Promise<BackupRecord[]> {
  const data = await request<{ backups: BackupRecord[] }>('/api/backups', {
    token: bearer(session),
  });
  return data.backups;
}

export async function createServerBackup(session: AuthSession): Promise<{ id: string }> {
  const data = await request<{ backup: { id: string } }>('/api/backups', {
    method: 'POST',
    token: bearer(session),
  });
  return data.backup;
}

export async function listPayments(session: AuthSession): Promise<PaymentRecord[]> {
  const data = await request<{ payments: PaymentRecord[] }>('/api/payments', {
    token: bearer(session),
  });
  return data.payments;
}

export async function createStripeCheckout(
  session: AuthSession,
  input: { amountCents: number; currency?: string; description: string },
): Promise<{ url: string; paymentId: string }> {
  return request('/api/stripe/checkout', {
    method: 'POST',
    token: bearer(session),
    body: { currency: 'usd', ...input },
  });
}

export async function getClientPortal(session: AuthSession): Promise<ClientPortalData> {
  return request('/api/client/portal', { token: bearer(session) });
}

export { API_BASE };

export const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS salons (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  salon_id TEXT NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('owner', 'manager', 'stylist', 'client')),
  password_hash TEXT NOT NULL,
  client_id TEXT,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS users_email_lower_unique ON users (lower(email));
CREATE INDEX IF NOT EXISTS users_salon_idx ON users (salon_id);

CREATE TABLE IF NOT EXISTS workspaces (
  salon_id TEXT PRIMARY KEY REFERENCES salons(id) ON DELETE CASCADE,
  data JSONB NOT NULL,
  version INTEGER NOT NULL DEFAULT 1,
  updated_by TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id TEXT PRIMARY KEY,
  salon_id TEXT NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
  user_id TEXT,
  actor_name TEXT NOT NULL,
  actor_role TEXT NOT NULL,
  action TEXT NOT NULL,
  entity TEXT NOT NULL,
  detail JSONB NOT NULL DEFAULT '{}'::jsonb,
  ip TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS audit_logs_salon_idx ON audit_logs (salon_id, created_at DESC);

CREATE TABLE IF NOT EXISTS backups (
  id TEXT PRIMARY KEY,
  salon_id TEXT NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
  kind TEXT NOT NULL CHECK (kind IN ('manual', 'scheduled', 'pre_reset')),
  data JSONB NOT NULL,
  created_by TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS backups_salon_idx ON backups (salon_id, created_at DESC);

CREATE TABLE IF NOT EXISTS payments (
  id TEXT PRIMARY KEY,
  salon_id TEXT NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
  stripe_session_id TEXT UNIQUE,
  stripe_payment_intent TEXT,
  amount_cents INTEGER NOT NULL,
  currency TEXT NOT NULL DEFAULT 'usd',
  status TEXT NOT NULL DEFAULT 'pending',
  description TEXT,
  created_by TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS payments_salon_idx ON payments (salon_id, created_at DESC);
`;

export const EMPTY_WORKSPACE = {
  clients: [],
  appointments: [],
  staff: [],
  services: [],
  products: [],
  campaigns: [],
  automations: [],
  memberships: [],
  giftCards: [],
  queue: [],
  tasks: [],
  notifications: [],
  cart: [],
  transactions: [],
  settings: {
    onlineBooking: true,
    deposits: true,
    waitlist: true,
    buffer: true,
    reminders: true,
    reviewRequest: true,
    lowStock: true,
    quietHours: true,
    tips: true,
    giftCards: true,
    twoFactor: true,
    managerApproval: true,
  },
};

export type Workspace = {
  clients?: any[];
  appointments?: any[];
  staff?: any[];
  services?: any[];
  products?: any[];
  campaigns?: any[];
  automations?: any[];
  memberships?: any[];
  giftCards?: any[];
  queue?: any[];
  tasks?: any[];
  notifications?: any[];
  cart?: any[];
  transactions?: any[];
  [key: string]: unknown;
};

export type Role = 'owner' | 'manager' | 'stylist' | 'client';

export type UserRecord = {
  id: string;
  salon_id: string;
  email: string;
  name: string;
  role: Role;
  client_id: string | null;
  active: boolean;
};

export type AuthUser = UserRecord & {
  salon_name?: string;
};

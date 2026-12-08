import { Hono } from 'hono';
import type { Context } from 'hono';
import { cors } from 'hono/cors';
import { secureHeaders } from 'hono/secure-headers';
import { bodyLimit } from 'hono/body-limit';
import { z } from 'zod';
import Stripe from 'stripe';
import { getDb } from './db';
import {
  audit,
  clientIp,
  hashPassword,
  newId,
  publicUser,
  requireAuth,
  requireClient,
  requireManager,
  requireOwner,
  requireStaff,
  signToken,
  verifyPassword,
  writeAudit,
  type AppEnv,
} from './auth';
import { EMPTY_WORKSPACE, type Role, type UserRecord, type Workspace } from './schema';

const app = new Hono<AppEnv>();

function allowedOrigins(): string[] {
  return (process.env.APP_ORIGIN || 'http://localhost:5180,https://salon.zstech.space')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
}

app.use('*', secureHeaders());
app.use(
  '*',
  cors({
    origin: (origin) => {
      const allowed = allowedOrigins();
      if (!origin) return allowed[0] ?? '*';
      return allowed.includes(origin) ? origin : '';
    },
    allowHeaders: ['Authorization', 'Content-Type'],
    allowMethods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    maxAge: 86400,
  }),
);
app.use(
  '/api/*',
  bodyLimit({
    maxSize: 4 * 1024 * 1024,
    onError: (c) => c.json({ error: 'That workspace is too large to save.' }, 413),
  }),
);

const emailSchema = z.string().trim().email().max(254).transform((value) => value.toLowerCase());
const passwordSchema = z.string().min(10, 'Use at least 10 characters for your password.').max(128);

const registerSchema = z.object({
  salonName: z.string().trim().min(2).max(100),
  name: z.string().trim().min(2).max(100),
  email: emailSchema,
  password: passwordSchema,
});

const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1).max(128),
});

const createUserSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: emailSchema,
  password: passwordSchema,
  role: z.enum(['manager', 'stylist', 'client']),
  clientId: z.string().trim().max(100).optional().nullable(),
});

const updateUserSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  password: passwordSchema.optional(),
  active: z.boolean().optional(),
  role: z.enum(['manager', 'stylist', 'client']).optional(),
  clientId: z.string().trim().max(100).optional().nullable(),
});

const checkoutSchema = z.object({
  amountCents: z.number().int().min(50).max(500000),
  currency: z.string().trim().length(3).default('usd'),
  description: z.string().trim().min(1).max(200).default('SalonPulse payment'),
});

app.get('/api/health', async (c) => {
  let database = 'unavailable';
  try {
    const db = await getDb();
    await db.query('SELECT 1 AS ok');
    database = db.kind;
  } catch {
    database = 'unavailable';
  }
  return c.json({
    ok: database !== 'unavailable',
    service: 'salonpulse-api',
    database,
    stripe: Boolean(process.env.STRIPE_SECRET_KEY),
    time: new Date().toISOString(),
  });
});

app.post('/api/auth/register', async (c) => {
  const parsed = registerSchema.safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) {
    return c.json({ error: parsed.error.issues[0]?.message ?? 'Check your details.' }, 400);
  }
  const { salonName, name, email, password } = parsed.data;
  const db = await getDb();

  const existing = await db.query<{ id: string }>('SELECT id FROM users WHERE lower(email) = $1', [
    email,
  ]);
  if (existing.length > 0) {
    return c.json({ error: 'An account already exists with that email.' }, 409);
  }

  const salonId = newId();
  const userId = newId();
  const passwordHash = await hashPassword(password);

  try {
    await db.query('INSERT INTO salons (id, name) VALUES ($1, $2)', [salonId, salonName]);
    await db.query(
      `INSERT INTO users (id, salon_id, email, name, role, password_hash)
       VALUES ($1, $2, $3, $4, 'owner', $5)`,
      [userId, salonId, email, name, passwordHash],
    );
    await db.query(
      `INSERT INTO workspaces (salon_id, data, updated_by) VALUES ($1, $2::jsonb, $3)`,
      [salonId, JSON.stringify(EMPTY_WORKSPACE), userId],
    );
  } catch (error) {
    // Best-effort cleanup if a later insert fails.
    await db.query('DELETE FROM salons WHERE id = $1', [salonId]).catch(() => undefined);
    throw error;
  }

  const user: UserRecord = {
    id: userId,
    salon_id: salonId,
    email,
    name,
    role: 'owner',
    client_id: null,
    active: true,
  };
  const token = await signToken(user, salonName);
  await db
    .query(
      `INSERT INTO audit_logs (id, salon_id, user_id, actor_name, actor_role, action, entity, detail, ip)
       VALUES ($1, $2, $3, $4, 'owner', 'salon.create', 'salon', $5::jsonb, $6)`,
      [newId(), salonId, userId, name, JSON.stringify({ salonName }), clientIp(c)],
    )
    .catch(() => undefined);

  return c.json({
    token,
    user: {
      id: userId,
      name,
      email,
      role: 'owner',
      salonId,
      salonName,
      clientId: null,
    },
  });
});

app.post('/api/auth/login', async (c) => {
  const parsed = loginSchema.safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) {
    return c.json({ error: 'Enter your email and password.' }, 400);
  }
  const { email, password } = parsed.data;
  const db = await getDb();
  const rows = await db.query<UserRecord & { password_hash: string; salon_name: string }>(
    `SELECT u.*, s.name AS salon_name
     FROM users u JOIN salons s ON s.id = u.salon_id
     WHERE lower(u.email) = $1`,
    [email],
  );
  const record = rows[0];
  if (!record || !record.active || !(await verifyPassword(password, record.password_hash))) {
    return c.json({ error: 'Email or password is incorrect.' }, 401);
  }

  const token = await signToken(record, record.salon_name);
  await writeAudit(
    record.salon_id,
    record.id,
    record.name,
    record.role,
    'auth.login',
    'session',
    { role: record.role },
    clientIp(c),
  ).catch(() => undefined);
  return c.json({
    token,
    user: publicUser({
      id: record.id,
      salon_id: record.salon_id,
      email: record.email,
      name: record.name,
      role: record.role,
      client_id: record.client_id,
      active: record.active,
      salon_name: record.salon_name,
    }),
  });
});

app.get('/api/auth/me', requireAuth, async (c) => {
  return c.json({ user: publicUser(c.get('user')) });
});

app.get('/api/workspace', requireAuth, requireStaff, async (c) => {
  const db = await getDb();
  const rows = await db.query<{ data: Workspace; version: number; updated_at: string }>(
    'SELECT data, version, updated_at FROM workspaces WHERE salon_id = $1',
    [c.get('user').salon_id],
  );
  const workspace = rows[0];
  if (!workspace) {
    return c.json({ data: null, version: 0, updatedAt: null, empty: EMPTY_WORKSPACE });
  }
  return c.json({
    data: redactWorkspaceForRole(workspace.data, c.get('user').role),
    version: workspace.version,
    updatedAt: workspace.updated_at,
    empty: EMPTY_WORKSPACE,
  });
});

app.put('/api/workspace', requireAuth, requireStaff, async (c) => {
  const body = (await c.req.json().catch(() => null)) as { data?: Workspace; version?: number } | null;
  if (!body || !body.data || typeof body.data !== 'object' || Array.isArray(body.data)) {
    return c.json({ error: 'The workspace data is missing.' }, 400);
  }

  const db = await getDb();
  const user = c.get('user');
  const beforeRows = await db.query<{ data: Workspace; version: number }>(
    'SELECT data, version FROM workspaces WHERE salon_id = $1',
    [user.salon_id],
  );
  const before = beforeRows[0];
  const changes = summarizeChanges(before?.data, body.data);

  if (before && typeof body.version === 'number' && body.version !== before.version) {
    return c.json(
      { error: 'Someone else updated the workspace. Reload before saving again.', version: before.version },
      409,
    );
  }

  const updates = {
    ...body.data,
    cart: Array.isArray(body.data.cart) ? body.data.cart : [],
  };

  // Stylists cannot see marketing or recurring-revenue records in the API.
  // Preserve those server-side collections when their workspace is saved back.
  if (user.role === 'stylist' && before) {
    for (const key of STYLIST_HIDDEN_COLLECTIONS) {
      (updates as Record<string, unknown>)[key] = (before.data as Record<string, unknown>)[key] ?? [];
    }
  }

  const updated = await db.query<{ version: number; updated_at: string }>(
    `INSERT INTO workspaces (salon_id, data, version, updated_by, updated_at)
     VALUES ($1, $2::jsonb, 1, $3, now())
     ON CONFLICT (salon_id) DO UPDATE
       SET data = EXCLUDED.data,
           version = workspaces.version + 1,
           updated_by = EXCLUDED.updated_by,
           updated_at = now()
     RETURNING version, updated_at`,
    [user.salon_id, JSON.stringify(updates), user.id],
  );

  await audit(c, changes.length ? 'workspace.update' : 'workspace.save', 'workspace', {
    changes,
    version: updated[0]?.version,
  });

  return c.json({ ok: true, version: updated[0]?.version, updatedAt: updated[0]?.updated_at });
});

app.get('/api/client/portal', requireAuth, requireClient, async (c) => {
  const user = c.get('user');
  const db = await getDb();
  const rows = await db.query<{ data: Workspace }>(
    'SELECT data FROM workspaces WHERE salon_id = $1',
    [user.salon_id],
  );
  const workspace = rows[0]?.data;
  if (!workspace) return c.json({ client: null, appointments: [], memberships: [], giftCards: [] });

  const client = (workspace.clients ?? []).find((item: any) => item.id === user.client_id) ?? null;
  if (!client) return c.json({ client: null, appointments: [], memberships: [], giftCards: [] });
  const appointments = (workspace.appointments ?? []).filter(
    (item: any) => item.clientId === client.id,
  );
  const memberships = (workspace.memberships ?? []).filter(
    (item: any) => item.id === client.memberPlanId,
  );
  const giftCards = (workspace.giftCards ?? []).filter(
    (item: any) => item.recipient === client.name || item.purchaser === client.name,
  );

  return c.json({ client, appointments, memberships, giftCards, salonName: user.salon_name });
});

app.get('/api/users', requireAuth, requireManager, async (c) => {
  const db = await getDb();
  const rows = await db.query(
    `SELECT id, email, name, role, client_id, active, created_at
     FROM users WHERE salon_id = $1 ORDER BY created_at ASC`,
    [c.get('user').salon_id],
  );
  return c.json({ users: rows });
});

app.post('/api/users', requireAuth, requireManager, async (c) => {
  const parsed = createUserSchema.safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) {
    return c.json({ error: parsed.error.issues[0]?.message ?? 'Check the account details.' }, 400);
  }
  const actor = c.get('user');
  const { name, email, password, role, clientId } = parsed.data;

  if (actor.role === 'manager' && role === 'manager') {
    return c.json({ error: 'Only the owner can add another manager.' }, 403);
  }
  if (role === 'client' && !clientId) {
    return c.json({ error: 'Choose which client this login belongs to.' }, 400);
  }

  const db = await getDb();
  const existing = await db.query('SELECT id FROM users WHERE lower(email) = $1', [email]);
  if (existing.length > 0) return c.json({ error: 'That email is already in use.' }, 409);

  if (role === 'client') {
    const rows = await db.query<{ data: Workspace }>(
      'SELECT data FROM workspaces WHERE salon_id = $1',
      [actor.salon_id],
    );
    const client = (rows[0]?.data.clients ?? []).find((item: any) => item.id === clientId);
    if (!client) return c.json({ error: 'That client record was not found.' }, 404);
  }

  const id = newId();
  const hash = await hashPassword(password);
  await db.query(
    `INSERT INTO users (id, salon_id, email, name, role, password_hash, client_id)
     VALUES ($1, $2, $3, $4, $5, $6, $7)`,
    [id, actor.salon_id, email, name, role, hash, clientId ?? null],
  );
  await audit(c, 'user.create', 'user', { userId: id, role, email });

  return c.json({
    user: { id, email, name, role, client_id: clientId ?? null, active: true },
  });
});

app.patch('/api/users/:id', requireAuth, requireManager, async (c) => {
  const parsed = updateUserSchema.safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) {
    return c.json({ error: parsed.error.issues[0]?.message ?? 'Check the account details.' }, 400);
  }
  const actor = c.get('user');
  const targetId = c.req.param('id');
  const db = await getDb();
  const rows = await db.query<UserRecord>(
    'SELECT * FROM users WHERE id = $1 AND salon_id = $2',
    [targetId, actor.salon_id],
  );
  const target = rows[0];
  if (!target) return c.json({ error: 'Account not found.' }, 404);
  if (target.role === 'owner' && actor.role !== 'owner') {
    return c.json({ error: 'Only an owner can change the owner account.' }, 403);
  }
  if (actor.role === 'manager' && (target.role === 'manager' || parsed.data.role === 'manager')) {
    return c.json({ error: 'Only the owner can change manager accounts.' }, 403);
  }
  if (parsed.data.role === 'client' && !(parsed.data.clientId || target.client_id)) {
    return c.json({ error: 'Link a client record before giving client access.' }, 400);
  }

  const patch = parsed.data;
  const fields: string[] = [];
  const values: unknown[] = [];
  const push = (sql: string, value: unknown) => {
    values.push(value);
    fields.push(`${sql} = $${values.length}`);
  };

  if (patch.name !== undefined) push('name', patch.name);
  if (patch.active !== undefined) push('active', patch.active);
  if (patch.role !== undefined) push('role', patch.role);
  if (patch.clientId !== undefined) push('client_id', patch.clientId || null);
  if (patch.password !== undefined) push('password_hash', await hashPassword(patch.password));
  if (fields.length === 0) return c.json({ ok: true });

  values.push(targetId);
  values.push(actor.salon_id);
  await db.query(
    `UPDATE users SET ${fields.join(', ')}, updated_at = now()
     WHERE id = $${values.length - 1} AND salon_id = $${values.length}`,
    values,
  );
  await audit(c, 'user.update', 'user', { userId: targetId, changes: Object.keys(patch) });
  return c.json({ ok: true });
});

app.get('/api/audit', requireAuth, requireManager, async (c) => {
  const limit = Math.min(200, Math.max(1, Number(c.req.query('limit') || 60)));
  const db = await getDb();
  const rows = await db.query(
    `SELECT id, user_id, actor_name, actor_role, action, entity, detail, ip, created_at
     FROM audit_logs WHERE salon_id = $1 ORDER BY created_at DESC LIMIT $2`,
    [c.get('user').salon_id, limit],
  );
  return c.json({ logs: rows });
});

app.get('/api/backups', requireAuth, requireManager, async (c) => {
  const db = await getDb();
  const rows = await db.query(
    `SELECT id, kind, created_by, created_at, length(data::text) AS bytes
     FROM backups WHERE salon_id = $1 ORDER BY created_at DESC LIMIT 50`,
    [c.get('user').salon_id],
  );
  return c.json({ backups: rows });
});

app.post('/api/backups', requireAuth, requireManager, async (c) => {
  const db = await getDb();
  const user = c.get('user');
  const rows = await db.query<{ data: Workspace }>(
    'SELECT data FROM workspaces WHERE salon_id = $1',
    [user.salon_id],
  );
  if (!rows[0]) return c.json({ error: 'There is no workspace to back up yet.' }, 404);
  const id = newId();
  await db.query(
    `INSERT INTO backups (id, salon_id, kind, data, created_by)
     VALUES ($1, $2, 'manual', $3::jsonb, $4)`,
    [id, user.salon_id, JSON.stringify(rows[0].data), user.id],
  );
  await audit(c, 'backup.create', 'backup', { backupId: id, kind: 'manual' });
  return c.json({ backup: { id, kind: 'manual', created_at: new Date().toISOString() } });
});

app.get('/api/backups/:id', requireAuth, requireManager, async (c) => {
  const db = await getDb();
  const rows = await db.query<{ data: Workspace; created_at: string; kind: string }>(
    'SELECT data, created_at, kind FROM backups WHERE id = $1 AND salon_id = $2',
    [c.req.param('id'), c.get('user').salon_id],
  );
  if (!rows[0]) return c.json({ error: 'Backup not found.' }, 404);
  return c.json({ data: rows[0].data, createdAt: rows[0].created_at, kind: rows[0].kind });
});

const scheduledBackup = async (c: Context<AppEnv>) => {
  const secret = process.env.CRON_SECRET;
  if (!secret) return c.json({ error: 'Backups are not configured.' }, 503);
  const header = c.req.header('Authorization') ?? '';
  if (header !== `Bearer ${secret}`) return c.json({ error: 'Unauthorized.' }, 401);

  const db = await getDb();
  const salons = await db.query<{ salon_id: string; data: Workspace }>(
    `SELECT w.salon_id, w.data FROM workspaces w JOIN salons s ON s.id = w.salon_id`,
  );
  let created = 0;
  for (const row of salons) {
    await db.query(
      `INSERT INTO backups (id, salon_id, kind, data, created_by)
       VALUES ($1, $2, 'scheduled', $3::jsonb, 'system')`,
      [newId(), row.salon_id, JSON.stringify(row.data)],
    );
    created += 1;
  }
  await db.query(
    `DELETE FROM backups WHERE kind = 'scheduled' AND created_at < now() - interval '30 days'`,
  );
  return c.json({ ok: true, created });
};

app.on(['GET', 'POST'], '/api/internal/backup', scheduledBackup);

app.get('/api/payments', requireAuth, requireManager, async (c) => {
  const db = await getDb();
  const rows = await db.query(
    `SELECT id, stripe_session_id, amount_cents, currency, status, description, created_at
     FROM payments WHERE salon_id = $1 ORDER BY created_at DESC LIMIT 50`,
    [c.get('user').salon_id],
  );
  return c.json({ payments: rows });
});

app.post('/api/stripe/checkout', requireAuth, requireManager, async (c) => {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) {
    return c.json(
      { error: 'Stripe is not configured yet. Add STRIPE_SECRET_KEY on the API server.' },
      503,
    );
  }
  const parsed = checkoutSchema.safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) {
    return c.json({ error: parsed.error.issues[0]?.message ?? 'Check the payment amount.' }, 400);
  }
  const { amountCents, currency, description } = parsed.data;
  const user = c.get('user');
  const db = await getDb();
  const paymentId = newId();
  const origin = allowedOrigins()[0] ?? 'https://salon.zstech.space';
  const stripe = new Stripe(key);

  const session = await stripe.checkout.sessions.create({
    mode: 'payment',
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: currency.toLowerCase(),
          unit_amount: amountCents,
          product_data: { name: description },
        },
      },
    ],
    success_url: `${origin}/app/pos?stripe=success`,
    cancel_url: `${origin}/app/pos?stripe=cancel`,
    metadata: { salonId: user.salon_id, paymentId },
  });

  await db.query(
    `INSERT INTO payments (id, salon_id, stripe_session_id, amount_cents, currency, status, description, created_by)
     VALUES ($1, $2, $3, $4, $5, 'pending', $6, $7)`,
    [paymentId, user.salon_id, session.id, amountCents, currency.toLowerCase(), description, user.id],
  );
  await audit(c, 'payment.checkout_started', 'payment', {
    paymentId,
    amountCents,
    currency,
  });

  return c.json({ url: session.url, paymentId });
});

app.post('/api/stripe/webhook', async (c) => {
  const key = process.env.STRIPE_SECRET_KEY;
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!key || !webhookSecret) return c.json({ error: 'Stripe is not configured.' }, 503);
  const signature = c.req.header('stripe-signature');
  if (!signature) return c.json({ error: 'Missing Stripe signature.' }, 400);

  const raw = await c.req.text();
  const stripe = new Stripe(key);
  let event: Stripe.Event;
  try {
    event = await stripe.webhooks.constructEventAsync(raw, signature, webhookSecret);
  } catch {
    return c.json({ error: 'Invalid Stripe signature.' }, 400);
  }

  const db = await getDb();
  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as Stripe.Checkout.Session;
    const paymentRows = await db.query<{ id: string; salon_id: string; amount_cents: number }>(
      'SELECT id, salon_id, amount_cents FROM payments WHERE stripe_session_id = $1',
      [session.id],
    );
    const payment = paymentRows[0];
    if (payment) {
      await db.query(
        `UPDATE payments SET status = 'paid', stripe_payment_intent = $1, updated_at = now()
         WHERE id = $2`,
        [typeof session.payment_intent === 'string' ? session.payment_intent : null, payment.id],
      );
      await writeStripeAudit(payment.salon_id, 'payment.paid', payment.id, payment.amount_cents);
    }
  }

  return c.json({ received: true });
});

async function writeStripeAudit(salonId: string, action: string, paymentId: string, amountCents: number) {
  const db = await getDb();
  await db.query(
    `INSERT INTO audit_logs (id, salon_id, user_id, actor_name, actor_role, action, entity, detail, ip)
     VALUES ($1, $2, NULL, 'Stripe', 'system', $3, 'payment', $4::jsonb, 'stripe')`,
    [newId(), salonId, action, JSON.stringify({ paymentId, amountCents })],
  );
}

app.onError((error, c) => {
  console.error('API error', error);
  const message =
    process.env.NODE_ENV === 'production'
      ? 'Something went wrong. Please try again.'
      : error.message;
  return c.json({ error: message }, 500);
});

app.notFound((c) => c.json({ error: 'Not found.' }, 404));

type Collection = string;
const STYLIST_HIDDEN_COLLECTIONS = ['campaigns', 'automations', 'memberships', 'giftCards'];
const COLLECTIONS: Collection[] = [
  'clients',
  'appointments',
  'staff',
  'services',
  'products',
  'campaigns',
  'automations',
  'memberships',
  'giftCards',
  'queue',
  'tasks',
  'notifications',
  'transactions',
];

function redactWorkspaceForRole(data: Workspace, role: string): Workspace {
  if (role !== 'stylist') return data;
  const copy: Workspace = { ...data };
  for (const key of STYLIST_HIDDEN_COLLECTIONS) {
    copy[key] = [];
  }
  return copy;
}

function summarizeChanges(previous: Workspace | undefined, next: Workspace) {  if (!previous) return [{ entity: 'workspace', action: 'create' }];
  const changes: Array<{ entity: string; added: number; updated: number; removed: number }> = [];

  for (const key of COLLECTIONS) {
    const before = Array.isArray(previous[key]) ? (previous[key] as any[]) : [];
    const after = Array.isArray(next[key]) ? (next[key] as any[]) : [];
    const beforeMap = new Map(before.map((item) => [item.id, JSON.stringify(item)]));
    const afterMap = new Map(after.map((item) => [item.id, JSON.stringify(item)]));
    let added = 0;
    let updated = 0;
    let removed = 0;
    for (const [id, value] of afterMap) {
      if (!beforeMap.has(id)) added += 1;
      else if (beforeMap.get(id) !== value) updated += 1;
    }
    for (const id of beforeMap.keys()) {
      if (!afterMap.has(id)) removed += 1;
    }
    if (added || updated || removed) {
      changes.push({ entity: key, added, updated, removed });
    }
  }

  if (JSON.stringify(previous.settings ?? {}) !== JSON.stringify(next.settings ?? {})) {
    changes.push({ entity: 'settings', added: 0, updated: 1, removed: 0 });
  }

  return changes;
}

export default app;

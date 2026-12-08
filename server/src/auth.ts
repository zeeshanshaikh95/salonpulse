import { randomBytes, randomUUID, scrypt as scryptCallback, timingSafeEqual } from 'node:crypto';
import type { ScryptOptions } from 'node:crypto';
import { SignJWT, jwtVerify } from 'jose';
import type { Context, MiddlewareHandler } from 'hono';
import { getDb } from './db';
import type { AuthUser, Role, UserRecord } from './schema';

function scryptAsync(
  password: string,
  salt: Buffer,
  keylen: number,
  options: ScryptOptions,
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scryptCallback(password, salt, keylen, options, (error, key) => {
      if (error) reject(error);
      else resolve(key);
    });
  });
}


const SCRYPT_N = 16384;
const SCRYPT_R = 8;
const SCRYPT_P = 1;
const SCRYPT_KEYLEN = 64;

export type AppEnv = {
  Variables: {
    user: AuthUser;
    requestId: string;
  };
};

export type AppContext = Context<AppEnv>;

function jwtSecret(): Uint8Array {
  const secret =
    process.env.JWT_SECRET?.trim() ||
    'salonpulse-local-development-secret-change-before-production-32chars';
  if (secret.length < 32 && process.env.VERCEL) {
    throw new Error('JWT_SECRET must be at least 32 characters in production.');
  }
  return new TextEncoder().encode(secret);
}

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const derived = await scryptAsync(password, salt, SCRYPT_KEYLEN, {
    N: SCRYPT_N,
    r: SCRYPT_R,
    p: SCRYPT_P,
    maxmem: 64 * 1024 * 1024,
  });
  return `scrypt$${SCRYPT_N}$${SCRYPT_R}$${SCRYPT_P}$${salt.toString('hex')}$${derived.toString('hex')}`;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  try {
    const [algorithm, n, r, p, saltHex, hashHex] = stored.split('$');
    if (algorithm !== 'scrypt' || !saltHex || !hashHex) return false;
    const salt = Buffer.from(saltHex, 'hex');
    const expected = Buffer.from(hashHex, 'hex');
    const derived = await scryptAsync(password, salt, expected.length, {
      N: Number(n),
      r: Number(r),
      p: Number(p),
      maxmem: 64 * 1024 * 1024,
    });
    return derived.length === expected.length && timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

export async function signToken(user: UserRecord, salonName?: string): Promise<string> {
  return new SignJWT({
    salonId: user.salon_id,
    role: user.role,
    email: user.email,
    name: user.name,
    clientId: user.client_id,
    salonName,
  })
    .setProtectedHeader({ alg: 'HS256', typ: 'JWT' })
    .setSubject(user.id)
    .setIssuer('salonpulse')
    .setAudience('salonpulse-app')
    .setIssuedAt()
    .setExpirationTime('12h')
    .sign(jwtSecret());
}

type TokenPayload = {
  sub?: string;
  salonId?: string;
  role?: Role;
  email?: string;
  name?: string;
  clientId?: string | null;
  salonName?: string;
};

export async function verifyToken(token: string): Promise<TokenPayload> {
  const { payload } = await jwtVerify(token, jwtSecret(), {
    issuer: 'salonpulse',
    audience: 'salonpulse-app',
  });
  return payload as TokenPayload;
}

export function bearerToken(header: string | undefined): string | null {
  if (!header) return null;
  const match = /^Bearer\s+(.+)$/i.exec(header.trim());
  return match?.[1] ?? null;
}

export const requireAuth: MiddlewareHandler<AppEnv> = async (c, next) => {
  const token = bearerToken(c.req.header('Authorization'));
  if (!token) {
    return c.json({ error: 'Please sign in to continue.' }, 401);
  }

  let payload: TokenPayload;
  try {
    payload = await verifyToken(token);
  } catch {
    return c.json({ error: 'Your session has expired. Please sign in again.' }, 401);
  }

  if (!payload.sub) {
    return c.json({ error: 'Invalid session.' }, 401);
  }

  const db = await getDb();
  const rows = await db.query<UserRecord & { salon_name: string }>(
    `SELECT u.id, u.salon_id, u.email, u.name, u.role, u.client_id, u.active, s.name AS salon_name
     FROM users u
     JOIN salons s ON s.id = u.salon_id
     WHERE u.id = $1`,
    [payload.sub],
  );
  const user = rows[0];
  if (!user || !user.active) {
    return c.json({ error: 'This account is no longer active. Contact the salon owner.' }, 401);
  }

  c.set('user', {
    id: user.id,
    salon_id: user.salon_id,
    email: user.email,
    name: user.name,
    role: user.role,
    client_id: user.client_id,
    active: user.active,
    salon_name: user.salon_name,
  });

  await next();
};

export function requireRole(...roles: Role[]): MiddlewareHandler<AppEnv> {
  return async (c, next) => {
    const user = c.get('user');
    if (!user || !roles.includes(user.role)) {
      return c.json({ error: 'You do not have permission to do that.' }, 403);
    }
    await next();
  };
}

export const requireStaff = requireRole('owner', 'manager', 'stylist');
export const requireManager = requireRole('owner', 'manager');
export const requireOwner = requireRole('owner');
export const requireClient = requireRole('client');

export function newId(): string {
  return randomUUID();
}

export function clientIp(c: Context): string {
  return (
    c.req.header('x-forwarded-for')?.split(',')[0]?.trim() ||
    c.req.header('cf-connecting-ip') ||
    'unknown'
  );
}

export async function audit(
  c: Context<AppEnv>,
  action: string,
  entity: string,
  detail: Record<string, unknown> = {},
): Promise<void> {
  const user = c.get('user');
  if (!user) return;
  await writeAudit(
    user.salon_id,
    user.id,
    user.name,
    user.role,
    action,
    entity,
    detail,
    clientIp(c),
  );
}

export async function writeAudit(
  salonId: string,
  userId: string | null,
  actorName: string,
  actorRole: string,
  action: string,
  entity: string,
  detail: Record<string, unknown> = {},
  ip = 'system',
): Promise<void> {
  const db = await getDb();
  await db.query(
    `INSERT INTO audit_logs (id, salon_id, user_id, actor_name, actor_role, action, entity, detail, ip)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8::jsonb, $9)`,
    [newId(), salonId, userId, actorName, actorRole, action, entity, JSON.stringify(detail), ip],
  );
}

export function publicUser(user: AuthUser) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    salonId: user.salon_id,
    salonName: user.salon_name,
    clientId: user.client_id,
  };
}

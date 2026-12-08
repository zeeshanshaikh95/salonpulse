const base = 'http://localhost:4001/api';
const email = `owner-${Date.now()}@example.com`;
const password = 'strong-password-123';

async function call(path, options = {}) {
  const response = await fetch(base + path, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
      ...(options.headers || {}),
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
  });
  const text = await response.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }
  return { status: response.status, data };
}

const register = await call('/auth/register', {
  method: 'POST',
  body: { salonName: 'API Test Salon', name: 'API Owner', email, password },
});
if (register.status !== 200) throw new Error(`register ${register.status} ${JSON.stringify(register.data)}`);
const ownerToken = register.data.token;
const salonId = register.data.user.salonId;

const login = await call('/auth/login', { method: 'POST', body: { email, password } });
if (login.status !== 200) throw new Error(`login ${login.status}`);

const empty = await call('/workspace', { token: ownerToken });
if (empty.status !== 200) throw new Error(`workspace ${empty.status}`);

const workspaceData = {
  clients: [
    { id: 'c1', name: 'Test Client', email: 'client@example.com', tags: ['VIP'], visits: 1, lifetimeSpend: 100, lastVisit: '2026-12-01', loyaltyPoints: 10, notes: '', color: '#E8674A' },
  ],
  appointments: [
    { id: 'a1', clientId: 'c1', clientName: 'Test Client', serviceId: 's1', serviceName: 'Cut', staffId: 'st1', staffName: 'Stylist', date: '2026-12-08', start: '10:00', duration: 60, price: 100, status: 'confirmed', room: 'Chair 1', source: 'Online', depositPaid: false },
  ],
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
};
const saved = await call('/workspace', {
  method: 'PUT',
  token: ownerToken,
  body: { data: workspaceData, version: empty.data.version },
});
if (saved.status !== 200) throw new Error(`save ${saved.status} ${JSON.stringify(saved.data)}`);

const users = await call('/users', { token: ownerToken });
if (users.status !== 200) throw new Error(`users ${users.status}`);

const stylistEmail = `stylist-${Date.now()}@example.com`;
const stylist = await call('/users', {
  method: 'POST',
  token: ownerToken,
  body: { name: 'Test Stylist', email: stylistEmail, password, role: 'stylist' },
});
if (stylist.status !== 200) throw new Error(`create stylist ${stylist.status} ${JSON.stringify(stylist.data)}`);

const stylistLogin = await call('/auth/login', {
  method: 'POST',
  body: { email: stylistEmail, password },
});
if (stylistLogin.status !== 200) throw new Error(`stylist login ${stylistLogin.status}`);
const stylistUsers = await call('/users', { token: stylistLogin.data.token });
if (stylistUsers.status !== 403) throw new Error(`stylist users should be 403, got ${stylistUsers.status}`);

const clientEmail = `client-${Date.now()}@example.com`;
const clientUser = await call('/users', {
  method: 'POST',
  token: ownerToken,
  body: { name: 'Test Client', email: clientEmail, password, role: 'client', clientId: 'c1' },
});
if (clientUser.status !== 200) throw new Error(`create client ${clientUser.status} ${JSON.stringify(clientUser.data)}`);
const clientLogin = await call('/auth/login', { method: 'POST', body: { email: clientEmail, password } });
const portal = await call('/client/portal', { token: clientLogin.data.token });
if (portal.status !== 200 || !portal.data.client) throw new Error(`portal ${portal.status}`);

const audit = await call('/audit', { token: ownerToken });
if (audit.status !== 200) throw new Error(`audit ${audit.status}`);

const backup = await call('/backups', { method: 'POST', token: ownerToken });
if (backup.status !== 200) throw new Error(`backup ${backup.status}`);
const backupData = await call(`/backups/${backup.data.backup.id}`, { token: ownerToken });
if (backupData.status !== 200) throw new Error(`backup data ${backupData.status}`);

const cron = await call('/internal/backup', {
  method: 'POST',
  headers: { Authorization: 'Bearer local-cron-secret' },
});
if (cron.status !== 200) throw new Error(`cron ${cron.status}`);

console.log(JSON.stringify({
  salonId,
  register: register.status,
  login: login.status,
  workspace: { empty: empty.data.data === null, saved: saved.data.version },
  users: users.data.users.length,
  stylistRestricted: stylistUsers.status,
  portal: { client: portal.data.client.name, appointments: portal.data.appointments.length },
  audit: audit.data.logs.length,
  backups: backup.status,
  cron: cron.data,
}, null, 2));

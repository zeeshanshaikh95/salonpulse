import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
import path from 'node:path';

const downloads = path.resolve('.shots', 'cloud-downloads');
fs.rmSync(downloads, { recursive: true, force: true });
fs.mkdirSync(downloads, { recursive: true });

const browser = await puppeteer.launch({
  executablePath: `${process.env.LOCALAPPDATA}\\Google\\Chrome\\Application\\chrome.exe`,
  headless: 'new',
  args: ['--no-sandbox', '--disable-gpu'],
});
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 1000 });
await page.createCDPSession().then((client) =>
  client.send('Page.setDownloadBehavior', { behavior: 'allow', downloadPath: downloads }),
);
const errors = [];
page.on('pageerror', (error) => errors.push(`PAGE: ${error.message}`));
page.on('console', (message) => {
  if (message.type() === 'error') errors.push(`CONSOLE: ${message.text()}`);
});
const wait = (ms = 300) => new Promise((resolve) => setTimeout(resolve, ms));
async function go(route) {
  await page.goto(`http://localhost:5180${route}`, { waitUntil: 'networkidle0' });
  await wait(300);
  await page.evaluate(() => {
    const skip = [...document.querySelectorAll('.modal-foot .btn')].find((b) => b.textContent.includes('Skip'));
    skip?.click();
  });
  await wait(150);
}
const stamp = Date.now();
const ownerEmail = `cloud-owner-${stamp}@example.com`;
const password = 'cloud-password-123';
const stylistEmail = `cloud-stylist-${stamp}@example.com`;
const clientEmail = `cloud-client-${stamp}@example.com`;
const out = {};

await page.goto('http://localhost:5180/login', { waitUntil: 'networkidle0' });
await page.evaluate(() => localStorage.clear());
await page.reload({ waitUntil: 'networkidle0' });
await wait(300);
out.loginHasCloud = await page.evaluate(() => !!document.querySelector('.login-mode-tabs'));
await page.evaluate(() => document.querySelectorAll('.login-mode-tabs button')[1]?.click());
await wait(150);
await page.type('#login-salon', 'Cloud Test Salon');
await page.type('#login-name', 'Cloud Owner');
await page.type('#login-email', ownerEmail);
await page.type('#login-password', password);
await page.click('.login-form button[type=submit]');
await wait(1200);
out.signupUrl = page.url();
await page.evaluate(() => {
  const skip = [...document.querySelectorAll('.modal-foot .btn')].find((b) => b.textContent.includes('Skip'));
  skip?.click();
});
await wait(300);
out.owner = await page.evaluate(() => ({
  sidebar: document.querySelector('.sidebar-user')?.innerText,
  workspace: document.querySelector('.workspace-copy')?.innerText,
  token: Boolean(localStorage.getItem('salonpulse:auth-token:v1')),
}));
out.cloudSave = await page.evaluate(() => document.querySelector('.app-footer')?.innerText);

await go('/app/clients');
out.seededClients = await page.evaluate(() => document.querySelectorAll('.clients-table tbody tr').length);
await page.evaluate(() => {
  const btn = [...document.querySelectorAll('.page-actions .btn')].find((b) => b.textContent.includes('Add client'));
  btn?.click();
});
await wait(300);
await page.type('#client-name', 'Cloud Persisted Client');
await page.evaluate(() => {
  const btn = [...document.querySelectorAll('.modal-foot .btn')].find((b) => b.textContent.includes('Add client'));
  btn?.click();
});
await wait(1300);
await page.reload({ waitUntil: 'networkidle0' });
await wait(1000);
out.persistedAfterReload = await page.evaluate(() => document.body.innerText.includes('Cloud Persisted Client'));

await go('/app/settings');
await page.evaluate(() => {
  const btn = [...document.querySelectorAll('.settings-nav .tabs button')].find((b) => b.textContent.includes('Team & access'));
  btn?.click();
});
await wait(700);
out.access = await page.evaluate(() => ({
  cloudBadge: document.querySelector('.account-manager-head .badge')?.textContent,
  accounts: document.querySelectorAll('.account-row').length,
}));
await page.type('#account-name', 'Cloud Stylist');
await page.type('#account-email', stylistEmail);
await page.type('#account-password', password);
await page.select('#account-role', 'stylist');
await page.evaluate(() => {
  const btn = [...document.querySelectorAll('.account-form .btn')].find((b) => b.textContent.includes('Create login'));
  btn?.click();
});
await wait(900);
out.stylistCreated = await page.evaluate(() => document.body.innerText.includes('Cloud Stylist'));

await page.type('#account-name', 'Cloud Client');
await page.type('#account-email', clientEmail);
await page.type('#account-password', password);
await page.select('#account-role', 'client');
await wait(150);
await page.select('#account-client', 'c1');
await page.evaluate(() => {
  const btn = [...document.querySelectorAll('.account-form .btn')].find((b) => b.textContent.includes('Create login'));
  btn?.click();
});
await wait(900);
out.clientCreated = await page.evaluate(() => document.body.innerText.includes('Cloud Client'));

await page.evaluate(() => {
  const btn = [...document.querySelectorAll('.settings-nav .tabs button')].find((b) => b.textContent.includes('Data'));
  btn?.click();
});
await wait(900);
out.data = await page.evaluate(() => ({
  serverData: !!document.querySelector('.server-data'),
  auditRows: document.querySelectorAll('.audit-row').length,
  backupRows: document.querySelectorAll('.server-data-row').length,
}));

await page.evaluate(() => document.querySelector('.sidebar-user button')?.click());
await wait(1000);
out.exitDownload = fs.readdirSync(downloads).filter((f) => f.endsWith('.json'));
await page.evaluate(() => {
  const btn = [...document.querySelectorAll('.modal-foot .btn')].find((b) => b.textContent.trim().startsWith('Sign out'));
  btn?.click();
});
await wait(500);
out.signoutUrl = page.url();

// Stylist login and route protection
await page.type('#login-email', stylistEmail);
await page.type('#login-password', password);
await page.click('.login-form button[type=submit]');
await wait(1000);
out.stylistUrl = page.url();
out.stylistNav = await page.evaluate(() => [...document.querySelectorAll('.nav-item span')].map((el) => el.textContent));
await page.goto('http://localhost:5180/app/settings', { waitUntil: 'networkidle0' });
await wait(700);
out.stylistSettingsRedirect = page.url();

// Client portal login
await page.goto('http://localhost:5180/login', { waitUntil: 'networkidle0' });
await page.evaluate(() => localStorage.clear());
await page.reload({ waitUntil: 'networkidle0' });
await wait(300);
await page.type('#login-email', clientEmail);
await page.type('#login-password', password);
await page.click('.login-form button[type=submit]');
await wait(1000);
out.clientUrl = page.url();
out.clientPortal = await page.evaluate(() => ({
  name: document.querySelector('.portal-hero h1')?.textContent,
  appointments: document.querySelectorAll('.portal-list-row').length,
  hasRewards: document.body.innerText.includes('SalonPulse points'),
}));

console.log(JSON.stringify({ out, errors }, null, 2));
await browser.close();

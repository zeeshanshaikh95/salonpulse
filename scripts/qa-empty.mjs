import puppeteer from 'puppeteer-core';

const browser = await puppeteer.launch({ executablePath: `${process.env.LOCALAPPDATA}\\Google\\Chrome\\Application\\chrome.exe`, headless: 'new', args: ['--no-sandbox'] });
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 1000 });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
await page.goto('http://localhost:5180/signup', { waitUntil: 'networkidle0' });
await page.evaluate(() => localStorage.clear());
await page.reload({ waitUntil: 'networkidle0' });
await new Promise((r) => setTimeout(r, 300));
const before = await page.evaluate(() => ({
  url: location.href,
  heading: document.querySelector('.login-card h2')?.textContent,
  modeActive: document.querySelector('.login-mode-tabs button.active')?.textContent,
  salonField: !!document.querySelector('#login-salon'),
  form: !!document.querySelector('.login-form'),
}));
const email = `empty-${Date.now()}@example.com`;
await page.type('#login-salon', 'Brand New Salon');
await page.type('#login-name', 'New Owner');
await page.type('#login-email', email);
await page.type('#login-password', 'new-password-123');
await page.click('.login-form button[type=submit]');
await new Promise((r) => setTimeout(r, 1600));
await page.evaluate(() => [...document.querySelectorAll('.modal-foot .btn')].find((b) => b.textContent.includes('Skip'))?.click());
await new Promise((r) => setTimeout(r, 500));
const after = await page.evaluate(() => ({
  url: location.href,
  title: document.querySelector('.page-title')?.textContent,
  setup: !!document.querySelector('.setup-card'),
  kpis: [...document.querySelectorAll('.kpi-value')].map((el) => el.textContent),
  bodyHasJordan: document.body.innerText.includes('Jordan'),
  bodyHasGilded: document.body.innerText.includes('Gilded Room'),
  bodyHas29k: document.body.innerText.includes('29,170'),
  sidebar: document.querySelector('.sidebar-user')?.innerText,
  workspace: document.querySelector('.workspace-copy')?.innerText,
}));
await page.screenshot({ path: '.shots/empty-dashboard.png', fullPage: true });
console.log(JSON.stringify({ before, after, errors }, null, 2));
await browser.close();

import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
import path from 'node:path';

const chrome = `${process.env.LOCALAPPDATA}\\Google\\Chrome\\Application\\chrome.exe`;
const outDir = path.resolve('.shots');
fs.mkdirSync(outDir, { recursive: true });
const browser = await puppeteer.launch({
  executablePath: chrome,
  headless: 'new',
  args: ['--no-sandbox', '--disable-gpu', '--hide-scrollbars'],
});
const page = await browser.newPage();
const errors = [];
page.on('pageerror', (error) => errors.push(`PAGE: ${error.message}`));
page.on('console', (message) => {
  if (message.type() === 'error') errors.push(`CONSOLE: ${message.text()}`);
});

async function go(route, width = 1440, height = 1000) {
  await page.setViewport({ width, height, deviceScaleFactor: 1 });
  await page.goto(`http://localhost:5180${route}`, { waitUntil: 'networkidle0' });
  await new Promise((resolve) => setTimeout(resolve, 400));
}

async function shot(name, fullPage = false) {
  await page.screenshot({ path: path.join(outDir, `${name}.png`), fullPage });
}

await go('/');
await shot('qa-landing-top');
for (const anchor of ['platform', 'features', 'pricing', 'faq']) {
  await page.evaluate((id) => document.getElementById(id)?.scrollIntoView({ block: 'start' }), anchor);
  await new Promise((resolve) => setTimeout(resolve, 250));
  await shot(`qa-landing-${anchor}`);
}

await go('/app');
await shot('qa-app-dashboard', true);

await go('/app/calendar');
await page.evaluate(() => document.querySelector('.cal-event')?.click());
await new Promise((resolve) => setTimeout(resolve, 350));
await shot('qa-app-calendar-drawer');

await go('/app/front-desk');
await shot('qa-app-frontdesk', true);

await go('/app/clients');
await page.evaluate(() => document.querySelector('.clickable-row')?.click());
await new Promise((resolve) => setTimeout(resolve, 300));
await shot('qa-app-client-drawer');

await go('/app/pos');
await page.evaluate(() => document.querySelector('.pos-item')?.click());
await new Promise((resolve) => setTimeout(resolve, 250));
await shot('qa-app-pos-cart');
await page.evaluate(() => document.querySelector('.ticket-panel > .btn-block')?.click());
await new Promise((resolve) => setTimeout(resolve, 250));
await shot('qa-app-pos-payment');

await go('/app/services');
await shot('qa-app-services', true);
await go('/app/team');
await shot('qa-app-team', true);
await go('/app/inventory');
await shot('qa-app-inventory', true);
await go('/app/marketing');
await shot('qa-app-marketing', true);
await go('/app/memberships');
await shot('qa-app-memberships', true);
await go('/app/gift-cards');
await shot('qa-app-giftcards', true);
await go('/app/reports');
await shot('qa-app-reports', true);
await go('/app/payroll');
await shot('qa-app-payroll', true);
await go('/app/settings');
await shot('qa-app-settings');

await go('/book');
await shot('qa-book', true);
await go('/portal');
await shot('qa-portal', true);
await go('/login');
await shot('qa-login');

await go('/app', 390, 844);
await shot('qa-mobile-dashboard', true);
await go('/app/calendar', 390, 844);
await shot('qa-mobile-calendar', true);
await go('/app/pos', 390, 844);
await shot('qa-mobile-pos', true);
await go('/app/inventory', 390, 844);
await shot('qa-mobile-inventory');
await go('/app/marketing', 390, 844);
await shot('qa-mobile-marketing');
await go('/book', 390, 844);
await shot('qa-mobile-book', true);
await go('/', 390, 844);
await shot('qa-mobile-landing-top');

console.log(JSON.stringify({ errors, outDir }, null, 2));
await browser.close();

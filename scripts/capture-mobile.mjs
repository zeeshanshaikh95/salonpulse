import puppeteer from 'puppeteer-core';
import path from 'node:path';

const browser = await puppeteer.launch({
  executablePath: `${process.env.LOCALAPPDATA}\\Google\\Chrome\\Application\\chrome.exe`,
  headless: 'new',
  args: ['--no-sandbox', '--disable-gpu', '--hide-scrollbars'],
});
const page = await browser.newPage();
await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 1 });
const routes = [
  ['clients', '/app/clients'],
  ['services', '/app/services'],
  ['team', '/app/team'],
  ['reports', '/app/reports'],
  ['settings', '/app/settings'],
  ['memberships', '/app/memberships'],
  ['gift-cards', '/app/gift-cards'],
  ['payroll', '/app/payroll'],
  ['front-desk', '/app/front-desk'],
  ['portal', '/portal'],
  ['login', '/login'],
];
for (const [name, route] of routes) {
  await page.goto(`http://localhost:5180${route}`, { waitUntil: 'networkidle0' });
  await new Promise((resolve) => setTimeout(resolve, 300));
  await page.screenshot({ path: path.resolve('.shots', `qa-mobile-${name}.png`), fullPage: true });
}
await browser.close();
console.log('done');

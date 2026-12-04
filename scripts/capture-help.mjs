import puppeteer from 'puppeteer-core';

const browser = await puppeteer.launch({
  executablePath: `${process.env.LOCALAPPDATA}\\Google\\Chrome\\Application\\chrome.exe`,
  headless: 'new',
  args: ['--no-sandbox', '--hide-scrollbars'],
});
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 1000 });
const wait = (ms = 250) => new Promise((r) => setTimeout(r, ms));

await page.goto('http://localhost:5180/app', { waitUntil: 'networkidle0' });
await wait(500);
await page.screenshot({ path: '.shots/final-tour.png' });
await page.evaluate(() =>
  [...document.querySelectorAll('.modal-foot .btn')].find((b) => b.textContent.includes('Skip'))?.click(),
);
await wait(300);
await page.screenshot({ path: '.shots/final-dashboard-help.png', fullPage: true });
await page.evaluate(() => document.querySelector('.topbar-help-btn')?.click());
await wait(400);
await page.screenshot({ path: '.shots/final-help.png' });
await page.evaluate(() => document.querySelector('.drawer-head .icon-btn')?.click());
await wait(200);
await page.evaluate(() => document.querySelector('.sidebar-user button')?.click());
await wait(600);
await page.screenshot({ path: '.shots/final-exit.png' });

await page.goto('http://localhost:5180/login', { waitUntil: 'networkidle0' });
await wait(300);
await page.screenshot({ path: '.shots/final-login.png' });

await page.setViewport({ width: 390, height: 844 });
await page.goto('http://localhost:5180/app', { waitUntil: 'networkidle0' });
await wait(300);
await page.evaluate(() =>
  [...document.querySelectorAll('.modal-foot .btn')].find((b) => b.textContent.includes('Skip'))?.click(),
);
await wait(200);
await page.screenshot({ path: '.shots/final-mobile-dashboard.png', fullPage: true });
await page.evaluate(() => document.querySelector('.topbar-help-btn')?.click());
await wait(300);
await page.screenshot({ path: '.shots/final-mobile-help.png' });

console.log('done');
await browser.close();

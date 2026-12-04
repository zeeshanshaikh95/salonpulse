import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
import path from 'node:path';

const downloads = path.resolve('.shots', 'downloads');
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
page.on('pageerror', (error) => errors.push(error.message));
page.on('console', (message) => {
  if (message.type() === 'error') errors.push(message.text());
});
const wait = (ms = 250) => new Promise((resolve) => setTimeout(resolve, ms));
const out = {};

await page.goto('http://localhost:5180/app', { waitUntil: 'networkidle0' });
await wait(350);
out.tourOpened = await page.evaluate(() => !!document.querySelector('.welcome-tour'));
out.tourHeading = await page.evaluate(() => document.querySelector('.welcome-tour h3')?.textContent);
await page.evaluate(() =>
  [...document.querySelectorAll('.modal-foot .btn')]
    .find((button) => button.textContent.includes('Skip'))
    ?.click(),
);
await wait(250);
out.tourClosed = await page.evaluate(() => !document.querySelector('.welcome-tour'));
out.tourRemembered = await page.evaluate(() =>
  Boolean(localStorage.getItem('salonpulse:welcome-tour-done')),
);

await page.evaluate(() => document.querySelector('.topbar-help-btn')?.click());
await wait(300);
out.help = await page.evaluate(() => ({
  open: !!document.querySelector('.drawer'),
  title: document.querySelector('.drawer-title')?.textContent,
  tasks: document.querySelectorAll('.help-task-list > button').length,
  glossary: document.querySelectorAll('.help-glossary details').length,
}));
out.helpDownloadButton = await page.evaluate(() =>
  Boolean([...document.querySelectorAll('.help-backup-actions .btn')].find((b) => b.textContent.includes('Download'))),
);
await page.evaluate(() => document.querySelector('.drawer-head .icon-btn')?.click());
await wait(200);

await page.evaluate(() => document.querySelector('.sidebar-user button')?.click());
await wait(900);
out.exit = await page.evaluate(() => ({
  modal: !!document.querySelector('.exit-safe'),
  filename: document.querySelector('.exit-safe-file')?.textContent,
  hasSignOut: [...document.querySelectorAll('.modal-foot .btn')].some((b) => b.textContent.includes('Sign out')),
}));
const files = fs.readdirSync(downloads).filter((file) => file.endsWith('.json'));
out.downloaded = files;
let backup = null;
if (files[0]) {
  backup = JSON.parse(fs.readFileSync(path.join(downloads, files[0]), 'utf8'));
  out.backup = {
    app: backup.app,
    version: backup.version,
    clients: backup.data?.clients?.length,
    appointments: backup.data?.appointments?.length,
    services: backup.data?.services?.length,
  };
}
await page.evaluate(() =>
  [...document.querySelectorAll('.modal-foot .btn')]
    .find((button) => button.textContent.trim().startsWith('Sign out'))
    ?.click(),
);
await wait(400);
out.signedOutUrl = page.url();

await page.goto('http://localhost:5180/login', { waitUntil: 'networkidle0' });
await wait(250);
out.restoreOnLogin = await page.evaluate(() => !!document.querySelector('.login-restore'));
if (files[0]) {
  const input = await page.$('.login-restore input[type=file]');
  if (input) {
    await input.uploadFile(path.join(downloads, files[0]));
    await wait(900);
    out.restoredUrl = page.url();
    out.restoredHeading = await page.evaluate(() => document.querySelector('.page-title')?.textContent);
    out.restoredClients = await page.evaluate(() =>
      Number(document.querySelector('.kpi-value')?.textContent?.replace(/[^0-9]/g, '') || 0),
    );
  }
}

console.log(JSON.stringify({ out, errors }, null, 2));
await browser.close();

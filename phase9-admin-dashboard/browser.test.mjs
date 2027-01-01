// Local browser simulation only. Never connects to the actual Cloudflare Worker.
// Run with Playwright and a locally installed Chromium browser.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import worker from './worker.mjs';

const env = { ADMIN_HOSTNAME: 'admin-test.example.workers.dev', ACCESS_AUD: 'a'.repeat(64), OWNER_EMAIL: 'owner@example.test' };
const url = 'https://' + env.ADMIN_HOSTNAME + '/';
const ctx = { access: { aud: env.ACCESS_AUD, getIdentity: async () => ({ email: env.OWNER_EMAIL }) } };
const response = await worker.fetch(new Request(url), env, ctx);
const html = await response.text();
const headers = Object.fromEntries(response.headers);
const browser = await chromium.launch({ ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}), headless: true, args: ['--no-sandbox'] });
try {
  for (const [width, height, colorScheme] of [[1280, 850, 'light'], [390, 844, 'light'], [320, 720, 'dark']]) {
    const page = await browser.newPage({ viewport: { width, height }, colorScheme });
    let unexpected = [];
    await page.route('**/*', async route => {
      if (route.request().url() === url) {
        await route.fulfill({ status: response.status, headers, body: html });
      } else if (route.request().url() === url + 'favicon.ico') {
        await route.fulfill({ status: 404, body: '' });
      } else { unexpected.push(route.request().url()); await route.abort(); }
    });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(url);
    assert.equal(await page.getByRole('heading', { level: 1, name: 'Dashboard' }).count(), 1);
    assert.equal(await page.getByRole('heading', { name: 'Owner authorization passed' }).count(), 1);
    assert.equal(await page.getByRole('link', { name: 'Sign out' }).count(), 1);
    assert.equal(await page.getByRole('link', { name: 'Publications' }).count(), 1);
    assert.equal(await page.locator('main').evaluate(el => getComputedStyle(el).maxWidth), '1200px');
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
    await page.keyboard.press('Tab');
    assert.equal(await page.evaluate(() => document.activeElement.textContent.trim()), 'Skip to main content');
    await page.keyboard.press('Enter');
    assert.equal(await page.evaluate(() => document.activeElement.id), 'main');
    await page.keyboard.press('Tab');
    assert.equal(await page.evaluate(() => document.activeElement.textContent.trim()).then(t=>t.includes('View public website')), true);
    const targets = await page.locator('.links a, .signout, .button, .text-link').evaluateAll(els=>els.map(el=>el.getBoundingClientRect().height));
    assert.ok(targets.every(height => height >= 44));
    assert.deepEqual(unexpected, []);
    assert.deepEqual(errors, []);
    console.log('PASS:', width, height, colorScheme, 'no overflow, accessible names, keyboard, touch targets, no unexpected requests');
    await page.close();
  }
} finally { await browser.close(); }

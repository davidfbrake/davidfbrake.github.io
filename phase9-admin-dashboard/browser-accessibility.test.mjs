// Synthetic accessibility regression checks. No live URLs, credentials, or publishing.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import worker from './worker.mjs';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const axe = require('axe-core');

const env = { ADMIN_HOSTNAME: 'admin-test.example.workers.dev', ACCESS_AUD: 'a'.repeat(64), OWNER_EMAIL: 'owner@example.test' };
const url = 'https://' + env.ADMIN_HOSTNAME + '/';
const ctx = { access: { aud: env.ACCESS_AUD, getIdentity: async () => ({ email: env.OWNER_EMAIL }) } };
const response = await worker.fetch(new Request(url), env, ctx);
assert.equal(response.status, 200);
const html = await response.text();
const headers = Object.fromEntries(response.headers);
const labels = ['Skip to main content', 'Sign out', 'View public website', 'Homepage', 'Professional journey', 'Research library', 'CAFÉ methodology', 'Publications', 'Accessibility', 'Digital business card', 'Development case study', 'Research integrity', 'Learning resources', "Read the project's security requirements"];
const scenarios = [
  { name: 'desktop light', width: 1280, height: 850, colorScheme: 'light' },
  { name: 'desktop dark', width: 1280, height: 850, colorScheme: 'dark' },
  { name: 'mobile light', width: 390, height: 844, colorScheme: 'light' },
  { name: 'narrow dark', width: 320, height: 720, colorScheme: 'dark' },
  { name: 'mobile 200% root text', width: 390, height: 844, colorScheme: 'light', enlarged: true },
  { name: 'desktop 200% root text', width: 1280, height: 850, colorScheme: 'light', enlarged: true },
  { name: 'mobile forced colors and reduced motion', width: 390, height: 844, colorScheme: 'dark', forcedColors: 'active', reducedMotion: 'reduce' }
];
const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
try {
  for (const s of scenarios) {
    const context = await browser.newContext({
      viewport: { width: s.width, height: s.height }, colorScheme: s.colorScheme,
      forcedColors: s.forcedColors || 'none', reducedMotion: s.reducedMotion || 'no-preference',
      serviceWorkers: 'block'
    });
    const unexpected = [], errors = [];
    await context.route('**/*', async route => {
      if (route.request().url() === url) await route.fulfill({ status: response.status, headers, body: html });
      else if (route.request().url() === url + 'favicon.ico') await route.fulfill({ status: 404, body: '' });
      else { unexpected.push(route.request().url()); await route.abort(); }
    });
    const page = await context.newPage();
    page.on('pageerror', e => errors.push(e.message));
    try {
      await page.goto(url);
      if (s.enlarged) {
        // Simulate 200% root font size; not equivalent to native browser zoom.
        await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
        assert.equal(await page.locator('html').evaluate(el => getComputedStyle(el).fontSize), '32px');
      }
      if (s.forcedColors) assert.equal(await page.evaluate(() => matchMedia('(forced-colors: active)').matches), true);
      const dimensions = await page.evaluate(() => ({ width: innerWidth, scrollWidth: document.documentElement.scrollWidth }));
      assert.ok(dimensions.scrollWidth <= dimensions.width + 1, s.name + ' horizontal overflow: ' + JSON.stringify(dimensions));
      assert.equal(await page.getByRole('link').count(), labels.length);
      for (const name of labels) assert.equal(await page.getByRole('link', { name, exact: true }).count(), 1, s.name + ': ' + name);
      const activeState = () => page.evaluate(() => {
        const el = document.activeElement, style = getComputedStyle(el), r = el.getBoundingClientRect();
        return {
          index: Array.from(document.querySelectorAll('a[href]')).indexOf(el),
          outline: style.outlineStyle !== 'none' && parseFloat(style.outlineWidth) >= 2,
          inViewport: r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth
        };
      });
      for (let i = 0; i < labels.length; i++) {
        await page.keyboard.press('Tab');
        assert.deepEqual(await activeState(), { index: i, outline: true, inViewport: true }, s.name + ' forward focus: ' + labels[i]);
      }
      for (let i = labels.length - 2; i >= 0; i--) {
        await page.keyboard.press('Shift+Tab');
        assert.deepEqual(await activeState(), { index: i, outline: true, inViewport: true }, s.name + ' reverse focus: ' + labels[i]);
      }
      await page.keyboard.press('Enter');
      assert.equal(await page.evaluate(() => document.activeElement.id), 'main', s.name + ' skip link');
      await page.keyboard.press('Tab');
      assert.equal((await activeState()).index, 2, s.name + ' skip link next focus');
      // Test runner evaluates axe directly; no script or CSP changes in the Worker.
      await page.evaluate(axe.source);
      const result = await page.evaluate(async () => {
        const r = await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] } });
        return {
          violations: r.violations.map(v => ({ id: v.id, impact: v.impact, targets: v.nodes.map(n => n.target) })),
          passes: r.passes.map(v => v.id),
          incomplete: r.incomplete.map(v => v.id)
        };
      });
      assert.equal(result.violations.length, 0, s.name + ' axe violations: ' + JSON.stringify(result.violations));
      assert.deepEqual(unexpected, []);
      assert.deepEqual(errors, []);
      console.log('PASS:', s.name, '14 links forward/reverse, focus outline and visibility, skip, no horizontal overflow, no unexpected requests; axe passes=' + result.passes.length + ', violations=0, manual review=' + JSON.stringify(result.incomplete));
    } finally { await context.close(); }
  }
} finally { await browser.close(); }
console.log('PASS: all seven synthetic accessibility scenarios. Manual accessibility and live security gates remain HOLD.');

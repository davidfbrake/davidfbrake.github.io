// Development-only CI entry point. Run from any working directory with Node 24.
// Tests are synthetic; this does not authorize deployment or publishing.
// No installs, external actions, network operations, or secrets are requested.
// This runner is NOT a sandbox for untrusted test code.
import { spawnSync } from 'node:child_process';
import { lstatSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '..');
const suites = Object.freeze([
  ['phase9-admin-probe/worker.test.mjs', 33],
  ['phase9-admin-dashboard/worker.test.mjs', 36],
  ['phase9-admin-dashboard/content-workflow/proposal.test.mjs', 35],
  ['phase9-admin-dashboard/content-workflow/review.test.mjs', 25],
  ['phase9-admin-dashboard/content-workflow/csrf-simulation.test.mjs', 45],
  ['phase9-admin-dashboard/content-workflow/strict-proposal-json.test.mjs', 60],
  ['phase9-admin-dashboard/content-workflow/abuse-control.test.mjs', 42],
  ['phase9-admin-dashboard/installable/worker.test.mjs', 87],
  ['phase9-admin-dashboard/analytics/report.test.mjs', 45],
  ['phase9-admin-dashboard/release-preflight.test.mjs', 20],
]);
const sourceFiles = [
  'phase9-admin-probe/worker.mjs',
  'phase9-admin-dashboard/worker.mjs',
  'phase9-admin-dashboard/content-workflow/proposal.mjs',
  'phase9-admin-dashboard/content-workflow/review.mjs',
  'phase9-admin-dashboard/content-workflow/csrf-simulation.mjs',
  'phase9-admin-dashboard/content-workflow/strict-proposal-json.mjs',
  'phase9-admin-dashboard/content-workflow/abuse-control.mjs',
  'phase9-admin-dashboard/installable/worker.mjs',
  'phase9-admin-dashboard/installable/icons.mjs',
  'phase9-admin-dashboard/analytics/report.mjs',
  ...suites.map(([path]) => path),
];

function fail(message) {
  console.error('FAIL: ' + message);
  process.exitCode = 1;
  return false;
}

function runNode(args) {
  // Deliberately pass only ordinary OS process environment, not account
  // credentials, NODE_OPTIONS, GitHub tokens or Cloudflare bindings.
  const env = Object.fromEntries(
    ['PATH','SystemRoot','WINDIR','TEMP','TMP','TMPDIR','LANG','LC_ALL']
      .filter(k => typeof process.env[k] === 'string')
      .map(k => [k, process.env[k]])
  );
  return spawnSync(process.execPath, args, {
    cwd: root, env, encoding: 'utf8', timeout: 30_000, maxBuffer: 4 * 1024 * 1024,
    windowsHide: true,
  });
}

function regularFile(path) {
  try { return lstatSync(resolve(root,path)).isFile(); }
  catch { return false; }
}

function summary(tap, name) {
  const matches = [...tap.matchAll(new RegExp('^# '+name+' (\\d+)\\r?$', 'gm'))];
  return matches.length === 1 ? Number(matches[0][1]) : null;
}

function main() {
  if (!/^24\./.test(process.versions.node)) return fail('Node 24 required for this recorded baseline.');
  for (const path of sourceFiles) {
    if (!regularFile(path)) return fail('Required regular file missing: ' + path);
    const checked = runNode(['--check',path]);
    if (checked.error || checked.status !== 0 || checked.signal) return fail('Syntax check failed: ' + path);
  }
  let total = 0;
  for (const [path,expected] of suites) {
    const result = runNode(['--test','--test-reporter=tap',path]);
    if (result.error || result.signal || result.status !== 0) return fail('Suite did not complete successfully: ' + path);
    const tap = result.stdout ?? '';
    if (summary(tap,'tests') !== expected || summary(tap,'pass') !== expected ||
        ['fail','cancelled','skipped','todo'].some(k=>summary(tap,k)!==0)) {
      return fail('Unexpected test count, incomplete result, skip or todo: ' + path);
    }
    total += expected;
    console.log('PASS: '+path+' — '+expected+'/'+expected);
  }
  console.log('PASS: '+total+'/'+total+' offline tests across '+suites.length+' required suites.');
  console.log('LIVE SECURITY ACCEPTANCE: NOT ESTABLISHED. DEPLOYMENT/PUBLISHING: HOLD.');
  return true;
}

main();

// OFFLINE FIXTURE ONLY. No request handler, real identity, provider, or persistent state.
// Do not import into the deployed Worker. All budgets and timestamps are synthetic.
// A preview reservation is not authentication, write authorization, or approval.
export const FIXTURE_LIMITS = Object.freeze({
  burstCount: 6, burstMs: 60_000,
  sustainedCount: 30, sustainedMs: 3_600_000,
  auditCapacity: 32,
});

const safeTime = n => Number.isSafeInteger(n) && n >= 0;
const result = code => Object.freeze({
  code, fixtureReservation: code === 'reserved',
  authorizationGranted: false, githubEnabled: false, publishingEnabled: false,
});

function parseFixture(input) {
  // Only two synthetic values are accepted. Never copy an arbitrary object into a log.
  if (!input || Object.getPrototypeOf(input) !== Object.prototype) return null;
  const keys = Reflect.ownKeys(input);
  if (keys.length !== 2 || !keys.includes('verifiedOwnerFixture') || !keys.includes('nowMs')) return null;
  const owner = Object.getOwnPropertyDescriptor(input, 'verifiedOwnerFixture');
  const now = Object.getOwnPropertyDescriptor(input, 'nowMs');
  if (!owner || !now || !Object.hasOwn(owner, 'value') || !Object.hasOwn(now, 'value')) return null;
  if (typeof owner.value !== 'boolean' || !safeTime(now.value)) return null;
  return { verified: owner.value, now: now.value };
}

export function createAbuseControlFixture() {
  // A single budget across all hypothetical owner sessions, not client-supplied keys.
  // Rolling windows, not fixed clock buckets. A denied attempt cannot refill a budget.
  let reservations = [], audit = [], lastNow = null;
  function record(code, now) {
    // Event codes are selected in this module. No names, URLs, IPs, cookies, headers,
    // draft data, IDs, or provider exception strings. Minute-bucket fixture timestamps only.
    audit.push(Object.freeze({
      schema: 1, operation: 'preview_fixture', code,
      minute: safeTime(now) ? Math.floor(now / 60_000) : null,
    }));
    if (audit.length > FIXTURE_LIMITS.auditCapacity) audit.shift();
    return result(code);
  }

  function reserve(input) {
    let parsed;
    try { parsed = parseFixture(input); }
    catch { return record('invalid_fixture', null); }
    if (!parsed) return record('invalid_fixture', null);
    const { verified, now } = parsed;
    if (!verified) return record('owner_unverified', null);
    if (lastNow !== null && now < lastNow) return record('clock_regressed', null);
    lastNow = now;

    // Exact boundary: a reservation expires when age is >= window.
    reservations = reservations.filter(t => now - t < FIXTURE_LIMITS.sustainedMs);
    const shortCount = reservations.filter(t => now - t < FIXTURE_LIMITS.burstMs).length;
    if (shortCount >= FIXTURE_LIMITS.burstCount || reservations.length >= FIXTURE_LIMITS.sustainedCount) {
      return record('rate_limited', now);
    }
    // Synchronous fixture operation: both budgets are checked before either is changed.
    reservations.push(now);
    return record('reserved', now);
  }
  function auditSnapshot() {
    return Object.freeze(audit.slice());
  }
  return Object.freeze({ reserve, auditSnapshot });
}

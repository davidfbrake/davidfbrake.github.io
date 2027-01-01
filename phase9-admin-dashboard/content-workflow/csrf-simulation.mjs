// OFFLINE, synthetic test harness only. This file is not imported by the Worker.
// No real credentials, session cookies, request handlers, storage, GitHub or writes.
// A successful synthetic check is not authentication, authorization or approval.
import { createHash, timingSafeEqual } from 'node:crypto';

export const SYNTHETIC_ORIGIN = 'https://admin-test.example.invalid';
export const SYNTHETIC_PREVIEW_URL = SYNTHETIC_ORIGIN + '/api/proposal/preview';
const LOCKED = Object.freeze({
  authorizationGranted: false, publishingEnabled: false, githubIntegrationEnabled: false,
});
const DENIED = Object.freeze({ ok: false, code: 'SYNTHETIC_REQUEST_DENIED', ...LOCKED });
const MATCHED = Object.freeze({ ok: true, code: 'SYNTHETIC_CSRF_MATCHED', ...LOCKED });
const TOKEN_SHAPE = /^[0-9a-f]{64}$/;
const SESSION_SHAPE = /^fixture-session-[a-z0-9-]{1,64}$/;
const MAX_PROOF_AGE_MS = 5 * 60 * 1000;
const digest = token => createHash('sha256').update(token, 'ascii').digest();
const validTime = time => Number.isSafeInteger(time) && time >= 0;

// The fixture represents one already issued, artificial, single-use proof
// bound to one synthetic session, one exact origin and one preview endpoint.
// A future production server must issue unpredictable proofs using trusted
// identity and session state, then atomically consume them across invocations.
// This local closure is explicitly NOT an implementation of distributed state.
export function createSyntheticCsrfHarness(fixture, clock) {
  let proof;
  try {
    const { sessionId, token, issuedAt, expiresAt } = fixture ?? {};
    if (typeof sessionId === 'string' && SESSION_SHAPE.test(sessionId) &&
        typeof token === 'string' && TOKEN_SHAPE.test(token) &&
        validTime(issuedAt) && validTime(expiresAt) && expiresAt > issuedAt &&
        expiresAt - issuedAt <= MAX_PROOF_AGE_MS && typeof clock === 'function') {
      proof = { sessionId, digest: digest(token), issuedAt, expiresAt };
    }
  } catch { /* invalid fixture: deny */ }

  let consumed = false;
  return Object.freeze({
    check(request, trustedSyntheticSession) {
      try {
        if (!proof || consumed || !(request instanceof Request)) return DENIED;
        // Trusted simulation context comes from test code, never request headers,
        // URL parameters, body claims, or browser-provided identity.
        const session = trustedSyntheticSession;
        const now = clock();
        if (!validTime(now) || now < proof.issuedAt || now >= proof.expiresAt ||
            session?.ownerVerified !== true || session.sessionId !== proof.sessionId ||
            !validTime(session.expiresAt) || now >= session.expiresAt ||
            proof.expiresAt > session.expiresAt) return DENIED;
        if (request.method !== 'POST' || request.url !== SYNTHETIC_PREVIEW_URL ||
            request.headers.get('origin') !== SYNTHETIC_ORIGIN ||
            request.headers.get('sec-fetch-site') !== 'same-origin' ||
            request.headers.get('content-type') !== 'application/json') return DENIED;
        const candidate = request.headers.get('x-csrf-token');
        if (typeof candidate !== 'string' || !TOKEN_SHAPE.test(candidate) ||
            !timingSafeEqual(digest(candidate), proof.digest)) return DENIED;

        // Synchronous consume is enough only for this single-process fixture.
        // A real distributed server needs atomic, expiring, bounded replay state.
        consumed = true;
        return MATCHED;
      } catch { return DENIED; }
    },
  });
}

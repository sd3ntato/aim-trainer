import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SignJWT } from 'jose';
import { authenticate, issue } from '../src/worker/auth.ts';
import { HttpError } from '../src/worker/http.ts';

const SECRET = new TextEncoder().encode('a-test-secret-that-is-long-enough-for-hs256');
const OTHER = new TextEncoder().encode('another-secret-that-is-long-enough-for-hs256');

function request(token: string): Request {
  return new Request('https://example.test/api/me', { headers: { Authorization: `Bearer ${token}` } });
}

async function unauthorized(token: string): Promise<void> {
  await assert.rejects(authenticate(request(token), SECRET), (error: unknown) => error instanceof HttpError && error.status === 401);
}

test('a session token issued by the worker identifies its player', async () => {
  assert.equal(await authenticate(request(await issue('player', SECRET)), SECRET), 'player');
});

test('expired, foreign and unsigned session tokens are rejected as unauthorized', async () => {
  const claims = new SignJWT().setIssuer('aim-trainer').setSubject('player');
  await unauthorized(await claims.setProtectedHeader({ alg: 'HS256' }).setIssuedAt(1).setExpirationTime(2).sign(SECRET));
  await unauthorized(await issue('player', OTHER));
  await unauthorized(`${Buffer.from('{"alg":"none"}').toString('base64url')}.${Buffer.from('{"iss":"aim-trainer","sub":"player"}').toString('base64url')}.`);
});

import { createRemoteJWKSet, errors, jwtVerify, SignJWT, type JWTVerifyResult } from 'jose';
import { bearer, HttpError } from './http.ts';

const GOOGLE_KEYS = createRemoteJWKSet(new URL('https://www.googleapis.com/oauth2/v3/certs'));
const GOOGLE_ISSUERS = ['https://accounts.google.com', 'accounts.google.com'];
const ISSUER = 'aim-trainer';
const ALGORITHM = 'HS256';
const GOOGLE_ALGORITHM = 'RS256';
const SESSION_LIFETIME = '30d';
const REJECTIONS = [
  errors.JWTExpired,
  errors.JWTClaimValidationFailed,
  errors.JWTInvalid,
  errors.JWSInvalid,
  errors.JWSSignatureVerificationFailed,
  errors.JWKSNoMatchingKey,
  errors.JOSEAlgNotAllowed,
];

async function subject(verification: Promise<JWTVerifyResult>): Promise<string> {
  try {
    const { payload } = await verification;
    if (typeof payload.sub !== 'string') throw new HttpError(401, 'token has no subject');
    return payload.sub;
  } catch (error) {
    if (REJECTIONS.some(rejection => error instanceof rejection)) throw new HttpError(401, 'invalid token');
    throw error;
  }
}

export function googleSubject(credential: string, clientId: string): Promise<string> {
  return subject(
    jwtVerify(credential, GOOGLE_KEYS, { issuer: GOOGLE_ISSUERS, audience: clientId, algorithms: [GOOGLE_ALGORITHM] }),
  );
}

export function authenticate(request: Request, secret: Uint8Array): Promise<string> {
  return subject(jwtVerify(bearer(request), secret, { issuer: ISSUER, algorithms: [ALGORITHM] }));
}

export function issue(sub: string, secret: Uint8Array): Promise<string> {
  return new SignJWT()
    .setProtectedHeader({ alg: ALGORITHM })
    .setIssuer(ISSUER)
    .setSubject(sub)
    .setIssuedAt()
    .setExpirationTime(SESSION_LIFETIME)
    .sign(secret);
}

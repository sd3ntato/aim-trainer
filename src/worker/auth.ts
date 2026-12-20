import { createRemoteJWKSet, errors, jwtVerify, SignJWT, type JWTVerifyResult } from 'jose';
import type { Config } from './config.ts';
import { bearer, HttpError } from './http.ts';

const GOOGLE_KEYS = createRemoteJWKSet(new URL('https://www.googleapis.com/oauth2/v3/certs'));
const GOOGLE_ISSUERS = ['https://accounts.google.com', 'accounts.google.com'];
const ISSUER = 'aim-trainer';
const ALGORITHM = 'HS256';
const SESSION_LIFETIME = '30d';
const REJECTIONS = [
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

export function googleSubject(credential: string, config: Config): Promise<string> {
  return subject(jwtVerify(credential, GOOGLE_KEYS, { issuer: GOOGLE_ISSUERS, audience: config.clientId }));
}

export function authenticate(request: Request, config: Config): Promise<string> {
  return subject(jwtVerify(bearer(request), config.secret, { issuer: ISSUER, algorithms: [ALGORITHM] }));
}

export function issue(sub: string, config: Config): Promise<string> {
  return new SignJWT()
    .setProtectedHeader({ alg: ALGORITHM })
    .setIssuer(ISSUER)
    .setSubject(sub)
    .setIssuedAt()
    .setExpirationTime(SESSION_LIFETIME)
    .sign(config.secret);
}

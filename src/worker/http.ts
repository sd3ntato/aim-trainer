const MAX_BODY = 100_000;

export class HttpError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export function json(body: object, status: number): Response {
  return Response.json(body, { status });
}

export function cors(response: Response, origin: string | null, allowed: readonly string[]): Response {
  const headers = new Headers(response.headers);
  headers.set('Vary', 'Origin');
  if (origin !== null && allowed.includes(origin)) {
    headers.set('Access-Control-Allow-Origin', origin);
    headers.set('Access-Control-Allow-Headers', 'Authorization, Content-Type');
    headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT');
    headers.set('Access-Control-Max-Age', '86400');
  }
  return new Response(response.body, { status: response.status, headers });
}

export async function readJson(request: Request): Promise<unknown> {
  const length = Number(request.headers.get('Content-Length'));
  if (!Number.isInteger(length) || length <= 0) throw new HttpError(411, 'content length required');
  if (length > MAX_BODY) throw new HttpError(413, 'request body too large');
  try {
    return JSON.parse(await request.text());
  } catch {
    throw new HttpError(400, 'request body is not valid JSON');
  }
}

export function address(request: Request): string {
  const ip = request.headers.get('CF-Connecting-IP');
  if (ip === null) throw new Error('request has no client address');
  return ip;
}

export function bearer(request: Request): string {
  const match = /^Bearer (\S+)$/.exec(request.headers.get('Authorization') ?? '');
  if (match?.[1] === undefined) throw new HttpError(401, 'missing bearer token');
  return match[1];
}

import { authenticate } from './auth.ts';
import { leaderboard } from './board.ts';
import type { Config } from './config.ts';
import { HttpError, json, readJson } from './http.ts';
import { layout, level } from './parse.ts';
import { finishRun, startRun } from './runs.ts';
import { account, login, rename } from './users.ts';

const RUN_PATH = /^\/api\/runs\/([0-9a-f-]{36})$/;

export async function route(request: Request, config: Config): Promise<Response> {
  const url = new URL(request.url);
  switch (`${request.method} ${url.pathname}`) {
    case 'POST /api/login':
      return json(await login(config, await readJson(request)), 200);
    case 'GET /api/me':
      return json(await account(config, await authenticate(request, config)), 200);
    case 'PUT /api/nickname':
      return json(await rename(config, await authenticate(request, config), await readJson(request)), 200);
    case 'POST /api/runs':
      return json(await startRun(config, await authenticate(request, config), layout(await readJson(request))), 201);
    case 'GET /api/leaderboard':
      return json(await leaderboard(config, level(Number(url.searchParams.get('level')))), 200);
  }
  const run = RUN_PATH.exec(url.pathname)?.[1];
  if (request.method === 'POST' && run !== undefined) {
    return json(await finishRun(config, await authenticate(request, config), run, await readJson(request)), 200);
  }
  throw new HttpError(404, 'not found');
}

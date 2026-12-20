import { configure, type Config, type Env } from './config.ts';
import { address, cors, HttpError, json } from './http.ts';
import { route } from './routes.ts';

async function respond(request: Request, config: Config): Promise<Response> {
  if (request.method === 'OPTIONS') return new Response(null, { status: 204 });
  const { success } = await config.limiter.limit({ key: address(request) });
  if (!success) return json({ error: 'too many requests' }, 429);
  try {
    return await route(request, config);
  } catch (error) {
    if (error instanceof HttpError) return json({ error: error.message }, error.status);
    console.error(error);
    return json({ error: 'internal error' }, 500);
  }
}

export default {
  async fetch(request, env): Promise<Response> {
    const config = configure(env);
    return cors(await respond(request, config), request.headers.get('Origin'), config.origins);
  },
} satisfies ExportedHandler<Env>;

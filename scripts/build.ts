import { build } from 'esbuild';
import { cp, readFile, rm, writeFile } from 'node:fs/promises';

const PAGE = 'dist/index.html';
const API_ORIGIN = '__API_ORIGIN__';

function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`environment variable ${name} is required`);
  return value;
}

const apiUrl = required('API_URL');
const define = {
  __API_URL__: JSON.stringify(apiUrl),
  __GOOGLE_CLIENT_ID__: JSON.stringify(required('GOOGLE_CLIENT_ID')),
};

await rm('dist', { recursive: true, force: true });
await cp('site', 'dist', { recursive: true });
const page = await readFile(PAGE, 'utf8');
if (!page.includes(API_ORIGIN)) throw new Error(`${PAGE} has no ${API_ORIGIN} placeholder`);
await writeFile(PAGE, page.replaceAll(API_ORIGIN, new URL(apiUrl).origin));
await build({
  entryPoints: ['src/client/main.ts'],
  outfile: 'dist/app.js',
  bundle: true,
  minify: true,
  format: 'esm',
  target: 'es2022',
  define,
});

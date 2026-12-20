import { build } from 'esbuild';
import { cp, rm } from 'node:fs/promises';

function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`environment variable ${name} is required`);
  return value;
}

const define = {
  __API_URL__: JSON.stringify(required('API_URL')),
  __GOOGLE_CLIENT_ID__: JSON.stringify(required('GOOGLE_CLIENT_ID')),
};

await rm('dist', { recursive: true, force: true });
await cp('site', 'dist', { recursive: true });
await build({
  entryPoints: ['src/client/main.ts'],
  outfile: 'dist/app.js',
  bundle: true,
  minify: true,
  format: 'esm',
  target: 'es2022',
  define,
});

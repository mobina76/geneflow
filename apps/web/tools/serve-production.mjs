import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';

const root = normalize(process.argv[2]);
const port = Number(process.argv[3] ?? 4300);
const types = new Map([
  ['.css', 'text/css; charset=utf-8'], ['.html', 'text/html; charset=utf-8'],
  ['.js', 'text/javascript; charset=utf-8'], ['.json', 'application/json; charset=utf-8'],
  ['.png', 'image/png'], ['.svg', 'image/svg+xml'], ['.webmanifest', 'application/manifest+json']
]);

createServer((request, response) => {
  const requestPath = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
  const relativePath = requestPath.replace(/^\/+/, '');
  let filePath = normalize(join(root, relativePath));
  if (!filePath.startsWith(root) || !existsSync(filePath) || statSync(filePath).isDirectory()) filePath = join(root, 'index.html');
  response.setHeader('Content-Type', types.get(extname(filePath)) ?? 'application/octet-stream');
  response.setHeader('Cache-Control', filePath.endsWith('ngsw.json') ? 'no-cache' : 'public, max-age=0');
  createReadStream(filePath).pipe(response);
}).listen(port, '0.0.0.0', () => console.log(`GeneFlow production: http://localhost:${port}/`));

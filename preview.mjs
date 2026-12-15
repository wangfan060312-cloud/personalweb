import './build.mjs';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('./dist', import.meta.url));
const config = JSON.parse(await readFile(new URL('./vercel.json', import.meta.url), 'utf8'));
const types = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.png': 'image/png', '.webp': 'image/webp',
  '.avif': 'image/avif', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
};
const port = Number(process.env.PORT || 4180);

createServer(async (request, response) => {
  try {
    const url = new URL(request.url, `http://${request.headers.host}`);
    const rewrite = config.rewrites.find(rule => rule.source === url.pathname &&
      (!rule.has || rule.has.some(condition => condition.value === url.hostname)));
    const path = resolve(root, '.' + decodeURIComponent(rewrite?.destination ?? url.pathname));
    if (!path.startsWith(root + sep)) {
      response.writeHead(404).end();
      return;
    }
    const contentType = types[extname(path)];
    if (!contentType) {
      response.writeHead(404).end();
      return;
    }
    const body = await readFile(path);
    response.writeHead(200, { 'Content-Type': contentType });
    response.end(body);
  } catch {
    response.writeHead(404).end();
  }
}).listen(port, '127.0.0.1', () => {
  console.log(`http://127.0.0.1:${port}`);
});

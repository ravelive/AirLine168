import { createReadStream, existsSync } from 'node:fs';
import { stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadEnvFile } from './env.js';
import { createProvidersFromEnv } from './providers/index.js';
import { searchFlights } from './search.js';

loadEnvFile();

const __dirname = fileURLToPath(new URL('.', import.meta.url));
const projectRoot = normalize(join(__dirname, '..'));
const publicDir = join(projectRoot, 'public');
const port = Number(process.env.PORT ?? 3000);

const mimeTypes = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml; charset=utf-8'
};

export function createAppServer({ providers = createProvidersFromEnv(), publicRoot = publicDir } = {}) {
  return createServer(async (request, response) => {
    try {
      const url = new URL(request.url, `http://${request.headers.host}`);

      if (request.method === 'GET' && url.pathname === '/api/search') {
        await handleSearch(url, response, providers);
        return;
      }

      if (request.method === 'GET' || request.method === 'HEAD') {
        await serveStatic(url.pathname, response, publicRoot, request.method === 'HEAD');
        return;
      }

      sendJson(response, 405, { error: 'Method not allowed' });
    } catch (error) {
      sendJson(response, 500, { error: error.message });
    }
  });
}

async function handleSearch(url, response, providers) {
  const input = Object.fromEntries(url.searchParams.entries());
  const result = await searchFlights(input, providers);
  sendJson(response, 200, result);
}

async function serveStatic(pathname, response, publicRoot, headOnly = false) {
  const requestedPath = pathname === '/' ? '/index.html' : pathname;
  const safePath = normalize(requestedPath).replace(/^(\.\.(\/|\\|$))+/, '');
  const filePath = join(publicRoot, safePath);

  if (!filePath.startsWith(publicRoot) || !existsSync(filePath)) {
    sendJson(response, 404, { error: 'Not found' });
    return;
  }

  const fileStat = await stat(filePath);
  if (!fileStat.isFile()) {
    sendJson(response, 404, { error: 'Not found' });
    return;
  }

  response.writeHead(200, {
    'Content-Type': mimeTypes[extname(filePath)] ?? 'application/octet-stream'
  });
  if (headOnly) {
    response.end();
    return;
  }
  createReadStream(filePath).pipe(response);
}

function sendJson(response, status, payload) {
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  response.end(JSON.stringify(payload));
}

if (import.meta.url === `file://${process.argv[1]}`) {
  createAppServer().listen(port, () => {
    console.log(`AirLine168 web UI running at http://localhost:${port}`);
  });
}

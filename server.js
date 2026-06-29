const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const analyzePassword = require('./passwordAnalyser');

const PORT = process.env.PORT || 3000;
const rootDir = __dirname;
const seenPasswords = new Set();

const mimeTypes = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml'
};

function sendJson(response, statusCode, payload) {
  response.writeHead(statusCode, { 'Content-Type': 'application/json; charset=utf-8' });
  response.end(JSON.stringify(payload));
}

function parseJsonBody(request) {
  return new Promise((resolve, reject) => {
    let body = '';

    request.on('data', (chunk) => {
      body += chunk;
    });

    request.on('end', () => {
      if (!body) {
        resolve({});
        return;
      }

      try {
        resolve(JSON.parse(body));
      } catch (error) {
        reject(new Error('Invalid JSON body'));
      }
    });

    request.on('error', reject);
  });
}

function serveStaticFile(response, filePath) {
  const extension = path.extname(filePath).toLowerCase();
  const contentType = mimeTypes[extension] || 'application/octet-stream';

  fs.readFile(filePath, (error, data) => {
    if (error) {
      response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      response.end('Not Found');
      return;
    }

    response.writeHead(200, { 'Content-Type': contentType });
    response.end(data);
  });
}

const server = http.createServer(async (request, response) => {
  const requestUrl = new URL(request.url || '/', `http://${request.headers.host || '127.0.0.1'}`);
  const pathname = decodeURIComponent(requestUrl.pathname);

  if (request.method === 'POST' && pathname === '/api/check') {
    try {
      const body = await parseJsonBody(request);
      const password = typeof body.password === 'string' ? body.password : '';
      const result = analyzePassword(password);
      const reused = seenPasswords.has(password);

      if (!reused) {
        seenPasswords.add(password);
      }

      sendJson(response, 200, {
        strength: result.strength,
        reused,
        suggestions: result.suggestions
      });
    } catch (error) {
      sendJson(response, 400, { error: 'Invalid request body' });
    }
    return;
  }

  if (request.method === 'GET') {
    const requestedPath = pathname === '/' ? '/index.html' : pathname;
    const safePath = path.normalize(requestedPath).replace(/^([.][.][/\\])+/, '');
    const filePath = path.join(rootDir, safePath);

    if (filePath.startsWith(rootDir) && fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
      serveStaticFile(response, filePath);
      return;
    }
  }

  response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
  response.end('Not Found');
});

if (require.main === module) {
  server.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
  });
}

module.exports = server;

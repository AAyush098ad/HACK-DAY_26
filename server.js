const http = require('http');
const fs = require('fs');
const path = require('path');
const { URL } = require('url');

const { PORT, GEMINI_API_KEY } = require('./config/env');
const { handleExplain } = require('./routes/explainRoutes');
const { listProblems, getProblemDetail, createCustomProblem, getDaily } = require('./routes/problemRoutes');
const { handleRun, handleSubmit } = require('./routes/judgeRoutes');
const { getRoadmap, toggleRoadmapStep } = require('./routes/roadmapRoutes');
const { getStudyMaterials } = require('./routes/studyRoutes');
const { getProfile, upsertProfile, getLeaderboard, getDiscussions, postDiscussion } = require('./routes/userRoutes');

const PUBLIC_DIR = path.join(__dirname, 'public');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon'
};

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    req.on('data', chunk => {
      total += chunk.length;
      if (total > 512 * 1024) {
        reject(new Error('Payload too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf8').trim();
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('Invalid JSON body'));
      }
    });
    req.on('error', reject);
  });
}

function sendJson(res, status, data) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'X-Content-Type-Options': 'nosniff'
  });
  res.end(JSON.stringify(data));
}

function serveStatic(reqPath, res) {
  const safePath = path.normalize(reqPath === '/' ? '/index.html' : reqPath).replace(/^(\.\.[/\\])+/, '');
  let fullPath = path.join(PUBLIC_DIR, safePath);
  if (!fullPath.startsWith(PUBLIC_DIR) || !fs.existsSync(fullPath) || fs.statSync(fullPath).isDirectory()) {
    fullPath = path.join(PUBLIC_DIR, 'index.html');
  }
  const ext = path.extname(fullPath).toLowerCase();
  res.writeHead(200, {
    'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
    'X-Content-Type-Options': 'nosniff'
  });
  fs.createReadStream(fullPath).pipe(res);
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    const pathname = url.pathname;

    // API Router
    if (pathname.startsWith('/api/')) {
      if (req.method === 'GET' && pathname === '/api/health') {
        return sendJson(res, 200, { ok: true, aiEnabled: Boolean(GEMINI_API_KEY), timestamp: Date.now() });
      }
      if (req.method === 'POST' && pathname === '/api/explain') {
        const body = await readBody(req);
        const out = await handleExplain(req, res, body);
        return sendJson(res, out.status, out.data);
      }
      if (req.method === 'GET' && pathname === '/api/problems/daily') {
        const out = getDaily();
        return sendJson(res, out.status, out.data);
      }
      if (req.method === 'GET' && pathname === '/api/problems') {
        const out = listProblems(url.searchParams);
        return sendJson(res, out.status, out.data);
      }
      if (req.method === 'POST' && pathname === '/api/problems') {
        const body = await readBody(req);
        const out = createCustomProblem(body);
        return sendJson(res, out.status, out.data);
      }
      if (req.method === 'GET' && pathname.startsWith('/api/problems/')) {
        const id = decodeURIComponent(pathname.slice('/api/problems/'.length));
        const out = getProblemDetail(id);
        return sendJson(res, out.status, out.data);
      }
      if (req.method === 'POST' && pathname === '/api/judge/run') {
        const body = await readBody(req);
        const out = await handleRun(body);
        return sendJson(res, out.status, out.data);
      }
      if (req.method === 'POST' && pathname === '/api/judge/submit') {
        const body = await readBody(req);
        const out = await handleSubmit(body);
        return sendJson(res, out.status, out.data);
      }
      if (req.method === 'GET' && pathname === '/api/roadmap') {
        const out = getRoadmap(url.searchParams);
        return sendJson(res, out.status, out.data);
      }
      if (req.method === 'POST' && pathname === '/api/roadmap/progress') {
        const body = await readBody(req);
        const out = toggleRoadmapStep(body);
        return sendJson(res, out.status, out.data);
      }
      if (req.method === 'GET' && pathname === '/api/study') {
        const out = getStudyMaterials(url.searchParams);
        return sendJson(res, out.status, out.data);
      }
      if (req.method === 'GET' && pathname === '/api/user/profile') {
        const out = getProfile(url.searchParams);
        return sendJson(res, out.status, out.data);
      }
      if (req.method === 'POST' && pathname === '/api/user/profile') {
        const body = await readBody(req);
        const out = upsertProfile(body);
        return sendJson(res, out.status, out.data);
      }
      if (req.method === 'GET' && pathname === '/api/leaderboard') {
        const out = getLeaderboard();
        return sendJson(res, out.status, out.data);
      }
      if (req.method === 'GET' && pathname === '/api/discuss') {
        const out = getDiscussions(url.searchParams);
        return sendJson(res, out.status, out.data);
      }
      if (req.method === 'POST' && pathname === '/api/discuss') {
        const body = await readBody(req);
        const out = postDiscussion(body);
        return sendJson(res, out.status, out.data);
      }
      return sendJson(res, 404, { error: 'Unknown API endpoint' });
    }

    serveStatic(pathname, res);
  } catch (err) {
    sendJson(res, 500, { error: err.message || 'Internal server error' });
  }
});

if (require.main === module) {
  server.listen(PORT, () => {
    console.log(`CODEARENA server running at http://localhost:${PORT}`);
  });
}

module.exports = { server };

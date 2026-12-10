const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = Number(process.env.PORT) || 3050;
const HOST = '127.0.0.1';
const ROOT = path.resolve(__dirname);
const DATA_DIR = path.join(ROOT, 'data');
const COUNTS_FILE = path.join(DATA_DIR, 'counts.json');
const activeViewers = new Map();
const waveflixVisits = []; // timestamps of WaveFlix visitors within last 3 minutes
const VIEWER_TTL_MS = 45000;
const WF_ACTIVE_TTL_MS = 180000; // 3 minutes

function pruneViewers() {
  const now = Date.now();
  for (const [sid, ts] of activeViewers.entries()) {
    if (now - ts > VIEWER_TTL_MS) activeViewers.delete(sid);
  }
  while (waveflixVisits.length > 0 && now - waveflixVisits[0] > WF_ACTIVE_TTL_MS) {
    waveflixVisits.shift();
  }
  return activeViewers.size;
}

function readCounts() {
  try {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    if (!fs.existsSync(COUNTS_FILE)) {
      const init = { versestream: 0, mytube: 0, waveflix: 0, siteVisitors: 0, donations: 0 };
      fs.writeFileSync(COUNTS_FILE, JSON.stringify(init, null, 2), 'utf8');
      return init;
    }
    const parsed = JSON.parse(fs.readFileSync(COUNTS_FILE, 'utf8'));
    return {
      versestream: Number(parsed.versestream) || 0,
      mytube: Number(parsed.mytube) || 0,
      waveflix: Number(parsed.waveflix) || 0,
      siteVisitors: Number(parsed.siteVisitors) || 0,
      donations: Number(parsed.donations) || 0,
    };
  } catch {
    return { versestream: 0, mytube: 0, waveflix: 0, siteVisitors: 0, donations: 0 };
  }
}

function hitCount(key) {
  const counts = readCounts();
  if (key === 'versestream' || key === 'mytube' || key === 'waveflix' || key === 'siteVisitors' || key === 'donations') {
    counts[key] = (counts[key] || 0) + 1;
    try {
      if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
      fs.writeFileSync(COUNTS_FILE, JSON.stringify(counts, null, 2), 'utf8');
    } catch {}
  }
  return counts;
}

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.mp4': 'video/mp4',
  '.apk': 'application/vnd.android.package-archive',
  '.xml': 'application/xml; charset=utf-8',
  '.xsl': 'application/xslt+xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
};

function resolveFilePath(urlPath) {
  let reqPath;
  try {
    reqPath = decodeURIComponent(urlPath.split('?')[0]);
  } catch {
    return null;
  }

  if (reqPath === '/' || reqPath === '') {
    reqPath = '/index.html';
  } else if (reqPath === '/sitemap' || reqPath === '/sitemap/') {
    reqPath = '/sitemap.xml';
  }

  const candidate = path.resolve(ROOT, '.' + reqPath);
  if (candidate !== ROOT && !candidate.startsWith(ROOT + path.sep)) {
    return 'FORBIDDEN';
  }

  if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
    return candidate;
  }

  if (!path.extname(candidate)) {
    const htmlCandidate = candidate + '.html';
    if (fs.existsSync(htmlCandidate) && fs.statSync(htmlCandidate).isFile()) {
      return htmlCandidate;
    }
  }

  return null;
}

const server = http.createServer((req, res) => {
  const urlObj = new URL(req.url || '/', `http://${HOST}:${PORT}`);
  if (urlObj.pathname === '/api/counts') {
    pruneViewers();
    const counts = readCounts();
    counts.waveflixLive = waveflixVisits.length;
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
    return res.end(JSON.stringify(counts));
  }
  if (urlObj.pathname === '/api/counts/hit') {
    const key = urlObj.searchParams.get('key');
    if (key === 'waveflix') waveflixVisits.push(Date.now());
    pruneViewers();
    const updated = hitCount(key);
    updated.waveflixLive = waveflixVisits.length;
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
    return res.end(JSON.stringify(updated));
  }
  if (urlObj.pathname === '/api/presence') {
    const sid = (urlObj.searchParams.get('sid') || '').slice(0, 64);
    const isVisit = urlObj.searchParams.get('visit') === '1';
    if (sid) activeViewers.set(sid, Date.now());
    const liveViewers = Math.max(1, pruneViewers());
    const counts = isVisit ? hitCount('siteVisitors') : readCounts();
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
    return res.end(JSON.stringify({ liveViewers, totalVisitors: counts.siteVisitors || 0 }));
  }
  if (urlObj.pathname === '/api/presence/leave') {
    const sid = (urlObj.searchParams.get('sid') || '').slice(0, 64);
    if (sid) activeViewers.delete(sid);
    res.writeHead(204);
    return res.end();
  }

  let reqPath = (urlObj.pathname || '/');
  const acceptHeader = String(req.headers.accept || '').toLowerCase();
  if ((reqPath === '/' || reqPath === '/index.html') && acceptHeader.includes('text/markdown')) {
    reqPath = '/index.md';
  }
  const filePath = resolveFilePath(reqPath);
  if (filePath === 'FORBIDDEN') {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('403 Forbidden');
  }
  if (!filePath) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('404 Not Found');
  }

  const stat = fs.statSync(filePath);
  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';
  const headers = {
    'Content-Type': contentType,
    'Content-Length': String(stat.size),
    'Accept-Ranges': 'bytes',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'SAMEORIGIN',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
    'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
  };
  if (urlObj.pathname === '/' || urlObj.pathname === '/index.html') {
    headers['Link'] = '</llms.txt>; rel="llms-txt", </index.md>; rel="alternate"; type="text/markdown", </.well-known/mcp/server-card.json>; rel="mcp-server-card"';
    headers['Vary'] = 'Accept';
  }
  if (ext === '.apk') {
    headers['Content-Disposition'] = 'attachment; filename="' + path.basename(filePath) + '"';
  }

  if (req.method === 'HEAD') {
    res.writeHead(200, headers);
    return res.end();
  }

  const range = req.headers.range;
  if (range && stat.size > 0) {
    const parts = range.replace(/bytes=/, '').split('-');
    const start = parseInt(parts[0], 10);
    const end = parts[1] ? parseInt(parts[1], 10) : stat.size - 1;
    if (!isNaN(start) && start < stat.size && end < stat.size && start <= end) {
      headers['Content-Range'] = `bytes ${start}-${end}/${stat.size}`;
      headers['Content-Length'] = String(end - start + 1);
      res.writeHead(206, headers);
      return fs.createReadStream(filePath, { start, end }).pipe(res);
    }
  }

  res.writeHead(200, headers);
  fs.createReadStream(filePath).pipe(res);
});

server.listen(PORT, HOST, () => {
  console.log(`VibeCoderSagar server running at http://${HOST}:${PORT}`);
});


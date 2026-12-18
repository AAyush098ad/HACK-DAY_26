const fs = require('fs');
const path = require('path');

const { PROBLEMS, LANGUAGES, LANG_ORDER } = require('../data/problems');
const { ROADMAP_MODULES } = require('../data/roadmap');
const { STUDY_MATERIALS } = require('../data/studyMaterials');

const ROOT = path.join(__dirname, '..');
const css = fs.readFileSync(path.join(ROOT, 'public/css/styles.css'), 'utf8');

// Extract browser-compatible explainer logic from services/explainerService.js
const explainerSrc = fs.readFileSync(path.join(ROOT, 'services/explainerService.js'), 'utf8')
  .replace(/const \{ GEMINI_API_KEY, GEMINI_MODEL \} = require\([^)]+\);\r?\n/, '')
  .replace(/module\.exports\s*=\s*\{[^}]+\};?\s*$/, '');

// Read frontend view modules and adapt their apiGet/apiPost imports to a unified inline window.CA_API
function stripImportsExports(src) {
  return src
    .replace(/^import\s+[\s\S]*?from\s+['"][^'"]+['"];\s*\r?\n/gm, '')
    .replace(/^export\s+(async\s+)?function\s+/gm, '$1function ')
    .replace(/^export\s+const\s+/gm, 'const ');
}

const apiJs = stripImportsExports(fs.readFileSync(path.join(ROOT, 'public/js/api.js'), 'utf8'))
  .replace(/async function apiGet\(path\)[\s\S]*?^async function apiPost/m, `async function apiGet(path) { return window.__CA_LOCAL_API('GET', path); }\nasync function apiPost`)
  .replace(/async function apiPost\(path, body\)[\s\S]*?^export |async function apiPost[\s\S]*?\n\}/m, m => {
    if (m.startsWith('async function apiPost')) {
      return `async function apiPost(path, body) { return window.__CA_LOCAL_API('POST', path, body); }`;
    }
    return m;
  });

// Let's write a clean explicit apiGet/apiPost block instead of fragile regex replacement on apiPost
const apiClean = `
const esc = s => String(s ?? '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;');

async function apiGet(path) { return window.__CA_LOCAL_API('GET', path); }
async function apiPost(path, body) { return window.__CA_LOCAL_API('POST', path, body); }

function getHandle() { return localStorage.getItem('ca_handle') || 'guest'; }
function setHandle(h) { localStorage.setItem('ca_handle', h || 'guest'); }

function openHelperModal(title, htmlBody) {
  const modal = document.getElementById('helperModal');
  const box = document.getElementById('helperModalBox');
  box.innerHTML = \`
    <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;border-bottom:1px solid var(--border);padding-bottom:8px;margin-bottom:12px;">
      <h3 style="font-size:16px;">\${esc(title)}</h3>
      <button class="btn btn-ghost btn-sm" id="closeHelperModalBtn" type="button">Close</button>
    </div>
    \${htmlBody}
  \`;
  modal.classList.add('show');
  document.getElementById('closeHelperModalBtn').onclick = () => modal.classList.remove('show');
}

async function showStudyMaterialModal(lang = 'all') {
  const data = await apiGet('/api/study?lang=' + encodeURIComponent(lang));
  const hw = (data.handwritten || []).map(item => \`
    <a class="study-link" href="\${esc(item.url)}" target="_blank" rel="noopener">
      <div><strong>\${esc(item.title)}</strong><small>\${esc(item.provider)} · \${esc(item.desc)}</small></div>
      <span class="tag-pill">Notes ↗</span>
    </a>\`).join('');
  const iv = (data.interactive || []).map(item => \`
    <a class="study-link" href="\${esc(item.url)}" target="_blank" rel="noopener">
      <div><strong>\${esc(item.title)}</strong><small>\${esc(item.desc)}</small></div>
      <span class="tag-pill">Free ↗</span>
    </a>\`).join('');
  const langList = Object.values(data.byLanguage || {}).flatMap(l =>
    (l.resources || []).map(r => \`
      <a class="study-link" href="\${esc(r.url)}" target="_blank" rel="noopener">
        <div><strong>[\${esc(l.name)}] \${esc(r.title)}</strong><small>\${esc(r.desc)}</small></div>
        <span class="tag-pill">Docs ↗</span>
      </a>\`)
  ).join('');
  openHelperModal(\`Study Material & Handwritten Notes (\${lang === 'all' ? 'All Languages' : lang.toUpperCase()})\`, \`
    <h4 style="font-size:12px;text-transform:uppercase;color:var(--muted);margin-bottom:6px;">Handwritten Notes &amp; PDFs (Free)</h4>
    \${hw}
    <h4 style="font-size:12px;text-transform:uppercase;color:var(--muted);margin:12px 0 6px;">Interactive Visualizers &amp; Courses</h4>
    \${iv}
    <h4 style="font-size:12px;text-transform:uppercase;color:var(--muted);margin:12px 0 6px;">Language Guides &amp; References</h4>
    \${langList}
  \`);
}

function renderExplanationBlocks(res, targetEl) {
  const linesHtml = (res.lineByLine || []).map(item => \`
    <div class="line-card">
      <div class="line-num">
        <span>Line \${item.line}</span>
        <span class="line-concept">\${esc(item.concept)}</span>
      </div>
      <div>
        <div class="line-code">\${esc(item.code)}</div>
        <div class="line-english">\${esc(item.explanation)}</div>
      </div>
    </div>\`).join('');

  const errorsHtml = (res.errors && res.errors.length)
    ? res.errors.map(e => \`<div class="err-item \${esc(e.severity)}"><b>Line \${e.line} (\${esc(e.severity)}):</b> \${esc(e.message)}</div>\`).join('')
    : '<div style="font-size:12.5px;color:var(--ok);font-weight:600;">No obvious syntax or beginner logic errors detected.</div>';

  const sugHtml = (res.suggestions || []).map(s => \`
    <div class="sug-item">
      <b>\${esc(s.title)}</b>
      <div class="sug-diff">- \${esc(s.before)}\\n+ \${esc(s.after)}</div>
      <div style="color:var(--muted)">\${esc(s.reason)}</div>
    </div>\`).join('');

  const conceptsHtml = (res.concepts || []).map(c => \`
    <div class="concept-card">
      <b>\${esc(c.title)}</b>
      <span>\${esc(c.summary)}</span>
    </div>\`).join('');

  targetEl.innerHTML = \`
    <div class="summary-banner">
      <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:4px;">
        <strong>Code Summary</strong>
        <span class="tag-pill">\${esc(res.source)}</span>
      </div>
      <div>\${esc(res.summary)}</div>
    </div>
    <div class="card" style="margin-bottom:10px;">
      <div class="card-head"><span>1. Line-by-Line Simple English Explanation</span><span class="tag-pill">\${(res.lineByLine || []).length} lines</span></div>
      <div class="line-list">\${linesHtml || '<div style="color:var(--muted);font-size:12px;">No active lines to explain.</div>'}</div>
    </div>
    <div class="card" style="margin-bottom:10px;">
      <div class="card-head"><span>2. Possible Errors Detected</span><span class="tag-pill">\${(res.errors || []).length} found</span></div>
      \${errorsHtml}
    </div>
    <div class="card" style="margin-bottom:10px;">
      <div class="card-head"><span>3. Suggested Corrections &amp; Improvements</span></div>
      \${sugHtml}
    </div>
    <div class="card" style="margin-bottom:10px;">
      <div class="card-head"><span>4. Programming Concepts Explained (Beginner Guide)</span></div>
      <div class="concept-grid">\${conceptsHtml}</div>
    </div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;">
      <button class="btn btn-warn btn-sm" id="expHintsBtn" type="button">Hints (Can't understand?)</button>
      <button class="btn btn-ghost btn-sm" id="expStudyBtn" type="button">Show Study Material</button>
    </div>\`;

  const hb = targetEl.querySelector('#expHintsBtn');
  if (hb) hb.onclick = () => {
    const list = (res.hints || []).map((h, i) => \`<div class="sug-item"><b>Hint \${i + 1}</b><div>\${esc(h)}</div></div>\`).join('');
    openHelperModal('Step-by-Step Hints', list || '<p>Try tracing line 1 with a small input.</p>');
  };
  const sb = targetEl.querySelector('#expStudyBtn');
  if (sb) sb.onclick = () => showStudyMaterialModal(res.language || 'all');
}
`;

const explainerViewJs = stripImportsExports(fs.readFileSync(path.join(ROOT, 'public/js/explainerView.js'), 'utf8'));
const roadmapViewJs = stripImportsExports(fs.readFileSync(path.join(ROOT, 'public/js/roadmapView.js'), 'utf8'));
const problemsViewJs = stripImportsExports(fs.readFileSync(path.join(ROOT, 'public/js/problemsView.js'), 'utf8'));
const arenaViewJs = stripImportsExports(fs.readFileSync(path.join(ROOT, 'public/js/arenaView.js'), 'utf8'));
const studyViewJs = stripImportsExports(fs.readFileSync(path.join(ROOT, 'public/js/studyView.js'), 'utf8'));
const dashboardViewJs = stripImportsExports(fs.readFileSync(path.join(ROOT, 'public/js/dashboardView.js'), 'utf8'));
const appJs = stripImportsExports(fs.readFileSync(path.join(ROOT, 'public/js/app.js'), 'utf8'))
  .replace(/document\.getElementById\('serverStatusText'\)\.textContent = [^;]+;/g, '');

// Build local in-browser router + Piston executor for standalone.html
const standaloneBackendShim = `
const GEMINI_API_KEY = '';
const GEMINI_MODEL = 'gemini-2.5-flash';
const DATA_PROBLEMS = ${JSON.stringify(PROBLEMS)};
const DATA_LANGUAGES = ${JSON.stringify(LANGUAGES)};
const DATA_LANG_ORDER = ${JSON.stringify(LANG_ORDER)};
const DATA_ROADMAP = ${JSON.stringify(ROADMAP_MODULES)};
const DATA_STUDY = ${JSON.stringify(STUDY_MATERIALS)};

${explainerSrc}

let __pistonRuntimes = null;
async function __execPiston(lang, code, stdin) {
  const wanted = lang === 'cpp' ? 'c++' : lang;
  if (!__pistonRuntimes) {
    const r = await fetch('https://emkc.org/api/v2/piston/runtimes');
    if (!r.ok) throw new Error('Piston API HTTP ' + r.status);
    __pistonRuntimes = await r.json();
  }
  const rt = __pistonRuntimes.find(x => x.language === wanted) || __pistonRuntimes.find(x => (x.aliases || []).includes(wanted));
  if (!rt) throw new Error('No Piston runtime for ' + lang);
  const fileName = (DATA_LANGUAGES[lang] && DATA_LANGUAGES[lang].file) || 'main.txt';
  const t0 = performance.now();
  const res = await fetch('https://emkc.org/api/v2/piston/execute', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      language: rt.language,
      version: rt.version,
      files: [{ name: fileName, content: code }],
      stdin,
      compile_timeout: 10000,
      run_timeout: 3000
    })
  });
  if (!res.ok) throw new Error('Piston execute HTTP ' + res.status);
  const d = await res.json();
  const elapsedMs = Math.round(performance.now() - t0);
  if (d.compile && d.compile.code !== 0) {
    return { verdict: 'Compile Error', stdout: '', stderr: (d.compile.stderr || d.compile.output || '').slice(0, 1000), elapsedMs };
  }
  const run = d.run || {};
  if (run.signal === 'SIGKILL' || run.code === 137) return { verdict: 'Time Limit Exceeded', stdout: run.stdout || '', stderr: 'Time limit exceeded', elapsedMs };
  if (run.code !== 0) return { verdict: 'Runtime Error', stdout: run.stdout || '', stderr: run.stderr || ('Exit code ' + run.code), elapsedMs };
  return { verdict: 'OK', stdout: run.stdout || '', stderr: run.stderr || '', elapsedMs };
}

function __normOut(s) { return (s || '').replace(/\\r\\n/g, '\\n').replace(/[ \\t]+$/gm, '').trim(); }

function __lsGet(k, def) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : def; } catch { return def; } }
function __lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }

window.__CA_LOCAL_API = async function(method, pathWithQuery, body) {
  const [pathname, qs] = pathWithQuery.split('?');
  const query = new URLSearchParams(qs || '');
  const customProbs = __lsGet('ca_custom_problems', []);
  const allProbs = [...DATA_PROBLEMS, ...customProbs];

  if (pathname === '/api/health') return { ok: true, aiEnabled: false, standalone: true };

  if (pathname === '/api/explain') {
    const pid = body && body.problemId;
    const prob = pid ? allProbs.find(p => p.id === pid) : null;
    const res = buildRuleBasedExplanation(body.code || '', body.language || 'python', prob);
    const lk = (body.language || 'python').toLowerCase();
    res.studyMaterial = {
      handwritten: DATA_STUDY.handwritten.filter(m => m.tags.includes(lk) || m.tags.includes('dsa') || m.tags.includes('basics')).slice(0, 4),
      docs: (DATA_STUDY.byLanguage[lk] || []).slice(0, 4),
      interactive: DATA_STUDY.interactiveAndVisual.slice(0, 3)
    };
    return res;
  }

  if (pathname === '/api/problems/daily') {
    const now = new Date();
    const d = DATA_PROBLEMS[(now.getFullYear() * 31 + now.getMonth() * 13 + now.getDate()) % DATA_PROBLEMS.length];
    return { id: d.id, lang: d.lang, idx: d.idx, title: d.title, difficulty: d.difficulty, tags: d.tags, pattern: d.pattern };
  }

  if (pathname === '/api/problems' && method === 'GET') {
    const lang = query.get('lang');
    let list = allProbs;
    if (lang && lang !== 'all') list = list.filter(p => p.lang === lang);
    return {
      total: allProbs.length,
      languages: DATA_LANG_ORDER.map(k => ({ key: k, ...DATA_LANGUAGES[k], count: allProbs.filter(p => p.lang === k).length })),
      problems: list.map(p => ({ id: p.id, lang: p.lang, idx: p.idx, title: p.title, difficulty: p.difficulty, tags: p.tags, pattern: p.pattern, prereq: p.prereq }))
    };
  }

  if (pathname === '/api/problems' && method === 'POST') {
    const newP = {
      id: 'custom-' + Date.now(), lang: body.lang || 'python', idx: 900 + customProbs.length,
      title: body.title, difficulty: body.difficulty || 'Easy', tags: ['Custom'], pattern: 'Custom', prereq: 'io',
      statement: body.statement, inputFormat: 'Custom', constraints: 'Custom',
      examples: (body.tests || []).slice(0, 2).map(t => ({ input: t.stdin, output: t.expected })),
      visibleTests: (body.tests || []).slice(0, 2), hiddenTests: (body.tests || []).slice(2),
      starterCode: '// Custom: ' + body.title + '\\n', solutionCode: ''
    };
    customProbs.push(newP);
    __lsSet('ca_custom_problems', customProbs);
    return { problem: newP };
  }

  if (pathname.startsWith('/api/problems/')) {
    const id = decodeURIComponent(pathname.slice('/api/problems/'.length));
    const p = allProbs.find(x => x.id === id);
    if (!p) throw new Error('Problem not found');
    return { ...p, hiddenCount: (p.hiddenTests || []).length };
  }

  if (pathname === '/api/judge/run' || pathname === '/api/judge/submit') {
    const isSub = pathname.endsWith('/submit');
    const prob = body.problemId ? allProbs.find(p => p.id === body.problemId) : null;
    let tests = [];
    if (!isSub && body.customStdin && body.customStdin.trim()) {
      tests = [{ stdin: body.customStdin, expected: null, custom: true }];
    } else if (prob) {
      tests = isSub ? [...prob.visibleTests, ...(prob.hiddenTests || [])] : prob.visibleTests;
    } else {
      tests = [{ stdin: '', expected: null, custom: true }];
    }
    const lang = body.lang || (prob && prob.lang) || 'python';
    const results = [];
    let verdict = 'Accepted', passed = 0, totalMs = 0, errorDetail = '';
    for (let i = 0; i < tests.length; i++) {
      const tc = tests[i];
      let ex;
      try { ex = await __execPiston(lang, body.code, tc.stdin); }
      catch (err) { verdict = 'Judge Unavailable'; errorDetail = err.message; results.push({ index: i + 1, pass: false, stdin: tc.stdin, expected: tc.expected || '(custom)', got: '', err: err.message }); break; }
      totalMs += ex.elapsedMs || 0;
      if (ex.verdict !== 'OK') { verdict = ex.verdict; errorDetail = ex.stderr; results.push({ index: i + 1, pass: false, stdin: tc.stdin, expected: tc.expected || '(custom)', got: __normOut(ex.stdout), err: ex.stderr }); break; }
      const got = __normOut(ex.stdout);
      if (tc.custom) { passed++; results.push({ index: i + 1, pass: true, stdin: tc.stdin, expected: '(custom)', got, err: '' }); }
      else {
        const ok = got === __normOut(tc.expected);
        results.push({ index: i + 1, pass: ok, stdin: tc.stdin, expected: tc.expected, got, err: ex.stderr });
        if (ok) passed++; else { verdict = 'Wrong Answer'; break; }
      }
    }
    if (isSub && prob) {
      const handle = body.handle || 'guest';
      const profs = __lsGet('ca_profiles', {});
      const prof = profs[handle] || { handle, elo: 1200, solvedIds: [], createdAt: Date.now() };
      const diffR = { Easy: 800, Medium: 1400, Hard: 2000 }[prob.difficulty] || 1400;
      const exp = 1 / (1 + Math.pow(10, (diffR - prof.elo) / 400));
      const acc = verdict === 'Accepted';
      let delta = Math.round(32 * (acc ? 1 - exp : 0.15 * (0 - exp)));
      if (!acc && delta === 0) delta = -2;
      prof.elo = Math.max(400, prof.elo + delta);
      if (acc && !prof.solvedIds.includes(prob.id)) prof.solvedIds.push(prob.id);
      profs[handle] = prof;
      __lsSet('ca_profiles', profs);
      const subs = __lsGet('ca_subs', []);
      subs.push({ id: 's-' + Date.now(), handle, problemId: prob.id, lang, verdict, passed, total: tests.length, time: Date.now() });
      __lsSet('ca_subs', subs.slice(-100));
      return { verdict, passed, total: tests.length, totalMs, errorDetail, results, elo: prof.elo, eloDelta: delta };
    }
    return { verdict, passed, total: tests.length, totalMs, errorDetail, results };
  }

  if (pathname === '/api/roadmap') {
    const h = query.get('handle') || 'guest';
    const prog = __lsGet('ca_rm_' + h, {});
    return { modules: DATA_ROADMAP.map(m => ({ ...m, completed: !!prog[m.id] })) };
  }
  if (pathname === '/api/roadmap/progress') {
    const h = body.handle || 'guest';
    const prog = __lsGet('ca_rm_' + h, {});
    prog[body.moduleId] = !!body.completed;
    __lsSet('ca_rm_' + h, prog);
    return { ok: true };
  }

  if (pathname === '/api/study') {
    const lang = (query.get('lang') || 'all').toLowerCase();
    const byLanguage = {};
    for (const k of DATA_LANG_ORDER) {
      if (lang === 'all' || lang === k) byLanguage[k] = { ...DATA_LANGUAGES[k], resources: DATA_STUDY.byLanguage[k] || [] };
    }
    return {
      handwritten: lang === 'all' ? DATA_STUDY.handwritten : DATA_STUDY.handwritten.filter(x => x.tags.includes(lang) || x.tags.includes('dsa') || x.tags.includes('basics')),
      interactive: lang === 'all' ? DATA_STUDY.interactiveAndVisual : DATA_STUDY.interactiveAndVisual.filter(x => x.tags.includes(lang) || x.tags.includes('dsa') || x.tags.includes('basics')),
      byLanguage
    };
  }

  if (pathname === '/api/user/profile' && method === 'GET') {
    const h = query.get('handle') || 'guest';
    const profs = __lsGet('ca_profiles', {});
    const p = profs[h] || { handle: h, elo: 1200, solvedIds: [], createdAt: Date.now() };
    const div = p.elo >= 1900 ? 'Div. 1' : p.elo >= 1600 ? 'Div. 2' : p.elo >= 1300 ? 'Div. 3' : 'Div. 4';
    const subs = __lsGet('ca_subs', []).filter(s => s.handle === h).slice(-20).reverse();
    return { ...p, division: div, recentSubmissions: subs };
  }
  if (pathname === '/api/user/profile' && method === 'POST') {
    const profs = __lsGet('ca_profiles', {});
    if (!profs[body.handle]) profs[body.handle] = { handle: body.handle, elo: 1200, solvedIds: [], createdAt: Date.now() };
    __lsSet('ca_profiles', profs);
    return profs[body.handle];
  }
  if (pathname === '/api/leaderboard') {
    const demo = [
      { handle: 'byte_mariner', elo: 2310, solved: 312, badge: 'Div. 1' },
      { handle: 'null_ternary', elo: 2245, solved: 288, badge: 'Div. 1' },
      { handle: 'stack_sora', elo: 2198, solved: 265, badge: 'Div. 1' }
    ];
    const locals = Object.values(__lsGet('ca_profiles', {})).map(p => ({
      handle: p.handle, elo: p.elo || 1200, solved: (p.solvedIds || []).length,
      badge: p.elo >= 1900 ? 'Div. 1' : p.elo >= 1600 ? 'Div. 2' : p.elo >= 1300 ? 'Div. 3' : 'Div. 4'
    }));
    return { entries: [...demo, ...locals].sort((a, b) => b.elo - a.elo) };
  }
  if (pathname === '/api/discuss' && method === 'GET') {
    const pid = query.get('problemId') || '';
    return { comments: __lsGet('ca_disc_' + pid, []) };
  }
  if (pathname === '/api/discuss' && method === 'POST') {
    const arr = __lsGet('ca_disc_' + body.problemId, []);
    const item = { id: 'c-' + Date.now(), u: body.handle || 'guest', t: body.text, time: 'just now' };
    arr.push(item);
    __lsSet('ca_disc_' + body.problemId, arr);
    return { comment: item };
  }
  return {};
};
`;

const htmlShell = fs.readFileSync(path.join(ROOT, 'public/index.html'), 'utf8')
  .replace('<link rel="stylesheet" href="/css/styles.css" />', `<style>\n${css}\n</style>`)
  .replace('<span id="serverStatusText">Checking server...</span>', '<span id="serverStatusText">Standalone Mode · Built-in Explainer + Piston Judge</span>')
  .replace(
    '<script type="module" src="/js/app.js"></script>',
    `<script>\n${standaloneBackendShim}\n${apiClean}\n${explainerViewJs}\n${roadmapViewJs}\n${problemsViewJs}\n${arenaViewJs}\n${studyViewJs}\n${dashboardViewJs}\n${appJs}\n</script>`
  );

const outPath = path.join(ROOT, 'standalone.html');
fs.writeFileSync(outPath, htmlShell, 'utf8');
console.log(`Built ${outPath} (${(Buffer.byteLength(htmlShell) / 1024).toFixed(1)} KB)`);

// Also build single-file frontend HTML for localhost (inlines CSS + all JS modules, still talks to /api/* on localhost)
const rawApiJs = stripImportsExports(fs.readFileSync(path.join(ROOT, 'public/js/api.js'), 'utf8'));
const localhostFrontendJs = [
  rawApiJs,
  explainerViewJs,
  roadmapViewJs,
  problemsViewJs,
  arenaViewJs,
  studyViewJs,
  dashboardViewJs,
  stripImportsExports(fs.readFileSync(path.join(ROOT, 'public/js/app.js'), 'utf8'))
].join('\n');

const singleFrontendHtml = fs.readFileSync(path.join(ROOT, 'public/index.html'), 'utf8')
  .replace('<link rel="stylesheet" href="/css/styles.css" />', `<style>\n${css}\n</style>`)
  .replace('<script type="module" src="/js/app.js"></script>', `<script>\n${localhostFrontendJs}\n</script>`);

const singleFrontendPath = path.join(ROOT, 'public/single-frontend.html');
fs.writeFileSync(singleFrontendPath, singleFrontendHtml, 'utf8');
console.log(`Built ${singleFrontendPath} (${(Buffer.byteLength(singleFrontendHtml) / 1024).toFixed(1)} KB)`);

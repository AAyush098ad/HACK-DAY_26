const { spawnSync } = require('child_process');
const { PISTON_URL } = require('../config/env');
const { LANGUAGES } = require('../data/problems');

let runtimesCache = null;

function normOut(s) {
  return (s || '').replace(/\r\n/g, '\n').replace(/[ \t]+$/gm, '').trim();
}

async function executeLocallyIfSupported(lang, code, stdin) {
  const start = Date.now();
  if (lang === 'javascript') {
    const r = spawnSync('node', ['-e', code], { input: stdin, encoding: 'utf8', timeout: 3000 });
    return { local: true, r, elapsedMs: Date.now() - start };
  }
  if (lang === 'python') {
    const r = spawnSync('python', ['-I', '-c', code], { input: stdin, encoding: 'utf8', timeout: 3000 });
    return { local: true, r, elapsedMs: Date.now() - start };
  }
  if (lang === 'typescript') {
    const r = spawnSync('node', ['--experimental-strip-types', '-e', code], { input: stdin, encoding: 'utf8', timeout: 3000 });
    return { local: true, r, elapsedMs: Date.now() - start };
  }
  return null;
}

async function getPistonRuntime(lang) {
  const wanted = lang === 'cpp' ? 'c++' : lang;
  if (!runtimesCache) {
    const resp = await fetch(`${PISTON_URL}/runtimes`);
    if (!resp.ok) throw new Error(`Piston runtimes ${resp.status}`);
    runtimesCache = await resp.json();
  }
  const rt = runtimesCache.find(x => x.language === wanted) || runtimesCache.find(x => (x.aliases || []).includes(wanted));
  if (!rt) throw new Error(`No Piston runtime for ${lang}`);
  return rt;
}

async function executeOne(lang, code, stdin) {
  // Prefer local fast execution for Python/JS/TS so offline college demos work seamlessly
  const local = await executeLocallyIfSupported(lang, code, stdin);
  if (local) {
    const { r, elapsedMs } = local;
    if (r.error && r.error.code === 'ETIMEDOUT') {
      return { verdict: 'Time Limit Exceeded', stdout: r.stdout || '', stderr: 'Execution timed out (3s limit)', elapsedMs };
    }
    if (r.status !== 0) {
      return { verdict: 'Runtime Error', stdout: r.stdout || '', stderr: r.stderr || `Exit code ${r.status}`, elapsedMs };
    }
    return { verdict: 'OK', stdout: r.stdout || '', stderr: r.stderr || '', elapsedMs };
  }

  // Fallback to Piston API for C, C++, Java, Go, Rust
  const rt = await getPistonRuntime(lang);
  const meta = LANGUAGES[lang] || { file: 'main.txt' };
  const t0 = Date.now();
  const res = await fetch(`${PISTON_URL}/execute`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      language: rt.language,
      version: rt.version,
      files: [{ name: meta.file, content: code }],
      stdin,
      compile_timeout: 10000,
      run_timeout: 3000
    })
  });
  if (!res.ok) throw new Error(`Piston execute ${res.status}`);
  const data = await res.json();
  const elapsedMs = Date.now() - t0;

  if (data.compile && data.compile.code !== 0) {
    return { verdict: 'Compile Error', stdout: '', stderr: (data.compile.stderr || data.compile.output || '').slice(0, 1200), elapsedMs };
  }
  const run = data.run || {};
  if (run.signal === 'SIGKILL' || run.code === 137) {
    return { verdict: 'Time Limit Exceeded', stdout: run.stdout || '', stderr: run.stderr || 'Time limit exceeded', elapsedMs };
  }
  if (run.code !== 0) {
    return { verdict: 'Runtime Error', stdout: run.stdout || '', stderr: run.stderr || `Exit code ${run.code}`, elapsedMs };
  }
  return { verdict: 'OK', stdout: run.stdout || '', stderr: run.stderr || '', elapsedMs };
}

async function gradeTests(lang, code, tests) {
  const results = [];
  let verdict = 'Accepted';
  let errorDetail = '';
  let passed = 0;
  let totalMs = 0;

  for (let i = 0; i < tests.length; i++) {
    const tc = tests[i];
    let exec;
    try {
      exec = await executeOne(lang, code, tc.stdin);
    } catch (err) {
      verdict = 'Judge Unavailable';
      errorDetail = err.message;
      results.push({ index: i + 1, pass: false, stdin: tc.stdin, expected: tc.expected ?? '(custom)', got: '', err: err.message });
      break;
    }

    totalMs += exec.elapsedMs || 0;
    if (exec.verdict !== 'OK') {
      verdict = exec.verdict;
      errorDetail = exec.stderr;
      results.push({ index: i + 1, pass: false, stdin: tc.stdin, expected: tc.expected ?? '(custom)', got: normOut(exec.stdout), err: exec.stderr });
      break;
    }

    const got = normOut(exec.stdout);
    if (tc.custom) {
      passed++;
      results.push({ index: i + 1, pass: true, stdin: tc.stdin, expected: '(custom)', got, err: '' });
    } else {
      const ok = got === normOut(tc.expected);
      results.push({ index: i + 1, pass: ok, stdin: tc.stdin, expected: tc.expected, got, err: exec.stderr });
      if (ok) passed++;
      else {
        verdict = 'Wrong Answer';
        break;
      }
    }
  }

  return { verdict, passed, total: tests.length, totalMs, errorDetail, results };
}

module.exports = { gradeTests, executeOne };

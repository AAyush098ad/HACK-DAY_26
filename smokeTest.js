const assert = require('assert');
const { server } = require('../server');

async function runSmoke() {
  await new Promise(resolve => server.listen(0, resolve));
  const { port } = server.address();
  const base = `http://127.0.0.1:${port}`;

  try {
    const health = await fetch(`${base}/api/health`).then(r => r.json());
    assert.strictEqual(health.ok, true, 'Health check failed');

    // 1. Test /api/explain with buggy code
    const explainRes = await fetch(`${base}/api/explain`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        language: 'python',
        code: 'def add(a, b)\n    return a + b'
      })
    }).then(r => r.json());

    assert(explainRes.lineByLine.length === 2, 'Expected 2 explained lines');
    assert(explainRes.errors.length >= 1, 'Expected missing colon error detected');
    assert(explainRes.hints.length >= 1, 'Expected hints');
    assert(explainRes.studyMaterial.handwritten.length >= 1, 'Expected handwritten study notes');

    // 2. Test /api/problems
    const probRes = await fetch(`${base}/api/problems`).then(r => r.json());
    assert.strictEqual(probRes.total, 400, 'Expected 400 total problems');
    assert.strictEqual(probRes.languages.length, 8, 'Expected 8 languages');

    // 3. Test /api/roadmap
    const rmRes = await fetch(`${base}/api/roadmap`).then(r => r.json());
    assert.strictEqual(rmRes.modules.length, 10, 'Expected 10 roadmap modules');
    assert(rmRes.modules[0].lineExplanations.length >= 5, 'Expected line-by-line roadmap walkthrough');

    // 4. Test /api/study
    const studyRes = await fetch(`${base}/api/study?lang=python`).then(r => r.json());
    assert(studyRes.handwritten.length >= 1, 'Expected handwritten notes for Python');

    // 5. Test /api/judge/submit on python-01
    const p1 = await fetch(`${base}/api/problems/python-01`).then(r => r.json());
    const subRes = await fetch(`${base}/api/judge/submit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        problemId: 'python-01',
        lang: 'python',
        code: p1.solutionCode,
        handle: 'smoke_tester'
      })
    }).then(r => r.json());
    assert.strictEqual(subRes.verdict, 'Accepted', 'Expected python-01 solution to pass all visible + hidden tests');

    console.log('ALL SMOKE TESTS PASSED!');
  } finally {
    server.close();
  }
}

runSmoke().catch(err => {
  console.error('SMOKE TEST FAILED:', err);
  process.exit(1);
});

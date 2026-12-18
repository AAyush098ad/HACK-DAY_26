const { getProblemById } = require('../data/problems');
const { gradeTests } = require('../services/judgeService');
const { readDb, writeDb } = require('../services/storageService');

async function handleRun(body) {
  const { problemId, lang, code, customStdin } = body || {};
  if (!code || !code.trim()) return { status: 400, data: { error: 'Write some code first.' } };
  const db = readDb();
  const problem = problemId ? (getProblemById(problemId) || (db.customProblems || []).find(p => p.id === problemId)) : null;

  let tests = [];
  if (typeof customStdin === 'string' && customStdin.trim() !== '') {
    tests = [{ stdin: customStdin, expected: null, custom: true }];
  } else if (problem) {
    tests = problem.visibleTests;
  } else {
    tests = [{ stdin: '', expected: null, custom: true }];
  }

  const graded = await gradeTests(lang || (problem && problem.lang) || 'python', code, tests);
  return { status: 200, data: { mode: 'run', ...graded } };
}

async function handleSubmit(body) {
  const { problemId, lang, code, handle = 'guest' } = body || {};
  if (!problemId || !code || !code.trim()) return { status: 400, data: { error: 'problemId and code are required.' } };
  const db = readDb();
  const problem = getProblemById(problemId) || (db.customProblems || []).find(p => p.id === problemId);
  if (!problem) return { status: 404, data: { error: 'Problem not found.' } };

  const allTests = [...problem.visibleTests, ...problem.hiddenTests];
  const graded = await gradeTests(lang || problem.lang, code, allTests);

  // Persist submission and update Elo
  db.profiles = db.profiles || {};
  if (!db.profiles[handle]) {
    db.profiles[handle] = { handle, elo: 1200, solvedIds: [], createdAt: Date.now() };
  }
  const prof = db.profiles[handle];
  const diffRating = { Easy: 800, Medium: 1400, Hard: 2000 }[problem.difficulty] || 1400;
  const expected = 1 / (1 + Math.pow(10, (diffRating - prof.elo) / 400));
  const accepted = graded.verdict === 'Accepted';
  let delta = Math.round(32 * (accepted ? 1 - expected : 0.15 * (0 - expected)));
  if (!accepted && delta === 0) delta = -2;
  prof.elo = Math.max(400, prof.elo + delta);
  if (accepted && !prof.solvedIds.includes(problem.id)) prof.solvedIds.push(problem.id);

  db.submissions = db.submissions || [];
  db.submissions.push({
    id: `sub-${Date.now()}`,
    handle,
    problemId: problem.id,
    lang: lang || problem.lang,
    verdict: graded.verdict,
    passed: graded.passed,
    total: graded.total,
    totalMs: graded.totalMs,
    time: Date.now()
  });
  writeDb(db);

  return {
    status: 200,
    data: {
      mode: 'submit',
      ...graded,
      elo: prof.elo,
      eloDelta: delta,
      solvedCount: prof.solvedIds.length
    }
  };
}

module.exports = { handleRun, handleSubmit };

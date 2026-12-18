const { PROBLEMS, LANGUAGES, LANG_ORDER, getProblemById, getDailyProblem } = require('../data/problems');
const { readDb, writeDb } = require('../services/storageService');

function listProblems(query) {
  const db = readDb();
  const all = [...PROBLEMS, ...(db.customProblems || [])];
  const lang = query.get('lang');
  const diff = query.get('difficulty');
  const search = (query.get('q') || '').trim().toLowerCase();

  let filtered = all;
  if (lang && lang !== 'all') filtered = filtered.filter(p => p.lang === lang);
  if (diff && diff !== 'all') filtered = filtered.filter(p => p.difficulty.toLowerCase() === diff.toLowerCase());
  if (search) {
    filtered = filtered.filter(
      p => p.title.toLowerCase().includes(search) || p.statement.toLowerCase().includes(search) || p.tags.some(t => t.toLowerCase().includes(search))
    );
  }

  const summary = filtered.map(p => ({
    id: p.id,
    lang: p.lang,
    idx: p.idx,
    title: p.title,
    difficulty: p.difficulty,
    tags: p.tags,
    pattern: p.pattern,
    prereq: p.prereq
  }));

  return {
    status: 200,
    data: {
      total: all.length,
      languages: LANG_ORDER.map(k => ({ key: k, ...LANGUAGES[k], count: all.filter(p => p.lang === k).length })),
      problems: summary
    }
  };
}

function getProblemDetail(id) {
  const db = readDb();
  const p = getProblemById(id) || (db.customProblems || []).find(x => x.id === id);
  if (!p) return { status: 404, data: { error: 'Problem not found' } };
  // Return full details including visibleTests, hiddenCount (not raw hidden outputs until submitted)
  return {
    status: 200,
    data: {
      ...p,
      hiddenCount: p.hiddenTests.length,
      hiddenTests: undefined
    }
  };
}

function createCustomProblem(body) {
  const { title, lang = 'python', difficulty = 'Easy', statement, inputFormat = 'Custom', tags = ['Custom'], tests = [] } = body || {};
  if (!title || !statement || !Array.isArray(tests) || tests.length === 0) {
    return { status: 400, data: { error: 'title, statement, and at least 1 test case are required.' } };
  }
  const db = readDb();
  const newProblem = {
    id: `custom-${Date.now()}`,
    lang,
    idx: 900 + (db.customProblems?.length || 0),
    title,
    difficulty,
    tags,
    pattern: 'Custom',
    prereq: 'io',
    statement,
    inputFormat,
    constraints: 'Custom problem constraints',
    examples: tests.slice(0, 2).map(t => ({ input: t.stdin, output: t.expected, explain: 'Sample' })),
    visibleTests: tests.slice(0, 2),
    hiddenTests: tests.slice(2),
    starterCode: `// Custom problem: ${title}\n`,
    solutionCode: ''
  };
  db.customProblems = db.customProblems || [];
  db.customProblems.push(newProblem);
  writeDb(db);
  return { status: 201, data: { problem: newProblem } };
}

function getDaily() {
  const d = getDailyProblem();
  return { status: 200, data: { id: d.id, lang: d.lang, idx: d.idx, title: d.title, difficulty: d.difficulty, tags: d.tags, pattern: d.pattern } };
}

module.exports = { listProblems, getProblemDetail, createCustomProblem, getDaily };

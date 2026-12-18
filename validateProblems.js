const { spawnSync } = require('child_process');
const { PROBLEMS, LANG_ORDER } = require('../data/problems');

console.log(`Total problems loaded: ${PROBLEMS.length}`);

let failures = 0;

// 1. Verify exact counts per language & Easy/Medium/Hard balance
for (const lang of LANG_ORDER) {
  const list = PROBLEMS.filter(p => p.lang === lang);
  const easy = list.filter(p => p.difficulty === 'Easy').length;
  const med = list.filter(p => p.difficulty === 'Medium').length;
  const hard = list.filter(p => p.difficulty === 'Hard').length;
  console.log(`  ${lang.padEnd(10)} -> total=${list.length}, Easy=${easy}, Medium=${med}, Hard=${hard}`);
  if (list.length !== 50 || easy === 0 || med === 0 || hard === 0) {
    console.error(`FAIL: ${lang} distribution invalid`);
    failures++;
  }
}

// 2. Verify zero duplicate titles or statements across ALL 400 problems
const norm = s => s.toLowerCase().replace(/^(go|rust|typed)\s+/i, '').replace(/[^a-z0-9]+/g, ' ').trim();
const titleMap = new Map();
const stmtMap = new Map();
for (const p of PROBLEMS) {
  const nt = norm(p.title);
  if (titleMap.has(nt)) {
    console.error(`DUPLICATE TITLE: ${p.id} ("${p.title}") vs ${titleMap.get(nt)}`);
    failures++;
  }
  titleMap.set(nt, p.id);

  const ns = norm(p.statement);
  if (stmtMap.has(ns)) {
    console.error(`DUPLICATE STATEMENT: ${p.id} vs ${stmtMap.get(ns)}`);
    failures++;
  }
  stmtMap.set(ns, p.id);
}

// 3. Execute all JavaScript, Python, and TypeScript solutions against all visible + hidden tests!
function runLocal(lang, code, stdin) {
  if (lang === 'javascript') {
    return spawnSync('node', ['-e', code], { input: stdin, encoding: 'utf8', timeout: 3000 });
  }
  if (lang === 'python') {
    return spawnSync('python', ['-c', code], { input: stdin, encoding: 'utf8', timeout: 3000 });
  }
  if (lang === 'typescript') {
    return spawnSync('node', ['--experimental-strip-types', '-e', code], { input: stdin, encoding: 'utf8', timeout: 3000 });
  }
  return null;
}

const cleanOut = s => (s || '').replace(/\r\n/g, '\n').trim();
let tested = 0;

for (const p of PROBLEMS) {
  if (!['javascript', 'python', 'typescript'].includes(p.lang)) continue;
  const allTests = [...p.visibleTests, ...p.hiddenTests];
  for (let i = 0; i < allTests.length; i++) {
    const tc = allTests[i];
    const res = runLocal(p.lang, p.solutionCode, tc.stdin);
    tested++;
    if (res.status !== 0 || cleanOut(res.stdout) !== cleanOut(tc.expected)) {
      console.error(`TEST FAIL ${p.id} (${p.title}) case #${i + 1}: expected="${tc.expected}" got="${cleanOut(res.stdout)}" err="${res.stderr}"`);
      failures++;
    }
  }
}

console.log(`Executed ${tested} test cases across JS/Python/TS solutions.`);
if (failures > 0) {
  console.error(`Validation failed with ${failures} issue(s).`);
  process.exit(1);
}
console.log('ALL 400 PROBLEMS VALIDATED SUCCESSFULLY!');

const { LANGUAGES, LANG_ORDER } = require('./factory');
const c = require('./c');
const cpp = require('./cpp');
const java = require('./java');
const javascript = require('./javascript');
const python = require('./python');
const typescript = require('./typescript');
const go = require('./go');
const rust = require('./rust');

const PROBLEMS = [...c, ...cpp, ...java, ...javascript, ...python, ...typescript, ...go, ...rust];

function getProblemById(id) {
  return PROBLEMS.find(p => p.id === id) || null;
}

function getDailyProblem() {
  const now = new Date();
  const idx = (now.getFullYear() * 31 + now.getMonth() * 13 + now.getDate()) % PROBLEMS.length;
  return PROBLEMS[idx];
}

module.exports = { LANGUAGES, LANG_ORDER, PROBLEMS, getProblemById, getDailyProblem };

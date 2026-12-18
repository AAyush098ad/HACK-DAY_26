const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, '..', 'storage', 'db.json');

const DEFAULT_DB = {
  profiles: {},
  submissions: [],
  discussions: {
    'python-01': [
      { id: 'd1', u: 'asha_dev', t: 'Remember split() turns stdin into a list of strings, so cast with int() before adding.', votes: 4, spoiler: false, time: '2h ago' }
    ]
  },
  votes: {},
  reports: [],
  customProblems: [],
  roadmapProgress: {}
};

function ensureDb() {
  const dir = path.dirname(DB_PATH);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  if (!fs.existsSync(DB_PATH)) {
    fs.writeFileSync(DB_PATH, JSON.stringify(DEFAULT_DB, null, 2));
  }
}

function readDb() {
  ensureDb();
  try {
    return JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
  } catch {
    return JSON.parse(JSON.stringify(DEFAULT_DB));
  }
}

function writeDb(data) {
  ensureDb();
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
}

module.exports = { readDb, writeDb, DB_PATH };

const { readDb, writeDb } = require('../services/storageService');

const DEMO_LEADERS = [
  { handle: 'byte_mariner', elo: 2310, solved: 312, badge: 'Div. 1' },
  { handle: 'null_ternary', elo: 2245, solved: 288, badge: 'Div. 1' },
  { handle: 'stack_sora', elo: 2198, solved: 265, badge: 'Div. 1' },
  { handle: 'heap_wren', elo: 2134, solved: 241, badge: 'Div. 2' },
  { handle: 'async_kestrel', elo: 2087, solved: 220, badge: 'Div. 2' }
];

function divisionFor(elo) {
  if (elo >= 1900) return 'Div. 1';
  if (elo >= 1600) return 'Div. 2';
  if (elo >= 1300) return 'Div. 3';
  return 'Div. 4';
}

function getProfile(query) {
  const handle = (query.get('handle') || 'guest').trim();
  const db = readDb();
  const prof = (db.profiles && db.profiles[handle]) || { handle, elo: 1200, solvedIds: [], createdAt: Date.now() };
  const subs = (db.submissions || []).filter(s => s.handle === handle).slice(-20).reverse();
  return {
    status: 200,
    data: { ...prof, division: divisionFor(prof.elo), recentSubmissions: subs }
  };
}

function upsertProfile(body) {
  const handle = (body?.handle || '').trim();
  if (!handle) return { status: 400, data: { error: 'handle is required' } };
  const db = readDb();
  db.profiles = db.profiles || {};
  if (!db.profiles[handle]) {
    db.profiles[handle] = { handle, email: body.email || '', elo: 1200, solvedIds: [], createdAt: Date.now() };
  } else if (body.email !== undefined) {
    db.profiles[handle].email = body.email;
  }
  writeDb(db);
  return { status: 200, data: db.profiles[handle] };
}

function getLeaderboard() {
  const db = readDb();
  const locals = Object.values(db.profiles || {}).map(p => ({
    handle: p.handle,
    elo: p.elo || 1200,
    solved: (p.solvedIds || []).length,
    badge: divisionFor(p.elo || 1200),
    isUser: true
  }));
  const all = [...DEMO_LEADERS, ...locals].sort((a, b) => b.elo - a.elo);
  return { status: 200, data: { entries: all } };
}

function getDiscussions(query) {
  const pid = query.get('problemId') || '';
  const db = readDb();
  return { status: 200, data: { comments: (db.discussions && db.discussions[pid]) || [] } };
}

function postDiscussion(body) {
  const { problemId, handle = 'guest', text = '', spoiler = false } = body || {};
  const clean = text.trim();
  if (!problemId || !clean) return { status: 400, data: { error: 'problemId and text required' } };
  if (clean.length > 500) return { status: 400, data: { error: 'Comment too long (max 500 chars)' } };
  const db = readDb();
  db.discussions = db.discussions || {};
  db.discussions[problemId] = db.discussions[problemId] || [];
  const item = { id: `c-${Date.now()}`, u: handle, t: clean, votes: 0, spoiler: !!spoiler, time: 'just now' };
  db.discussions[problemId].push(item);
  writeDb(db);
  return { status: 201, data: { comment: item } };
}

module.exports = { getProfile, upsertProfile, getLeaderboard, getDiscussions, postDiscussion };

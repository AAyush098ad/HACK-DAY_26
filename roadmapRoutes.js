const { ROADMAP_MODULES } = require('../data/roadmap');
const { readDb, writeDb } = require('../services/storageService');

function getRoadmap(query) {
  const handle = query.get('handle') || 'guest';
  const db = readDb();
  const completed = (db.roadmapProgress && db.roadmapProgress[handle]) || {};
  return {
    status: 200,
    data: {
      modules: ROADMAP_MODULES.map(m => ({ ...m, completed: !!completed[m.id] }))
    }
  };
}

function toggleRoadmapStep(body) {
  const { handle = 'guest', moduleId, completed = true } = body || {};
  if (!moduleId) return { status: 400, data: { error: 'moduleId required' } };
  const db = readDb();
  db.roadmapProgress = db.roadmapProgress || {};
  db.roadmapProgress[handle] = db.roadmapProgress[handle] || {};
  db.roadmapProgress[handle][moduleId] = !!completed;
  writeDb(db);
  return { status: 200, data: { moduleId, completed: !!completed } };
}

module.exports = { getRoadmap, toggleRoadmapStep };

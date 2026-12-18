const { explainCode } = require('../services/explainerService');
const { getProblemById } = require('../data/problems');
const { STUDY_MATERIALS } = require('../data/studyMaterials');

async function handleExplain(req, res, body) {
  const { code = '', language = 'python', problemId = null } = body || {};
  const problem = problemId ? getProblemById(problemId) : null;
  const result = await explainCode({ code, language, problem });

  // Attach language-matched study materials and handwritten notes for "Show Study Material"
  const langKey = language.toLowerCase();
  const handwritten = STUDY_MATERIALS.handwritten.filter(
    m => m.tags.includes(langKey) || m.tags.includes('dsa') || m.tags.includes('basics')
  );
  const langDocs = STUDY_MATERIALS.byLanguage[langKey] || [];
  result.studyMaterial = {
    handwritten: handwritten.slice(0, 4),
    docs: langDocs.slice(0, 4),
    interactive: STUDY_MATERIALS.interactiveAndVisual.slice(0, 3)
  };

  return { status: 200, data: result };
}

module.exports = { handleExplain };

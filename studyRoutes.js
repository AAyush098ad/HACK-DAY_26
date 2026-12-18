const { STUDY_MATERIALS } = require('../data/studyMaterials');
const { LANGUAGES, LANG_ORDER } = require('../data/problems');

function getStudyMaterials(query) {
  const lang = (query.get('lang') || 'all').toLowerCase();
  const handwritten = lang === 'all'
    ? STUDY_MATERIALS.handwritten
    : STUDY_MATERIALS.handwritten.filter(x => x.tags.includes(lang) || x.tags.includes('dsa') || x.tags.includes('basics'));

  const interactive = lang === 'all'
    ? STUDY_MATERIALS.interactiveAndVisual
    : STUDY_MATERIALS.interactiveAndVisual.filter(x => x.tags.includes(lang) || x.tags.includes('dsa') || x.tags.includes('basics'));

  const byLanguage = {};
  for (const k of LANG_ORDER) {
    if (lang === 'all' || lang === k) {
      byLanguage[k] = {
        ...LANGUAGES[k],
        resources: STUDY_MATERIALS.byLanguage[k] || []
      };
    }
  }

  return {
    status: 200,
    data: { handwritten, interactive, byLanguage }
  };
}

module.exports = { getStudyMaterials };

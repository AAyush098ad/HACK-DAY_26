import { apiGet, esc } from './api.js';

let selectedLang = 'python';
let selectedDiff = 'all';
let searchTerm = '';

export async function renderProblemsView({ openProblemInArena }) {
  const root = document.getElementById('view-problems');
  root.innerHTML = `<div class="wrap"><div class="card">Loading 400 unique problems...</div></div>`;

  try {
    const data = await apiGet(`/api/problems?lang=${encodeURIComponent(selectedLang)}`);
    const allLangProbs = data.problems || [];
    const filtered = allLangProbs.filter(p => {
      const diffOk = selectedDiff === 'all' || p.difficulty === selectedDiff;
      const q = searchTerm.trim().toLowerCase();
      const qOk = !q || p.title.toLowerCase().includes(q) || p.tags.some(t => t.toLowerCase().includes(q));
      return diffOk && qOk;
    });

    const easyCnt = allLangProbs.filter(p => p.difficulty === 'Easy').length;
    const medCnt = allLangProbs.filter(p => p.difficulty === 'Medium').length;
    const hardCnt = allLangProbs.filter(p => p.difficulty === 'Hard').length;

    root.innerHTML = `
      <div class="wrap">
        <div class="view-head">
          <div>
            <h2>Problems — 50 Unique Problems Per Language (400 Total)</h2>
            <p class="vh-sub">Every language has its own 50 distinct Easy, Medium, and Hard problems — zero duplicate questions across languages.</p>
          </div>
          <span class="vh-pill">${data.total} unique problems</span>
        </div>

        <div class="lang-tabs">
          ${(data.languages || []).map(l => `
            <button class="lang-tab ${l.key === selectedLang ? 'active' : ''}" data-lang="${esc(l.key)}" type="button">
              ${esc(l.name)} <span class="tag-pill">${l.count}</span>
            </button>
          `).join('')}
        </div>

        <div class="prob-layout">
          <aside class="filters">
            <input id="probSearchInput" type="search" placeholder="Search title or tag..." value="${esc(searchTerm)}" style="margin-bottom:8px;width:100%;" />
            <button class="filter ${selectedDiff === 'all' ? 'active' : ''}" data-diff="all" type="button"><span>All</span><span>${allLangProbs.length}</span></button>
            <button class="filter ${selectedDiff === 'Easy' ? 'active' : ''}" data-diff="Easy" type="button"><span>Easy</span><span>${easyCnt}</span></button>
            <button class="filter ${selectedDiff === 'Medium' ? 'active' : ''}" data-diff="Medium" type="button"><span>Medium</span><span>${medCnt}</span></button>
            <button class="filter ${selectedDiff === 'Hard' ? 'active' : ''}" data-diff="Hard" type="button"><span>Hard</span><span>${hardCnt}</span></button>
          </aside>

          <div class="card">
            <div class="card-head">
              <span>${esc(selectedLang.toUpperCase())} Track (${filtered.length} shown)</span>
              <span class="tag-pill">Click to open in Arena + Explain</span>
            </div>
            <div class="prob-list">
              ${filtered.map(p => `
                <button class="prob-row" data-pid="${esc(p.id)}" type="button">
                  <span class="mono" style="font-size:11px;color:var(--muted);">#${p.idx}</span>
                  <span style="font-weight:600;font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(p.title)}</span>
                  <span class="tag-pill">${esc(p.tags[0] || p.pattern)}</span>
                  <span class="diff ${esc(p.difficulty)}">${esc(p.difficulty)}</span>
                </button>
              `).join('')}
            </div>
          </div>
        </div>
      </div>
    `;

    root.querySelectorAll('[data-lang]').forEach(btn => {
      btn.onclick = () => { selectedLang = btn.dataset.lang; renderProblemsView({ openProblemInArena }); };
    });
    root.querySelectorAll('[data-diff]').forEach(btn => {
      btn.onclick = () => { selectedDiff = btn.dataset.diff; renderProblemsView({ openProblemInArena }); };
    });
    const searchEl = root.querySelector('#probSearchInput');
    searchEl.oninput = () => {
      searchTerm = searchEl.value;
      renderProblemsView({ openProblemInArena });
    };
    root.querySelectorAll('[data-pid]').forEach(btn => {
      btn.onclick = () => openProblemInArena(btn.dataset.pid);
    });
  } catch (err) {
    root.innerHTML = `<div class="wrap"><div class="err-item">Failed to load problems: ${esc(err.message)}</div></div>`;
  }
}

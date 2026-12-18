import { apiGet, showStudyMaterialModal } from './api.js';
import { initExplainerView } from './explainerView.js';
import { renderRoadmapView } from './roadmapView.js';
import { renderProblemsView } from './problemsView.js';
import { openArenaProblem } from './arenaView.js';
import { renderStudyView } from './studyView.js';
import { renderDashboardView } from './dashboardView.js';

let currentView = 'explain';
let arenaInitialized = false;

function setTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  document.querySelectorAll('.ts-btn').forEach(b => b.classList.toggle('active', b.dataset.theme === theme));
  localStorage.setItem('ca_theme', theme);
}

function openProblemInArena(problemId) {
  arenaInitialized = true;
  switchView('arena', false);
  openArenaProblem(problemId);
}

export function switchView(viewName, loadDefault = true) {
  currentView = viewName;
  document.querySelectorAll('.view').forEach(v => v.classList.toggle('active', v.id === `view-${viewName}`));
  document.querySelectorAll('.dash-tab').forEach(b => b.classList.toggle('active', b.dataset.view === viewName));
  document.querySelectorAll('.mb-btn').forEach(b => b.classList.toggle('active', b.dataset.view === viewName));
  try { history.replaceState(null, '', `#${viewName}`); } catch { /* ignore */ }
  window.scrollTo({ top: 0, behavior: 'instant' });

  if (viewName === 'roadmap') renderRoadmapView({ openProblemInArena });
  if (viewName === 'problems') renderProblemsView({ openProblemInArena });
  if (viewName === 'arena' && loadDefault && !arenaInitialized) {
    arenaInitialized = true;
    openArenaProblem('python-01');
  }
  if (viewName === 'study') renderStudyView();
  if (viewName === 'dashboard') renderDashboardView({ openProblemInArena });
}

// Theme initialization
const savedTheme = localStorage.getItem('ca_theme');
if (savedTheme === 'dark' || savedTheme === 'light') setTheme(savedTheme);
document.querySelectorAll('.ts-btn').forEach(btn => {
  btn.onclick = () => setTheme(btn.dataset.theme);
});

// Top nav + Mobile bottom nav bindings
document.querySelectorAll('[data-view]').forEach(btn => {
  btn.onclick = () => switchView(btn.dataset.view);
});
document.querySelectorAll('[data-nav]').forEach(a => {
  a.onclick = e => { e.preventDefault(); switchView(a.dataset.nav); };
});
document.getElementById('quickStudyBtn').onclick = () => showStudyMaterialModal('all');

// Close modal on backdrop click
document.getElementById('helperModal').onclick = e => {
  if (e.target.id === 'helperModal') e.target.classList.remove('show');
};

// Boot Explainer View immediately
initExplainerView();

// Check server health
apiGet('/api/health')
  .then(d => {
    const el = document.getElementById('serverStatusText');
    el.textContent = d.aiEnabled
      ? 'Backend online · AI Explainer (Gemini) active'
      : 'Backend online · Built-in Rule Explainer active';
  })
  .catch(() => {
    document.getElementById('serverStatusText').textContent = 'Backend offline';
  });

// Handle initial hash route
const initialHash = location.hash.replace('#', '');
if (['explain', 'roadmap', 'problems', 'arena', 'study', 'dashboard'].includes(initialHash)) {
  switchView(initialHash);
}

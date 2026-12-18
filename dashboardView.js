import { apiGet, apiPost, esc, getHandle, setHandle } from './api.js';

export async function renderDashboardView({ openProblemInArena }) {
  const root = document.getElementById('view-dashboard');
  root.innerHTML = `<div class="wrap"><div class="card">Loading profile &amp; leaderboard...</div></div>`;

  try {
    const handle = getHandle();
    const [profile, board, daily] = await Promise.all([
      apiGet(`/api/user/profile?handle=${encodeURIComponent(handle)}`),
      apiGet('/api/leaderboard'),
      apiGet('/api/problems/daily')
    ]);

    root.innerHTML = `
      <div class="wrap">
        <div class="view-head">
          <div>
            <h2>Profile, Progress &amp; Leaderboard</h2>
            <p class="vh-sub">Track solved problems, Elo rating, submission history, and add custom practice problems.</p>
          </div>
          <span class="vh-pill">Handle: ${esc(profile.handle)}</span>
        </div>

        <div class="stats-4">
          <div class="stat-box"><span>Solved</span><b>${(profile.solvedIds || []).length}</b></div>
          <div class="stat-box"><span>Elo Rating</span><b>${profile.elo}</b></div>
          <div class="stat-box"><span>Division</span><b>${esc(profile.division)}</b></div>
          <div class="stat-box"><span>Today's Pick</span><b style="font-size:14px;">${esc(daily.title)}</b></div>
        </div>

        <div class="explain-grid">
          <div class="card">
            <div class="card-head"><span>Set Student Handle</span><button class="btn btn-primary btn-sm" id="solveDailyBtn" type="button">Open Daily Problem →</button></div>
            <form id="profileForm" style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px;">
              <input id="handleInput" type="text" value="${esc(profile.handle)}" placeholder="Enter handle..." style="flex:1;" required />
              <button class="btn btn-ok btn-sm" type="submit">Save Handle</button>
            </form>

            <div class="card-head"><span>Recent Submissions</span></div>
            ${(profile.recentSubmissions || []).length
              ? profile.recentSubmissions.map(s => `
                  <div class="test-row ${s.verdict === 'Accepted' ? 'pass' : 'fail'}">
                    <span>${esc(s.problemId)} (${esc(s.lang)})</span>
                    <span>${esc(s.verdict)} (${s.passed}/${s.total})</span>
                  </div>
                `).join('')
              : '<div style="font-size:12px;color:var(--muted);">No submissions recorded yet.</div>'}
          </div>

          <div class="card">
            <div class="card-head"><span>Leaderboard</span><span class="tag-pill">Elo Ranked</span></div>
            ${(board.entries || []).map((u, i) => `
              <div class="test-row" style="${u.handle === profile.handle ? 'border-color:var(--c1);background:var(--c1-soft);' : ''}">
                <span>#${i + 1} <b>${esc(u.handle)}</b> (${esc(u.badge)})</span>
                <span>Elo ${u.elo} · ${u.solved} solved</span>
              </div>
            `).join('')}

            <div class="card-head" style="margin-top:14px;"><span>Add Custom Problem</span></div>
            <form id="customProbForm" style="display:flex;flex-direction:column;gap:7px;">
              <input id="cpTitle" type="text" placeholder="Problem title" required />
              <div style="display:flex;gap:6px;">
                <select id="cpLang" style="flex:1;">
                  <option value="python">Python</option><option value="javascript">JavaScript</option>
                  <option value="c">C</option><option value="cpp">C++</option>
                  <option value="java">Java</option><option value="typescript">TypeScript</option>
                  <option value="go">Go</option><option value="rust">Rust</option>
                </select>
                <select id="cpDiff" style="flex:1;">
                  <option value="Easy">Easy</option><option value="Medium">Medium</option><option value="Hard">Hard</option>
                </select>
              </div>
              <textarea id="cpStmt" placeholder="Problem statement..." style="min-height:60px;" required></textarea>
              <input id="cpTest" type="text" placeholder="Sample test as INPUT||OUTPUT (e.g. 5||15)" required />
              <button class="btn btn-primary btn-sm" type="submit">Save Problem to Backend</button>
            </form>
          </div>
        </div>
      </div>
    `;

    root.querySelector('#solveDailyBtn').onclick = () => openProblemInArena(daily.id);
    root.querySelector('#profileForm').onsubmit = async e => {
      e.preventDefault();
      const h = root.querySelector('#handleInput').value.trim();
      if (!h) return;
      await apiPost('/api/user/profile', { handle: h });
      setHandle(h);
      renderDashboardView({ openProblemInArena });
    };
    root.querySelector('#customProbForm').onsubmit = async e => {
      e.preventDefault();
      const parts = root.querySelector('#cpTest').value.split('||');
      if (parts.length !== 2) {
        alert('Enter sample test as INPUT||OUTPUT');
        return;
      }
      const res = await apiPost('/api/problems', {
        title: root.querySelector('#cpTitle').value.trim(),
        lang: root.querySelector('#cpLang').value,
        difficulty: root.querySelector('#cpDiff').value,
        statement: root.querySelector('#cpStmt').value.trim(),
        tests: [{ stdin: parts[0].trim() + '\n', expected: parts[1].trim() }]
      });
      openProblemInArena(res.problem.id);
    };
  } catch (err) {
    root.innerHTML = `<div class="wrap"><div class="err-item">Failed to load dashboard: ${esc(err.message)}</div></div>`;
  }
}

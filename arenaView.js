import { apiGet, apiPost, esc, getHandle, openHelperModal, showStudyMaterialModal, renderExplanationBlocks } from './api.js';

let currentProblem = null;
let cmEditor = null;
let mobileActiveCol = 'code';

const CM_MODE = {
  c: 'clike',
  cpp: 'clike',
  java: 'clike',
  javascript: 'javascript',
  python: 'python',
  typescript: 'javascript',
  go: 'go',
  rust: 'clike'
};

export async function openArenaProblem(problemId = 'python-01') {
  const root = document.getElementById('view-arena');
  root.innerHTML = `<div class="wrap"><div class="card">Loading problem ${esc(problemId)}...</div></div>`;

  try {
    currentProblem = await apiGet(`/api/problems/${encodeURIComponent(problemId)}`);
    renderArenaShell(root);
    loadDiscussions();
  } catch (err) {
    root.innerHTML = `<div class="wrap"><div class="err-item">Could not load problem: ${esc(err.message)}</div></div>`;
  }
}

function renderArenaShell(root) {
  const p = currentProblem;
  const savedDraft = localStorage.getItem(`ca_draft_${p.id}`);

  root.innerHTML = `
    <div class="wrap">
      <div class="view-head">
        <div>
          <h2>${esc(p.title)}</h2>
          <p class="vh-sub">Use <b>Explain Code</b> anytime for line-by-line English explanations, error checks, hints, and study notes.</p>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
          <span class="diff ${esc(p.difficulty)}">${esc(p.difficulty)}</span>
          <span class="vh-pill">${esc(p.lang.toUpperCase())} #${p.idx}</span>
        </div>
      </div>

      <div class="mobile-arena-tabs">
        <button class="btn btn-sm ${mobileActiveCol === 'question' ? 'btn-primary' : 'btn-ghost'}" data-mcol="question" type="button">Problem</button>
        <button class="btn btn-sm ${mobileActiveCol === 'code' ? 'btn-primary' : 'btn-ghost'}" data-mcol="code" type="button">Code</button>
        <button class="btn btn-sm ${mobileActiveCol === 'results' ? 'btn-primary' : 'btn-ghost'}" data-mcol="results" type="button">Explain &amp; Tests</button>
      </div>

      <div class="arena-grid">
        <!-- Left: Problem Statement + Hints + Study Material -->
        <div class="card arena-col ${mobileActiveCol === 'question' ? 'mobile-show' : ''}" data-col="question">
          <div class="card-head">
            <span>Problem Statement</span>
            <span class="tag-pill">${esc(p.pattern)}</span>
          </div>
          <p style="font-size:13px;margin-bottom:10px;line-height:1.6;">${esc(p.statement)}</p>
          <div style="font-size:12px;color:var(--muted);margin-bottom:8px;"><b>Input format:</b> ${esc(p.inputFormat)}</div>

          ${(p.examples || []).map((ex, i) => `
            <div class="sample-box"><b>Example ${i + 1} Input:</b>\n${esc(ex.input)}\n<b>Expected Output:</b>\n${esc(ex.output)}</div>
          `).join('')}

          <div style="font-size:11.5px;color:var(--muted);margin-bottom:10px;"><b>Constraints:</b> ${esc(p.constraints)}</div>

          <div style="display:flex;gap:7px;flex-wrap:wrap;border-top:1px solid var(--border);padding-top:10px;">
            <button class="btn btn-warn btn-sm" id="arenaHintsBtn" type="button">Hints</button>
            <button class="btn btn-ghost btn-sm" id="arenaStudyBtn" type="button">Show Study Material</button>
            <button class="btn btn-ghost btn-sm" id="arenaExplainSolBtn" type="button">Explain Solution Line-by-Line</button>
          </div>
        </div>

        <!-- Center: Editor + Explain Code + Run / Submit -->
        <div class="card arena-col ${mobileActiveCol === 'code' ? 'mobile-show' : ''}" data-col="code">
          <div class="card-head">
            <span>Code Editor (${esc(p.lang.toUpperCase())})</span>
            <button class="btn btn-ghost btn-sm" id="loadSolutionBtn" type="button">Load Reference Code</button>
          </div>
          <textarea id="arenaCodeArea"></textarea>

          <div class="action-bar">
            <button class="btn btn-primary btn-sm" id="arenaExplainBtn" type="button">Explain Code</button>
            <button class="btn btn-ghost btn-sm" id="arenaRunBtn" type="button">Run Code ▶</button>
            <button class="btn btn-ok btn-sm" id="arenaSubmitBtn" type="button" style="margin-left:auto;">Submit Solution</button>
          </div>

          <div style="margin-top:10px;">
            <label style="font-size:11.5px;color:var(--muted);display:flex;align-items:center;gap:6px;">
              <input type="checkbox" id="customStdinToggle" /> Use custom input (Run Code)
            </label>
            <textarea id="customStdinBox" style="display:none;width:100%;min-height:66px;margin-top:6px;font-family:var(--font-mono);font-size:12px;" placeholder="Enter custom stdin..."></textarea>
          </div>
        </div>

        <!-- Right: Results + Line-by-Line Explanation + Discussion -->
        <div class="card arena-col ${mobileActiveCol === 'results' ? 'mobile-show' : ''}" data-col="results">
          <div class="card-head">
            <span>Results, Explanation &amp; Discussion</span>
            <span class="tag-pill">${p.visibleTests.length} sample + ${p.hiddenCount} hidden</span>
          </div>

          <div id="arenaOutputPane" style="margin-bottom:12px;">
            <div style="font-size:12.5px;color:var(--muted);">Click <b>Explain Code</b> to inspect every line in simple English, or <b>Run Code</b> / <b>Submit Solution</b> to grade your solution.</div>
          </div>

          <div style="border-top:1px solid var(--border);padding-top:10px;">
            <div style="font-family:var(--font-mono);font-size:11px;font-weight:700;color:var(--muted);text-transform:uppercase;margin-bottom:6px;">Discussion</div>
            <div id="arenaDiscussList" style="margin-bottom:8px;"></div>
            <div style="display:flex;gap:6px;">
              <input id="arenaDiscussInput" type="text" style="flex:1;" placeholder="Ask a question or share a tip..." />
              <button class="btn btn-ghost btn-sm" id="arenaDiscussPostBtn" type="button">Post</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  // Initialize CodeMirror
  const ta = root.querySelector('#arenaCodeArea');
  if (window.CodeMirror) {
    cmEditor = window.CodeMirror.fromTextArea(ta, {
      lineNumbers: true,
      mode: CM_MODE[p.lang] || 'javascript',
      indentUnit: 4,
      tabSize: 4,
      lineWrapping: true
    });
    cmEditor.setValue(savedDraft !== null ? savedDraft : p.starterCode);
    cmEditor.on('change', () => {
      localStorage.setItem(`ca_draft_${p.id}`, cmEditor.getValue());
    });
  } else {
    ta.value = savedDraft !== null ? savedDraft : p.starterCode;
    cmEditor = {
      getValue: () => ta.value,
      setValue: v => { ta.value = v; }
    };
  }

  // Mobile column switcher
  root.querySelectorAll('[data-mcol]').forEach(btn => {
    btn.onclick = () => {
      mobileActiveCol = btn.dataset.mcol;
      root.querySelectorAll('[data-mcol]').forEach(b => {
        b.className = `btn btn-sm ${b.dataset.mcol === mobileActiveCol ? 'btn-primary' : 'btn-ghost'}`;
      });
      root.querySelectorAll('.arena-col').forEach(col => {
        col.classList.toggle('mobile-show', col.dataset.col === mobileActiveCol);
      });
      if (mobileActiveCol === 'code' && cmEditor.refresh) cmEditor.refresh();
    };
  });

  // Custom stdin toggle
  const toggle = root.querySelector('#customStdinToggle');
  const box = root.querySelector('#customStdinBox');
  toggle.onchange = () => {
    box.style.display = toggle.checked ? 'block' : 'none';
    if (toggle.checked && !box.value && p.visibleTests[0]) box.value = p.visibleTests[0].stdin;
  };

  root.querySelector('#loadSolutionBtn').onclick = () => {
    cmEditor.setValue(p.solutionCode || p.starterCode);
  };

  root.querySelector('#arenaStudyBtn').onclick = () => showStudyMaterialModal(p.lang);

  root.querySelector('#arenaHintsBtn').onclick = async () => {
    const res = await apiPost('/api/explain', {
      code: cmEditor.getValue(),
      language: p.lang,
      problemId: p.id
    });
    const html = (res.hints || []).map((h, i) => `<div class="sug-item"><b>Hint ${i + 1}</b><div>${esc(h)}</div></div>`).join('');
    openHelperModal(`Hints — ${p.title}`, html);
  };

  async function explainTargetCode(codeToExplain) {
    const outPane = root.querySelector('#arenaOutputPane');
    outPane.innerHTML = `<div class="card">Analyzing code line by line...</div>`;
    mobileActiveCol = 'results';
    root.querySelectorAll('.arena-col').forEach(col => col.classList.toggle('mobile-show', col.dataset.col === 'results'));
    try {
      const res = await apiPost('/api/explain', {
        code: codeToExplain,
        language: p.lang,
        problemId: p.id
      });
      renderExplanationBlocks(res, outPane);
    } catch (err) {
      outPane.innerHTML = `<div class="err-item">Explain error: ${esc(err.message)}</div>`;
    }
  }

  root.querySelector('#arenaExplainBtn').onclick = () => explainTargetCode(cmEditor.getValue());
  root.querySelector('#arenaExplainSolBtn').onclick = () => explainTargetCode(p.solutionCode || cmEditor.getValue());

  async function runJudge(isSubmit) {
    const outPane = root.querySelector('#arenaOutputPane');
    outPane.innerHTML = `<div class="card">${isSubmit ? 'Submitting against visible + hidden tests...' : 'Running sample tests...'}</div>`;
    mobileActiveCol = 'results';
    root.querySelectorAll('.arena-col').forEach(col => col.classList.toggle('mobile-show', col.dataset.col === 'results'));

    try {
      const endpoint = isSubmit ? '/api/judge/submit' : '/api/judge/run';
      const payload = {
        problemId: p.id,
        lang: p.lang,
        code: cmEditor.getValue(),
        handle: getHandle(),
        customStdin: (!isSubmit && toggle.checked) ? box.value : undefined
      };
      const res = await apiPost(endpoint, payload);
      const ok = res.verdict === 'Accepted';
      const rows = (res.results || []).map(r => `
        <div class="test-row ${r.pass ? 'pass' : 'fail'}">
          <span>Test #${r.index}</span>
          <span>${r.pass ? 'PASS' : 'FAIL'}</span>
        </div>
        ${!r.pass ? `<div class="sample-box">Input: ${esc(r.stdin)}\nExpected: ${esc(r.expected)}\nGot: ${esc(r.got)}${r.err ? `\nErr: ${esc(r.err)}` : ''}</div>` : ''}
      `).join('');

      outPane.innerHTML = `
        <div class="verdict-banner ${ok ? 'ok' : 'bad'}">
          ${esc(res.verdict)} · ${res.passed}/${res.total} passed · ${res.totalMs} ms
          ${res.elo ? `\nElo: ${res.elo} (${res.eloDelta >= 0 ? '+' : ''}${res.eloDelta})` : ''}
          ${res.errorDetail ? `\n${esc(res.errorDetail)}` : ''}
        </div>
        ${rows}
      `;
    } catch (err) {
      outPane.innerHTML = `<div class="verdict-banner bad">${esc(err.message)}</div>`;
    }
  }

  root.querySelector('#arenaRunBtn').onclick = () => runJudge(false);
  root.querySelector('#arenaSubmitBtn').onclick = () => runJudge(true);

  root.querySelector('#arenaDiscussPostBtn').onclick = async () => {
    const inp = root.querySelector('#arenaDiscussInput');
    const txt = inp.value.trim();
    if (!txt) return;
    await apiPost('/api/discuss', { problemId: p.id, handle: getHandle(), text: txt });
    inp.value = '';
    loadDiscussions();
  };
}

async function loadDiscussions() {
  const listEl = document.getElementById('arenaDiscussList');
  if (!listEl || !currentProblem) return;
  try {
    const { comments } = await apiGet(`/api/discuss?problemId=${encodeURIComponent(currentProblem.id)}`);
    if (!comments.length) {
      listEl.innerHTML = `<div style="font-size:12px;color:var(--muted);">No comments yet. Be the first to share a tip.</div>`;
      return;
    }
    listEl.innerHTML = comments.map(c => `
      <div style="background:var(--surface2);border:1px solid var(--border);border-radius:6px;padding:7px 9px;margin-bottom:6px;font-size:12px;">
        <div style="display:flex;justify-content:space-between;font-weight:700;margin-bottom:2px;">
          <span>${esc(c.u)}</span>
          <span class="mono" style="font-size:10px;color:var(--muted);">${esc(c.time)}</span>
        </div>
        <div>${esc(c.t)}</div>
      </div>
    `).join('');
  } catch {
    listEl.innerHTML = '';
  }
}

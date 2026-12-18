export const esc = s => String(s ?? '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;');

export async function apiGet(path) {
  const res = await fetch(path);
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
  return data;
}

export async function apiPost(path, body) {
  const res = await fetch(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
  return data;
}

export function getHandle() {
  return localStorage.getItem('ca_handle') || 'guest';
}

export function setHandle(h) {
  localStorage.setItem('ca_handle', h || 'guest');
}

export function openHelperModal(title, htmlBody) {
  const modal = document.getElementById('helperModal');
  const box = document.getElementById('helperModalBox');
  box.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;border-bottom:1px solid var(--border);padding-bottom:8px;margin-bottom:12px;">
      <h3 style="font-size:16px;">${esc(title)}</h3>
      <button class="btn btn-ghost btn-sm" id="closeHelperModalBtn" type="button">Close</button>
    </div>
    ${htmlBody}
  `;
  modal.classList.add('show');
  document.getElementById('closeHelperModalBtn').onclick = () => modal.classList.remove('show');
}

export async function showStudyMaterialModal(lang = 'all') {
  try {
    const data = await apiGet(`/api/study?lang=${encodeURIComponent(lang)}`);
    const hw = (data.handwritten || []).map(item => `
      <a class="study-link" href="${esc(item.url)}" target="_blank" rel="noopener">
        <div><strong>${esc(item.title)}</strong><small>${esc(item.provider)} · ${esc(item.desc)}</small></div>
        <span class="tag-pill">Notes ↗</span>
      </a>
    `).join('');
    const iv = (data.interactive || []).map(item => `
      <a class="study-link" href="${esc(item.url)}" target="_blank" rel="noopener">
        <div><strong>${esc(item.title)}</strong><small>${esc(item.desc)}</small></div>
        <span class="tag-pill">Free ↗</span>
      </a>
    `).join('');
    const langList = Object.values(data.byLanguage || {}).flatMap(l =>
      (l.resources || []).map(r => `
        <a class="study-link" href="${esc(r.url)}" target="_blank" rel="noopener">
          <div><strong>[${esc(l.name)}] ${esc(r.title)}</strong><small>${esc(r.desc)}</small></div>
          <span class="tag-pill">Docs ↗</span>
        </a>
      `)
    ).join('');

    openHelperModal(`Study Material & Handwritten Notes (${lang === 'all' ? 'All Languages' : lang.toUpperCase()})`, `
      <h4 style="font-size:12px;text-transform:uppercase;color:var(--muted);margin-bottom:6px;">Handwritten Notes &amp; PDFs (Free)</h4>
      ${hw}
      <h4 style="font-size:12px;text-transform:uppercase;color:var(--muted);margin:12px 0 6px;">Interactive Visualizers &amp; Courses</h4>
      ${iv}
      <h4 style="font-size:12px;text-transform:uppercase;color:var(--muted);margin:12px 0 6px;">Language Guides &amp; References</h4>
      ${langList}
    `);
  } catch (err) {
    openHelperModal('Study Material', `<p style="color:var(--bad)">Failed to load study materials: ${esc(err.message)}</p>`);
  }
}

export function renderExplanationBlocks(res, targetEl) {
  const linesHtml = (res.lineByLine || []).map(item => `
    <div class="line-card">
      <div class="line-num">
        <span>Line ${item.line}</span>
        <span class="line-concept">${esc(item.concept)}</span>
      </div>
      <div>
        <div class="line-code">${esc(item.code)}</div>
        <div class="line-english">${esc(item.explanation)}</div>
      </div>
    </div>
  `).join('');

  const errorsHtml = (res.errors && res.errors.length)
    ? res.errors.map(e => `<div class="err-item ${esc(e.severity)}"><b>Line ${e.line} (${esc(e.severity)}):</b> ${esc(e.message)}</div>`).join('')
    : '<div style="font-size:12.5px;color:var(--ok);font-weight:600;">No obvious syntax or beginner logic errors detected.</div>';

  const sugHtml = (res.suggestions || []).map(s => `
    <div class="sug-item">
      <b>${esc(s.title)}</b>
      <div class="sug-diff">- ${esc(s.before)}\n+ ${esc(s.after)}</div>
      <div style="color:var(--muted)">${esc(s.reason)}</div>
    </div>
  `).join('');

  const conceptsHtml = (res.concepts || []).map(c => `
    <div class="concept-card">
      <b>${esc(c.title)}</b>
      <span>${esc(c.summary)}</span>
    </div>
  `).join('');

  targetEl.innerHTML = `
    <div class="summary-banner">
      <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:4px;">
        <strong>Code Summary</strong>
        <span class="tag-pill">${esc(res.source)}</span>
      </div>
      <div>${esc(res.summary)}</div>
    </div>

    <div class="card" style="margin-bottom:10px;">
      <div class="card-head"><span>1. Line-by-Line Simple English Explanation</span><span class="tag-pill">${(res.lineByLine || []).length} lines</span></div>
      <div class="line-list">${linesHtml || '<div style="color:var(--muted);font-size:12px;">No active lines to explain.</div>'}</div>
    </div>

    <div class="card" style="margin-bottom:10px;">
      <div class="card-head"><span>2. Possible Errors Detected</span><span class="tag-pill">${(res.errors || []).length} found</span></div>
      ${errorsHtml}
    </div>

    <div class="card" style="margin-bottom:10px;">
      <div class="card-head"><span>3. Suggested Corrections &amp; Improvements</span></div>
      ${sugHtml}
    </div>

    <div class="card" style="margin-bottom:10px;">
      <div class="card-head"><span>4. Programming Concepts Explained (Beginner Guide)</span></div>
      <div class="concept-grid">${conceptsHtml}</div>
    </div>

    <div style="display:flex;gap:8px;flex-wrap:wrap;">
      <button class="btn btn-warn btn-sm" id="expHintsBtn" type="button">Hints (Can't understand?)</button>
      <button class="btn btn-ghost btn-sm" id="expStudyBtn" type="button">Show Study Material</button>
    </div>
  `;

  const hb = targetEl.querySelector('#expHintsBtn');
  if (hb) {
    hb.onclick = () => {
      const list = (res.hints || []).map((h, i) => `<div class="sug-item"><b>Hint ${i + 1}</b><div>${esc(h)}</div></div>`).join('');
      openHelperModal('Step-by-Step Hints', list || '<p>Try tracing line 1 with a small input.</p>');
    };
  }
  const sb = targetEl.querySelector('#expStudyBtn');
  if (sb) {
    sb.onclick = () => showStudyMaterialModal(res.language || 'all');
  }
}

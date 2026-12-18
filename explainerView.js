import { apiPost, esc, openHelperModal, showStudyMaterialModal, renderExplanationBlocks } from './api.js';

const SAMPLES = {
  python_bug: {
    lang: 'python',
    stdin: '4\n2 7 11 15\n9\n',
    code: `def find_pair(nums, target)
    seen = {}
    for i in range(len(nums) + 1):
        need = target - nums[i]
        if need in seen:
            return [seen[need], i]
        seen[nums[i]] = i`
  },
  python_clean: {
    lang: 'python',
    stdin: '5\n1 2 3 4 5\n',
    code: `import sys
nums = list(map(int, sys.stdin.read().split()))[1:]
total = 0
for x in nums:
    if x % 2 == 0:
        total += x
print("Sum of even numbers:", total)`
  },
  c_bug: {
    lang: 'c',
    stdin: '5\n',
    code: `#include <stdio.h>
int main() {
    int n, sum = 0;
    scanf("%d", n);
    for (int i = 1; i <= n; i++) {
        sum += i;
    }
    if (sum = 15) {
        printf("%d\\n", sum);
    }
    return 0;
}`
  },
  javascript_clean: {
    lang: 'javascript',
    stdin: 'abcabcbb\n',
    code: `const fs = require('fs');
const s = fs.readFileSync(0, 'utf8').trim();
const last = new Map();
let left = 0, best = 0;
for (let r = 0; r < s.length; r++) {
    if (last.has(s[r]) && last.get(s[r]) >= left) {
        left = last.get(s[r]) + 1;
    }
    last.set(s[r], r);
    best = Math.max(best, r - left + 1);
}
console.log(best);`
  }
};

export function initExplainerView() {
  const root = document.getElementById('view-explain');
  root.innerHTML = `
    <div class="wrap">
      <div class="view-head">
        <div>
          <h2>Explain Code — Beginner Code Analyzer</h2>
          <p class="vh-sub">Paste or enter any programming code below to get a line-by-line simple English explanation, error detection, corrections, beginner concepts, hints, and free study notes.</p>
        </div>
        <span class="vh-pill">8 Languages · Line-by-Line</span>
      </div>

      <div class="explain-grid">
        <div class="card">
          <div class="card-head">
            <span>Paste Your Code</span>
            <span class="tag-pill">Beginner Workbench</span>
          </div>

          <div class="toolbar-row">
            <label for="expLang" style="font-size:12px;font-weight:700;">Language:</label>
            <select id="expLang">
              <option value="python">Python 3</option>
              <option value="c">C</option>
              <option value="cpp">C++</option>
              <option value="java">Java</option>
              <option value="javascript">JavaScript</option>
              <option value="typescript">TypeScript</option>
              <option value="go">Go</option>
              <option value="rust">Rust</option>
            </select>
            <button class="btn btn-ghost btn-sm" id="loadBugSampleBtn" type="button">Load Buggy Example</button>
            <button class="btn btn-ghost btn-sm" id="loadCleanSampleBtn" type="button">Load Clean Example</button>
          </div>

          <textarea id="expCodeInput" class="code-input" spellcheck="false" placeholder="Enter or paste your code here..."></textarea>

          <div style="margin-top:8px;">
            <label for="expStdin" style="display:block;font-size:11.5px;color:var(--muted);margin-bottom:4px;">Optional sample input (stdin) for Run Code:</label>
            <input id="expStdin" type="text" style="width:100%;" placeholder="e.g. 5 1 2 3 4 5" />
          </div>

          <div class="action-bar">
            <button class="btn btn-primary" id="explainCodeBtn" type="button">Explain Code</button>
            <button class="btn btn-ok" id="runExplainCodeBtn" type="button">Run Code ▶</button>
            <button class="btn btn-warn btn-sm" id="quickHintBtn" type="button">Hints</button>
            <button class="btn btn-ghost btn-sm" id="quickStudyModalBtn" type="button">Show Study Material</button>
          </div>

          <div id="expRunOutput" style="margin-top:10px;"></div>
        </div>

        <div id="explainResultsPane">
          <div class="card">
            <div class="card-head"><span>Structured Explanation</span><span class="tag-pill">Ready</span></div>
            <p style="font-size:13px;color:var(--muted);margin-bottom:10px;">
              Click <b>Explain Code</b> to break your code down into:
            </p>
            <ul style="margin:0;padding-left:18px;font-size:12.5px;color:var(--muted);line-height:1.8;">
              <li><b>Line-by-line simple English</b> translation of every line</li>
              <li><b>Possible errors</b> (missing colons/brackets, <code>=</code> vs <code>==</code>, off-by-one loops, C <code>scanf</code> mistakes)</li>
              <li><b>Suggested corrections &amp; improvements</b></li>
              <li><b>Beginner-friendly programming concepts</b></li>
              <li><b>Hints</b> &amp; <b>Study Material / Handwritten Notes</b> when you are stuck</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  `;

  const langSel = root.querySelector('#expLang');
  const codeEl = root.querySelector('#expCodeInput');
  const stdinEl = root.querySelector('#expStdin');
  const resPane = root.querySelector('#explainResultsPane');
  const runOut = root.querySelector('#expRunOutput');

  let lastExplanation = null;

  function loadSample(key) {
    const s = SAMPLES[key];
    langSel.value = s.lang;
    codeEl.value = s.code;
    stdinEl.value = s.stdin.replace(/\n/g, ' ');
    runExplain();
  }

  async function runExplain() {
    const btn = root.querySelector('#explainCodeBtn');
    btn.disabled = true;
    btn.textContent = 'Explaining...';
    try {
      const data = await apiPost('/api/explain', {
        code: codeEl.value,
        language: langSel.value
      });
      lastExplanation = data;
      renderExplanationBlocks(data, resPane);
    } catch (err) {
      resPane.innerHTML = `<div class="err-item">Failed to explain code: ${esc(err.message)}</div>`;
    } finally {
      btn.disabled = false;
      btn.textContent = 'Explain Code';
    }
  }

  root.querySelector('#loadBugSampleBtn').onclick = () => loadSample(langSel.value === 'c' ? 'c_bug' : 'python_bug');
  root.querySelector('#loadCleanSampleBtn').onclick = () => loadSample(langSel.value === 'javascript' ? 'javascript_clean' : 'python_clean');
  root.querySelector('#explainCodeBtn').onclick = runExplain;

  root.querySelector('#runExplainCodeBtn').onclick = async () => {
    const btn = root.querySelector('#runExplainCodeBtn');
    btn.disabled = true;
    btn.textContent = 'Running...';
    try {
      const data = await apiPost('/api/judge/run', {
        lang: langSel.value,
        code: codeEl.value,
        customStdin: stdinEl.value + '\n'
      });
      const r = (data.results && data.results[0]) || {};
      const ok = data.verdict === 'Accepted' || data.verdict === 'OK';
      runOut.innerHTML = `
        <div class="verdict-banner ${ok ? 'ok' : 'bad'}">
          Verdict: ${esc(data.verdict)} (${data.totalMs || 0} ms)
          ${r.got !== undefined ? `\nOutput:\n${esc(r.got || '(empty)')}` : ''}
          ${data.errorDetail ? `\nError:\n${esc(data.errorDetail)}` : ''}
        </div>
      `;
    } catch (err) {
      runOut.innerHTML = `<div class="verdict-banner bad">${esc(err.message)}</div>`;
    } finally {
      btn.disabled = false;
      btn.textContent = 'Run Code ▶';
    }
  };

  root.querySelector('#quickHintBtn').onclick = () => {
    if (lastExplanation && lastExplanation.hints) {
      const html = lastExplanation.hints.map((h, i) => `<div class="sug-item"><b>Hint ${i + 1}</b><div>${esc(h)}</div></div>`).join('');
      openHelperModal('Beginner Hints', html);
    } else {
      runExplain().then(() => {
        if (lastExplanation && lastExplanation.hints) {
          const html = lastExplanation.hints.map((h, i) => `<div class="sug-item"><b>Hint ${i + 1}</b><div>${esc(h)}</div></div>`).join('');
          openHelperModal('Beginner Hints', html);
        }
      });
    }
  };

  root.querySelector('#quickStudyModalBtn').onclick = () => showStudyMaterialModal(langSel.value);

  // Initialize with a helpful example so beginners immediately see it in action
  loadSample('python_bug');
}

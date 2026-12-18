const { GEMINI_API_KEY, GEMINI_MODEL } = require('../config/env');

const CONCEPT_LIBRARY = {
  'Input / Output': {
    title: 'Input & Output (I/O)',
    summary: 'Programs read data from standard input (stdin) and write answers to standard output (stdout). Think of stdin as the keyboard/test-case pipe and stdout as the screen.'
  },
  'Variables & Types': {
    title: 'Variables & Data Types',
    summary: 'Variables are labeled boxes in memory holding numbers, text strings, or true/false booleans. Choosing the right size (like 64-bit integers for large sums) prevents overflow.'
  },
  'Conditionals': {
    title: 'Conditional Logic (if / else)',
    summary: 'Conditionals let your program make decisions. Always use == (comparison) to test equality rather than = (assignment).'
  },
  'Loops': {
    title: 'Loops (for / while)',
    summary: 'Loops repeat a block of steps automatically. A for-loop usually runs a known number of times; a while-loop runs as long as a condition stays true.'
  },
  'Arrays & Indexing': {
    title: 'Arrays / Lists & 0-Based Indexing',
    summary: 'Arrays store items side by side. The first item is at index 0 and the last item in a list of length n is at index n - 1.'
  },
  'Hash Map / Set': {
    title: 'Hash Maps & Sets (O(1) Lookup)',
    summary: 'A Hash Map (dict/Map/unordered_map) links keys to values for instant lookup. A Set stores unique items so checking "have I seen this before?" takes O(1) time.'
  },
  'Stack / Queue': {
    title: 'Stacks (LIFO) & Queues (FIFO)',
    summary: 'A Stack is like a stack of plates (Last-In, First-Out — great for matching brackets). A Queue is like a ticket line (First-In, First-Out — great for BFS).'
  },
  'Functions & Recursion': {
    title: 'Functions & Recursion',
    summary: 'Functions bundle reusable steps under a name. When a function calls itself on a smaller subproblem with a stopping base case, that is recursion.'
  },
  'Sorting & Binary Search': {
    title: 'Sorting & Binary Search',
    summary: 'Sorting puts data in order (O(n log n)). Once sorted, Binary Search cuts the search range in half at every step (O(log n)).'
  },
  'Dynamic Programming': {
    title: 'Dynamic Programming (DP)',
    summary: 'DP solves big problems by saving answers to smaller overlapping subproblems in a table (dp[]) so you never compute the same subproblem twice.'
  },
  'Bitwise Operators': {
    title: 'Bitwise Operations (&, |, ^, <<, >>)',
    summary: 'Bitwise operators work directly on binary 0s and 1s. XOR (^) cancels out matching pairs (x ^ x = 0), and << 1 multiplies by 2.'
  }
};

function detectConcepts(code) {
  const found = new Set();
  if (/scanf|cin\b|Scanner|readFileSync|stdin|fmt\.Scan|read_to_string|input\s*\(/.test(code)) found.add('Input / Output');
  if (/printf|cout|System\.out|console\.log|print\s*\(|fmt\.Print|println!/.test(code)) found.add('Input / Output');
  if (/\b(int|long|float|double|char|bool|let|const|var|mut|String)\b|=/.test(code)) found.add('Variables & Types');
  if (/\b(if|else|elif|switch|match)\b/.test(code)) found.add('Conditionals');
  if (/\b(for|while|loop)\b/.test(code)) found.add('Loops');
  if (/\[[^\]]*\]|vector|Array|List|Vec|slice|len\(|\.length|\.size\(\)/.test(code)) found.add('Arrays & Indexing');
  if (/HashMap|HashSet|unordered_map|unordered_set|new Map|new Set|dict\(|Counter|defaultdict|\bmap\[/.test(code)) found.add('Hash Map / Set');
  if (/stack|queue|deque|ArrayDeque|push_back|pop_back|\.push\(|\.pop\(|\.shift\(/i.test(code)) found.add('Stack / Queue');
  if (/\b(def |function |func |fn |void |public static )/.test(code)) found.add('Functions & Recursion');
  if (/\.sort|Arrays\.sort|std::sort|sorted\(|binary_search|bisect|lower_bound/.test(code)) found.add('Sorting & Binary Search');
  if (/\bdp\b|memo|lru_cache/.test(code)) found.add('Dynamic Programming');
  if (/(\^|<<|>>|&\s*1|bit_count)/.test(code)) found.add('Bitwise Operators');
  if (found.size === 0) found.add('Variables & Types');
  return [...found].map(k => CONCEPT_LIBRARY[k]).filter(Boolean);
}

function explainSingleLine(rawLine, lineNum, lang) {
  const t = rawLine.trim();
  if (!t) return null;

  // Comments
  if (t.startsWith('//') || t.startsWith('#!') || (lang === 'python' && t.startsWith('#')) || t.startsWith('/*') || t.startsWith('*')) {
    const clean = t.replace(/^(\/\/|#|\/\*+|\*+)\s*/, '').replace(/\*\/$/, '');
    if (t.startsWith('#include')) {
      const hdr = t.replace('#include', '').trim();
      return { line: lineNum, code: rawLine, concept: 'Setup', explanation: `Includes the standard library header ${hdr} so you can use built-in I/O and utility functions.` };
    }
    return { line: lineNum, code: rawLine, concept: 'Comment', explanation: `Note for humans (ignored by computer): ${clean || 'comment line'}.` };
  }

  // Imports / Package / Using
  if (/^#include\b/.test(t)) {
    return { line: lineNum, code: rawLine, concept: 'Setup', explanation: `Loads the ${t.replace('#include', '').trim()} library before running the code.` };
  }
  if (/^(import |from .+ import |using namespace |package |use )/.test(t)) {
    return { line: lineNum, code: rawLine, concept: 'Setup', explanation: `Imports external modules or namespaces (${t}) needed by the program.` };
  }

  // Closing braces
  if (/^[}\]);]+$/.test(t)) {
    return { line: lineNum, code: rawLine, concept: 'Block End', explanation: 'Closes the current code block (function, loop, or conditional).' };
  }

  // Function / class / main entry
  if (/^(public class |class |struct |type .+ struct)/.test(t)) {
    return { line: lineNum, code: rawLine, concept: 'Structure', explanation: `Defines a container/structure (${t.replace('{', '').trim()}) to organize code or data.` };
  }
  if (/\bmain\s*\(/.test(t)) {
    return { line: lineNum, code: rawLine, concept: 'Entry Point', explanation: 'Starts the main() function — the entry point where program execution begins.' };
  }
  if (/^(def |function |func |fn |const \w+\s*=\s*\(|let \w+\s*=\s*\()/.test(t)) {
    const nameMatch = t.match(/(?:def|function|func|fn|const|let)\s+([a-zA-Z0-9_]+)/);
    const fnName = nameMatch ? nameMatch[1] : 'helper';
    return { line: lineNum, code: rawLine, concept: 'Function', explanation: `Defines a reusable function named "${fnName}" with its input parameters.` };
  }

  // Return
  if (/^return\b/.test(t)) {
    const val = t.replace(/^return\s*/, '').replace(/;$/, '');
    return { line: lineNum, code: rawLine, concept: 'Return', explanation: val ? `Stops the current function and sends back the value: ${val}.` : 'Exits the current function.' };
  }

  // Input reading
  if (/scanf\(|cin\s*>>|Scanner|nextInt|next\(|readFileSync|sys\.stdin|fmt\.Scan|read_to_string|input\(/.test(t)) {
    return { line: lineNum, code: rawLine, concept: 'Input', explanation: 'Reads input data from standard input (stdin) and stores it in variables for processing.' };
  }

  // Output printing
  if (/printf\(|cout\s*<<|System\.out\.print|console\.log\(|print\(|fmt\.Print|println!\(/.test(t)) {
    return { line: lineNum, code: rawLine, concept: 'Output', explanation: 'Prints the computed result to standard output so the user or judge can see it.' };
  }

  // Loops
  if (/^for\b/.test(t)) {
    if (/range\(/.test(t)) {
      const m = t.match(/for\s+(.+?)\s+in\s+range\((.+)\):/);
      if (m) return { line: lineNum, code: rawLine, concept: 'Loop', explanation: `Loops variable "${m[1]}" across the sequence range(${m[2]}).` };
    }
    if (/\bin\b/.test(t) && (lang === 'python' || lang === 'rust' || lang === 'javascript' || lang === 'typescript')) {
      return { line: lineNum, code: rawLine, concept: 'Loop', explanation: 'Iterates over each element in the collection one by one.' };
    }
    return { line: lineNum, code: rawLine, concept: 'Loop', explanation: 'Starts a for-loop: initializes a counter, checks the stopping condition, and updates on each round.' };
  }
  if (/^while\b/.test(t)) {
    const cond = t.replace(/^while\s*\(?/, '').replace(/[\){:]+\s*$/, '');
    return { line: lineNum, code: rawLine, concept: 'Loop', explanation: `Repeats the loop body as long as "${cond}" stays true.` };
  }

  // Conditionals
  if (/^else\s*if\b|^elif\b/.test(t)) {
    return { line: lineNum, code: rawLine, concept: 'Condition', explanation: 'Checks an alternative condition only when previous if/else-if conditions were false.' };
  }
  if (/^else\b/.test(t)) {
    return { line: lineNum, code: rawLine, concept: 'Condition', explanation: 'Fallback branch that runs when the preceding if-condition is false.' };
  }
  if (/^if\b/.test(t)) {
    const cond = t.replace(/^if\s*\(?/, '').replace(/[\){:]+\s*$/, '').slice(0, 90);
    return { line: lineNum, code: rawLine, concept: 'Condition', explanation: `Checks whether "${cond}" is true before running the block inside.` };
  }

  // Break / continue
  if (/^break\b/.test(t)) return { line: lineNum, code: rawLine, concept: 'Control Flow', explanation: 'Immediately exits the nearest enclosing loop.' };
  if (/^continue\b/.test(t)) return { line: lineNum, code: rawLine, concept: 'Control Flow', explanation: 'Skips the rest of the current loop iteration and jumps to the next step.' };

  // Sorting / Data structure mutations
  if (/\.sort\(|Arrays\.sort|sort\(|sorted\(/.test(t)) {
    return { line: lineNum, code: rawLine, concept: 'Sorting', explanation: 'Arranges elements into sorted order so duplicates, neighbors, or binary search become easy.' };
  }
  if (/\.(push|push_back|append|add|insert|put|set)\(/.test(t)) {
    return { line: lineNum, code: rawLine, concept: 'Data Structure', explanation: 'Adds or updates an item inside a list, stack, set, or map.' };
  }
  if (/\.(pop|pop_back|popleft|shift|poll|remove)\(/.test(t)) {
    return { line: lineNum, code: rawLine, concept: 'Data Structure', explanation: 'Removes and retrieves an element from the container (stack, queue, or heap).' };
  }

  // Assignment / declaration
  if (/=/.test(t) && !/==|!=|<=|>=|=>/.test(t)) {
    const lhs = t.split('=')[0].trim();
    const rhs = t.split('=').slice(1).join('=').replace(/;$/, '').trim();
    return { line: lineNum, code: rawLine, concept: 'Variable', explanation: `Stores the result of "${rhs}" into "${lhs}".` };
  }
  if (/(\+=|-=|\*=|\/=|\+\+|--)/.test(t)) {
    return { line: lineNum, code: rawLine, concept: 'Update', explanation: `Updates an existing variable in place (${t.replace(/;$/, '')}).` };
  }

  return { line: lineNum, code: rawLine, concept: 'Statement', explanation: `Executes step: ${t.replace(/;$/, '')}.` };
}

function analyzeErrorsAndImprovements(code, lang) {
  const lines = code.split(/\r?\n/);
  const errors = [];
  const suggestions = [];

  // 1. Balanced delimiters check (ignoring naive quotes)
  const stack = [];
  const pairs = { '(': ')', '[': ']', '{': '}' };
  const closeToOpen = { ')': '(', ']': '[', '}': '{' };
  for (let i = 0; i < lines.length; i++) {
    let inStr = null;
    const line = lines[i];
    for (let j = 0; j < line.length; j++) {
      const ch = line[j];
      if (!inStr && ch === '/' && line[j + 1] === '/') break;
      if (!inStr && lang === 'python' && ch === '#') break;
      if ((ch === '"' || ch === "'" || ch === '`') && line[j - 1] !== '\\') {
        if (inStr === ch) inStr = null;
        else if (!inStr) inStr = ch;
        continue;
      }
      if (inStr) continue;
      if (pairs[ch]) stack.push({ ch, line: i + 1 });
      else if (closeToOpen[ch]) {
        const top = stack.pop();
        if (!top || top.ch !== closeToOpen[ch]) {
          errors.push({ line: i + 1, severity: 'error', message: `Mismatched closing "${ch}" on line ${i + 1}.` });
        }
      }
    }
  }
  for (const unclosed of stack) {
    errors.push({ line: unclosed.line, severity: 'error', message: `Unclosed "${unclosed.ch}" opened on line ${unclosed.line}.` });
  }

  // 2. Per-line semantic/beginner pitfalls
  lines.forEach((raw, idx) => {
    const ln = idx + 1;
    const t = raw.trim();
    if (!t || t.startsWith('//') || (lang === 'python' && t.startsWith('#'))) return;

    // Assignment inside if/while
    if (/^(if|while|else\s+if)\s*\(([^=]|!=|<=|>=)*[^=!<>]=[^=]([^=]|$)/.test(t)) {
      errors.push({ line: ln, severity: 'warning', message: `Line ${ln} uses "=" inside a condition. Did you mean "==" for comparison?` });
      suggestions.push({ title: `Fix comparison operator on line ${ln}`, before: t, after: t.replace(/([^=!<>])=([^=])/, '$1==$2'), reason: 'A single "=" assigns a value instead of comparing two values.' });
    }

    // Division or modulo by literal zero
    if (/(\/|%)\s*0\b(?!\.)/.test(t) && !/\/\//.test(t)) {
      errors.push({ line: ln, severity: 'error', message: `Line ${ln} may divide or take modulo by 0, causing a runtime crash.` });
    }

    // C scanf missing &
    if (lang === 'c' && /scanf\s*\(\s*"[^"]*%[dfclsu]/.test(t) && !/&/.test(t) && !/%s/.test(t)) {
      errors.push({ line: ln, severity: 'warning', message: `Line ${ln}: scanf() for numbers usually needs "&" before the variable name (e.g. scanf("%d", &n)).` });
    }

    // Python missing colon on block headers
    if (lang === 'python' && /^(def |class |if |elif |else|for |while )/.test(t) && !t.endsWith(':') && !t.includes('#')) {
      errors.push({ line: ln, severity: 'error', message: `Line ${ln}: Python block statements must end with a colon ":".` });
      suggestions.push({ title: `Add missing colon on line ${ln}`, before: t, after: t + ':', reason: 'Python requires ":" before an indented block.' });
    }

    // Off-by-one loop bound warning
    if (/for\s*\([^;]*;\s*\w+\s*<=\s*(n|len|size|arr\.length)/.test(t)) {
      errors.push({ line: ln, severity: 'info', message: `Line ${ln} uses "<=" in a loop bound. Double-check that array indexing doesn't step past index n - 1.` });
    }

    // Infinite loop check
    if (/while\s*\(?\s*(true|1|True)\s*\)?/.test(t) && !/\b(break|return)\b/.test(code)) {
      errors.push({ line: ln, severity: 'warning', message: `Line ${ln} starts an infinite loop without any visible "break" or "return" statement.` });
    }

    // JS loose equality
    if ((lang === 'javascript' || lang === 'typescript') && /[^!=]==[^=]/.test(t)) {
      suggestions.push({ title: `Prefer strict equality (===) on line ${ln}`, before: t, after: t.replace(/([^!=])==([^=])/, '$1===$2'), reason: '"===" avoids unexpected type coercion bugs in JavaScript/TypeScript.' });
    }

    // Python mutable default
    if (lang === 'python' && /def\s+\w+\([^)]*=\s*(\[\]|\{\})/.test(t)) {
      errors.push({ line: ln, severity: 'warning', message: `Line ${ln}: mutable default argument ([] or {}) is shared across function calls in Python.` });
    }
  });

  // 3. Global improvements
  if (!/printf|cout|System\.out|console\.log|print\(|fmt\.Print|println!/.test(code)) {
    suggestions.push({
      title: 'Print your final answer',
      before: '// result computed in variable',
      after: lang === 'python' ? 'print(result)' : lang === 'javascript' ? 'console.log(result);' : 'print/output result',
      reason: 'Beginners often compute the right answer in a variable and forget to print it to stdout.'
    });
  }

  const nestedLoops = (code.match(/\b(for|while)\b/g) || []).length;
  if (nestedLoops >= 2 && !/HashMap|unordered_map|new Map|new Set|dict|\{\}/.test(code)) {
    suggestions.push({
      title: 'Check time complexity if using nested loops',
      before: 'for i ... { for j ... { ... } }  // O(n^2)',
      after: 'Use a Hash Map / Set or Two Pointers for O(n) when possible',
      reason: 'Nested loops run n*n steps; for n = 100,000 that becomes 10^10 operations and causes Time Limit Exceeded.'
    });
  }

  if (suggestions.length === 0) {
    suggestions.push({
      title: 'Add edge-case guards & descriptive names',
      before: 'x, y, tmp',
      after: 'count, targetIndex, currentSum (and guard empty / n = 0 inputs)',
      reason: 'Clear variable names and early boundary checks make debugging much easier.'
    });
  }

  return { errors, suggestions };
}

function buildRuleBasedExplanation(code, lang, problem) {
  const lines = code.split(/\r?\n/);
  const lineByLine = [];
  for (let i = 0; i < lines.length; i++) {
    const item = explainSingleLine(lines[i], i + 1, lang);
    if (item) lineByLine.push(item);
  }
  const { errors, suggestions } = analyzeErrorsAndImprovements(code, lang);
  const concepts = detectConcepts(code);

  const summary = problem
    ? `This ${lang.toUpperCase()} code addresses "${problem.title}" (${problem.difficulty}, pattern: ${problem.pattern}). Below is a plain-English breakdown of each line, error checks, and study hints.`
    : `Analyzed ${lineByLine.length} active line(s) of ${lang.toUpperCase()} code. Each line is translated into simple English alongside error checks and concept guides.`;

  const hints = [
    problem ? `Goal: ${problem.statement}` : 'Step 1 — Identify what inputs the code reads and what output it must print.',
    problem ? `Core Pattern (${problem.pattern}): Break the input down step-by-step instead of guessing all cases at once.` : 'Step 2 — Trace the first loop iteration on a tiny example (like n = 3) with pen and paper.',
    errors.length > 0
      ? `Check ${errors[0].message}`
      : 'Step 3 — Test edge cases: empty input, single element, negative numbers, or duplicate values.'
  ];

  return {
    source: 'built-in-analyzer',
    language: lang,
    summary,
    lineByLine,
    errors,
    suggestions,
    concepts,
    hints
  };
}

async function explainWithGemini(code, lang, problem) {
  if (!GEMINI_API_KEY) return null;
  const prompt = `You are a patient, beginner-friendly computer science tutor.
Explain the following ${lang} code in clear, simple English for a college beginner.
${problem ? `Problem context: ${problem.title} — ${problem.statement}` : ''}

Return STRICT JSON only (no markdown fences) with keys:
- "summary": 1-2 sentence plain-English summary
- "lineByLine": array of {"line": number, "code": string, "concept": string, "explanation": string} for every non-empty line
- "errors": array of {"line": number, "severity": "error"|"warning"|"info", "message": string}
- "suggestions": array of {"title": string, "before": string, "after": string, "reason": string}
- "concepts": array of {"title": string, "summary": string}
- "hints": array of 3 progressive beginner hints (strings)

Code:
${code}`;

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(GEMINI_MODEL)}:generateContent?key=${encodeURIComponent(GEMINI_API_KEY)}`;
  const resp = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { responseMimeType: 'application/json', temperature: 0.2 }
    })
  });
  if (!resp.ok) throw new Error(`Gemini HTTP ${resp.status}`);
  const data = await resp.json();
  const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawText) throw new Error('Empty Gemini response');
  const parsed = JSON.parse(rawText);
  return { source: `gemini:${GEMINI_MODEL}`, language: lang, ...parsed };
}

async function explainCode({ code, language = 'python', problem = null }) {
  if (!code || !code.trim()) {
    return {
      source: 'built-in-analyzer',
      language,
      summary: 'Paste or write some code first, then click "Explain Code".',
      lineByLine: [],
      errors: [{ line: 1, severity: 'info', message: 'Editor is currently empty.' }],
      suggestions: [],
      concepts: [],
      hints: ['Try clicking "Load Example" or opening any problem from the Problems tab.']
    };
  }

  if (GEMINI_API_KEY) {
    try {
      const ai = await explainWithGemini(code, language, problem);
      if (ai && Array.isArray(ai.lineByLine)) return ai;
    } catch (err) {
      const fallback = buildRuleBasedExplanation(code, language, problem);
      fallback.note = `AI API fallback used (${err.message})`;
      return fallback;
    }
  }

  return buildRuleBasedExplanation(code, language, problem);
}

module.exports = { explainCode };

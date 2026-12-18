const LANGUAGES = {
  c: { name: 'C', file: 'main.c', label: 'C (gcc)', cm: 'clike', color: '#3f6a8a' },
  cpp: { name: 'C++', file: 'main.cpp', label: 'C++20', cm: 'clike', color: '#456990' },
  java: { name: 'Java', file: 'Main.java', label: 'Java 17', cm: 'clike', color: '#7a4a4a' },
  javascript: { name: 'JavaScript', file: 'main.js', label: 'Node.js', cm: 'javascript', color: '#8a742a' },
  python: { name: 'Python', file: 'main.py', label: 'Python 3', cm: 'python', color: '#4a6a8a' },
  typescript: { name: 'TypeScript', file: 'main.ts', label: 'TypeScript', cm: 'javascript', color: '#4f6f8f' },
  go: { name: 'Go', file: 'main.go', label: 'Go 1.22', cm: 'go', color: '#4f7a78' },
  rust: { name: 'Rust', file: 'main.rs', label: 'Rust', cm: 'clike', color: '#8a5a44' }
};

const LANG_ORDER = ['c', 'cpp', 'java', 'javascript', 'python', 'typescript', 'go', 'rust'];

function wrapCode(lang, core) {
  const indented = core
    .split('\n')
    .map(l => (l.trim() ? '    ' + l : ''))
    .join('\n');

  if (lang === 'c') {
    return `#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n\nint main() {\n${indented}\n    return 0;\n}`;
  }
  if (lang === 'cpp') {
    return `#include <bits/stdc++.h>\nusing namespace std;\n\nint main() {\n${indented}\n    return 0;\n}`;
  }
  if (lang === 'java') {
    return `import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n${core.split('\n').map(l => (l.trim() ? '        ' + l : '')).join('\n')}\n    }\n}`;
  }
  if (lang === 'javascript') {
    return `const fs = require('fs');\nconst data = fs.readFileSync(0, 'utf8').trim().split(/\\s+/);\n\n${core}`;
  }
  if (lang === 'python') {
    return `import sys\ndata = sys.stdin.read().split()\n\n${core}`;
  }
  if (lang === 'typescript') {
    return `import * as fs from 'fs';\nconst data: string[] = fs.readFileSync(0, 'utf8').trim().split(/\\s+/);\n\n${core}`;
  }
  if (lang === 'go') {
    return `package main\n\nimport (\n    "fmt"\n    "sort"\n    "strings"\n)\n\nvar _ = sort.Ints\nvar _ = strings.Contains\n\nfunc main() {\n${indented}\n}`;
  }
  if (lang === 'rust') {
    return `use std::io::{self, Read};\n\nfn main() {\n    let mut s = String::new();\n    io::stdin().read_to_string(&mut s).unwrap();\n    let t: Vec<&str> = s.split_whitespace().collect();\n${indented}\n}`;
  }
  return core;
}

function buildStarter(lang, title, io) {
  if (lang === 'c') {
    return `#include <stdio.h>\n\n// Problem: ${title}\n// Input: ${io}\nint main() {\n    // Read input and print your answer\n    return 0;\n}`;
  }
  if (lang === 'cpp') {
    return `#include <bits/stdc++.h>\nusing namespace std;\n\n// Problem: ${title}\n// Input: ${io}\nint main() {\n    // Read input and print your answer\n    return 0;\n}`;
  }
  if (lang === 'java') {
    return `import java.util.*;\n\n// Problem: ${title}\n// Input: ${io}\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Read input and print your answer\n    }\n}`;
  }
  if (lang === 'javascript') {
    return `const fs = require('fs');\nconst data = fs.readFileSync(0, 'utf8').trim().split(/\\s+/);\n\n// Problem: ${title}\n// Input: ${io}\n// Write your solution below:\n`;
  }
  if (lang === 'python') {
    return `import sys\ndata = sys.stdin.read().split()\n\n# Problem: ${title}\n# Input: ${io}\n# Write your solution below:\n`;
  }
  if (lang === 'typescript') {
    return `import * as fs from 'fs';\nconst data: string[] = fs.readFileSync(0, 'utf8').trim().split(/\\s+/);\n\n// Problem: ${title}\n// Input: ${io}\n// Write your solution below:\n`;
  }
  if (lang === 'go') {
    return `package main\n\nimport "fmt"\n\n// Problem: ${title}\n// Input: ${io}\nfunc main() {\n    // Read input and print your answer\n    _ = fmt.Println\n}`;
  }
  return `use std::io::{self, Read};\n\n// Problem: ${title}\n// Input: ${io}\nfn main() {\n    let mut s = String::new();\n    io::stdin().read_to_string(&mut s).unwrap();\n    let _t: Vec<&str> = s.split_whitespace().collect();\n}`;
}

function makeProblemList(lang, rows) {
  return rows.map(([idx, title, diff, tags, pattern, prereq, stmt, io, tests, core]) => {
    const id = `${lang}-${String(idx).padStart(2, '0')}`;
    const fullSolution = wrapCode(lang, core);
    return {
      id,
      lang,
      idx,
      title,
      difficulty: diff,
      tags: tags.split(',').map(s => s.trim()),
      pattern,
      prereq,
      statement: stmt,
      inputFormat: io,
      constraints: '1 <= n <= 10^4 · Use 64-bit integers when sums/products can overflow 32-bit limits.',
      examples: tests.slice(0, 2).map((t, i) => ({
        input: t[0],
        output: t[1],
        explain: i === 0 ? 'Primary sample test case.' : 'Edge/secondary sample test case.'
      })),
      visibleTests: tests.slice(0, 2).map(t => ({ stdin: t[0] + '\n', expected: t[1] })),
      hiddenTests: tests.slice(2).map(t => ({ stdin: t[0] + '\n', expected: t[1] })),
      starterCode: buildStarter(lang, title, io),
      solutionCode: fullSolution
    };
  });
}

module.exports = { LANGUAGES, LANG_ORDER, makeProblemList };

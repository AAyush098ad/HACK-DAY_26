// Verified Free Web Study Materials + Handwritten Notes across all 8 languages & CS fundamentals

const STUDY_MATERIALS = {
  handwritten: [
    {
      title: 'Yash Siwach — Handwritten DSA & C++ Notes',
      provider: 'GitHub (Open Source)',
      url: 'https://github.com/yashsiwach/DSA-Notes',
      tags: ['c', 'cpp', 'dsa'],
      desc: 'Scanned handwritten notebook covering Arrays, Linked Lists, Stacks, Queues, Trees, and Graphs.'
    },
    {
      title: 'Complete DSA in Python + Handwritten Theory Notes',
      provider: 'GitHub (alokchoudhary05)',
      url: 'https://github.com/alokchoudhary05/Complete-DSA-in-Python',
      tags: ['python', 'dsa'],
      desc: 'Handwritten algorithm intuition paired with runnable Python implementations.'
    },
    {
      title: 'Kunal Kushwaha — DSA Bootcamp Java & Notes',
      provider: 'GitHub (Open Source)',
      url: 'https://github.com/kunal-kushwaha/DSA-Bootcamp-Java',
      tags: ['java', 'dsa'],
      desc: 'Comprehensive handwritten & markdown lecture notes, assignments, and Java walkthroughs.'
    },
    {
      title: 'CodeWithHarry — Free Chapter-Wise PDF Notes & Handbooks',
      provider: 'CodeWithHarry',
      url: 'https://www.codewithharry.com/notes/',
      tags: ['c', 'cpp', 'java', 'python', 'javascript', 'basics'],
      desc: 'Beginner-friendly downloadable PDF notes and cheat sheets for C, C++, Java, Python, and JS.'
    },
    {
      title: 'TopperWorld — University Handwritten Notes (C, Java, Python, DSA)',
      provider: 'TopperWorld',
      url: 'https://topperworld.in/handwritten-notes/',
      tags: ['c', 'java', 'python', 'dsa', 'basics'],
      desc: 'College-exam oriented scanned handwritten PDFs for core programming and Data Structures.'
    },
    {
      title: 'Free Programming Books & Notes Mega-Directory',
      provider: 'EbookFoundation (GitHub)',
      url: 'https://github.com/EbookFoundation/free-programming-books',
      tags: ['c', 'cpp', 'java', 'javascript', 'python', 'typescript', 'go', 'rust', 'dsa', 'basics'],
      desc: 'Curated open-access textbooks, cheat sheets, and lecture notes across every language.'
    }
  ],
  interactiveAndVisual: [
    {
      title: 'Python Tutor — Live Line-by-Line Execution Visualizer',
      provider: 'pythontutor.com',
      url: 'https://pythontutor.com/',
      tags: ['python', 'c', 'cpp', 'java', 'javascript', 'basics'],
      desc: 'Step through your code line by line and watch variables and stack frames change in real time.'
    },
    {
      title: 'VisuAlgo — Interactive Data Structure & Algorithm Animations',
      provider: 'NUS VisuAlgo',
      url: 'https://visualgo.net/en',
      tags: ['dsa', 'c', 'cpp', 'java', 'python'],
      desc: 'Visual step-by-step animations for Sorting, Binary Search Trees, Graphs, BFS/DFS, and DP.'
    },
    {
      title: 'Harvard CS50x — Free Intro to Computer Science',
      provider: 'Harvard University',
      url: 'https://cs50.harvard.edu/x/',
      tags: ['c', 'python', 'javascript', 'basics'],
      desc: 'Free lectures, written notes, and beginner problem sets starting from C and Python.'
    },
    {
      title: 'Roadmap.sh — Interactive Developer & CS Roadmaps',
      provider: 'roadmap.sh',
      url: 'https://roadmap.sh/',
      tags: ['basics', 'dsa', 'python', 'javascript', 'typescript', 'go', 'rust', 'java', 'cpp'],
      desc: 'Community-maintained visual roadmaps and free study links for every engineering path.'
    },
    {
      title: 'freeCodeCamp — Free Full Interactive Coding Curriculum',
      provider: 'freeCodeCamp',
      url: 'https://www.freecodecamp.org/learn',
      tags: ['javascript', 'python', 'basics', 'dsa'],
      desc: '100% free interactive exercises covering JavaScript algorithms, Python, and interview prep.'
    }
  ],
  byLanguage: {
    c: [
      { title: 'Beej\'s Guide to C Programming', url: 'https://beej.us/guide/bgc/', desc: 'Clear, humorous free book covering pointers, structs, and memory.' },
      { title: 'Learn-C.org Interactive Tutorial', url: 'https://www.learn-c.org/', desc: 'Run basic C exercises directly in the browser.' },
      { title: 'cppreference C Documentation', url: 'https://en.cppreference.com/w/c', desc: 'Authoritative C standard library reference.' },
      { title: 'GeeksforGeeks C Language Track', url: 'https://www.geeksforgeeks.org/c-programming-language/', desc: 'Topic-by-topic C guides and solved examples.' }
    ],
    cpp: [
      { title: 'LearnCpp.com', url: 'https://www.learncpp.com/', desc: 'Gold-standard free modern C++ tutorial from scratch.' },
      { title: 'cppreference C++ & STL', url: 'https://en.cppreference.com/w/cpp', desc: 'Complete STL containers, iterators, and algorithm reference.' },
      { title: 'CP-Algorithms (e-maxx)', url: 'https://cp-algorithms.com/', desc: 'Deep explanations of C++ competitive algorithms (Graphs, DP, Trees).' },
      { title: 'USACO Guide', url: 'https://usaco.guide/', desc: 'Structured free problem + concept curriculum for C++/Java/Python.' }
    ],
    java: [
      { title: 'dev.java — Official Java Learning Hub', url: 'https://dev.java/learn/', desc: 'Modern official Java tutorials and Collections guides.' },
      { title: 'University of Helsinki Java MOOC', url: 'https://java-programming.mooc.fi/', desc: 'Free world-famous university Java course for beginners.' },
      { title: 'Baeldung Java Tutorials', url: 'https://www.baeldung.com/java-tutorial', desc: 'Practical articles on Java syntax, streams, and data structures.' },
      { title: 'GeeksforGeeks Java DSA', url: 'https://www.geeksforgeeks.org/java/', desc: 'Java examples for Stack, Queue, HashMap, and Trees.' }
    ],
    javascript: [
      { title: 'JavaScript.info — Modern JS Tutorial', url: 'https://javascript.info/', desc: 'From absolute beginner basics to closures, async, and DOM.' },
      { title: 'MDN Web Docs JavaScript', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript', desc: 'Official web reference for Array, Map, Set, and String methods.' },
      { title: 'Eloquent JavaScript (Free Book)', url: 'https://eloquentjavascript.net/', desc: 'Readable online book with interactive code sandboxes.' },
      { title: 'You Don\'t Know JS (GitHub)', url: 'https://github.com/getify/You-Dont-Know-JS', desc: 'Deep dive into scope, closures, and JS mechanics.' }
    ],
    python: [
      { title: 'Official Python 3 Tutorial', url: 'https://docs.python.org/3/tutorial/', desc: 'Clear official intro to lists, dicts, functions, and modules.' },
      { title: 'Automate the Boring Stuff with Python', url: 'https://automatetheboringstuff.com/', desc: 'Beginner-friendly free online textbook with practical projects.' },
      { title: 'Think Python (Free Online Book)', url: 'https://greenteapress.com/wp/think-python-2e/', desc: 'Designed specifically for college beginners learning to think like a programmer.' },
      { title: 'Real Python Guides', url: 'https://realpython.com/', desc: 'Step-by-step tutorials on Pythonic patterns and data structures.' }
    ],
    typescript: [
      { title: 'Official TypeScript Handbook', url: 'https://www.typescriptlang.org/docs/handbook/intro.html', desc: 'Official guide to types, interfaces, generics, and narrowing.' },
      { title: 'TypeScript Deep Dive (Free Book)', url: 'https://basarat.gitbook.io/typescript/', desc: 'Practical free reference for TS patterns and type safety.' },
      { title: 'TypeScript Playground', url: 'https://www.typescriptlang.org/play', desc: 'Experiment with TypeScript compiler checks live in browser.' },
      { title: 'Total TypeScript Beginners Workshop', url: 'https://www.totaltypescript.com/tutorials/beginners-typescript', desc: 'Free interactive exercises for TypeScript fundamentals.' }
    ],
    go: [
      { title: 'A Tour of Go (Interactive)', url: 'https://go.dev/tour/', desc: 'Official interactive sandbox covering slices, maps, interfaces, and goroutines.' },
      { title: 'Go by Example', url: 'https://gobyexample.com/', desc: 'Clean annotated Go code snippets for every language feature.' },
      { title: 'Effective Go', url: 'https://go.dev/doc/effective_go', desc: 'Official guide to writing clean, idiomatic Go.' },
      { title: 'Learn Go with Tests (Free Book)', url: 'https://quii.gitbook.io/learn-go-with-tests', desc: 'Learn Go step by step through test-driven examples.' }
    ],
    rust: [
      { title: 'The Rust Programming Language (The Book)', url: 'https://doc.rust-lang.org/book/', desc: 'The official beginner-friendly guide to ownership, borrowing, and enums.' },
      { title: 'Rust by Example', url: 'https://doc.rust-lang.org/rust-by-example/', desc: 'Learn Rust concepts through runnable examples.' },
      { title: 'Rustlings Interactive Exercises', url: 'https://github.com/rust-lang/rustlings', desc: 'Small hands-on compiler-fixing exercises for beginners.' },
      { title: 'Comprehensive Rust (Google)', url: 'https://google.github.io/comprehensive-rust/', desc: 'Free structured Rust course created by the Android team at Google.' }
    ]
  }
};

module.exports = { STUDY_MATERIALS };

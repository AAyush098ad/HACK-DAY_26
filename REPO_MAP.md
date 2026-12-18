# Repository Map & Architecture — CODEARENA

```
codearena-project/
├── package.json                     # NPM scripts (start, test, smoke)
├── .env.example                     # Optional GEMINI_API_KEY, PORT, PISTON_URL, Supabase vars
├── server.js                        # Main Node.js HTTP server, static file server & API router
├── config/
│   └── env.js                       # Loads .env and exports runtime configuration
├── routes/                          # Backend API route handlers
│   ├── explainRoutes.js             # POST /api/explain (line-by-line explanation + study links)
│   ├── problemRoutes.js             # GET /api/problems, /api/problems/:id, /api/problems/daily, POST /api/problems
│   ├── judgeRoutes.js               # POST /api/judge/run, POST /api/judge/submit
│   ├── roadmapRoutes.js             # GET /api/roadmap, POST /api/roadmap/progress
│   ├── studyRoutes.js               # GET /api/study (handwritten notes, visualizers, language docs)
│   └── userRoutes.js                # GET/POST /api/user/profile, /api/leaderboard, /api/discuss
├── services/                        # Core backend business logic
│   ├── explainerService.js          # Gemini AI + deterministic rule-based line-by-line explainer & error analyzer
│   ├── judgeService.js              # Local Python/JS/TS runner + Piston API proxy + test-case grader
│   └── storageService.js            # JSON file-backed persistence (storage/db.json)
├── data/
│   ├── roadmap.js                   # 10-stage roadmap with problem statements & line-by-line explanations
│   ├── studyMaterials.js            # Free web courses, visualizers, docs & handwritten notes
│   └── problems/                    # 400 unique problems (50 per language, zero repeats across languages)
│       ├── factory.js               # Problem builder & starter/solution wrapper
│       ├── index.js                 # Unified 400-problem index & daily problem selector
│       ├── c.js                     # 50 unique C problems (20 Easy, 20 Medium, 10 Hard)
│       ├── cpp.js                   # 50 unique C++ problems (20 Easy, 20 Medium, 10 Hard)
│       ├── java.js                  # 50 unique Java problems (20 Easy, 20 Medium, 10 Hard)
│       ├── javascript.js            # 50 unique JavaScript problems (20 Easy, 20 Medium, 10 Hard)
│       ├── python.js                # 50 unique Python problems (20 Easy, 20 Medium, 10 Hard)
│       ├── typescript.js            # 50 unique TypeScript problems (20 Easy, 20 Medium, 10 Hard)
│       ├── go.js                    # 50 unique Go problems (20 Easy, 20 Medium, 10 Hard)
│       └── rust.js                  # 50 unique Rust problems (20 Easy, 20 Medium, 10 Hard)
├── storage/
│   └── db.json                      # Auto-created runtime database for profiles, submissions & discussions
├── scripts/
│   ├── validateProblems.js          # Audits 400 problems, uniqueness, difficulty split & runs JS/Py/TS tests
│   └── smokeTest.js                 # End-to-end API integration smoke tests
└── public/                          # Responsive web & smartphone frontend
    ├── index.html                   # App shell + mobile bottom navigation bar
    ├── css/
    │   └── styles.css               # Warm paper & dark themes, mobile-first responsive rules
    └── js/
        ├── app.js                   # Client router, theme switcher, modal bindings
        ├── api.js                   # Fetch helpers, modal helpers, structured explanation renderer
        ├── explainerView.js         # Paste/enter code -> Explain Code, Run, Hints, Study Material
        ├── roadmapView.js           # Roadmap with problem statements & line-by-line walkthroughs
        ├── problemsView.js          # 8-language x 50-problem browser (Easy/Medium/Hard + search)
        ├── arenaView.js             # CodeMirror editor, Explain Code, Run/Submit, Hints, Discussion
        ├── studyView.js             # Handwritten notes, visualizers & free language study resources
        └── dashboardView.js         # Student handle, Elo, solved history, leaderboard & custom problems
```

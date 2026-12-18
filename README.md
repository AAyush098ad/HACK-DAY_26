# CODEARENA — Beginner-Friendly AI Code Explainer & Practice Platform

Built for beginners struggling to understand code, spot errors, and learn programming concepts step by step.

## Quick Start

```bash
cd codearena-project
npm start
# Open http://localhost:3457 (works on desktop and smartphone viewports)
```

Optional AI Mode: Copy `.env.example` to `.env` and add `GEMINI_API_KEY=...` to enable live Gemini explanations (the built-in line-by-line analyzer works out of the box even with no API key).

## Verification Commands

```bash
npm test    # Validates all 400 unique problems (50/language) and runs JS/Python/TS test cases
npm run smoke  # Runs end-to-end API smoke tests
```

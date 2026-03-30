# Reports

This directory is for locally generated QA output.

- Everything under `reports/` is ignored by git except this README.
- That lets you keep local historical QA artifacts, screenshots, traces, and bug reports without publishing them.
- `reports/runs/` is the default location for the new generic smoke-test output.
- If you create phase-based reports for longer sessions, sanitize them before committing.
- Treat screenshots, exported HTML, console logs, and generated markdown as potentially sensitive by default.

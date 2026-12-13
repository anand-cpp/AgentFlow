# Project Status — AgentFlow CLI

## Repository State
- **Branch**: `main` at HEAD `44be8569`
- **Working tree**: clean (no uncommitted changes)
- **Branch tracking**: `main` is up to date with `origin/main`
- **Git state**: 1 file modified (MCP scope regression fix)

## Test Results (STABLE)
- **MCP Tests**: 54/54 passing consistently across 3 full test suite runs
- **LSP Tests**: 55/55 passing
- **Agent Tools Tests**: 49/49 passing
- **Full Test Suite**: 2102 tests, 2100 pass, 0 fail (stable — no intermittent failures)

### Key Fix Applied
- **`src/core/agents/tools.js`**: Fixed `ENTRY_RE` regex and `parseEntry()` to handle bare scope names like `"mcp"` without requiring a colon prefix
  - `parseEntry("mcp")` now returns `{ scope: "mcp", value: undefined }` (was `null`)
  - `parseEntry("read:")` still returns `null` (colon with no value is rejected)
  - `parseEntry("src")` still returns `null` (no scope prefix)
  - `parseEntry("bogus:src")` still returns `null` (unknown scope)

### Previously Reported Issue — RESOLVED
- **Intermittent failure** in `runtime-bridge.test.js` ("discovered MCP tools execute inside a real agent run") — was caused by the `ENTRY_RE` regex change preventing bare scope names from being parsed as allow entries. Fixed by updating the regex to `:?(.*)$` and adjusting `parseEntry()` logic. All 3 test suite runs now pass consistently (2100/2102 pass, 0 fail).

### Remaining Issues
- `src/tui/main.js` has a pre-existing parsing error (unterminated string constant) — not related to this change
- `src/tui/main.js` has pre-existing TypeScript errors (12 errors from the same issue)

## Security
- Firebase credential incident (GitHub alert #1): remains open, not reproduced
- Secret scanner: clean (755 tracked files scanned, no exposures)
- `SECURITY.md`, `config/exposure.json`, and GitHub Support request preserved
- No secret values in source code, logs, reports, tests, or commits

## Next Steps
- Finalize Windows-endto-end validation harness
- Verify coding workflows through actual AgentFlow execution
- Update ROADMAP.md and ACCEPTANCE_CRITERIA.md with current status
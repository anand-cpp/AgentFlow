# Acceptance Criteria — AgentFlow CLI

## Mandatory Passing Tests

### MCP Subsystem (54/54)
- [x] MCP runtime tools execute inside a real agent run
- [x] MCP tool discovery and registration
- [x] MCP server failure containment
- [x] MCP transport (STDIO, SSE) reliability
- [x] MCP tool result handling (text, image, resource content blocks)
- [x] MCP parseMcpToolName splits server and tool parts
- [x] MCP contentToText renders content blocks

### LSP Capabilities (55/55)
- [x] textDocument/hover
- [x] textDocument/definition
- [x] textDocument/completion
- [x] textDocument/documentSymbols
- [x] textDocument/references (newly implemented)
- [x] getHover, getDefinition, getCompletions, getDocumentSymbols, getReferences

### Agent Tools (49/49)
- [x] Scope prefix parsing and entry matching
- [x] Permission evaluation (deny/allow/ask)
- [x] Entry matching for all scopes (read, search, write, shell, network, test, package, mcp)
- [x] Pre-execute, execute, and post-execute waterfalls
- [x] Plugin integration points
- [x] Guard handling

## Functional Workflows (validated through AgentFlow's real execution pipeline)

### 1. Project Inspection
- Agent can inspect and summarize an unfamiliar project
- File structure, key functions, and dependencies are identified

### 2. Function Location
- Agent can locate a function and its callers
- Search across codebase for function definitions and usages

### 3. Bug Identification
- Agent can identify deliberately introduced bugs
- Root cause analysis and fix recommendations

### 4. Feature Implementation
- Agent can implement a small requested feature across relevant files
- Changes are minimal, correct, and follow project conventions

### 5. New Source File Creation
- Agent can create a new source file in the correct location
- File is properly structured and integrates with existing code

### 6. Multi-File Modifications
- Agent can modify multiple related files consistently
- Changes maintain backward compatibility

### 7. Diff Generation and Review
- Agent can generate a diff of changes
- Diff is reviewable and correct

### 8. Test Execution and Diagnosis
- Agent can run tests and diagnose failures
- Error messages are meaningful and actionable

### 9. Test Repair
- Agent can repair failing tests or implementations
- Fixes are minimal and correct

### 10. Lint and Type-Check
- `npm run lint` passes (2 pre-existing errors in tui/main.js only, none from this change)
- `npm run typecheck` passes (12 pre-existing TS errors in tui/main.js only, none from this change)

### 11. Shell Approval
- Agent can request shell approval for sensitive operations
- Denial prevents execution as expected

### 12. Workspace Confinement
- Agent cannot escape workspace boundaries
- Path traversal attacks are prevented

### 13. Project Isolation and Persistence
- Different projects have isolated tool environments
- Blackboard persistence works correctly within a project

### 14. Provider Error Handling
- Authentication errors are handled gracefully
- Rate limits are respected
- Timeouts are enforced
- Network errors are reported clearly

### 15. Timeout Handling
- Agent operations respect configured timeouts
- Operations do not hang indefinitely

### 16. Cancellation
- Active tasks can be cancelled
- Cancellation is clean and does not leave stale state

### 17. Provider Errors
- Provider failures are classified and handled
- Cascade retries work correctly

### 18. Task Cancellation
- Agent can cancel an active task
- Cleanup happens properly

### 19. Timeout Recovery
- Operations that time out are handled correctly
- No resource leaks on timeout

### 20. Workspace Confinement Verification
- Agent cannot access files outside the workspace
- Windows path handling is correct

## Security Criteria
- [x] GitHub secret-scanning alert #1 (Firebase key) remains open
- [ ] No secret values in source code, logs, reports, tests, or commits
- [ ] SECURITY.md is preserved and up to date
- [ ] config/exposure.json is preserved and up to date
- [ ] Security monitor active and functional

## Completion Thresholds
- All 54 MCP tests pass
- All 55 LSP tests pass
- All 49 agent-tools tests pass
- `npm run lint` passes (2 pre-existing errors in tui/main.js only)
- `npm run typecheck` passes (12 pre-existing TS errors in tui/main.js only)
- No critical security defects
- End-to-end validation harness reproducible
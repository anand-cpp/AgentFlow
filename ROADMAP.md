# Roadmap — AgentFlow CLI

## P0 — Core Reliability (Complete)
- [x] Fix MCP runtime regression (ENTRY_RE regex, parseEntry bare scope support)
- [x] Fix LSP references capability (getReferences() helper + mock support)
- [x] Fix agent-tools permission evaluation (parseEntry now handles bare scope names)
- [x] Verify full test suite passes consistently (3 runs: 2100/2102 pass, 0 fail — intermittent failure resolved)
- [x] Run lint and typecheck (2 pre-existing errors in tui/main.js, none from this change)

## P1 — Terminal Experience
- [ ] Reliable keyboard navigation in TUI
- [ ] Clear focus management
- [ ] Conversation history display
- [ ] Streaming output support
- [ ] Tool activity visibility
- [ ] Approval interaction UI
- [ ] Model/provider selection UI
- [ ] Error and retry visibility
- [ ] Cancellation support
- [ ] Diff review UI
- [ ] Scroll management
- [ ] Empty/loading/error states
- [ ] Terminal resize handling
- [ ] Graceful exit and interruption

## P1 — Provider & Agent-Runtime Reliability
- [ ] Authentication/configuration validation for all providers
- [ ] Model discovery where supported
- [ ] Streaming response handling
- [ ] Tool-call parsing and multi-step execution
- [ ] Malformed response handling
- [ ] Network errors, rate limits, timeouts
- [ ] Cancellation and retry limits
- [ ] Provider failover
- [ ] Context-window failures
- [ ] Missing credentials handling
- [ ] Unsupported models handling

## P1 — Core Coding-Agent Quality
- [ ] Workspace exploration reliability
- [ ] File reading and editing
- [ ] Multi-file changes
- [ ] Path confinement (Windows paths, nested repos, symlinks)
- [ ] Shell execution
- [ ] Approval enforcement
- [ ] Planning and progress tracking
- [ ] Tool-result handling
- [ ] Context construction and overflow
- [ ] Retry behavior
- [ ] Cancellation
- [ ] Diff generation
- [ ] Test execution
- [ ] Error recovery

## P2 — Integration Quality
- [ ] MCP authorization and transport lifecycle
- [ ] LSP request/response lifecycle and cancellation
- [ ] Blackboard persistence and project isolation
- [ ] Secret redaction
- [ ] Configuration compatibility
- [ ] Plugin and skill integration
- [ ] Logging and diagnostics
- [ ] Build and packaging

## P3 — Advanced Product Capabilities
- [ ] Multi-agent orchestration (if architecture supports)
- [ ] Delegation between agents
- [ ] Background tasks
- [ ] Checkpoints
- [ ] Project memory
- [ ] Battle Mode
- [ ] Arena
- [ ] Tribunal

## Completion Criteria
AgentFlow is complete when:
- End-to-end harness works reproducibly
- Real coding workflows pass
- Essential TUI navigation works
- Provider execution and failure handling validated
- Core workspace and tool execution are reliable
- Security controls remain intact
- Regression tests cover discovered defects
- Build, lint and type-check pass
- Documentation reflects actual behavior
- No critical known defects remain unaddressed
- All external blockers clearly identified
// Audit coordinator tests for Hackathon Mode.
// Tests finding creation and audit coordinator state management.

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  createFinding,
  AuditCoordinator,
  AuditStreamResult,
  AuditRunner,
} from "../../../src/core/hackathon/audit-coordinator.js";

describe("createFinding", () => {
  it("creates a finding with required fields", () => {
    const finding = createFinding({
      findingId: "finding-1",
      stream: "security",
      severity: "high",
      title: "Missing input validation",
      description: "User input is not validated before processing",
    });
    assert.strictEqual(finding.findingId, "finding-1");
    assert.strictEqual(finding.stream, "security");
    assert.strictEqual(finding.severity, "high");
    assert.strictEqual(finding.title, "Missing input validation");
    assert.strictEqual(finding.description, "User input is not validated before processing");
    assert.strictEqual(finding.file, null);
    assert.strictEqual(finding.line, null);
    assert.strictEqual(finding.evidence, null);
    assert.strictEqual(finding.recommendation, null);
    assert.ok(finding.detectedAt);
    assert.strictEqual(finding.status, "open");
  });

  it("rejects missing findingId", () => {
    assert.throws(() => createFinding({ stream: "security", severity: "high", title: "x", description: "y" }), /findingId required/);
  });

  it("rejects missing stream", () => {
    assert.throws(() => createFinding({ findingId: "f-1", severity: "high", title: "x", description: "y" }), /stream required/);
  });

  it("rejects missing severity", () => {
    assert.throws(() => createFinding({ findingId: "f-1", stream: "security", title: "x", description: "y" }), /severity required/);
  });

  it("rejects missing title", () => {
    assert.throws(() => createFinding({ findingId: "f-1", stream: "security", severity: "high", description: "y" }), /title required/);
  });

  it("rejects missing description", () => {
    assert.throws(() => createFinding({ findingId: "f-1", stream: "security", severity: "high", title: "x" }), /description required/);
  });
});

describe("AuditCoordinator", () => {
  it("creates an audit coordinator", () => {
    const coord = new AuditCoordinator();
    assert.ok(coord);
    assert.deepStrictEqual(coord.getResults(), new Map());
  });

  it("registers a runner", () => {
    const coord = new AuditCoordinator();
    const runner = new AuditRunner({ stream: "security", run: async () => [] });
    const result = coord.registerRunner("security", runner);
    assert.strictEqual(result, coord);
    assert.strictEqual(coord.getRunner("security"), runner);
  });

  it("getRunner returns null for unknown stream", () => {
    const coord = new AuditCoordinator();
    assert.strictEqual(coord.getRunner("unknown"), null);
  });
});

describe("AuditStreamResult", () => {
  it("creates a stream result", () => {
    const result = new AuditStreamResult({
      stream: "security",
      findings: [
        { findingId: "f-1", severity: "high", title: "Test", description: "Desc" },
      ],
      durationMs: 100,
    });
    assert.strictEqual(result.stream, "security");
    assert.strictEqual(result.findings.length, 1);
    assert.strictEqual(result.durationMs, 100);
    assert.strictEqual(result.error, undefined);
  });

  it("defaults to empty findings", () => {
    const result = new AuditStreamResult({ stream: "security" });
    assert.deepStrictEqual(result.findings, []);
    assert.strictEqual(result.durationMs, undefined);
    assert.strictEqual(result.error, undefined);
  });
});

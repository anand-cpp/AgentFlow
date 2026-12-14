// Audit runner tests for Hackathon Mode.
// Tests the built-in audit runner classes.

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  SecurityAuditRunner,
  FunctionalAuditRunner,
  ArchitectureAuditRunner,
  TestingAuditRunner,
  DependencyAuditRunner,
  DeploymentAuditRunner,
} from "../../../src/core/hackathon/audit-runners.js";

describe("SecurityAuditRunner", () => {
  it("creates a security audit runner", () => {
    const runner = new SecurityAuditRunner();
    assert.strictEqual(runner.stream, "security");
    assert.deepStrictEqual(runner.context, {});
  });

  it("creates a security audit runner with context", () => {
    const runner = new SecurityAuditRunner({ context: { foo: "bar" } });
    assert.strictEqual(runner.stream, "security");
    assert.deepStrictEqual(runner.context, { foo: "bar" });
  });
});

describe("FunctionalAuditRunner", () => {
  it("creates a functional audit runner", () => {
    const runner = new FunctionalAuditRunner();
    assert.strictEqual(runner.stream, "functional");
    assert.deepStrictEqual(runner.context, {});
  });

  it("creates a functional audit runner with context", () => {
    const runner = new FunctionalAuditRunner({ context: { foo: "bar" } });
    assert.strictEqual(runner.stream, "functional");
    assert.deepStrictEqual(runner.context, { foo: "bar" });
  });
});

describe("ArchitectureAuditRunner", () => {
  it("creates an architecture audit runner", () => {
    const runner = new ArchitectureAuditRunner();
    assert.strictEqual(runner.stream, "architecture");
    assert.deepStrictEqual(runner.context, {});
  });

  it("creates an architecture audit runner with context", () => {
    const runner = new ArchitectureAuditRunner({ context: { foo: "bar" } });
    assert.strictEqual(runner.stream, "architecture");
    assert.deepStrictEqual(runner.context, { foo: "bar" });
  });
});

describe("TestingAuditRunner", () => {
  it("creates a testing audit runner", () => {
    const runner = new TestingAuditRunner();
    assert.strictEqual(runner.stream, "testing");
    assert.deepStrictEqual(runner.context, {});
  });

  it("creates a testing audit runner with context", () => {
    const runner = new TestingAuditRunner({ context: { foo: "bar" } });
    assert.strictEqual(runner.stream, "testing");
    assert.deepStrictEqual(runner.context, { foo: "bar" });
  });
});

describe("DependencyAuditRunner", () => {
  it("creates a dependency audit runner", () => {
    const runner = new DependencyAuditRunner();
    assert.strictEqual(runner.stream, "dependency");
    assert.deepStrictEqual(runner.context, {});
  });

  it("creates a dependency audit runner with context", () => {
    const runner = new DependencyAuditRunner({ context: { foo: "bar" } });
    assert.strictEqual(runner.stream, "dependency");
    assert.deepStrictEqual(runner.context, { foo: "bar" });
  });
});

describe("DeploymentAuditRunner", () => {
  it("creates a deployment audit runner", () => {
    const runner = new DeploymentAuditRunner();
    assert.strictEqual(runner.stream, "deployment");
    assert.deepStrictEqual(runner.context, {});
  });

  it("creates a deployment audit runner with context", () => {
    const runner = new DeploymentAuditRunner({ context: { foo: "bar" } });
    assert.strictEqual(runner.stream, "deployment");
    assert.deepStrictEqual(runner.context, { foo: "bar" });
  });
});

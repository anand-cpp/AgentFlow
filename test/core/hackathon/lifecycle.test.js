// Lifecycle state machine tests for Hackathon Mode.
// Tests state transitions, validation, and terminal states.

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { TASK_STATUS, validateTransition } from "../../../src/core/hackathon/lifecycle.js";

describe("TASK_STATUS", () => {
  it("defines all expected statuses", () => {
    assert.strictEqual(TASK_STATUS.PENDING, "pending");
    assert.strictEqual(TASK_STATUS.ASSIGNED, "assigned");
    assert.strictEqual(TASK_STATUS.ACCEPTED, "accepted");
    assert.strictEqual(TASK_STATUS.RUNNING, "running");
    assert.strictEqual(TASK_STATUS.COMPLETED, "completed");
    assert.strictEqual(TASK_STATUS.BLOCKED, "blocked");
    assert.strictEqual(TASK_STATUS.FAILED, "failed");
    assert.strictEqual(TASK_STATUS.CANCELLED, "cancelled");
    assert.strictEqual(TASK_STATUS.EXPIRED, "expired");
  });
});

describe("validateTransition", () => {
  it("allows PENDING → ASSIGNED", () => {
    const result = validateTransition(TASK_STATUS.PENDING, TASK_STATUS.ASSIGNED);
    assert.strictEqual(result.ok, true);
  });

  it("allows ASSIGNED → ACCEPTED", () => {
    const result = validateTransition(TASK_STATUS.ASSIGNED, TASK_STATUS.ACCEPTED);
    assert.strictEqual(result.ok, true);
  });

  it("allows ACCEPTED → RUNNING", () => {
    const result = validateTransition(TASK_STATUS.ACCEPTED, TASK_STATUS.RUNNING);
    assert.strictEqual(result.ok, true);
  });

  it("allows RUNNING → COMPLETED", () => {
    const result = validateTransition(TASK_STATUS.RUNNING, TASK_STATUS.COMPLETED);
    assert.strictEqual(result.ok, true);
  });

  it("rejects invalid from state", () => {
    const result = validateTransition("invalid-state", TASK_STATUS.ASSIGNED);
    assert.strictEqual(result.ok, false);
    assert.strictEqual(result.reason, "invalid from state: invalid-state");
  });

  it("rejects invalid to state", () => {
    const result = validateTransition(TASK_STATUS.PENDING, "invalid-state");
    assert.strictEqual(result.ok, false);
    assert.strictEqual(result.reason, "invalid to state: invalid-state");
  });

  it("rejects PENDING → ACCEPTED (skips ASSIGNED)", () => {
    const result = validateTransition(TASK_STATUS.PENDING, TASK_STATUS.ACCEPTED);
    assert.strictEqual(result.ok, false);
  });

  it("rejects PENDING → RUNNING (skips ASSIGNED and ACCEPTED)", () => {
    const result = validateTransition(TASK_STATUS.PENDING, TASK_STATUS.RUNNING);
    assert.strictEqual(result.ok, false);
  });

  it("rejects COMPLETED → ASSIGNED (terminal state)", () => {
    const result = validateTransition(TASK_STATUS.COMPLETED, TASK_STATUS.ASSIGNED);
    assert.strictEqual(result.ok, false);
  });

  it("rejects FAILED → RUNNING", () => {
    const result = validateTransition(TASK_STATUS.FAILED, TASK_STATUS.RUNNING);
    assert.strictEqual(result.ok, false);
  });

  it("allows CANCELLED → PENDING (reassignment)", () => {
    const result = validateTransition(TASK_STATUS.CANCELLED, TASK_STATUS.PENDING);
    assert.strictEqual(result.ok, true);
  });

  it("allows EXPIRED → ASSIGNED (reassignment)", () => {
    const result = validateTransition(TASK_STATUS.EXPIRED, TASK_STATUS.ASSIGNED);
    assert.strictEqual(result.ok, true);
  });

  it("allows BLOCKED → RUNNING (unblock)", () => {
    const result = validateTransition(TASK_STATUS.BLOCKED, TASK_STATUS.RUNNING);
    assert.strictEqual(result.ok, true);
  });

  it("allows ASSIGNED → CANCELLED", () => {
    const result = validateTransition(TASK_STATUS.ASSIGNED, TASK_STATUS.CANCELLED);
    assert.strictEqual(result.ok, true);
  });

  it("allows ACCEPTED → BLOCKED", () => {
    const result = validateTransition(TASK_STATUS.ACCEPTED, TASK_STATUS.BLOCKED);
    assert.strictEqual(result.ok, true);
  });

  it("allows RUNNING → BLOCKED", () => {
    const result = validateTransition(TASK_STATUS.RUNNING, TASK_STATUS.BLOCKED);
    assert.strictEqual(result.ok, true);
  });
});

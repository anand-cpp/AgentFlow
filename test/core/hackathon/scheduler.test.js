// Scheduler tests for Hackathon Mode.
// Tests worker registration, task scheduling, lease management, and capability checks.

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { Scheduler } from "../../../src/core/hackathon/scheduler.js";
import { createLeaseRecord, LEASE_STATUS } from "../../../src/core/hackathon/session.js";

describe("Scheduler", () => {
  it("creates a scheduler with default maxConcurrency", () => {
    const scheduler = new Scheduler();
    assert.strictEqual(scheduler.maxConcurrency, 8);
    assert.strictEqual(scheduler.workers.size, 0);
  });

  it("registers a worker with capabilities", () => {
    const scheduler = new Scheduler();
    scheduler.registerWorker("worker-1", { capabilities: ["node", "shell"], available: true });
    const worker = scheduler.workers.get("worker-1");
    assert.ok(worker);
    assert.deepStrictEqual(worker.capabilities, ["node", "shell"]);
    assert.strictEqual(worker.available, true);
  });

  it("marks a worker as disconnected", () => {
    const scheduler = new Scheduler();
    scheduler.registerWorker("worker-1", { capabilities: ["node"], available: true });
    scheduler.workerDisconnected("worker-1");
    const worker = scheduler.workers.get("worker-1");
    assert.strictEqual(worker.available, false);
    assert.ok(worker.disconnectedAt);
  });

  it("marks a worker as reconnected", () => {
    const scheduler = new Scheduler();
    scheduler.registerWorker("worker-1", { capabilities: ["node"], available: true });
    scheduler.workerDisconnected("worker-1");
    scheduler.workerReconnected("worker-1");
    const worker = scheduler.workers.get("worker-1");
    assert.strictEqual(worker.available, true);
    assert.ok(worker.connectedAt);
    assert.strictEqual(worker.disconnectedAt, null);
  });

  it("canPerform returns false for unavailable worker", () => {
    const scheduler = new Scheduler();
    scheduler.registerWorker("worker-1", { capabilities: ["node"], available: false });
    const task = { requiredCapabilities: ["node"] };
    assert.strictEqual(scheduler.canPerform("worker-1", task), false);
  });

  it("canPerform returns false for missing capability", () => {
    const scheduler = new Scheduler();
    scheduler.registerWorker("worker-1", { capabilities: ["node"], available: true });
    const task = { requiredCapabilities: ["shell"] };
    assert.strictEqual(scheduler.canPerform("worker-1", task), false);
  });

  it("canPerform returns true when capability matches", () => {
    const scheduler = new Scheduler();
    scheduler.registerWorker("worker-1", { capabilities: ["node", "shell"], available: true });
    const task = { requiredCapabilities: ["node"] };
    assert.strictEqual(scheduler.canPerform("worker-1", task), true);
  });

  it("canPerform returns false for unknown worker", () => {
    const scheduler = new Scheduler();
    const task = { requiredCapabilities: ["node"] };
    assert.strictEqual(scheduler.canPerform("unknown-worker", task), false);
  });

  it("creates a lease record", () => {
    const lease = createLeaseRecord({
      leaseId: "lease-1",
      taskId: "task-1",
      workerId: "worker-1",
      expiresAt: Date.now() + 60000,
    });
    assert.strictEqual(lease.leaseId, "lease-1");
    assert.strictEqual(lease.taskId, "task-1");
    assert.strictEqual(lease.workerId, "worker-1");
    assert.strictEqual(lease.status, LEASE_STATUS.ACTIVE);
    assert.ok(lease.createdAt);
  });
});

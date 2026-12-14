// Session inputs tests for Hackathon Mode.
// Tests input parsing, SessionInputs class, and renderSessionSummary.
// collectSessionInputs requires interactive input and is not directly tested here.

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  parseNonNegativeInt,
  parsePositiveInt,
  SessionInputs,
  renderSessionSummary,
} from "../../../src/core/hackathon/session-inputs.js";

describe("parseNonNegativeInt", () => {
  it("parses a valid non-negative integer", () => {
    assert.strictEqual(parseNonNegativeInt("5", "test"), 5);
    assert.strictEqual(parseNonNegativeInt("0", "test"), 0);
    assert.strictEqual(parseNonNegativeInt("100", "test"), 100);
  });

  it("rejects negative numbers", () => {
    assert.throws(() => parseNonNegativeInt("-1", "test"), /must be a non-negative integer/);
  });

  it("rejects non-integer values", () => {
    assert.throws(() => parseNonNegativeInt("abc", "test"), /must be a non-negative integer/);
    assert.throws(() => parseNonNegativeInt("abc123", "test"), /must be a non-negative integer/);
  });
});

describe("parsePositiveInt", () => {
  it("parses a valid positive integer", () => {
    assert.strictEqual(parsePositiveInt("1", "test"), 1);
    assert.strictEqual(parsePositiveInt("100", "test"), 100);
  });

  it("rejects zero", () => {
    assert.throws(() => parsePositiveInt("0", "test"), /must be at least 1/);
  });

  it("rejects negative numbers", () => {
    assert.throws(() => parsePositiveInt("-1", "test"), /must be a non-negative integer/);
  });

  it("rejects non-integer values", () => {
    assert.throws(() => parsePositiveInt("abc", "test"), /must be a non-negative integer/);
  });
});

describe("SessionInputs", () => {
  it("creates a session inputs object", () => {
    const inputs = new SessionInputs({
      totalDurationHours: 48,
      elapsedHours: 12,
      teammateCount: 3,
      remainingHours: 36,
    });
    assert.strictEqual(inputs.totalDurationHours, 48);
    assert.strictEqual(inputs.elapsedHours, 12);
    assert.strictEqual(inputs.teammateCount, 3);
    assert.strictEqual(inputs.remainingHours, 36);
  });

  it("toJSON returns correct structure", () => {
    const inputs = new SessionInputs({
      totalDurationHours: 48,
      elapsedHours: 12,
      teammateCount: 3,
      remainingHours: 36,
    });
    const json = inputs.toJSON();
    assert.strictEqual(json.totalDurationHours, 48);
    assert.strictEqual(json.elapsedHours, 12);
    assert.strictEqual(json.teammateCount, 3);
    assert.strictEqual(json.remainingHours, 36);
    assert.strictEqual(json.totalMachines, 4); // teammateCount + 1
  });
});

describe("renderSessionSummary", () => {
  it("renders session summary lines", () => {
    const lines = renderSessionSummary({
      totalDurationHours: 48,
      elapsedHours: 12,
      remainingHours: 36,
      teammateCount: 3,
      workerBudgetHours: 24,
      reserveHours: 12,
    });
    assert.ok(lines.some(l => l.includes("Total duration:   48 hours")));
    assert.ok(lines.some(l => l.includes("Elapsed time:     12 hours")));
    assert.ok(lines.some(l => l.includes("Remaining time:   36 hours")));
    assert.ok(lines.some(l => l.includes("Teammates:        3 (excludes Admin PC)")));
    assert.ok(lines.some(l => l.includes("Total machines:   4 including Admin")));
  });
});

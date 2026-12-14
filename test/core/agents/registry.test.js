// Agent registry tests for AgentFlow.
// Tests agent definition validation, registration, lookup, and scope management.

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  AgentRegistry,
  defineAgent,
} from "../../../src/core/agents/registry.js";

describe("defineAgent", () => {
  it("creates an agent definition", () => {
    const agent = defineAgent({
      id: "coder",
      name: "Coder",
      instructions: "Write code",
      purpose: "Write code for the user",
      capabilities: ["coding"],
      tools: { scopes: ["read", "write"], allow: ["read:*"] },
      model: "openai/gpt-4o",
      bounds: { maxIterations: 12, maxToolCalls: 40 },
    });
    assert.strictEqual(agent.id, "coder");
    assert.strictEqual(agent.name, "Coder");
    assert.strictEqual(agent.instructions, "Write code");
    assert.strictEqual(agent.purpose, "Write code for the user");
    assert.deepStrictEqual(agent.capabilities, ["coding"]);
    assert.deepStrictEqual(agent.tools.scopes, ["read", "write"]);
    assert.deepStrictEqual(agent.tools.allow, ["read:*"]);
    assert.strictEqual(agent.model.pinModel, "openai/gpt-4o");
    assert.strictEqual(agent.bounds.maxIterations, 12);
    assert.strictEqual(agent.bounds.maxToolCalls, 40);
  });

  it("rejects missing id", () => {
    assert.throws(() => defineAgent({ name: "Test" }), /id is required/);
  });

  it("rejects missing name", () => {
    assert.throws(() => defineAgent({ id: "test", instructions: "Do something" }), /purpose is required/);
  });

  it("rejects missing instructions", () => {
    assert.throws(() => defineAgent({ id: "test", name: "Test", purpose: "Test purpose" }), /instructions is required/);
  });

  it("rejects missing purpose", () => {
    assert.throws(() => defineAgent({ id: "test", name: "Test", instructions: "Do something" }), /purpose is required/);
  });

  it("rejects invalid capability", () => {
    assert.throws(() => defineAgent({
      id: "test",
      name: "Test",
      instructions: "Do something",
      purpose: "Test purpose",
      capabilities: ["invalid_capability"],
    }), /invalid_capability/);
  });

  it("rejects invalid tool scope", () => {
    assert.throws(() => defineAgent({
      id: "test",
      name: "Test",
      instructions: "Do something",
      purpose: "Test purpose",
      tools: { scopes: ["invalid_scope"] },
    }), /invalid_scope/);
  });
});

describe("AgentRegistry", () => {
  it("creates an empty registry", () => {
    const registry = new AgentRegistry();
    assert.deepStrictEqual(registry.agents, new Map());
  });

  it("registers an agent definition", () => {
    const registry = new AgentRegistry();
    const agent = defineAgent({
      id: "coder",
      name: "Coder",
      instructions: "Write code",
      purpose: "Write code for the user",
      capabilities: ["coding"],
      tools: { scopes: ["read"], allow: ["read:*"] },
      model: "openai/gpt-4o",
      bounds: { maxIterations: 12 },
    });
    registry.register(agent);
    const retrieved = registry.get("coder");
    assert.strictEqual(retrieved.id, "coder");
    assert.strictEqual(retrieved.name, "Coder");
    assert.strictEqual(retrieved.instructions, "Write code");
    assert.strictEqual(retrieved.purpose, "Write code for the user");
    assert.deepStrictEqual(retrieved.capabilities, ["coding"]);
    assert.deepStrictEqual(retrieved.tools.scopes, ["read"]);
    assert.deepStrictEqual(retrieved.tools.allow, ["read:*"]);
    assert.strictEqual(retrieved.model.pinModel, "openai/gpt-4o");
    assert.strictEqual(retrieved.bounds.maxIterations, 12);
    assert.strictEqual(retrieved.bounds.maxToolCalls, 40);
  });

  it("rejects duplicate agent id", () => {
    const registry = new AgentRegistry();
    registry.register(defineAgent({
      id: "coder",
      name: "Coder",
      instructions: "Write code",
      purpose: "Write code for the user",
      capabilities: ["coding"],
      tools: { scopes: ["read"], allow: ["read:*"] },
      model: "openai/gpt-4o",
      bounds: { maxIterations: 12 },
    }));
    assert.throws(() => registry.register(defineAgent({
      id: "coder",
      name: "Coder2",
      instructions: "Write code 2",
      purpose: "Write code 2",
      capabilities: ["coding"],
      tools: { scopes: ["read"], allow: ["read:*"] },
      model: "openai/gpt-4o",
      bounds: { maxIterations: 12 },
    })));
  });

  it("gets an agent by id", () => {
    const registry = new AgentRegistry();
    registry.register(defineAgent({
      id: "coder",
      name: "Coder",
      instructions: "Write code",
      purpose: "Write code for the user",
      capabilities: ["coding"],
      tools: { scopes: ["read"], allow: ["read:*"] },
      model: "openai/gpt-4o",
      bounds: { maxIterations: 12 },
    }));
    const retrieved = registry.get("coder");
    assert.strictEqual(retrieved.id, "coder");
    assert.strictEqual(retrieved.name, "Coder");
    assert.strictEqual(retrieved.instructions, "Write code");
    assert.strictEqual(retrieved.purpose, "Write code for the user");
    assert.deepStrictEqual(retrieved.capabilities, ["coding"]);
    assert.deepStrictEqual(retrieved.tools.scopes, ["read"]);
    assert.deepStrictEqual(retrieved.tools.allow, ["read:*"]);
    assert.strictEqual(retrieved.model.pinModel, "openai/gpt-4o");
    assert.strictEqual(retrieved.bounds.maxIterations, 12);
    assert.strictEqual(retrieved.bounds.maxToolCalls, 40);
  });

  it("throws for unknown agent id", () => {
    const registry = new AgentRegistry();
    registry.register(defineAgent({
      id: "coder",
      name: "Coder",
      instructions: "Write code",
      purpose: "Write code for the user",
      capabilities: ["coding"],
      tools: { scopes: ["read"], allow: ["read:*"] },
      model: "openai/gpt-4o",
      bounds: { maxIterations: 12 },
    }));
    assert.throws(() => registry.get("nonexistent"), /no such agent/);
  });

  it("lists all registered agent ids", () => {
    const registry = new AgentRegistry();
    registry.register(defineAgent({
      id: "coder",
      name: "Coder",
      instructions: "Write code",
      purpose: "Write code for the user",
      capabilities: ["coding"],
      tools: { scopes: ["read"], allow: ["read:*"] },
      model: "openai/gpt-4o",
      bounds: { maxIterations: 12 },
    }));
    registry.register(defineAgent({
      id: "reviewer",
      name: "Reviewer",
      instructions: "Review code",
      purpose: "Review code for the user",
      capabilities: ["coding"],
      tools: { scopes: ["read"], allow: ["read:*"] },
      model: "openai/gpt-4o",
      bounds: { maxIterations: 10 },
    }));
    const ids = registry.ids();
    assert.strictEqual(ids.length, 2);
    assert.ok(ids.includes("coder"));
    assert.ok(ids.includes("reviewer"));
  });

  it("finds agents by capability", () => {
    const registry = new AgentRegistry();
    registry.register(defineAgent({
      id: "coder",
      name: "Coder",
      instructions: "Write code",
      purpose: "Write code for the user",
      capabilities: ["coding"],
      tools: { scopes: ["read"], allow: ["read:*"] },
      model: "openai/gpt-4o",
      bounds: { maxIterations: 12 },
    }));
    registry.register(defineAgent({
      id: "reviewer",
      name: "Reviewer",
      instructions: "Review code",
      purpose: "Review code for the user",
      capabilities: ["coding"],
      tools: { scopes: ["read"], allow: ["read:*"] },
      model: "openai/gpt-4o",
      bounds: { maxIterations: 10 },
    }));
    const coders = registry.byCapability("coding");
    assert.strictEqual(coders.length, 2);
    assert.ok(coders.some(c => c.id === "coder"));
    assert.ok(coders.some(c => c.id === "reviewer"));
  });

  it("unregisters an agent", () => {
    const registry = new AgentRegistry();
    registry.register(defineAgent({
      id: "coder",
      name: "Coder",
      instructions: "Write code",
      purpose: "Write code for the user",
      capabilities: ["coding"],
      tools: { scopes: ["read"], allow: ["read:*"] },
      model: "openai/gpt-4o",
      bounds: { maxIterations: 12 },
    }));
    registry.unregister("coder");
    assert.throws(() => registry.get("coder"), /no such agent/);
  });
});

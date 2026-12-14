// Auth module tests for Hackathon Mode.
// Tests worker identity creation, invitation issuance/validation,
// nonce tracking, and revocation.

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  createWorkerIdentity,
  issueInvitation,
  validateInvitation,
  revokeInvitation,
  createNonce,
  NonceTracker,
} from "../../../src/core/hackathon/auth.js";

describe("createWorkerIdentity", () => {
  it("creates a worker identity with required fields", () => {
    const identity = createWorkerIdentity({
      workerId: "worker-1",
      sessionId: "sess-1",
    });
    assert.strictEqual(identity.workerId, "worker-1");
    assert.strictEqual(identity.sessionId, "sess-1");
    assert.strictEqual(identity.publicKey, null);
    assert.ok(identity.createdAt);
  });

  it("includes publicKey when provided", () => {
    const identity = createWorkerIdentity({
      workerId: "worker-1",
      sessionId: "sess-1",
      publicKey: "pub-key-123",
    });
    assert.strictEqual(identity.publicKey, "pub-key-123");
  });

  it("throws when workerId is missing", () => {
    assert.throws(() => createWorkerIdentity({ sessionId: "sess-1" }), /workerId required/);
  });

  it("throws when sessionId is missing", () => {
    assert.throws(() => createWorkerIdentity({ workerId: "worker-1" }), /sessionId required/);
  });
});

describe("issueInvitation", () => {
  it("creates an invitation with token and expiry", () => {
    const invitation = issueInvitation({
      sessionId: "sess-1",
      workerId: "worker-1",
    });
    assert.strictEqual(invitation.workerId, "worker-1");
    assert.strictEqual(invitation.sessionId, "sess-1");
    assert.ok(invitation.token);
    assert.ok(invitation.token.length > 0);
    assert.ok(invitation.issuedAt);
    assert.ok(invitation.expiresAt > invitation.issuedAt);
    assert.ok(invitation.ttlMs > 0);
  });

  it("throws when sessionId is missing", () => {
    assert.throws(() => issueInvitation({ workerId: "worker-1" }), /sessionId required/);
  });

  it("throws when workerId is missing", () => {
    assert.throws(() => issueInvitation({ sessionId: "sess-1" }), /workerId required/);
  });

  it("uses default TTL when not specified", () => {
    const invitation = issueInvitation({
      sessionId: "sess-1",
      workerId: "worker-1",
    });
    assert.strictEqual(invitation.ttlMs, 30 * 60 * 1000);
  });

  it("uses custom TTL when specified", () => {
    const invitation = issueInvitation({
      sessionId: "sess-1",
      workerId: "worker-1",
      ttlMs: 60000,
    });
    assert.strictEqual(invitation.ttlMs, 60000);
  });
});

describe("validateInvitation", () => {
  it("validates a valid invitation", () => {
    const invitation = issueInvitation({
      sessionId: "sess-1",
      workerId: "worker-1",
    });
    const result = validateInvitation({ token: invitation.token }, {
      workerRecord: {
        workerId: "worker-1",
        invitationToken: invitation.token,
        status: "registered",
      },
    });
    assert.strictEqual(result.ok, true);
    assert.strictEqual(result.workerId, "worker-1");
  });

  it("rejects missing credential", () => {
    const result = validateInvitation(null, {
      workerRecord: { workerId: "worker-1", status: "registered" },
    });
    assert.strictEqual(result.ok, false);
    assert.strictEqual(result.reason, "missing credential");
  });

  it("rejects worker not registered", () => {
    const invitation = issueInvitation({
      sessionId: "sess-1",
      workerId: "worker-1",
    });
    const result = validateInvitation({ token: invitation.token }, {
      workerRecord: null,
    });
    assert.strictEqual(result.ok, false);
    assert.strictEqual(result.reason, "worker not registered");
  });

  it("rejects revoked worker", () => {
    const invitation = issueInvitation({
      sessionId: "sess-1",
      workerId: "worker-1",
    });
    const result = validateInvitation({ token: invitation.token }, {
      workerRecord: {
        workerId: "worker-1",
        invitationToken: invitation.token,
        status: "revoked",
      },
    });
    assert.strictEqual(result.ok, false);
    assert.strictEqual(result.reason, "worker revoked");
  });

  it("rejects token mismatch", () => {
    const invitation = issueInvitation({
      sessionId: "sess-1",
      workerId: "worker-1",
    });
    const result = validateInvitation({ token: "wrong-token" }, {
      workerRecord: {
        workerId: "worker-1",
        invitationToken: invitation.token,
        status: "registered",
      },
    });
    assert.strictEqual(result.ok, false);
    assert.strictEqual(result.reason, "token mismatch");
  });

  it("rejects expired invitation", () => {
    const invitation = issueInvitation({
      sessionId: "sess-1",
      workerId: "worker-1",
      ttlMs: 1, // 1ms expiry - already expired
    });
    const result = validateInvitation({ token: invitation.token }, {
      workerRecord: {
        workerId: "worker-1",
        invitationToken: invitation.token,
        status: "registered",
        invitationExpiresAt: Date.now() - 1000, // already expired
      },
    });
    assert.strictEqual(result.ok, false);
    assert.strictEqual(result.reason, "invitation expired");
  });
});

describe("revokeInvitation", () => {
  it("revokes a worker invitation", () => {
    const workerRecord = {
      workerId: "worker-1",
      invitationToken: "token-123",
      status: "registered",
    };
    const result = revokeInvitation(workerRecord);
    assert.strictEqual(result, true);
    assert.strictEqual(workerRecord.invitationToken, null);
    assert.strictEqual(workerRecord.status, "revoked");
    assert.ok(workerRecord.revokedAt);
  });

  it("returns false for null worker record", () => {
    const result = revokeInvitation(null);
    assert.strictEqual(result, false);
  });
});

describe("createNonce", () => {
  it("creates a non-empty nonce", () => {
    const nonce = createNonce();
    assert.ok(nonce);
    assert.strictEqual(nonce.length, 32); // 16 bytes = 32 hex chars
  });

  it("creates unique nonces", () => {
    const n1 = createNonce();
    const n2 = createNonce();
    assert.notStrictEqual(n1, n2);
  });
});

describe("NonceTracker", () => {
  it("tracks used nonces", () => {
    const tracker = new NonceTracker();
    const nonce = createNonce();
    assert.strictEqual(tracker.use(nonce), true);
    assert.strictEqual(tracker.use(nonce), false); // already used
  });

  it("isFresh detects used nonces", () => {
    const tracker = new NonceTracker();
    const nonce = createNonce();
    assert.strictEqual(tracker.isFresh(nonce), true);
    tracker.use(nonce);
    assert.strictEqual(tracker.isFresh(nonce), false);
  });

  it("garbage collects expired nonces", () => {
    const tracker = new NonceTracker({ ttlMs: 10 });
    const nonce = createNonce();
    tracker.use(nonce);
    // Wait for expiry (10ms TTL)
    const start = Date.now();
    while (Date.now() - start < 15) {
      // busy-wait for test expiry
    }
    const removed = tracker.gc();
    assert.strictEqual(removed, 1);
  });

  it("size returns count of non-expired nonces", () => {
    const tracker = new NonceTracker({ ttlMs: 10000 });
    tracker.use(createNonce());
    tracker.use(createNonce());
    tracker.use(createNonce());
    assert.strictEqual(tracker.size(), 3);
  });
});
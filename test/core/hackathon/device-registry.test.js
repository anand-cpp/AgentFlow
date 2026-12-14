// Device registry tests for Hackathon Mode.
// Tests device registration, approval workflow, revocation, and state management.

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  createDeviceRecord,
  DeviceRegistry,
  DEVICE_STATUS,
} from "../../../src/core/hackathon/device-registry.js";

describe("createDeviceRecord", () => {
  it("creates a device record with required fields", () => {
    const record = createDeviceRecord({
      deviceId: "device-1",
      sessionId: "sess-1",
    });
    assert.strictEqual(record.deviceId, "device-1");
    assert.strictEqual(record.sessionId, "sess-1");
    assert.strictEqual(record.status, DEVICE_STATUS.REGISTERED);
    assert.ok(record.registeredAt);
    assert.strictEqual(record.approvedAt, null);
    assert.strictEqual(record.approvedBy, null);
    assert.deepStrictEqual(record.completedTaskIds, []);
    assert.deepStrictEqual(record.failedTaskIds, []);
  });

  it("rejects invalid deviceId", () => {
    assert.throws(() =>
      createDeviceRecord({ deviceId: "bad id!", sessionId: "sess-1" }),
    /invalid deviceId/);
  });

  it("rejects missing sessionId", () => {
    assert.throws(() => createDeviceRecord({ deviceId: "device-1" }),
    /sessionId required/);
  });
});

describe("DeviceRegistry", () => {
  it("registers a device", () => {
    const registry = new DeviceRegistry();
    const record = registry.registerDevice({
      deviceId: "device-1",
      sessionId: "sess-1",
    });
    assert.strictEqual(record.deviceId, "device-1");
    assert.strictEqual(record.sessionId, "sess-1");
    assert.strictEqual(record.status, DEVICE_STATUS.REGISTERED);
    assert.strictEqual(registry.getDevice("device-1").deviceId, "device-1");
  });

  it("rejects duplicate device registration", () => {
    const registry = new DeviceRegistry();
    registry.registerDevice({ deviceId: "device-1", sessionId: "sess-1" });
    assert.throws(() =>
      registry.registerDevice({ deviceId: "device-1", sessionId: "sess-1" }),
    /device already registered/);
  });

  it("approves a device", () => {
    const registry = new DeviceRegistry();
    registry.registerDevice({ deviceId: "device-1", sessionId: "sess-1" });
    const record = registry.approveDevice({ deviceId: "device-1", approvedBy: "admin-1" });
    assert.strictEqual(record.status, DEVICE_STATUS.APPROVED);
    assert.ok(record.approvedAt);
    assert.strictEqual(record.approvedBy, "admin-1");
  });

  it("rejects approving unknown device", () => {
    const registry = new DeviceRegistry();
    assert.throws(() =>
      registry.approveDevice({ deviceId: "unknown", approvedBy: "admin-1" }),
    /unknown device/);
  });

  it("rejects a device", () => {
    const registry = new DeviceRegistry();
    registry.registerDevice({ deviceId: "device-1", sessionId: "sess-1" });
    const record = registry.rejectDevice({ deviceId: "device-1", rejectedBy: "admin-1", reason: "policy" });
    assert.strictEqual(record.status, DEVICE_STATUS.REJECTED);
    assert.ok(record.rejectionReason);
    assert.strictEqual(record.rejectionReason, "policy");
  });

  it("revokes a device", () => {
    const registry = new DeviceRegistry();
    registry.registerDevice({ deviceId: "device-1", sessionId: "sess-1" });
    const record = registry.revokeDevice({ deviceId: "device-1", revokedBy: "admin-1", reason: "policy violation" });
    assert.strictEqual(record.status, DEVICE_STATUS.REVOKED);
    assert.ok(record.revokedAt);
    assert.strictEqual(record.revokedReason, "policy violation");
  });

  it("getApprovedDevices returns only approved devices", () => {
    const registry = new DeviceRegistry();
    registry.registerDevice({ deviceId: "device-1", sessionId: "sess-1" });
    registry.registerDevice({ deviceId: "device-2", sessionId: "sess-1" });
    registry.approveDevice({ deviceId: "device-1", approvedBy: "admin-1" });
    registry.rejectDevice({ deviceId: "device-2", rejectedBy: "admin-1", reason: "policy" });

    const approved = registry.getApprovedDevices();
    assert.strictEqual(approved.length, 1);
    assert.strictEqual(approved[0].deviceId, "device-1");
  });

  it("listDevices returns all devices", () => {
    const registry = new DeviceRegistry();
    registry.registerDevice({ deviceId: "device-1", sessionId: "sess-1" });
    registry.registerDevice({ deviceId: "device-2", sessionId: "sess-1" });
    const devices = registry.listDevices();
    assert.strictEqual(devices.length, 2);
  });

  it("isApproved returns true for approved device", () => {
    const registry = new DeviceRegistry();
    registry.registerDevice({ deviceId: "device-1", sessionId: "sess-1" });
    assert.strictEqual(registry.isApproved("device-1"), false);
    registry.approveDevice({ deviceId: "device-1", approvedBy: "admin-1" });
    assert.strictEqual(registry.isApproved("device-1"), true);
    assert.strictEqual(registry.isApproved("device-2"), false);
  });

  it("getDevice returns device by id", () => {
    const registry = new DeviceRegistry();
    registry.registerDevice({ deviceId: "device-1", sessionId: "sess-1" });
    const device = registry.getDevice("device-1");
    assert.strictEqual(device.deviceId, "device-1");
    assert.strictEqual(device.sessionId, "sess-1");
  });
});

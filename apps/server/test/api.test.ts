import { afterAll, describe, expect, it } from "vitest";
import { buildApp } from "../src/app";

// These requests are rejected by validation before touching the database.
const app = buildApp({ today: () => "2026-11-10" });
afterAll(() => app.close());

describe("API validation", () => {
  it("serves the plan", async () => {
    const res = await app.inject({ method: "GET", url: "/api/plan" });
    expect(res.statusCode).toBe(200);
    expect(res.json().weeks).toHaveLength(40);
  });
  it("rejects an unknown task id", async () => {
    const res = await app.inject({ method: "PUT", url: "/api/tasks/w99-0", payload: { done: true } });
    expect(res.statusCode).toBe(400);
  });
  it("rejects a malformed date", async () => {
    const res = await app.inject({ method: "PUT", url: "/api/logs/2026-13-40", payload: { minutes: 30 } });
    expect(res.statusCode).toBe(400);
  });
  it("rejects claiming a progress stamp", async () => {
    const res = await app.inject({ method: "POST", url: "/api/stamps/p3/claim" });
    expect(res.statusCode).toBe(400);
  });
});

import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../app.js";

describe("app", () => {
  it("returns health status in the shared success envelope", async () => {
    const response = await request(createApp()).get("/health");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      success: true,
      data: {
        status: "ok",
        service: "events-app-backend"
      }
    });
  });

  it("returns the shared error envelope for unknown routes", async () => {
    const response = await request(createApp()).get("/missing");

    expect(response.status).toBe(404);
    expect(response.body).toEqual({
      success: false,
      message: "Route GET /missing not found"
    });
  });

  it("protects event routes with JWT auth", async () => {
    const response = await request(createApp()).get("/api/events");

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      success: false,
      message: "Authentication required"
    });
  });
});

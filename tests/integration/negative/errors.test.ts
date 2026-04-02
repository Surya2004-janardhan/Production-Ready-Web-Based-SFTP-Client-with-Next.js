import test from "node:test";
import assert from "node:assert";

const BASE_URL = "http://localhost:3000/api/sftp";

test("API Error Handling - Negative Scenario", async (t) => {
  await t.test("GET /list - Missing path (400)", async () => {
    const res = await fetch(`${BASE_URL}/list`);
    assert.strictEqual(res.status, 400);
  });

  await t.test("GET /list - Non-existent path (404)", async () => {
    const res = await fetch(`${BASE_URL}/list?path=/non-existent-dir-error`);
    assert.strictEqual(res.status, 404);
  });

  await t.test("GET /download - Non-existent file (404)", async () => {
    const res = await fetch(`${BASE_URL}/download?path=/upload/missing-file.txt`);
    assert.strictEqual(res.status, 404);
  });

  await t.test("POST /upload - Invalid Content-Type (400)", async () => {
    const res = await fetch(`${BASE_URL}/upload`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ path: "/upload" }),
    });
    assert.strictEqual(res.status, 400);
  });

  await t.test("PATCH /rename - Missing fromPath (400)", async () => {
    const res = await fetch(`${BASE_URL}/rename`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ toPath: "/upload/new.txt" }),
    });
    assert.strictEqual(res.status, 400);
  });
});

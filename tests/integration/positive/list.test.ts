import test from "node:test";
import assert from "node:assert";

const BASE_URL = "http://localhost:3000/api/sftp/list";

test("GET /api/sftp/list - Positive Scenario", async (t) => {
  await t.test("Successfully list /upload directory", async () => {
    const res = await fetch(`${BASE_URL}?path=/upload`);
    assert.strictEqual(res.status, 200, "Should return 200 OK");
    const data = await res.json();
    assert.ok(Array.isArray(data), "Response should be an array");
    if (data.length > 0) {
      const item = data[0];
      assert.ok(item.name, "Item should have a name");
      assert.ok(item.type, "Item should have a type");
      assert.ok(item.rights, "Item should have rights");
    }
  });
});

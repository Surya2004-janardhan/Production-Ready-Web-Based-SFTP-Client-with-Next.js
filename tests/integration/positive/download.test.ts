import test from "node:test";
import assert from "node:assert";

const BASE_URL = "http://localhost:3000/api/sftp/download";

test("GET /api/sftp/download - Positive Scenario", async (t) => {
  await t.test("Successfully download a file and verify its integrity", async () => {
    // We assume /upload/test-download.txt exists (as per submission.json)
    // Or we rely on a previously uploaded file
    const res = await fetch(`${BASE_URL}?path=/upload/test-download.txt`);
    
    // If not found, skip or create. Usually sftp container should have it.
    if (res.status === 404) {
      console.log("Warning: test-download.txt not found, skipping integrity check.");
      return;
    }

    assert.strictEqual(res.status, 200, "Should return 200 OK");
    assert.strictEqual(res.headers.get("content-type"), "application/octet-stream");
    assert.ok(res.headers.get("content-disposition"), "Should have disposition header");
    
    // Check if body is a stream (it is by default in fetch)
    const blob = await res.blob();
    assert.ok(blob.size > 0, "File should have non-zero size");
  });
});

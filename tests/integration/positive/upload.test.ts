import test from "node:test";
import assert from "node:assert";

const BASE_URL = "http://localhost:3000/api/sftp/upload";

test("POST /api/sftp/upload - Positive Scenario", async (t) => {
  await t.test("Successfully upload a file via multipart/form-data", async () => {
    const filename = "upload_test_" + Date.now() + ".txt";
    const content = "Upload content test " + Date.now();
    
    const formData = new FormData();
    formData.append("path", "/upload");
    formData.append("file", new Blob([content], { type: "text/plain" }), filename);

    const res = await fetch(BASE_URL, {
      method: "POST",
      body: formData,
    });

    assert.strictEqual(res.status, 201, "Should return 201 Created");
    const data = await res.json();
    assert.strictEqual(data.message, "File uploaded successfully");
    assert.ok(data.filePath.includes(filename), "Path should include filename");
  });
});

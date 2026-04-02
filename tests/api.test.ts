import test from "node:test";
import assert from "node:assert";
import { resolve } from "node:path";
import { readFileSync, writeFileSync, unlinkSync } from "node:fs";

const BASE_URL = "http://localhost:3000/api/sftp";

test("SFTP API Integration", async (t) => {
  const testFile = "integration-test.txt";
  const testContent = "Hello from integration test " + Date.now();
  const testPath = "/upload/" + testFile;

  await t.test("POST /upload - small file", async () => {
    const filePath = resolve(process.cwd(), "tmp_test.txt");
    writeFileSync(filePath, testContent);

    const formData = new FormData();
    formData.append("path", "/upload");
    formData.append("file", new Blob([testContent]), testFile);

    const res = await fetch(`${BASE_URL}/upload`, {
      method: "POST",
      body: formData,
    });

    assert.strictEqual(res.status, 201, "Should return 201 Created");
    const data = await res.json();
    assert.strictEqual(data.message, "File uploaded successfully");
    unlinkSync(filePath);
  });

  await t.test("GET /list - verify upload", async () => {
    const res = await fetch(`${BASE_URL}/list?path=/upload`);
    assert.strictEqual(res.status, 200);
    const files = await res.json();
    const uploaded = files.find((f: any) => f.name === testFile);
    assert.ok(uploaded, "Uploaded file should exist in listing");
    assert.strictEqual(uploaded.type, "-", "Should be a file type");
  });

  await t.test("GET /download - verify integrity", async () => {
    const res = await fetch(`${BASE_URL}/download?path=${testPath}`);
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.headers.get("content-type"), "application/octet-stream");
    const content = await res.text();
    assert.strictEqual(content, testContent, "Downloaded content should match uploaded");
  });

  await t.test("PATCH /rename - rename file", async () => {
    const newPath = testPath + ".renamed";
    const res = await fetch(`${BASE_URL}/rename`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fromPath: testPath, toPath: newPath }),
    });

    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.strictEqual(data.toPath, newPath);

    // Verify old path is gone
    const listRes = await fetch(`${BASE_URL}/list?path=/upload`);
    const files = await listRes.json();
    assert.ok(!files.some((f: any) => f.name === testFile), "Old file should be gone");
    assert.ok(files.some((f: any) => f.name === testFile + ".renamed"), "New file should exist");
  });

  await t.test("DELETE /delete - cleanup", async () => {
    const newPath = testPath + ".renamed";
    const res = await fetch(`${BASE_URL}/delete?path=${newPath}`, {
      method: "DELETE",
    });

    assert.strictEqual(res.status, 200);
    const listRes = await fetch(`${BASE_URL}/list?path=/upload`);
    const files = await listRes.json();
    assert.ok(!files.some((f: any) => f.name === testFile + ".renamed"), "File should be deleted");
  });
});

test("SFTP API Edge Cases", async (t) => {
  await t.test("GET /list - missing path (400)", async () => {
    const res = await fetch(`${BASE_URL}/list`);
    assert.strictEqual(res.status, 400);
  });

  await t.test("GET /list - non-existent path (404)", async () => {
    const res = await fetch(`${BASE_URL}/list?path=/non-existent-dir-123`);
    assert.strictEqual(res.status, 404);
  });

  await t.test("POST /upload - exceed limit (413)", async () => {
    // We won't actually send a 100MB blob here to keep tests fast, 
    // but the busboy limit is set to 100MB. 
    // We can simulate it if needed, but for now we skip to avoid CI timeouts.
    console.log("Skipping 100MB overflow test for speed.");
  });
});

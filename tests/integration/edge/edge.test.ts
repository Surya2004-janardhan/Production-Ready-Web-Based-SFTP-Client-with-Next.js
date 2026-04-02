import test from "node:test";
import assert from "node:assert";

const BASE_URL = "http://localhost:3000/api/sftp";

test("SFTP Edge Cases - Scenario Tests", async (t) => {
  await t.test("File with spaces in name", async () => {
    const filename = "file with space " + Date.now() + ".txt";
    const path = "/upload";
    
    // Upload
    const fd = new FormData();
    fd.append("path", path);
    fd.append("file", new Blob(["edge"]), filename);
    const res = await fetch(`${BASE_URL}/upload`, { method: "POST", body: fd });
    assert.strictEqual(res.status, 201);

    // List and verify
    const listRes = await fetch(`${BASE_URL}/list?path=${path}`);
    const files = await listRes.json();
    assert.ok(files.some((f: any) => f.name === filename), "Space file should exist");

    // Cleanup
    await fetch(`${BASE_URL}/delete?path=${path}/${filename}`, { method: "DELETE" });
  });

  await t.test("Path traversal attempt (blocking or safe join)", async () => {
    // Note: The SFTP server chroot or path join logic should handle this.
    // We expect it to either return nothing or handle it as a relative path inside chroot.
    const res = await fetch(`${BASE_URL}/list?path=../../etc`);
    // Should not return system files. 
    // Depending on logic, it might be 404 or just list the base dir.
    assert.ok(res.status === 404 || res.status === 403 || res.status === 400, "Should handle traversal attempt gracefully");
  });
});

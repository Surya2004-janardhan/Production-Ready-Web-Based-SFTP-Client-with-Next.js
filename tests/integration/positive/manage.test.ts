import test from "node:test";
import assert from "node:assert";

const RENAME_URL = "http://localhost:3000/api/sftp/rename";
const DELETE_URL = "http://localhost:3000/api/sftp/delete";
const LIST_URL = "http://localhost:3000/api/sftp/list";

test("Resource Management (Rename/Delete) - Positive Scenario", async (t) => {
  const filename = "manage_test_" + Date.now() + ".txt";
  const fromPath = "/upload/" + filename;
  const toPath = fromPath + ".new";

  // Pre-requisite: Create a file
  const uploadRes = await fetch("http://localhost:3000/api/sftp/upload", {
    method: "POST",
    body: (()=>{
      const fd = new FormData();
      fd.append("path", "/upload");
      fd.append("file", new Blob(["test"]), filename);
      return fd;
    })()
  });
  
  if (!uploadRes.ok) throw new Error("Pre-requisite upload failed for manage tests");

  await t.test("Successfully rename a file", async () => {
    const res = await fetch(RENAME_URL, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fromPath, toPath }),
    });

    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.strictEqual(data.toPath, toPath);
  });

  await t.test("Successfully delete a file", async () => {
    const res = await fetch(`${DELETE_URL}?path=${toPath}`, {
      method: "DELETE",
    });

    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.strictEqual(data.path, toPath);

    // Verify deletion
    const listRes = await fetch(`${LIST_URL}?path=/upload`);
    const files = await listRes.json();
    assert.ok(!files.some((f: any) => f.name === filename + ".new"), "File should be gone");
  });
});

import { NextRequest, NextResponse } from "next/server";
import { sftpService } from "@/lib/sftp";
import { Readable } from "stream";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const path = searchParams.get("path");

  if (!path) {
    return NextResponse.json({ error: "Path is required" }, { status: 400 });
  }

  try {
    const stats = await sftpService.getStats(path);
    const filename = path.split("/").pop() || "file";
    
    // Create read stream
    const nodeStream = await sftpService.getReadStream(path);
    
    // Web Stream conversion
    const webStream = Readable.toWeb(nodeStream);

    console.log(`[SFTP] Starting download for ${path}`);

    // Clean up if connection is aborted
    req.signal.onabort = () => {
      console.log(`[SFTP] Aborting download for ${path}`);
      nodeStream.destroy();
    };

    nodeStream.on("close", () => {
      console.log(`[SFTP] Stream closed for ${path}`);
    });

    nodeStream.on("finish", () => {
      console.log(`[SFTP] Stream finished for ${path}`);
    });

    return new NextResponse(webStream as any, {
      headers: {
        "Content-Type": "application/octet-stream",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Content-Length": stats.size.toString(),
      },
    });
  } catch (error: any) {
    console.error("SFTP Download Error:", error);
    if (error.code === 2 || error.code === "ENOENT") {
      return NextResponse.json({ error: "File not found" }, { status: 404 });
    }
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

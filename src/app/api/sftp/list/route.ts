import { NextRequest, NextResponse } from "next/server";
import { sftpService } from "@/lib/sftp";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const path = searchParams.get("path");

  if (!path) {
    return NextResponse.json({ error: "Path is required" }, { status: 400 });
  }

  try {
    const list = await sftpService.list(path);
    return NextResponse.json(list);
  } catch (error: any) {
    console.error("SFTP List Error:", error);
    if (error.code === 2 || error.code === "ENOENT") {
      return NextResponse.json({ error: "Directory not found" }, { status: 404 });
    }
    if (error.code === 3 || error.code === "EACCES") {
      return NextResponse.json({ error: "Permission denied" }, { status: 403 });
    }
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

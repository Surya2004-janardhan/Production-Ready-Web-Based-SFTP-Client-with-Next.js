import { NextRequest, NextResponse } from "next/server";
import { sftpService } from "@/lib/sftp";

export async function DELETE(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const path = searchParams.get("path");

  if (!path) {
    return NextResponse.json({ error: "Path parameter is required" }, { status: 400 });
  }

  try {
    await sftpService.delete(path);
    return NextResponse.json({ message: "Resource deleted successfully", path });
  } catch (error: any) {
    console.error("SFTP Delete Error:", error);
    if (error.code === 2 || error.code === "ENOENT") {
      return NextResponse.json({ error: "File not found" }, { status: 404 });
    }
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

import { NextRequest, NextResponse } from "next/server";
import { sftpService } from "@/lib/sftp";

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { fromPath, toPath } = body;

    if (!fromPath || !toPath) {
      return NextResponse.json({ error: "Both fromPath and toPath are required" }, { status: 400 });
    }

    await sftpService.rename(fromPath, toPath);
    return NextResponse.json({ 
      message: "Resource renamed successfully",
      fromPath,
      toPath 
    });
  } catch (error: any) {
    console.error("SFTP Rename Error:", error);
    if (error.code === 2 || error.code === "ENOENT") {
      return NextResponse.json({ error: "Resource not found" }, { status: 404 });
    }
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

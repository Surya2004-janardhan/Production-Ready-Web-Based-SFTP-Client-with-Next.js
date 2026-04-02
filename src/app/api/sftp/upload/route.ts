import { NextRequest, NextResponse } from "next/server";
import { sftpService } from "@/lib/sftp";
import Busboy from "busboy";
import { pipeline } from "stream/promises";

export async function POST(req: NextRequest) {
  const headers = Object.fromEntries(req.headers.entries());
  const contentType = headers["content-type"];

  if (!contentType || !contentType.includes("multipart/form-data")) {
    return NextResponse.json({ error: "Invalid Content-Type" }, { status: 400 });
  }

  return new Promise<NextResponse>((resolve) => {
    const busboy = Busboy({ headers: { "content-type": contentType }, limits: { fileSize: 100 * 1024 * 1024 } });
    let targetPath = "";
    let fileUploaded = false;
    let finalFilePath = "";
    let uploadError: any = null;

    busboy.on("field", (name, val) => {
      if (name === "path") targetPath = val;
    });

    busboy.on("file", async (name, file, info) => {
      const { filename } = info;
      if (!targetPath) {
        file.resume();
        uploadError = { message: "Path must be provided before the file field or path is missing", status: 400 };
        return;
      }

      finalFilePath = `${targetPath}/${filename}`.replace(/\/+/g, "/");
      try {
        const sftpStream = await sftpService.getWriteStream(finalFilePath);
        await pipeline(file, sftpStream);
        fileUploaded = true;
      } catch (err: any) {
        console.error("SFTP Upload Error:", err);
        uploadError = { message: "Internal server error during upload", status: 500 };
      }
    });

    busboy.on("filesize", () => {
      uploadError = { message: "File size limit exceeded (100MB)", status: 413 };
    });

    busboy.on("finish", () => {
      if (uploadError) {
        resolve(NextResponse.json({ error: uploadError.message }, { status: uploadError.status }));
      } else if (fileUploaded) {
        resolve(NextResponse.json({ message: "File uploaded successfully", filePath: finalFilePath }, { status: 201 }));
      } else {
        resolve(NextResponse.json({ error: "No file was uploaded" }, { status: 400 }));
      }
    });

    busboy.on("error", (err: any) => {
      console.error("Busboy error:", err);
      resolve(NextResponse.json({ error: "Internal server error" }, { status: 500 }));
    });

    // Pipe the request body to busboy
    (req as any).body?.pipeTo(new WritableStream({
      write(chunk) {
        busboy.write(chunk);
      },
      close() {
        busboy.end();
      }
    }));
  });
}

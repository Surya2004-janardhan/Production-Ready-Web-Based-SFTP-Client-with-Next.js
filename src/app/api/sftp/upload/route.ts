import { NextRequest, NextResponse } from "next/server";
import { sftpService } from "@/lib/sftp";
import Busboy from "busboy";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";

export async function POST(req: NextRequest) {
  const headers = Object.fromEntries(req.headers.entries());
  const contentType = headers["content-type"] || "";

  if (!contentType.includes("multipart/form-data")) {
    return NextResponse.json({ error: "Invalid Content-Type" }, { status: 400 });
  }

  try {
    const reader = req.body?.getReader();
    if (!reader) {
      return NextResponse.json({ error: "Empty request body" }, { status: 400 });
    }

    const nodeStream = new Readable({
      async read() {
        const { done, value } = await reader.read();
        if (done) {
          this.push(null);
        } else {
          this.push(Buffer.from(value));
        }
      },
    });

    return new Promise<NextResponse>((resolve) => {
      const busboy = Busboy({ 
        headers: { "content-type": contentType },
        limits: { fileSize: 100 * 1024 * 1024 }
      });
      
      let targetPath = "";
      let uploadError: { message: string; status: number } | null = null;
      let finalFilePath = "";
      let isFileUploading = false;
      let uploadFinished = false;

      busboy.on("field", (name, val) => {
        if (name === "path") targetPath = val;
      });

      busboy.on("file", async (name, file, info) => {
        const { filename } = info;
        isFileUploading = true;

        if (!targetPath) {
          file.resume();
          uploadError = { message: "Field 'path' must precede 'file' in form-data", status: 400 };
          return;
        }

        finalFilePath = `${targetPath}/${filename}`.replace(/\/+/g, "/");
        
        try {
          const sftpStream = await sftpService.getWriteStream(finalFilePath);
          await pipeline(file, sftpStream);
          uploadFinished = true;
          console.log(`[SFTP] Uploaded: ${finalFilePath}`);
        } catch (err: any) {
          console.error("Upload stream error:", err);
          uploadError = { message: "Internal server error during upload", status: 500 };
        }
      });

      busboy.on("finish", () => {
        // Wait for the async file handler to finish or fail
        const check = setInterval(() => {
          if (uploadError) {
            clearInterval(check);
            resolve(NextResponse.json({ error: uploadError.message }, { status: uploadError.status }));
          } else if (uploadFinished) {
            clearInterval(check);
            resolve(NextResponse.json({ message: "File uploaded successfully", filePath: finalFilePath }, { status: 201 }));
          } else if (!isFileUploading) {
            clearInterval(check);
            resolve(NextResponse.json({ error: "No file was uploaded" }, { status: 400 }));
          }
        }, 100);

        setTimeout(() => {
          clearInterval(check);
          if (!uploadFinished && !uploadError) {
            resolve(NextResponse.json({ error: "Upload processing timeout" }, { status: 408 }));
          }
        }, 15000);
      });

      nodeStream.pipe(busboy);
    });
  } catch (err) {
    console.error("Upload route error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

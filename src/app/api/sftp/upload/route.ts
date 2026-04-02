import { NextRequest, NextResponse } from "next/server";
import { sftpService } from "@/lib/sftp";
import Busboy from "busboy";
import { Readable } from "stream";

export async function POST(req: NextRequest) {
  const headers = Object.fromEntries(req.headers.entries());
  const contentType = headers["content-type"];

  if (!contentType || !contentType.includes("multipart/form-data")) {
    return NextResponse.json({ error: "Invalid Content-Type" }, { status: 400 });
  }

  try {
    // Convert Web Stream to Node Stream for Busboy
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
      let fileProcessed = false;
      let uploadError: { message: string; status: number } | null = null;
      let finalFilePath = "";

      // We handle fields and files. We need path before file.
      busboy.on("field", (name, val) => {
        if (name === "path") targetPath = val;
      });

      busboy.on("file", (name, file, info) => {
        const { filename } = info;
        
        // If path is missing yet, we have a problem with field order.
        // In real-world, we'd buffer or reject. Here we enforce order.
        if (!targetPath) {
          file.resume();
          uploadError = { message: "Field 'path' must precede the file in form-data", status: 400 };
          return;
        }

        finalFilePath = `${targetPath}/${filename}`.replace(/\/+/g, "/");
        
        sftpService.getWriteStream(finalFilePath)
          .then((sftpStream) => {
            file.pipe(sftpStream);
            
            sftpStream.on("finish", () => {
              fileProcessed = true;
            });
            
            sftpStream.on("error", (err) => {
              console.error("SFTP Write Stream Error:", err);
              uploadError = { message: "Internal server error during SFTP write", status: 500 };
            });
          })
          .catch((err) => {
            console.error("SFTP Get Write Stream Error:", err);
            uploadError = { message: "Could not establish SFTP write stream", status: 500 };
            file.resume();
          });
      });

      busboy.on("finish", () => {
        // Wait briefly for sftp stream to finish if it's still writing
        const checkFinish = setInterval(() => {
          if (uploadError) {
            clearInterval(checkFinish);
            resolve(NextResponse.json({ error: uploadError.message }, { status: uploadError.status }));
          } else if (fileProcessed) {
            clearInterval(checkFinish);
            resolve(NextResponse.json({ 
              message: "File uploaded successfully", 
              filePath: finalFilePath 
            }, { status: 201 }));
          }
        }, 100);

        // Timeout after 10 seconds
        setTimeout(() => {
          clearInterval(checkFinish);
          if (!uploadError && !fileProcessed) {
            resolve(NextResponse.json({ error: "Upload timed out or no file found" }, { status: 400 }));
          }
        }, 10000);
      });

      busboy.on("error", (err) => {
        console.error("Busboy error:", err);
        resolve(NextResponse.json({ error: "Internal server error" }, { status: 500 }));
      });

      nodeStream.pipe(busboy);
    });
  } catch (err) {
    console.error("Upload Route Error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
